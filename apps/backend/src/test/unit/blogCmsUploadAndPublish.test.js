import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../app.js';
import { getAdminAuthCookie } from '../test-helper.js';
import { StorageService } from '../../utils/storage.adapter.js';
import articlesStore from '../../utils/articlesStore.js';

// Minimal valid magic-byte buffers for PNG, JPEG, WebP
const PNG_HEADER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const WEBP_HEADER = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
  0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20,
]);
const JPEG_HEADER = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

describe('CMS Blog Image Upload & Article Publishing (413 Remediation)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const cmsAdminCookie = getAdminAuthCookie({
    id: 'cms-admin-01',
    email: 'cms@thinkwires.com',
    name: 'CMS Editor',
    role: 'cms_admin',
  });

  const hrAdminCookie = getAdminAuthCookie({
    id: 'hr-admin-01',
    email: 'hr@thinkwires.com',
    name: 'HR Admin',
    role: 'admin',
  });

  describe('POST /api/admin/cms/upload', () => {
    it('returns 401 when unauthenticated', async () => {
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .attach('image', WEBP_HEADER, { filename: 'cover.webp', contentType: 'image/webp' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 403 for non-CMS admin role', async () => {
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', hrAdminCookie)
        .attach('image', WEBP_HEADER, { filename: 'cover.webp', contentType: 'image/webp' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('uploads a valid compressed WebP cover image and returns its stored URL', async () => {
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .field('kind', 'cover')
        .attach('image', WEBP_HEADER, { filename: 'cover-banner.webp', contentType: 'image/webp' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.url).toMatch(/^\/uploads\/cms\/cms-cover-.*\.webp$/);
      expect(res.body.mimeType).toBe('image/webp');
      expect(res.body.sizeBytes).toBe(WEBP_HEADER.length);
    });

    it('uploads a valid PNG/JPEG image and serves it via /uploads/cms/:filename', async () => {
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .field('kind', 'cover')
        .attach('image', JPEG_HEADER, { filename: 'photo.jpg', contentType: 'image/jpeg' });

      expect(res.status).toBe(201);
      expect(res.body.url).toMatch(/^\/uploads\/cms\/cms-cover-.*\.jpg$/);

      const getRes = await request(app).get(res.body.url);
      expect(getRes.status).toBe(200);
    });

    it('rejects files with spoofed magic bytes', async () => {
      const fakePng = Buffer.from('NOT_A_REAL_PNG_FILE_CONTENT');
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .attach('image', fakePng, { filename: 'spoof.png', contentType: 'image/png' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('ERR_INVALID_MAGIC_BYTES');
    });

    it('rejects SVG containing unsafe script payloads', async () => {
      const maliciousSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .attach('image', maliciousSvg, { filename: 'evil.svg', contentType: 'image/svg+xml' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('ERR_UNSAFE_SVG');
    });

    it('rejects images larger than 5 MB with HTTP 413 and descriptive JSON error', async () => {
      const oversized = Buffer.concat([PNG_HEADER, Buffer.alloc(5 * 1024 * 1024 + 64)]);
      const res = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .attach('image', oversized, { filename: 'huge.png', contentType: 'image/png' });

      expect(res.status).toBe(413);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('LIMIT_FILE_SIZE');
      expect(res.body.error).toContain('5 MB');
    });
  });

  describe('Supabase Storage Driver Support', () => {
    it('uploads to Supabase Storage REST API and returns public URL', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
      });

      const storage = new StorageService({
        driver: 'supabase',
        supabaseUrl: 'https://demo.supabase.co',
        supabaseServiceKey: 'service-role-secret',
        bucket: 'cms-assets',
      });

      const url = await storage.saveFile(WEBP_HEADER, 'hero.webp', 'image/webp', 'cms');

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const [endpoint, init] = fetchSpy.mock.calls[0];
      expect(endpoint).toBe('https://demo.supabase.co/storage/v1/object/cms-assets/cms/hero.webp');
      expect(init.method).toBe('POST');
      expect(init.headers['Content-Type']).toBe('image/webp');
      expect(url).toBe('https://demo.supabase.co/storage/v1/object/public/cms-assets/cms/hero.webp');
    });
  });

  describe('POST /api/admin/cms/articles Payload & Base64 Guardrails', () => {
    it('rejects Base64 Data URLs in featuredImageUrl', async () => {
      const res = await request(app)
        .post('/api/admin/cms/articles')
        .set('Cookie', cmsAdminCookie)
        .send({
          title: 'Base64 Cover Rejection Test',
          summary: 'Summary text',
          body: 'Article body text',
          featuredImageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Base64');
    });

    it('rejects Base64 Data URLs embedded in article body', async () => {
      const res = await request(app)
        .post('/api/admin/cms/articles')
        .set('Cookie', cmsAdminCookie)
        .send({
          title: 'Base64 Body Rejection Test',
          summary: 'Summary text',
          body: 'Paragraph 1\n\n![chart](data:image/jpeg;base64,/9j/4AAQSkZJRg==)',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Base64');
    });

    it('returns a meaningful 413 JSON error when JSON body exceeds the 1 MB server limit', async () => {
      const hugeText = 'x'.repeat(1.1 * 1024 * 1024);
      const res = await request(app)
        .post('/api/admin/cms/articles')
        .set('Cookie', cmsAdminCookie)
        .send({
          title: 'Oversized JSON Test',
          summary: 'Summary text',
          body: hugeText,
        });

      expect(res.status).toBe(413);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('1 MB');
      expect(res.body.error).not.toBe('request entity too large');
    });

    it('publishes an article with an uploaded cover image URL and cleans HTML safely', async () => {
      const uploadRes = await request(app)
        .post('/api/admin/cms/upload')
        .set('Cookie', cmsAdminCookie)
        .field('kind', 'cover')
        .attach('image', WEBP_HEADER, { filename: 'bulletin.webp', contentType: 'image/webp' });

      expect(uploadRes.status).toBe(201);
      const slug = `november-bulletin-${Date.now()}`;

      const createRes = await request(app)
        .post('/api/admin/cms/articles')
        .set('Cookie', cmsAdminCookie)
        .send({
          title: 'November 2026 Technology Bulletin: AI, Cloud & Cybersecurity',
          slug,
          summary: 'Key trends shaping global engineering centers.',
          body: '<p>&nbsp;</p><p>Core insights on AI infrastructure.</p><script>alert(1)</script>',
          featuredImageUrl: uploadRes.body.url,
          category: 'Tech & AI',
          featured: true,
          status: 'published',
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);
      expect(createRes.body.article.featuredImageUrl).toBe(uploadRes.body.url);
      expect(createRes.body.article.body).toContain('Core insights on AI infrastructure.');
      expect(createRes.body.article.body).not.toContain('<script>');
      expect(createRes.body.article.body).not.toContain('&nbsp;');

      // Cleanup created test article
      await articlesStore.deleteArticle(slug);
    });
  });
});
