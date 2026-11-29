export const FALLBACK_BLOG_IMAGES = [
  '/images/about-philosophy.jpg',
  '/images/about-hero.jpg',
  '/images/gallery/operation-floor.jpg',
  '/images/gallery/training-batch.jpg',
  '/images/gallery/operation-hub.jpg',
  '/images/gallery/training-session.jpg',
];

/**
 * Resolve a valid featured image URL for a blog article.
 * Replaces missing, legacy `/storage/blogs/...`, or local `file:///` paths
 * with deterministic local images that are guaranteed to load.
 */
export const resolveArticleImage = (article, fallbackIndex = 0) => {
  const raw =
    article?.featuredImageUrl || article?.imageUrl || article?.image || '';
  const trimmed = String(raw).trim();

  const isInvalidOrMissing =
    !trimmed ||
    trimmed.startsWith('/storage/blogs/') ||
    trimmed.startsWith('file:///') ||
    /^[a-zA-Z]:\\/.test(trimmed);

  if (!isInvalidOrMissing) {
    return trimmed;
  }

  const seedStr = String(
    article?.id || article?.articleId || article?.slug || fallbackIndex
  );
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_BLOG_IMAGES[hash % FALLBACK_BLOG_IMAGES.length];
};

/**
 * Sanitize and clean HTML article body so embedded images render cleanly
 * without broken `file:///` references, raw code, or empty spacer blocks.
 */
export const sanitizeAndFormatArticleHtml = (rawHtml) => {
  if (!rawHtml) return '';
  let html = String(rawHtml);

  // Strip dangerous tags and inline event handlers
  html = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '');

  // Remove broken local file:/// or Windows-path <img> tags
  html = html.replace(
    /<img[^>]*\ssrc\s*=\s*(['"])(?:file:\/\/\/|[a-zA-Z]:\\)[^'"]*\1[^>]*>/gi,
    ''
  );

  // Remove empty spacer paragraphs (<p>&nbsp;</p>, <p><br></p>, <p><strong>   </strong></p>)
  html = html
    .replace(
      /<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>|<strong[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/strong>)*<\/p>/gi,
      ''
    )
    .replace(/(<br\s*\/?>\s*){3,}/gi, '<br />');

  return html.trim();
};
