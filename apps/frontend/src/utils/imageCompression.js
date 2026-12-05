export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
];

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];

export const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw file limit
export const MAX_SVG_BYTES = 500 * 1024; // 500 KB SVG limit
export const MAX_UPLOAD_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB compressed upload cap

const getFileExtension = (filename = '') => {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
};

export const formatBytesLabel = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Validates image file type and raw file size before client-side compression/upload.
 */
export const validateImageFile = (
  file,
  {
    maxRawBytes = MAX_RAW_IMAGE_BYTES,
    maxSvgBytes = MAX_SVG_BYTES,
    allowSvg = true,
  } = {}
) => {
  if (!file) {
    throw new Error('No image file selected.');
  }

  const mime = (file.type || '').toLowerCase();
  const ext = getFileExtension(file.name || '');

  const isAllowedMime = mime && ALLOWED_IMAGE_TYPES.includes(mime);
  const isAllowedExt = ext && ALLOWED_IMAGE_EXTENSIONS.includes(ext);

  if (!isAllowedMime && !isAllowedExt) {
    throw new Error(
      'Unsupported file type. Please select a PNG, JPG, WebP, or SVG image.'
    );
  }

  const isSvg = mime === 'image/svg+xml' || ext === '.svg';
  if (isSvg && !allowSvg) {
    throw new Error('SVG files are not supported for this image slot. Use PNG, JPG, or WebP.');
  }

  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }

  if (isSvg && file.size > maxSvgBytes) {
    throw new Error(
      `SVG image (${formatBytesLabel(file.size)}) exceeds the ${formatBytesLabel(maxSvgBytes)} limit.`
    );
  }

  if (file.size > maxRawBytes) {
    throw new Error(
      `Selected image (${formatBytesLabel(file.size)}) exceeds the ${formatBytesLabel(maxRawBytes)} maximum file size.`
    );
  }
};

const loadImageElement = (file) => {
  return new Promise((resolve, reject) => {
    const canUseObjectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

    if (canUseObjectUrl) {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not decode image. Please select a valid PNG, JPG, or WebP file.'));
      };
      img.src = objectUrl;
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error('Could not decode image. Please select a valid PNG, JPG, or WebP file.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
};

const canvasToBlob = (canvas, mimeType, quality) => {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
};

const encodeWithFallbackFormat = async (canvas, quality) => {
  const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
  if (webpBlob && webpBlob.type === 'image/webp') {
    return { blob: webpBlob, mimeType: 'image/webp', ext: '.webp' };
  }
  const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
  if (jpegBlob) {
    return { blob: jpegBlob, mimeType: 'image/jpeg', ext: '.jpg' };
  }
  throw new Error('Browser could not compress image. Please try another file.');
};

/**
 * Crops, resizes, and compresses an image into a compact WebP/JPEG File ready for multipart upload.
 * Never returns Base64 Data URLs.
 */
export const optimizeImageForUpload = async (
  file,
  {
    targetWidth = 1280,
    aspectRatio = 16 / 9,
    quality = 0.84,
    maxBytes = 350 * 1024,
    maxUploadBytes = MAX_UPLOAD_IMAGE_BYTES,
  } = {}
) => {
  validateImageFile(file);

  const mime = (file.type || '').toLowerCase();
  const ext = getFileExtension(file.name || '');
  if (mime === 'image/svg+xml' || ext === '.svg') {
    return {
      file,
      width: null,
      height: null,
      originalSize: file.size,
      compressedSize: file.size,
      mimeType: 'image/svg+xml',
    };
  }

  const img = await loadImageElement(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  if (!srcW || !srcH) {
    throw new Error('Could not read image dimensions. Please select a valid image.');
  }

  let sx = 0;
  let sy = 0;
  let sWidth = srcW;
  let sHeight = srcH;

  if (aspectRatio) {
    const currentRatio = srcW / srcH;
    if (currentRatio > aspectRatio) {
      sWidth = Math.round(srcH * aspectRatio);
      sx = Math.round((srcW - sWidth) / 2);
    } else if (currentRatio < aspectRatio) {
      sHeight = Math.round(srcW / aspectRatio);
      sy = Math.round((srcH - sHeight) / 2);
    }
  }

  let outWidth = Math.min(targetWidth, sWidth);
  let outHeight = aspectRatio
    ? Math.round(outWidth / aspectRatio)
    : Math.round((outWidth * sHeight) / sWidth);

  const renderCanvas = (w, h) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image compression.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);
    return canvas;
  };

  let canvas = renderCanvas(outWidth, outHeight);
  const qualitySteps = Array.from(
    new Set([quality, 0.76, 0.68, 0.58, 0.48].filter((q) => q <= quality && q >= 0.4))
  );

  let encoded = await encodeWithFallbackFormat(canvas, qualitySteps[0]);
  for (let i = 1; i < qualitySteps.length && encoded.blob.size > maxBytes; i += 1) {
    encoded = await encodeWithFallbackFormat(canvas, qualitySteps[i]);
  }

  // If still above target budget (e.g., complex high-frequency noise), scale down dimensions once
  if (encoded.blob.size > maxBytes && outWidth > 640) {
    outWidth = Math.round(outWidth * 0.75);
    outHeight = aspectRatio
      ? Math.round(outWidth / aspectRatio)
      : Math.round((outWidth * sHeight) / sWidth);
    canvas = renderCanvas(outWidth, outHeight);
    encoded = await encodeWithFallbackFormat(canvas, 0.72);
  }

  if (encoded.blob.size > maxUploadBytes) {
    throw new Error(
      `Compressed image (${formatBytesLabel(encoded.blob.size)}) still exceeds the ${formatBytesLabel(maxUploadBytes)} upload limit. Please select a smaller image.`
    );
  }

  const baseName = (file.name || 'image').replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_') || 'image';
  const compressedFile = new File([encoded.blob], `${baseName}${encoded.ext}`, {
    type: encoded.mimeType,
    lastModified: Date.now(),
  });

  return {
    file: compressedFile,
    width: outWidth,
    height: outHeight,
    originalSize: file.size,
    compressedSize: compressedFile.size,
    mimeType: encoded.mimeType,
  };
};

export const containsBase64Image = (value) => {
  if (!value || typeof value !== 'string') return false;
  return /data:image\/[a-z0-9.+-]+;base64,/i.test(value) || /^data:image\//i.test(value.trim());
};
