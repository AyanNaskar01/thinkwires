export const LOCAL_BLOG_FALLBACK = '/images/about-philosophy.jpg';

export const CARD_BLOG_IMAGES = {
  'card-1':
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  'card-2':
    'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80',
  'card-3':
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
  'card-4':
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
  'card-5':
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
  'card-6':
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
};

export const FALLBACK_BLOG_IMAGES = [
  CARD_BLOG_IMAGES['card-1'],
  CARD_BLOG_IMAGES['card-2'],
  CARD_BLOG_IMAGES['card-3'],
  CARD_BLOG_IMAGES['card-4'],
  CARD_BLOG_IMAGES['card-5'],
  CARD_BLOG_IMAGES['card-6'],
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
];

/**
 * Resolve a valid topic-related featured image URL for a blog article.
 * Replaces missing, legacy `/storage/blogs/...`, or local `file:///` paths
 * with deterministic tech/market report images (never gallery photos).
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

  if (article?.id && CARD_BLOG_IMAGES[article.id]) {
    return CARD_BLOG_IMAGES[article.id];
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
