import React, { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminApi } from './adminService';
import {
  optimizeImageForUpload,
  containsBase64Image,
  formatBytesLabel,
} from '../utils/imageCompression';
import {
  EditIcon,
  EyeIcon,
  TrashIcon,
  CloseIcon,
  AlertCircleIcon,
} from './AdminIcons';

// Lucide-style SVG icons (clean, no emojis)
const UploadCloudIcon = ({ size = 20, color = 'currentColor', style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <polyline points="16 16 12 12 8 16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    <polyline points="16 16 12 12 8 16" />
  </svg>
);

const CheckIcon = ({ size = 16, color = 'currentColor', style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ExternalLinkIcon = ({ size = 13, color = 'currentColor', style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const StarBadgeIcon = ({ size = 13, color = '#2563EB', fill = 'none' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

// Helper to render article body paragraphs and markdown images in preview modal
const renderArticleContent = (content) => {
  if (!content) return null;
  const blocks = String(content)
    .split(/\n\n+/)
    .filter((p) => p.trim() !== '');

  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) {
      const [, alt, src] = imgMatch;
      return (
        <figure
          key={idx}
          style={{
            margin: '1.25rem 0',
            textAlign: 'center',
            backgroundColor: '#F8FAFC',
            padding: '0.5rem',
            borderRadius: '8px',
          }}
        >
          <img
            src={src}
            alt={alt || 'Article visual'}
            style={{
              maxWidth: '100%',
              borderRadius: '6px',
              border: '1px solid #E2E8F0',
              maxHeight: '360px',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto',
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          {alt && (
            <figcaption
              style={{
                fontSize: '0.75rem',
                color: '#64748B',
                marginTop: '0.35rem',
                fontStyle: 'italic',
              }}
            >
              {alt}
            </figcaption>
          )}
        </figure>
      );
    }
    return (
      <p
        key={idx}
        style={{
          lineHeight: '1.7',
          fontSize: '0.9rem',
          color: '#172033',
          marginBottom: '0.85rem',
          whiteSpace: 'pre-line',
        }}
      >
        {block}
      </p>
    );
  });
};

const STANDARD_CATEGORIES = [
  'Tech & AI',
  'Industry Insights',
  'Hiring & Talent',
  'Global Delivery',
  'General',
];

const MAX_SUMMARY_CHARS = 2000;
const MAX_BODY_LINES = 2000;

const countLines = (text = '') => {
  if (!text) return 0;
  return String(text).split(/\r?\n/).length;
};

const clampToMaxLines = (text = '', maxLines = MAX_BODY_LINES) => {
  const lines = String(text).split(/\r?\n/);
  if (lines.length <= maxLines) return text;
  return lines.slice(0, maxLines).join('\n');
};

const BlogManager = () => {
  const { showToast, activeRole } = useOutletContext();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewArticle, setPreviewArticle] = useState(null);
  const [editingArticle, setEditingArticle] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    summary: '',
    body: '',
    authorName: 'Biswarupa Swain',
    authorRole: 'Chief Technology Advisor',
    authorAvatar: '',
    category: 'Industry Insights',
    featuredImageUrl: '',
    tags: 'Tech, Strategy, Insights',
    featured: false,
    status: 'published',
  });

  const [customCategoryActive, setCustomCategoryActive] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Image Upload File References & Upload Mode States
  const featuredFileInputRef = useRef(null);
  const authorFileInputRef = useRef(null);
  const bodyImageFileInputRef = useRef(null);
  const modalBodyRef = useRef(null);

  const [featuredInputMode, setFeaturedInputMode] = useState('file'); // 'file' | 'url'
  const [authorInputMode, setAuthorInputMode] = useState('file'); // 'file' | 'url'
  const [isDraggingFeatured, setIsDraggingFeatured] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingAuthor, setUploadingAuthor] = useState(false);
  const [uploadingBodyImage, setUploadingBodyImage] = useState(false);
  const [coverMeta, setCoverMeta] = useState(null);

  const reportModalError = (message) => {
    setFormError(message);
    if (modalBodyRef.current && typeof modalBodyRef.current.scrollTo === 'function') {
      modalBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const processAndUploadCoverImage = async (file) => {
    if (!file) return;
    setFormError('');
    setUploadingCover(true);
    try {
      const optimized = await optimizeImageForUpload(file, {
        targetWidth: 1280,
        aspectRatio: 16 / 9,
        quality: 0.84,
        maxBytes: 350 * 1024,
      });
      const uploadRes = await adminApi.uploadCmsImage(optimized.file, 'cover');
      const uploadedUrl = uploadRes?.url;
      if (!uploadedUrl) {
        throw new Error('Image upload succeeded but no public URL was returned.');
      }
      setFormData((prev) => ({ ...prev, featuredImageUrl: uploadedUrl }));
      setCoverMeta({
        originalSize: optimized.originalSize,
        compressedSize: optimized.compressedSize,
      });
      showToast(
        `Cover image compressed (${formatBytesLabel(optimized.originalSize)} → ${formatBytesLabel(optimized.compressedSize)}) and uploaded.`
      );
    } catch (err) {
      const msg = err.message || 'Could not process or upload cover image.';
      reportModalError(msg);
      showToast(msg);
    } finally {
      setUploadingCover(false);
    }
  };

  // 16:9 Banner Image Handler (Validate -> Compress -> Upload to Storage -> Save URL)
  const handleFeaturedFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processAndUploadCoverImage(file);
  };

  const handleFeaturedDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFeatured(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processAndUploadCoverImage(file);
  };

  // 1:1 Author Avatar Handler (Validate -> Compress -> Upload to Storage -> Save URL)
  const handleAuthorFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError('');
    setUploadingAuthor(true);
    try {
      const optimized = await optimizeImageForUpload(file, {
        targetWidth: 400,
        aspectRatio: 1 / 1,
        quality: 0.84,
        maxBytes: 120 * 1024,
      });
      const uploadRes = await adminApi.uploadCmsImage(optimized.file, 'author');
      const uploadedUrl = uploadRes?.url;
      if (!uploadedUrl) {
        throw new Error('Author image upload succeeded but no URL was returned.');
      }
      setFormData((prev) => ({ ...prev, authorAvatar: uploadedUrl }));
      showToast(`Author photo compressed and uploaded (${formatBytesLabel(optimized.compressedSize)}).`);
    } catch (err) {
      const msg = err.message || 'Could not process or upload author photo.';
      reportModalError(msg);
      showToast(msg);
    } finally {
      setUploadingAuthor(false);
    }
  };

  // Inline Body Image Handler (Preserves natural aspect ratio, max width 1200, uploaded as URL)
  const handleBodyImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError('');
    setUploadingBodyImage(true);
    try {
      const optimized = await optimizeImageForUpload(file, {
        targetWidth: 1200,
        aspectRatio: null,
        quality: 0.84,
        maxBytes: 450 * 1024,
      });
      const uploadRes = await adminApi.uploadCmsImage(optimized.file, 'inline');
      const uploadedUrl = uploadRes?.url;
      if (!uploadedUrl) {
        throw new Error('Inline image upload succeeded but no URL was returned.');
      }
      const defaultCaption = file.name.replace(/\.[^/.]+$/, '');
      const caption =
        window.prompt('Enter Image Caption (optional):', defaultCaption) ||
        defaultCaption ||
        'Article Visual';
      const mdImage = `\n\n![${caption}](${uploadedUrl})\n\n`;
      setFormData((prev) => ({
        ...prev,
        body: (prev.body || '') + mdImage,
      }));
      showToast(`Image '${file.name}' uploaded and inserted into article content.`);
    } catch (err) {
      const msg = err.message || 'Could not process or upload body image.';
      reportModalError(msg);
      showToast(msg);
    } finally {
      setUploadingBodyImage(false);
    }
  };

  const handleInsertBodyImageUrl = () => {
    const url = window.prompt('Enter Image URL:');
    if (!url) return;
    const caption =
      window.prompt('Enter Image Caption (optional):') || 'Article Visual';
    const mdImage = `\n\n![${caption}](${url})\n\n`;
    setFormData((prev) => ({
      ...prev,
      body: (prev.body || '') + mdImage,
    }));
  };

  const fetchArticles = () => {
    setLoading(true);
    adminApi
      .getCmsArticles({ search, status: statusFilter })
      .then((res) => {
        setArticles(res.articles || []);
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        showToast(`Failed to load articles: ${err.message}`);
      });
  };

  useEffect(() => {
    let isMounted = true;
    adminApi
      .getCmsArticles({ search, status: statusFilter })
      .then((res) => {
        if (isMounted) {
          setArticles(res.articles || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setLoading(false);
          showToast(`Failed to load articles: ${err.message}`);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [search, statusFilter, showToast]);

  const openAddModal = () => {
    if (activeRole === 'viewer') {
      showToast('Viewer accounts cannot author blog articles.');
      return;
    }
    setEditingArticle(null);
    setFormData({
      title: '',
      slug: '',
      summary: '',
      body: '',
      authorName: 'Biswarupa Swain',
      authorRole: 'Chief Technology Advisor',
      authorAvatar: '',
      category: 'Industry Insights',
      featuredImageUrl: '',
      tags: 'Tech, Strategy, Insights',
      featured: false,
      status: 'published',
    });
    setCustomCategoryActive(false);
    setFeaturedInputMode('file');
    setAuthorInputMode('file');
    setCoverMeta(null);
    setFormError('');
    setSubmitting(false);
    setEditorOpen(true);
  };

  const openEditModal = (art) => {
    if (activeRole === 'viewer') {
      showToast('Viewer accounts cannot edit articles.');
      return;
    }
    setEditingArticle(art);
    const cat = art.category || 'Industry Insights';
    const isCustom = !STANDARD_CATEGORIES.includes(cat);
    setCustomCategoryActive(isCustom);

    setFormData({
      title: art.title || '',
      slug: art.slug || '',
      summary: art.summary || art.excerpt || '',
      body: art.body || art.content || '',
      authorName: art.author?.name || 'Thinkwires Team',
      authorRole: art.author?.role || 'Staff Contributor',
      authorAvatar:
        art.author?.avatar || art.author?.imageUrl || art.authorAvatar || '',
      category: cat,
      featuredImageUrl: art.featuredImageUrl || art.imageUrl || '',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : art.tags || '',
      featured: Boolean(art.featured),
      status: art.status || 'published',
    });
    setFeaturedInputMode('file');
    setAuthorInputMode('file');
    setCoverMeta(null);
    setFormError('');
    setSubmitting(false);
    setEditorOpen(true);
  };

  const handleTogglePublish = (id) => {
    if (activeRole === 'viewer') {
      showToast('Viewer accounts cannot change article status.');
      return;
    }
    adminApi
      .togglePublishCmsArticle(id)
      .then((res) => {
        showToast(`Article status changed to ${res.status}`);
        fetchArticles();
      })
      .catch((err) => showToast(`Status change failed: ${err.message}`));
  };

  const handleToggleFeatured = async (art) => {
    if (activeRole === 'viewer') {
      showToast('Viewer accounts cannot change featured status.');
      return;
    }
    const newFeatured = !art.featured;
    try {
      await adminApi.updateCmsArticle(art.id || art._id, {
        featured: newFeatured,
      });
      showToast(
        newFeatured
          ? `Article '${art.title}' marked as Featured.`
          : `Featured status removed from '${art.title}'.`
      );
      fetchArticles();
    } catch (err) {
      showToast(`Failed to update featured status: ${err.message}`);
    }
  };

  const handleBodyChange = (nextBody) => {
    const lineCount = countLines(nextBody);
    if (lineCount > MAX_BODY_LINES) {
      setFormData((prev) => ({
        ...prev,
        body: clampToMaxLines(nextBody, MAX_BODY_LINES),
      }));
      showToast?.(`Full Article Content is limited to ${MAX_BODY_LINES.toLocaleString()} lines.`);
      return;
    }
    setFormData((prev) => ({ ...prev, body: nextBody }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    if (uploadingCover || uploadingAuthor || uploadingBodyImage) {
      reportModalError('Please wait for the image upload to finish before publishing.');
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.summary.trim() ||
      !formData.body.trim()
    ) {
      reportModalError('Please enter article Title, Short Summary, and Full Article Content.');
      return;
    }
    if (countLines(formData.body) > MAX_BODY_LINES) {
      setFormError(`Full Article Content cannot exceed ${MAX_BODY_LINES.toLocaleString()} lines.`);
      return;
    }

    if (containsBase64Image(formData.featuredImageUrl)) {
      reportModalError(
        'Cover image cannot be embedded as Base64 data. Please upload the image file or enter a public image URL.'
      );
      return;
    }

    if (containsBase64Image(formData.authorAvatar)) {
      reportModalError(
        'Author photo cannot be embedded as Base64 data. Please upload the image file or enter a public image URL.'
      );
      return;
    }

    if (containsBase64Image(formData.body)) {
      reportModalError(
        'Inline Base64 images cannot be embedded in article content. Please insert images via the image uploader or URL.'
      );
      return;
    }

    setFormError('');
    setSubmitting(true);

    const resolvedInitials = formData.authorName
      ? formData.authorName
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'TW';

    const payload = {
      ...formData,
      author: {
        name: formData.authorName,
        role: formData.authorRole,
        avatar: formData.authorAvatar,
        initials: resolvedInitials,
      },
      authorAvatar: formData.authorAvatar,
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const requestPromise = editingArticle
      ? adminApi.updateCmsArticle(editingArticle.id || editingArticle._id, payload)
      : adminApi.createCmsArticle(payload);

    requestPromise
      .then(() => {
        showToast(
          editingArticle
            ? `Article '${formData.title}' updated successfully.`
            : `Article '${formData.title}' created successfully.`
        );
        setEditorOpen(false);
        fetchArticles();
      })
      .catch((err) => {
        reportModalError(err.message || 'Failed to save article. Please try again.');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const handleDelete = (id) => {
    if (activeRole === 'viewer') {
      showToast('Viewer accounts cannot delete articles.');
      return;
    }
    adminApi
      .deleteCmsArticle(id)
      .then(() => {
        showToast('Article deleted.');
        setDeleteConfirmId(null);
        fetchArticles();
      })
      .catch((err) => showToast(`Delete failed: ${err.message}`));
  };

  return (
    <div>
      <div className="tw-view-header">
        <div className="tw-view-title-group">
          <h1>Blog & Articles Management</h1>
          <p className="tw-view-subtitle">
            Create, edit, and publish blogs, research reports, and industry insights for the Thinkwires website.
          </p>
        </div>

        <button className="tw-btn-primary" onClick={openAddModal}>
          <EditIcon size={15} />
          <span>New Article</span>
        </button>
      </div>

      <div className="tw-table-container">
        <div className="tw-table-toolbar">
          <div className="tw-table-filters">
            <input
              type="text"
              className="tw-filter-input"
              placeholder="Search by title, summary, or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '260px' }}
            />

            <select
              className="tw-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
            Total Articles: <strong>{articles.length}</strong>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="tw-table">
            <thead>
              <tr>
                <th>Article Title & Link</th>
                <th>Author</th>
                <th>Category</th>
                <th>Featured</th>
                <th>Status</th>
                <th>Views</th>
                <th>Published</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: 'center',
                      padding: '2rem',
                      color: '#64748B',
                    }}
                  >
                    Loading articles...
                  </td>
                </tr>
              ) : articles.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: 'center',
                      padding: '2.5rem',
                      color: '#64748B',
                    }}
                  >
                    No articles found. Click "New Article" to create your first blog.
                  </td>
                </tr>
              ) : (
                articles.map((art) => (
                  <tr key={art.id || art._id}>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                        }}
                      >
                        {art.featuredImageUrl && (
                          <img
                            src={art.featuredImageUrl}
                            alt=""
                            style={{
                              width: '44px',
                              height: '28px',
                              borderRadius: '4px',
                              objectFit: 'cover',
                              border: '1px solid #E2E8F0',
                              flexShrink: 0,
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 600 }}>{art.title}</div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              marginTop: '2px',
                            }}
                          >
                            <a
                              href={`/blog/${art.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: '0.72rem',
                                color: '#2563EB',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                              }}
                            >
                              <span>/blog/{art.slug}</span>
                              <ExternalLinkIcon size={11} color="#2563EB" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        {art.author?.avatar ? (
                          <img
                            src={art.author.avatar}
                            alt={art.author.name}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '1px solid #CBD5E1',
                              flexShrink: 0,
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              backgroundColor: '#E2E8F0',
                              color: '#475569',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.65rem',
                              fontWeight: 600,
                              flexShrink: 0,
                            }}
                          >
                            {art.author?.initials ||
                              (art.author?.name
                                ? art.author.name
                                    .split(' ')
                                    .map((n) => n[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase()
                                : 'TW')}
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '0.82rem' }}>
                            {art.author?.name || 'Staff'}
                          </div>
                          <div
                            style={{
                              fontSize: '0.7rem',
                              color: '#64748B',
                            }}
                          >
                            {art.author?.role || 'Contributor'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="tw-badge available">{art.category}</span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleFeatured(art)}
                        style={{
                          border: art.featured
                            ? '1px solid #93C5FD'
                            : '1px solid #E2E8F0',
                          backgroundColor: art.featured ? '#EFF6FF' : '#F8FAFC',
                          color: art.featured ? '#1D4ED8' : '#64748B',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                        title={
                          art.featured
                            ? 'Click to remove featured status'
                            : 'Click to make this the featured article on top'
                        }
                      >
                        <StarBadgeIcon
                          size={12}
                          color={art.featured ? '#1D4ED8' : '#94A3B8'}
                          fill={art.featured ? '#1D4ED8' : 'none'}
                        />
                        <span>{art.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>
                    <td>
                      <button
                        onClick={() => handleTogglePublish(art.id || art._id)}
                        className={`tw-badge ${art.status.toLowerCase()}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        title="Click to toggle status"
                      >
                        {art.status === 'published' ? 'Live' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <strong>{(art.viewsCount || 0).toLocaleString()}</strong>
                    </td>
                    <td>
                      {art.publishedAt
                        ? new Date(art.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Unpublished'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div
                        className="tw-action-btn-group"
                        style={{ justifyContent: 'flex-end' }}
                      >
                        <button
                          className="tw-action-icon-btn"
                          onClick={() => setPreviewArticle(art)}
                          title="Preview Article"
                        >
                          <EyeIcon size={14} />
                        </button>
                        <button
                          className="tw-action-icon-btn"
                          onClick={() => openEditModal(art)}
                          title="Edit Article"
                        >
                          <EditIcon size={14} />
                        </button>
                        <button
                          className="tw-action-icon-btn delete"
                          onClick={() => setDeleteConfirmId(art.id || art._id)}
                          title="Delete Article"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewArticle && (
        <div className="tw-modal-overlay">
          <div className="tw-modal" style={{ maxWidth: '680px' }}>
            <div className="tw-modal-header">
              <div>
                <span
                  className="tw-badge deployed"
                  style={{ marginBottom: '0.25rem' }}
                >
                  {previewArticle.category} •{' '}
                  {previewArticle.readTime || '4 min read'}
                </span>
                <h2 className="tw-modal-title">{previewArticle.title}</h2>
              </div>
              <button
                className="tw-modal-close-btn"
                onClick={() => setPreviewArticle(null)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="tw-modal-body">
              {previewArticle.featuredImageUrl && (
                <div
                  style={{
                    marginBottom: '1rem',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    aspectRatio: '16/9',
                    backgroundColor: '#F1F5F9',
                  }}
                >
                  <img
                    src={previewArticle.featuredImageUrl}
                    alt={previewArticle.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  marginBottom: '1rem',
                  fontSize: '0.82rem',
                  color: '#64748B',
                }}
              >
                {previewArticle.author?.avatar ? (
                  <img
                    src={previewArticle.author.avatar}
                    alt={previewArticle.author.name}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1px solid #CBD5E1',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#E2E8F0',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '0.72rem',
                    }}
                  >
                    {previewArticle.author?.initials || 'TW'}
                  </div>
                )}
                <div>
                  <strong>By {previewArticle.author?.name || 'Staff'}</strong> •{' '}
                  {previewArticle.author?.role || 'Contributor'}
                </div>
              </div>

              {(previewArticle.summary || previewArticle.excerpt) && (
                <div
                  style={{
                    fontStyle: 'italic',
                    padding: '0.85rem 1rem',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    borderLeft: '4px solid #008F68',
                    fontSize: '0.88rem',
                    color: '#334155',
                  }}
                >
                  {previewArticle.summary || previewArticle.excerpt}
                </div>
              )}

              <div style={{ color: '#172033' }}>
                {renderArticleContent(
                  previewArticle.body ||
                    previewArticle.content ||
                    previewArticle.summary
                )}
              </div>
            </div>

            <div className="tw-modal-footer">
              <button
                className="tw-btn-secondary"
                onClick={() => setPreviewArticle(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Article Modal */}
      {editorOpen && (
        <div className="tw-modal-overlay">
          <div className="tw-modal" style={{ maxWidth: '760px' }}>
            <div className="tw-modal-header">
              <h2 className="tw-modal-title">
                {editingArticle ? 'Edit Article' : 'New Article'}
              </h2>
              <button
                className="tw-modal-close-btn"
                onClick={() => setEditorOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="tw-modal-body" ref={modalBodyRef}>
                {formError && (
                  <div
                    role="alert"
                    style={{
                      padding: '0.65rem 0.9rem',
                      backgroundColor: '#FEE2E2',
                      color: '#DC2626',
                      borderRadius: '8px',
                      marginBottom: '1rem',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <AlertCircleIcon size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Article Title */}
                <div className="tw-form-group">
                  <label className="tw-form-label">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    className="tw-form-input"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Enter article headline..."
                    required
                  />
                </div>

                {/* Web Address (Slug) & Category */}
                <div className="tw-form-row">
                  <div className="tw-form-group">
                    <label className="tw-form-label">Web Address (Slug)</label>
                    <input
                      type="text"
                      className="tw-form-input"
                      value={formData.slug}
                      onChange={(e) =>
                        setFormData({ ...formData, slug: e.target.value })
                      }
                      placeholder="e.g. scaling-tech-delivery"
                    />
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: '#64748B',
                        marginTop: '3px',
                        display: 'block',
                      }}
                    >
                      Web link: /blog/{formData.slug || 'your-address'} (auto-generated if empty)
                    </span>
                  </div>

                  <div className="tw-form-group">
                    <label className="tw-form-label">Category</label>
                    <select
                      className="tw-form-select"
                      value={
                        customCategoryActive
                          ? 'custom'
                          : formData.category
                      }
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setCustomCategoryActive(true);
                        } else {
                          setCustomCategoryActive(false);
                          setFormData({ ...formData, category: e.target.value });
                        }
                      }}
                    >
                      {STANDARD_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="custom">Custom Category...</option>
                    </select>

                    {customCategoryActive && (
                      <input
                        type="text"
                        className="tw-form-input"
                        style={{ marginTop: '0.5rem' }}
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        placeholder="Type custom category name..."
                        required
                      />
                    )}
                  </div>
                </div>

                {/* Featured Blog Option */}
                <div
                  className="tw-form-group"
                  style={{
                    backgroundColor: '#F8FAFC',
                    padding: '0.85rem 1rem',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.65rem',
                      cursor: 'pointer',
                      margin: 0,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) =>
                        setFormData({ ...formData, featured: e.target.checked })
                      }
                      style={{
                        width: '18px',
                        height: '18px',
                        marginTop: '2px',
                        accentColor: '#2563EB',
                        cursor: 'pointer',
                      }}
                    />
                    <div>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.88rem',
                          color: '#0F172A',
                          display: 'block',
                        }}
                      >
                        Make this a Featured Blog
                      </span>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          color: '#64748B',
                          display: 'block',
                          marginTop: '2px',
                        }}
                      >
                        Show this blog in the top banner on the main blog page. If no blog is marked featured, the latest published blog will be shown on the top automatically.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Cover Image (16:9 Banner) */}
                <div className="tw-form-group">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.4rem',
                    }}
                  >
                    <label className="tw-form-label" style={{ marginBottom: 0 }}>
                      Cover Image (16:9 Banner)
                    </label>
                    <div
                      style={{
                        display: 'inline-flex',
                        backgroundColor: '#F1F5F9',
                        borderRadius: '6px',
                        padding: '2px',
                        gap: '2px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setFeaturedInputMode('file')}
                        style={{
                          border: 'none',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor:
                            featuredInputMode === 'file' ? '#FFFFFF' : 'transparent',
                          color:
                            featuredInputMode === 'file' ? '#0F172A' : '#64748B',
                          boxShadow:
                            featuredInputMode === 'file'
                              ? '0 1px 2px rgba(0,0,0,0.06)'
                              : 'none',
                        }}
                      >
                        Upload from Computer
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeaturedInputMode('url')}
                        style={{
                          border: 'none',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor:
                            featuredInputMode === 'url' ? '#FFFFFF' : 'transparent',
                          color:
                            featuredInputMode === 'url' ? '#0F172A' : '#64748B',
                          boxShadow:
                            featuredInputMode === 'url'
                              ? '0 1px 2px rgba(0,0,0,0.06)'
                              : 'none',
                        }}
                      >
                        Image Link
                      </button>
                    </div>
                  </div>

                  {/* Hidden file input for Cover Image (16:9) */}
                  <input
                    type="file"
                    ref={featuredFileInputRef}
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                    style={{ display: 'none' }}
                    onChange={handleFeaturedFileSelect}
                  />

                  {featuredInputMode === 'file' ? (
                    formData.featuredImageUrl ? (
                      <div
                        style={{
                          position: 'relative',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#0F172A',
                          aspectRatio: '16/9',
                          maxHeight: '220px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={formData.featuredImageUrl}
                          alt="Cover Preview"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background:
                              'linear-gradient(to top, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.15) 50%, rgba(15,23,42,0.4) 100%)',
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                            padding: '0.75rem 1rem',
                          }}
                        >
                          <span
                            style={{
                              color: '#F8FAFC',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              backgroundColor: 'rgba(0,0,0,0.45)',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '4px',
                            }}
                          >
                            <CheckIcon size={14} color="#10B981" />
                            <span>
                              {uploadingCover
                                ? 'Compressing & Uploading...'
                                : coverMeta
                                  ? `Cover Ready (16:9 • ${formatBytesLabel(coverMeta.compressedSize)})`
                                  : 'Cover Image Ready (Fixed 16:9)'}
                            </span>
                          </span>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              type="button"
                              disabled={uploadingCover}
                              onClick={() => featuredFileInputRef.current?.click()}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                backgroundColor: '#FFFFFF',
                                color: '#0F172A',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '0.35rem 0.75rem',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                cursor: uploadingCover ? 'not-allowed' : 'pointer',
                                opacity: uploadingCover ? 0.7 : 1,
                                boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                              }}
                            >
                              {uploadingCover ? 'Uploading...' : 'Replace Image'}
                            </button>
                            <button
                              type="button"
                              disabled={uploadingCover}
                              onClick={() => {
                                setCoverMeta(null);
                                setFormData((prev) => ({
                                  ...prev,
                                  featuredImageUrl: '',
                                }));
                              }}
                              style={{
                                backgroundColor: '#EF4444',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '0.35rem 0.65rem',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                cursor: uploadingCover ? 'not-allowed' : 'pointer',
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => !uploadingCover && featuredFileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingFeatured(true);
                        }}
                        onDragLeave={() => setIsDraggingFeatured(false)}
                        onDrop={handleFeaturedDrop}
                        style={{
                          border: isDraggingFeatured
                            ? '2px dashed #2563EB'
                            : '2px dashed #CBD5E1',
                          backgroundColor: isDraggingFeatured
                            ? '#EFF6FF'
                            : '#F8FAFC',
                          borderRadius: '8px',
                          padding: '1.75rem 1rem',
                          textAlign: 'center',
                          cursor: uploadingCover ? 'wait' : 'pointer',
                          transition: 'all 0.15s ease-in-out',
                          opacity: uploadingCover ? 0.75 : 1,
                        }}
                      >
                        <div
                          style={{
                            color: '#2563EB',
                            marginBottom: '0.5rem',
                            display: 'flex',
                            justifyContent: 'center',
                          }}
                        >
                          <UploadCloudIcon size={32} color="#2563EB" />
                        </div>
                        <div
                          style={{
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            color: '#1E293B',
                            marginBottom: '0.25rem',
                          }}
                        >
                          {uploadingCover
                            ? 'Optimizing & uploading cover image...'
                            : 'Click to select image from your computer'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                          or drag and drop your image file here (PNG, JPG, WebP, SVG • Max 15 MB)
                        </div>
                      </div>
                    )
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <input
                        type="text"
                        className="tw-form-input"
                        value={formData.featuredImageUrl}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            featuredImageUrl: e.target.value,
                          })
                        }
                        placeholder="/assets/blog_image.jpg or https://..."
                        style={{ flex: 1 }}
                      />
                      {formData.featuredImageUrl && (
                        <img
                          src={formData.featuredImageUrl}
                          alt="Cover Preview"
                          style={{
                            width: '54px',
                            height: '36px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            border: '1px solid #CBD5E1',
                            flexShrink: 0,
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                  )}
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: '#64748B',
                      marginTop: '0.3rem',
                      display: 'block',
                    }}
                  >
                    Image is automatically formatted to a 16:9 ratio so cards and banner displays stay uniform.
                  </span>
                </div>

                {/* Author Information */}
                <div className="tw-form-row">
                  <div className="tw-form-group">
                    <label className="tw-form-label">Author Name</label>
                    <input
                      type="text"
                      className="tw-form-input"
                      value={formData.authorName}
                      onChange={(e) =>
                        setFormData({ ...formData, authorName: e.target.value })
                      }
                      placeholder="e.g. Biswarupa Swain"
                    />
                  </div>
                  <div className="tw-form-group">
                    <label className="tw-form-label">Author Role</label>
                    <input
                      type="text"
                      className="tw-form-input"
                      value={formData.authorRole}
                      onChange={(e) =>
                        setFormData({ ...formData, authorRole: e.target.value })
                      }
                      placeholder="e.g. Chief Technology Advisor"
                    />
                  </div>
                </div>

                {/* Author Photo (1:1 Square) */}
                <div className="tw-form-group">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.4rem',
                    }}
                  >
                    <label className="tw-form-label" style={{ marginBottom: 0 }}>
                      Author Photo
                    </label>
                    <div
                      style={{
                        display: 'inline-flex',
                        backgroundColor: '#F1F5F9',
                        borderRadius: '6px',
                        padding: '2px',
                        gap: '2px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setAuthorInputMode('file')}
                        style={{
                          border: 'none',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor:
                            authorInputMode === 'file' ? '#FFFFFF' : 'transparent',
                          color:
                            authorInputMode === 'file' ? '#0F172A' : '#64748B',
                          boxShadow:
                            authorInputMode === 'file'
                              ? '0 1px 2px rgba(0,0,0,0.06)'
                              : 'none',
                        }}
                      >
                        Upload from Computer
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthorInputMode('url')}
                        style={{
                          border: 'none',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          backgroundColor:
                            authorInputMode === 'url' ? '#FFFFFF' : 'transparent',
                          color:
                            authorInputMode === 'url' ? '#0F172A' : '#64748B',
                          boxShadow:
                            authorInputMode === 'url'
                              ? '0 1px 2px rgba(0,0,0,0.06)'
                              : 'none',
                        }}
                      >
                        Image Link
                      </button>
                    </div>
                  </div>

                  <input
                    type="file"
                    ref={authorFileInputRef}
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                    style={{ display: 'none' }}
                    onChange={handleAuthorFileSelect}
                  />

                  {authorInputMode === 'file' ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                      }}
                    >
                      {formData.authorAvatar ? (
                        <img
                          src={formData.authorAvatar}
                          alt="Author Preview"
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '2px solid #2563EB',
                            flexShrink: 0,
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            backgroundColor: '#E2E8F0',
                            color: '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {formData.authorName
                            ? formData.authorName
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()
                            : 'TW'}
                        </div>
                      )}

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            type="button"
                            disabled={uploadingAuthor}
                            onClick={() => authorFileInputRef.current?.click()}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: '0.35rem 0.75rem',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              backgroundColor: '#FFFFFF',
                              color: '#0F172A',
                              border: '1px solid #CBD5E1',
                              cursor: uploadingAuthor ? 'not-allowed' : 'pointer',
                              opacity: uploadingAuthor ? 0.7 : 1,
                              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                            }}
                          >
                            {uploadingAuthor ? 'Uploading Photo...' : 'Choose Photo from Computer'}
                          </button>
                          {formData.authorAvatar && (
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  authorAvatar: '',
                                }))
                              }
                              style={{
                                border: 'none',
                                background: 'transparent',
                                color: '#EF4444',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '0.2rem 0.4rem',
                              }}
                            >
                              Remove Photo
                            </button>
                          )}
                        </div>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: '#64748B',
                            marginTop: '0.3rem',
                            display: 'block',
                          }}
                        >
                          Automatically cropped to a square headshot (JPG, PNG, WebP).
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <input
                        type="text"
                        className="tw-form-input"
                        value={formData.authorAvatar}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            authorAvatar: e.target.value,
                          })
                        }
                        placeholder="https://... or /assets/authors/avatar.jpg"
                        style={{ flex: 1 }}
                      />
                      {formData.authorAvatar && (
                        <img
                          src={formData.authorAvatar}
                          alt="Author Preview"
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '2px solid #E2E8F0',
                            flexShrink: 0,
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Short Summary */}
                <div className="tw-form-group">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <label
                      htmlFor="blog-summary-input"
                      className="tw-form-label"
                      style={{ marginBottom: 0 }}
                    >
                      Short Summary *
                    </label>
                    <span
                      data-testid="summary-char-counter"
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color:
                          formData.summary.length >= MAX_SUMMARY_CHARS
                            ? '#DC2626'
                            : formData.summary.length >= MAX_SUMMARY_CHARS * 0.9
                              ? '#D97706'
                              : '#64748B',
                      }}
                    >
                      {formData.summary.length.toLocaleString()} /{' '}
                      {MAX_SUMMARY_CHARS.toLocaleString()} characters
                    </span>
                  </div>
                  <textarea
                    id="blog-summary-input"
                    className="tw-form-textarea"
                    rows="3"
                    maxLength={MAX_SUMMARY_CHARS}
                    value={formData.summary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        summary: e.target.value.slice(0, MAX_SUMMARY_CHARS),
                      })
                    }
                    placeholder="A 1-2 sentence overview shown on blog cards and search previews..."
                    required
                  ></textarea>
                </div>

                {/* Full Article Content */}
                <div className="tw-form-group">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.4rem',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <label
                      htmlFor="blog-body-input"
                      className="tw-form-label"
                      style={{ marginBottom: 0 }}
                    >
                      Full Article Content *
                    </label>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <input
                        type="file"
                        ref={bodyImageFileInputRef}
                        accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                        style={{ display: 'none' }}
                        onChange={handleBodyImageFileSelect}
                      />
                      <button
                        type="button"
                        disabled={uploadingBodyImage}
                        onClick={() => bodyImageFileInputRef.current?.click()}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.25rem 0.7rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          borderRadius: '6px',
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          border: '1px solid #BFDBFE',
                          cursor: uploadingBodyImage ? 'not-allowed' : 'pointer',
                          opacity: uploadingBodyImage ? 0.7 : 1,
                        }}
                        title="Select an image from your computer to insert into the content"
                      >
                        {uploadingBodyImage ? 'Uploading Image...' : 'Insert Image from Computer'}
                      </button>
                      <button
                        type="button"
                        onClick={handleInsertBodyImageUrl}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.25rem 0.6rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          borderRadius: '6px',
                          backgroundColor: '#F1F5F9',
                          color: '#475569',
                          border: '1px solid #CBD5E1',
                          cursor: 'pointer',
                        }}
                        title="Insert image by web link"
                      >
                        Via Link
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="blog-body-input"
                    className="tw-form-textarea"
                    rows="14"
                    style={{ minHeight: '300px' }}
                    value={formData.body}
                    onChange={(e) => handleBodyChange(e.target.value)}
                    placeholder="Enter full article text, paragraphs, and analysis. Click 'Insert Image from Computer' above to add visuals anywhere."
                    required
                  ></textarea>
                  <div
                    data-testid="body-line-counter"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.35rem',
                      fontSize: '0.72rem',
                      color:
                        countLines(formData.body) >= MAX_BODY_LINES
                          ? '#DC2626'
                          : countLines(formData.body) >= MAX_BODY_LINES * 0.9
                            ? '#D97706'
                            : '#64748B',
                      fontWeight: 500,
                    }}
                  >
                    <span>
                      Supports up to {MAX_BODY_LINES.toLocaleString()} lines of article content.
                    </span>
                    <span>
                      {countLines(formData.body).toLocaleString()} /{' '}
                      {MAX_BODY_LINES.toLocaleString()} lines ·{' '}
                      {formData.body.length.toLocaleString()} characters
                    </span>
                  </div>
                </div>

                {/* Status & Tags */}
                <div className="tw-form-row">
                  <div className="tw-form-group">
                    <label className="tw-form-label">Publication Status</label>
                    <select
                      className="tw-form-select"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                    >
                      <option value="published">Published (Visible on public website)</option>
                      <option value="draft">Draft (Saved in admin only)</option>
                    </select>
                  </div>
                  <div className="tw-form-group">
                    <label className="tw-form-label">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      className="tw-form-input"
                      value={formData.tags}
                      onChange={(e) =>
                        setFormData({ ...formData, tags: e.target.value })
                      }
                      placeholder="e.g. AI, Hiring, Strategy"
                    />
                  </div>
                </div>
              </div>

              <div className="tw-modal-footer">
                <button
                  type="button"
                  className="tw-btn-secondary"
                  disabled={submitting}
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="tw-btn-primary"
                  disabled={submitting || uploadingCover || uploadingAuthor || uploadingBodyImage}
                >
                  {submitting
                    ? editingArticle
                      ? 'Saving...'
                      : 'Publishing...'
                    : uploadingCover || uploadingAuthor || uploadingBodyImage
                      ? 'Uploading Image...'
                      : editingArticle
                        ? 'Save Changes'
                        : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="tw-modal-overlay">
          <div className="tw-modal" style={{ maxWidth: '440px' }}>
            <div className="tw-modal-header">
              <h2 className="tw-modal-title">Delete Article</h2>
              <button
                className="tw-modal-close-btn"
                onClick={() => setDeleteConfirmId(null)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <div className="tw-modal-body">
              Are you sure you want to permanently delete this blog article from the CMS?
            </div>
            <div className="tw-modal-footer">
              <button
                className="tw-btn-secondary"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
              <button
                className="tw-btn-danger"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManager;
