import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { HelmetProvider } from 'react-helmet-async';
import { renderWithProviders, createTestStore } from '../test-utils';
import BlogManager from '../../admin/BlogManager';
import { adminApi } from '../../admin/adminService';
import * as imageCompression from '../../utils/imageCompression';
import {
  validateImageFile,
  containsBase64Image,
  optimizeImageForUpload,
} from '../../utils/imageCompression';
import App from '../../App';

const mockShowToast = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useOutletContext: () => ({
      showToast: mockShowToast,
      activeRole: 'cms_admin',
    }),
  };
});

describe('BlogManager Image Validation, Compression, Separate Upload & Mobile/Desktop Publish', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockShowToast.mockReset();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('imageCompression utility', () => {
    it('rejects unsupported file types with a meaningful message', () => {
      const pdfFile = new File(['%PDF-1.4'], 'document.pdf', {
        type: 'application/pdf',
      });
      expect(() => validateImageFile(pdfFile)).toThrow(/Unsupported file type/i);
    });

    it('rejects oversized raw image files exceeding 15 MB', () => {
      const bigFile = new File(['x'], 'huge-raw.png', { type: 'image/png' });
      Object.defineProperty(bigFile, 'size', { value: 16 * 1024 * 1024 });
      expect(() => validateImageFile(bigFile)).toThrow(/maximum file size/i);
    });

    it('detects Base64 image data URIs accurately', () => {
      expect(
        containsBase64Image('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==')
      ).toBe(true);
      expect(
        containsBase64Image('![img](data:image/jpeg;base64,/9j/4AAQSkZJRg==)')
      ).toBe(true);
      expect(
        containsBase64Image('https://cdn.example.com/uploads/cms/cover.webp')
      ).toBe(false);
      expect(containsBase64Image('/uploads/cms/cover.webp')).toBe(false);
    });

    it('compresses raster images via canvas.toBlob into a compact WebP/JPEG File', async () => {
      const origCreateObjUrl = URL.createObjectURL;
      const origRevokeObjUrl = URL.revokeObjectURL;
      URL.createObjectURL = vi.fn(() => 'blob:mock-cover-url');
      URL.revokeObjectURL = vi.fn();

      const OrigImage = globalThis.Image;
      globalThis.Image = class MockImage {
        constructor() {
          this.naturalWidth = 2560;
          this.naturalHeight = 1440;
          setTimeout(() => {
            if (this.onload) this.onload();
          }, 0);
        }
      };

      const mockToBlob = vi.fn((cb, mimeType) => {
        const blob = new Blob([new Uint8Array(45_000)], {
          type: mimeType || 'image/webp',
        });
        cb(blob);
      });
      const mockGetContext = vi.fn(() => ({
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
        drawImage: vi.fn(),
      }));
      const origCreateElement = document.createElement.bind(document);
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return {
            width: 0,
            height: 0,
            getContext: mockGetContext,
            toBlob: mockToBlob,
          };
        }
        return origCreateElement(tag);
      });

      const largePng = new File([new Uint8Array(3_200_000)], 'large-banner.png', {
        type: 'image/png',
      });

      try {
        const result = await optimizeImageForUpload(largePng, {
          targetWidth: 1280,
          aspectRatio: 16 / 9,
          maxBytes: 350 * 1024,
        });

        expect(result.file).toBeInstanceOf(File);
        expect(result.mimeType).toBe('image/webp');
        expect(result.compressedSize).toBeLessThan(result.originalSize);
        expect(result.width).toBe(1280);
        expect(result.height).toBe(720);
      } finally {
        URL.createObjectURL = origCreateObjUrl;
        URL.revokeObjectURL = origRevokeObjUrl;
        globalThis.Image = OrigImage;
      }
    });
  });

  describe('BlogManager Publish Flow (Desktop & Mobile)', () => {
    const runPublishWithLargeCoverFlow = async (viewportWidth) => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: viewportWidth,
      });
      window.dispatchEvent(new Event('resize'));

      vi.spyOn(adminApi, 'getCmsArticles').mockResolvedValue({
        success: true,
        articles: [],
      });

      const compressedCoverFile = new File(
        [new Uint8Array(92 * 1024)],
        'bulletin-cover.webp',
        { type: 'image/webp' }
      );

      vi.spyOn(imageCompression, 'optimizeImageForUpload').mockResolvedValueOnce({
        file: compressedCoverFile,
        width: 1280,
        height: 720,
        originalSize: 3_400_000,
        compressedSize: compressedCoverFile.size,
        mimeType: 'image/webp',
      });

      const uploadSpy = vi
        .spyOn(adminApi, 'uploadCmsImage')
        .mockResolvedValueOnce({
          success: true,
          url: 'https://demo.supabase.co/storage/v1/object/public/cms/cover-123.webp',
        });

      const createSpy = vi
        .spyOn(adminApi, 'createCmsArticle')
        .mockResolvedValueOnce({
          success: true,
          article: {
            id: 'art_999',
            title: 'November 2026 Technology Bulletin',
            featuredImageUrl:
              'https://demo.supabase.co/storage/v1/object/public/cms/cover-123.webp',
          },
        });

      const { container } = renderWithProviders(<BlogManager />);

      // Open New Article modal
      const newBtn = await screen.findByRole('button', { name: /New Article/i });
      fireEvent.click(newBtn);

      // Select a large 3.4 MB PNG cover image
      const largeCoverInputFile = new File(
        [new Uint8Array(100)],
        'technology-bulletin.png',
        { type: 'image/png' }
      );
      Object.defineProperty(largeCoverInputFile, 'size', { value: 3_400_000 });

      const fileInputs = container.querySelectorAll('input[type="file"]');
      const coverInput = fileInputs[0];
      fireEvent.change(coverInput, { target: { files: [largeCoverInputFile] } });

      await waitFor(() => {
        expect(uploadSpy).toHaveBeenCalledTimes(1);
        expect(uploadSpy).toHaveBeenCalledWith(compressedCoverFile, 'cover');
      });

      expect(
        await screen.findByText(/Cover Ready \(16:9/i)
      ).toBeInTheDocument();

      // Fill required fields
      fireEvent.change(
        screen.getByPlaceholderText(/Enter article headline/i),
        { target: { value: 'November 2026 Technology Bulletin' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText(/1-2 sentence overview/i),
        { target: { value: 'AI, Cloud & Cybersecurity landscape in 2026.' } }
      );
      fireEvent.change(
        screen.getByPlaceholderText(/Enter full article text/i),
        { target: { value: '<p>Enterprise cloud delivery architecture overview.</p>' } }
      );

      // Submit article
      const publishBtn = screen.getByRole('button', { name: /Publish Article/i });
      fireEvent.click(publishBtn);

      await waitFor(() => {
        expect(createSpy).toHaveBeenCalledTimes(1);
      });

      const sentPayload = createSpy.mock.calls[0][0];
      expect(sentPayload.featuredImageUrl).toBe(
        'https://demo.supabase.co/storage/v1/object/public/cms/cover-123.webp'
      );
      expect(containsBase64Image(JSON.stringify(sentPayload))).toBe(false);
    };

    it('compresses, uploads cover separately, and publishes cleanly on Desktop (1280px)', async () => {
      await runPublishWithLargeCoverFlow(1280);
    });

    it('compresses, uploads cover separately, and publishes cleanly on Mobile (393px)', async () => {
      await runPublishWithLargeCoverFlow(393);
    });

    it('shows meaningful error message when article API returns 413 or 401', async () => {
      vi.spyOn(adminApi, 'getCmsArticles').mockResolvedValue({
        success: true,
        articles: [],
      });
      vi.spyOn(adminApi, 'createCmsArticle').mockRejectedValueOnce(
        new Error(
          'Payload or image is too large (HTTP 413). Please upload a smaller or compressed image.'
        )
      );

      renderWithProviders(<BlogManager />);

      fireEvent.click(await screen.findByRole('button', { name: /New Article/i }));
      fireEvent.change(screen.getByPlaceholderText(/Enter article headline/i), {
        target: { value: 'Test Article' },
      });
      fireEvent.change(screen.getByPlaceholderText(/1-2 sentence overview/i), {
        target: { value: 'Summary' },
      });
      fireEvent.change(screen.getByPlaceholderText(/Enter full article text/i), {
        target: { value: 'Body content' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Publish Article/i }));

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(/HTTP 413/i);
      expect(alert).not.toHaveTextContent(/^request entity too large$/i);
    });
  });

  describe('Auth 401 Prevention on Admin Routes', () => {
    it('does not call candidate /api/auth/me when loading /admin/cms/blog', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: false,
        status: 401,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ authenticated: false }),
      });

      window.history.pushState({}, '', '/admin/cms/blog');
      const store = createTestStore();
      render(
        <Provider store={store}>
          <HelmetProvider>
            <App />
          </HelmetProvider>
        </Provider>
      );

      // Give effects a tick to execute
      await waitFor(() => {
        expect(store.getState().auth.isInitializing).toBe(false);
      });

      const authMeCalls = fetchSpy.mock.calls.filter(([url]) =>
        String(url).includes('/api/auth/me')
      );
      expect(authMeCalls).toHaveLength(0);
    });
  });
});
