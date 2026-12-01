import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CloudUpload,
  Eye,
  FileText,
  Folder,
  Heading,
  Hourglass,
  Image as ImageIcon,
  Link2,
  ListOrdered,
  Loader2,
  PenLine,
  Plus,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  UserCog,
  X,
  Zap,
} from 'lucide-react';
import { PROGRAMS } from '../../data/lpuData';
import {
  createAdminBlog,
  fetchAdminBlogs,
  fetchAdminTaxonomy,
  saveAdminTaxonomy,
  updateAdminBlog,
  uploadAdminMediaImage,
} from '../../services/cmsService';
import type {
  BlogPostStatus,
  CmsAuthor,
  CmsBlogPost,
  CmsCategory,
  CmsFaqItem,
  CmsGlobalSettings,
  CmsMediaItem,
} from '../../types/cms';
import {
  DEFAULT_CMS_TAXONOMY,
  extractTocFromHtml,
  slugifyValue,
} from '../../utils/blogCodec';
import { analyzeBlogOnPageSeo } from '../../utils/seo';
import { GlobalAdmissionForm } from '../GlobalAdmissionForm';
import { RichHtmlRenderer } from '../RichHtmlRenderer';
import { RichTextEditor } from '../RichTextEditor';

interface AdminBlogEditorViewProps {
  initialPost?: CmsBlogPost | null;
  onBack: () => void;
  onSaved: (post: CmsBlogPost) => void;
}

const DEFAULT_FALLBACK_IMAGE = '/assets/lpu-ref/placement-support.webp';

export const AdminBlogEditorView: React.FC<AdminBlogEditorViewProps> = ({
  initialPost,
  onBack,
  onSaved,
}) => {
  const faqSectionRef = useRef<HTMLDivElement>(null);
  const scheduleSectionRef = useRef<HTMLDivElement>(null);

  const [postId, setPostId] = useState<string | undefined>(initialPost?.id);
  const [existingSlugs, setExistingSlugs] = useState<{ id: string; slug: string }[]>(
    []
  );
  const [categories, setCategories] = useState<CmsCategory[]>(
    DEFAULT_CMS_TAXONOMY.categories
  );
  const [authors, setAuthors] = useState<CmsAuthor[]>(DEFAULT_CMS_TAXONOMY.authors);
  const [mediaLibrary, setMediaLibrary] = useState<CmsMediaItem[]>(
    DEFAULT_CMS_TAXONOMY.media
  );
  const [taxonomySettings, setTaxonomySettings] = useState<CmsGlobalSettings>(
    DEFAULT_CMS_TAXONOMY.settings
  );

  // Core Form states (start clean for New Blog matching reference UI)
  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost?.slug));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [contentHtml, setContentHtml] = useState(initialPost?.contentHtml || '');
  const [featuredImage, setFeaturedImage] = useState(
    initialPost?.featuredImage || ''
  );
  const [imageAlt, setImageAlt] = useState(initialPost?.imageAlt || '');
  const [imageTitle, setImageTitle] = useState(initialPost?.imageTitle || '');
  const [category, setCategory] = useState(initialPost?.category || '');
  const [tags, setTags] = useState<string[]>(initialPost?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [authorId, setAuthorId] = useState(initialPost?.authorId || '');
  const [status, setStatus] = useState<BlogPostStatus>(
    initialPost?.status || 'draft'
  );
  const [scheduledAt, setScheduledAt] = useState(
    initialPost?.scheduledAt ? initialPost.scheduledAt.slice(0, 16) : ''
  );
  const [scheduleInputOpen, setScheduleInputOpen] = useState(
    initialPost?.status === 'scheduled' || Boolean(initialPost?.scheduledAt)
  );

  // SEO & OG
  const [metaTitle, setMetaTitle] = useState(initialPost?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(
    initialPost?.metaDescription || ''
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialPost?.focusKeyword || ''
  );
  const [primaryKeyword, setPrimaryKeyword] = useState(
    initialPost?.primaryKeyword || ''
  );
  const [canonicalUrl, setCanonicalUrl] = useState(
    initialPost?.canonicalUrl || ''
  );
  const [robots, setRobots] = useState(initialPost?.robots || 'index, follow');
  const [schemaType, setSchemaType] = useState<
    'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle'
  >(initialPost?.schemaType || 'BlogPosting');
  const [ogTitle, setOgTitle] = useState(initialPost?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(
    initialPost?.ogDescription || ''
  );
  const [ogImage, setOgImage] = useState(initialPost?.ogImage || '');
  const [advancedSeoOpen, setAdvancedSeoOpen] = useState(false);

  // FAQs & CTA
  const [faqs, setFaqs] = useState<CmsFaqItem[]>(initialPost?.faqs || []);
  const [ctaEnabled, setCtaEnabled] = useState(initialPost?.ctaEnabled ?? true);
  const [ctaText, setCtaText] = useState(
    initialPost?.ctaText || 'Apply Now for LPU Online Admission'
  );
  const [ctaCourse, setCtaCourse] = useState(initialPost?.ctaCourse || '');

  // Inline Taxonomy Creators
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingAuthor, setAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorRole, setNewAuthorRole] = useState('Academic Contributor');
  const [savingTaxonomy, setSavingTaxonomy] = useState(false);

  // UI state
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [imageUrlInputOpen, setImageUrlInputOpen] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    Promise.all([fetchAdminTaxonomy(), fetchAdminBlogs()])
      .then(([tax, blogsRes]) => {
        if (tax.categories?.length) setCategories(tax.categories);
        if (tax.authors?.length) setAuthors(tax.authors);
        if (tax.media?.length) setMediaLibrary(tax.media);
        if (tax.settings) setTaxonomySettings(tax.settings);
        setExistingSlugs(blogsRes.posts.map((p) => ({ id: p.id, slug: p.slug })));

        if (!initialPost && tax.settings) {
          setCtaEnabled(tax.settings.ctaEnabledByDefault);
          setCtaText(tax.settings.defaultCtaText);
          setCtaCourse(tax.settings.defaultCtaCourse || '');
        }
      })
      .catch(() => {});
  }, [initialPost]);

  // Auto-generate slug from title unless manually edited
  useEffect(() => {
    if (!slugTouched) {
      setSlug(title.trim() ? slugifyValue(title) : '');
    }
  }, [title, slugTouched]);

  const slugDuplicate = useMemo(() => {
    const normalized = slugifyValue(slug);
    if (!normalized) return false;
    return existingSlugs.some((item) => item.slug === normalized && item.id !== postId);
  }, [slug, existingSlugs, postId]);

  const seoAudit = useMemo(() => {
    const parserDoc =
      typeof DOMParser !== 'undefined'
        ? new DOMParser().parseFromString(`<div>${contentHtml}</div>`, 'text/html')
        : null;
    const h2Els = parserDoc
      ? Array.from(parserDoc.querySelectorAll('h2, h3, h4'))
      : [];
    const plainBody = parserDoc
      ? (parserDoc.body.textContent || '').trim()
      : contentHtml.replace(/<[^>]+>/g, ' ').trim();

    return analyzeBlogOnPageSeo({
      title,
      slug: slugifyValue(slug || title),
      seoTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      focusKeywords: [focusKeyword || primaryKeyword, ...tags].filter(Boolean),
      coverImageAlt: imageAlt,
      sections:
        h2Els.length > 0
          ? h2Els.map((el, i) => ({
              heading: el.textContent || '',
              body: i === 0 ? plainBody : '',
            }))
          : [{ heading: '', body: plainBody }],
      faqs: faqs.map((f) => ({ q: f.question, a: f.answer })),
      relatedPaths: [
        { label: 'Program Page', path: `/programs/${ctaCourse || 'mba'}` },
      ],
    });
  }, [
    title,
    slug,
    metaTitle,
    metaDescription,
    excerpt,
    focusKeyword,
    primaryKeyword,
    tags,
    imageAlt,
    contentHtml,
    faqs,
    ctaCourse,
  ]);

  const previewToc = useMemo(
    () => extractTocFromHtml(contentHtml).toc,
    [contentHtml]
  );

  const handleFeaturedImageUpload = async (file: File) => {
    setError('');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      setError('Invalid image format. Allowed: JPG, PNG, WebP, or GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Featured image must be under 5 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || '');
          const commaIdx = res.indexOf(',');
          resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
        };
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const uploaded = await uploadAdminMediaImage({
        fileName: file.name,
        mimeType: file.type,
        base64Data: base64,
        title: title || file.name,
        altText: imageAlt || title || file.name,
      });

      setFeaturedImage(uploaded.item.url);
      if (!imageAlt) setImageAlt(uploaded.item.altText);
      if (!imageTitle) setImageTitle(uploaded.item.title);
      setMediaLibrary((prev) => [uploaded.item, ...prev]);
      setNotice(
        uploaded.storageMode === 'supabase-storage'
          ? 'Featured image uploaded to Supabase Storage.'
          : 'Featured image saved to CMS Media Library.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddTag = (e?: React.KeyboardEvent<HTMLInputElement>) => {
    if (e && e.key !== 'Enter' && e.key !== ',') return;
    if (e) e.preventDefault();
    const cleaned = tagInput.replace(/,/g, '').trim();
    if (cleaned && !tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const handleQuickCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed || savingTaxonomy) return;
    setSavingTaxonomy(true);
    setError('');
    try {
      const newCat: CmsCategory = {
        id: `cat-${Date.now()}`,
        name: trimmed,
        slug: slugifyValue(trimmed) || `category-${Date.now()}`,
        description: `${trimmed} articles & insights for LPU Online.`,
        createdAt: new Date().toISOString(),
      };
      const updatedCategories = [...categories, newCat];
      await saveAdminTaxonomy({
        categories: updatedCategories,
        authors,
        media: mediaLibrary,
        settings: taxonomySettings,
      });
      setCategories(updatedCategories);
      setCategory(newCat.name);
      setNewCategoryName('');
      setAddingCategory(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add category.');
    } finally {
      setSavingTaxonomy(false);
    }
  };

  const handleQuickCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newAuthorName.trim();
    if (!trimmed || savingTaxonomy) return;
    setSavingTaxonomy(true);
    setError('');
    try {
      const newAuth: CmsAuthor = {
        id: `author-${Date.now()}`,
        name: trimmed,
        role: newAuthorRole.trim() || 'Academic Contributor',
        avatarUrl: '/assets/lpu-ref/master-1.webp',
        bio: `${trimmed} — ${newAuthorRole.trim() || 'Academic Contributor'} at LPU Online.`,
        createdAt: new Date().toISOString(),
      };
      const updatedAuthors = [...authors, newAuth];
      await saveAdminTaxonomy({
        categories,
        authors: updatedAuthors,
        media: mediaLibrary,
        settings: taxonomySettings,
      });
      setAuthors(updatedAuthors);
      setAuthorId(newAuth.id);
      setNewAuthorName('');
      setAddingAuthor(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add author.');
    } finally {
      setSavingTaxonomy(false);
    }
  };

  const handleInsertFaqFromToolbar = () => {
    setFaqs((prev) => [
      ...prev,
      { id: `faq-${Date.now()}`, question: '', answer: '' },
    ]);
    setTimeout(() => {
      faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleScheduleClick = () => {
    if (!scheduledAt) {
      setStatus('scheduled');
      setScheduleInputOpen(true);
      setError('Select a publish date and time in Publish Settings to schedule this post.');
      scheduleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    handleSave('scheduled');
  };

  const handleSave = async (targetStatus: BlogPostStatus) => {
    setError('');
    setNotice('');

    if (title.trim().length < 4) {
      setError('Please enter a blog title of at least 4 characters.');
      return;
    }
    const cleanSlug = slugifyValue(slug || title);
    if (!cleanSlug) {
      setError('Please enter a valid URL slug.');
      return;
    }
    if (slugDuplicate) {
      setError(`The slug "${cleanSlug}" already exists. Choose a unique slug.`);
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledAt) {
      setScheduleInputOpen(true);
      setError('Select a future date and time before scheduling a post.');
      return;
    }

    const chosenCategory = category || categories[0]?.name || 'Online MBA';
    const chosenAuthor =
      authors.find((a) => a.id === authorId) || authors[0] || undefined;
    const resolvedFeaturedImage = featuredImage.trim() || DEFAULT_FALLBACK_IMAGE;

    const payload: Partial<CmsBlogPost> = {
      title: title.trim(),
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      contentHtml:
        contentHtml.trim() ||
        `<p>${excerpt.trim() || title.trim()}</p>`,
      featuredImage: resolvedFeaturedImage,
      imageAlt: imageAlt.trim() || title.trim(),
      imageTitle: imageTitle.trim() || title.trim(),
      status: targetStatus,
      category: chosenCategory,
      categorySlug: slugifyValue(chosenCategory),
      tags,
      authorId: chosenAuthor?.id || 'author-lpu-desk',
      authorName: chosenAuthor?.name || 'LPU Editorial Desk',
      metaTitle: (metaTitle || title).trim(),
      metaDescription: (metaDescription || excerpt).trim(),
      focusKeyword: (focusKeyword || primaryKeyword).trim(),
      primaryKeyword: (primaryKeyword || focusKeyword).trim(),
      canonicalUrl: canonicalUrl.trim(),
      robots,
      ogTitle: (ogTitle || metaTitle || title).trim(),
      ogDescription: (ogDescription || metaDescription || excerpt).trim(),
      ogImage: (ogImage || resolvedFeaturedImage).trim(),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      ctaEnabled,
      ctaText: ctaText.trim() || 'Apply Now for LPU Online Admission',
      ctaCourse,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      schemaType,
      publishedAt:
        targetStatus === 'published'
          ? initialPost?.publishedAt || new Date().toISOString()
          : targetStatus === 'scheduled' && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null,
    };

    setSaving(true);
    try {
      const res = postId
        ? await updateAdminBlog(postId, payload)
        : await createAdminBlog(payload);
      setPostId(res.post.id);
      setSlug(res.post.slug);
      setStatus(res.post.status);
      if (!category) setCategory(chosenCategory);
      if (!authorId && chosenAuthor) setAuthorId(chosenAuthor.id);
      setNotice(
        targetStatus === 'published'
          ? 'Blog published live to LPU Online!'
          : targetStatus === 'scheduled'
          ? 'Blog scheduled successfully!'
          : targetStatus === 'pending_review'
          ? 'Submitted for editorial review.'
          : 'Draft saved to Supabase.'
      );
      onSaved(res.post);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const statusLabel = !postId
    ? 'Not saved yet'
    : status === 'published'
    ? 'Published'
    : status === 'pending_review'
    ? 'Pending Review'
    : status === 'scheduled'
    ? 'Scheduled'
    : 'Draft · Saved';

  const metaTitlePct = Math.min(100, Math.round((metaTitle.length / 60) * 100));
  const metaDescPct = Math.min(
    100,
    Math.round((metaDescription.length / 250) * 100)
  );

  return (
    <div className="min-h-full bg-[#F8FAFC] pb-14">
      {/* Sticky Sub-Header Action Bar (directly below main 64px top bar) */}
      <div className="sticky top-16 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Blogs</span>
          </button>
          <span className="text-xs font-medium text-slate-400">
            {statusLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            <FileText className="w-3.5 h-3.5 text-slate-700" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('pending_review')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-600 bg-white border border-amber-400 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            <Hourglass className="w-3.5 h-3.5 text-amber-500" />
            <span>Submit for Review</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-red-700 disabled:opacity-60 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* Main Editor Body */}
      <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] mx-auto space-y-5">
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {notice && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Content Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Card 1: Blog Title & Excerpt */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <Heading className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Blog Title &amp; Excerpt
                </h2>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      Blog Title (H1) <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {title.length}/70
                    </span>
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter blog title (displays as H1 on page)"
                    className="w-full px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                  <p className="text-xs text-slate-500 mt-1.5">
                    This will be rendered as the main{' '}
                    <strong className="font-semibold text-slate-700">H1</strong>{' '}
                    heading on the blog page.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      Short Description / Excerpt{' '}
                      <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {excerpt.length}/250
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="A brief summary shown in blog listing and meta description..."
                    className="w-full px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626] resize-y"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Feature Image */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <h2 className="font-display text-[15px] font-bold text-slate-900">
                    Feature Image
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen((p) => !p)}
                    className="font-semibold text-slate-600 hover:text-[#DC2626] cursor-pointer"
                  >
                    Media Library
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrlInputOpen((p) => !p)}
                    className="font-semibold text-slate-600 hover:text-[#DC2626] cursor-pointer"
                  >
                    Paste URL
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {mediaPickerOpen && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold text-slate-800">
                        Choose from LPU Media Library
                      </span>
                      <button
                        type="button"
                        onClick={() => setMediaPickerOpen(false)}
                        className="text-slate-400 hover:text-slate-900 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {mediaLibrary.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setFeaturedImage(m.url);
                            if (!imageAlt) setImageAlt(m.altText);
                            if (!imageTitle) setImageTitle(m.title);
                            setMediaPickerOpen(false);
                          }}
                          className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#DC2626] cursor-pointer"
                        >
                          <img
                            src={m.url}
                            alt={m.altText}
                            className="w-full h-16 object-cover"
                          />
                          <p className="text-[11px] font-medium p-1.5 truncate text-slate-700">
                            {m.title}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imageUrlInputOpen && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={featuredImage}
                      onChange={(e) => setFeaturedImage(e.target.value)}
                      placeholder="https://... or /assets/lpu-ref/placement-support.webp"
                      className="flex-1 px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrlInputOpen(false)}
                      className="px-3 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-xl cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                )}

                {/* Drag & Drop or Preview Zone */}
                {featuredImage ? (
                  <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                    <img
                      src={featuredImage}
                      alt={imageAlt || title || 'Featured preview'}
                      className="w-full max-h-64 object-cover"
                    />
                    <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 font-mono truncate max-w-md">
                        {featuredImage}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                          Replace
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFeaturedImageUpload(f);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setFeaturedImage('')}
                          className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFeaturedImageUpload(file);
                    }}
                    className={`block border-2 border-dashed rounded-2xl py-10 px-6 text-center transition-colors cursor-pointer ${
                      isDraggingImage
                        ? 'border-[#DC2626] bg-red-50/40'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-9 h-9 text-[#DC2626] mx-auto animate-spin mb-2.5" />
                    ) : (
                      <CloudUpload className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                    )}
                    <p className="text-sm font-medium text-slate-700">
                      Drag &amp; drop image or{' '}
                      <span className="text-[#DC2626] font-semibold">browse</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      JPG, WebP · Max 5MB · Recommended 1200×628px
                    </p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFeaturedImageUpload(f);
                      }}
                    />
                  </label>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                      Image Alt Text <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={imageAlt}
                      onChange={(e) => setImageAlt(e.target.value)}
                      placeholder="Describe the image for SEO & accessibility"
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                      Image Title{' '}
                      <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={imageTitle}
                      onChange={(e) => setImageTitle(e.target.value)}
                      placeholder="Image title attribute"
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Blog Content */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PenLine className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <h2 className="font-display text-[15px] font-bold text-slate-900">
                    Blog Content
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                  {seoAudit.headingCount}{' '}
                  {seoAudit.headingCount === 1 ? 'heading' : 'headings'}
                </span>
              </div>

              <div className="p-5">
                <RichTextEditor
                  value={contentHtml}
                  onChange={setContentHtml}
                  mediaLibrary={mediaLibrary}
                  onInsertFaqBlock={handleInsertFaqFromToolbar}
                  onOpenPreview={() => setPreviewOpen(true)}
                />
              </div>
            </div>

            {/* Card 4: FAQ Accordion & Embedded Lead Form Settings */}
            <div
              ref={faqSectionRef}
              className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <h2 className="font-display text-[15px] font-bold text-slate-900">
                    FAQ Schema &amp; Lead Capture Settings
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFaqs((prev) => [
                      ...prev,
                      { id: `faq-${Date.now()}`, question: '', answer: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#DC2626] bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              </div>

              <div className="p-6 space-y-5">
                {faqs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No FAQs added yet. Use <strong>+ Add FAQ</strong> or click{' '}
                    <strong>FAQ Block</strong> in the editor toolbar to add FAQPage schema Q&amp;A items.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {faqs.map((faq, idx) => (
                      <div
                        key={faq.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-600">
                            FAQ #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFaqs((prev) =>
                                prev.filter((item) => item.id !== faq.id)
                              )
                            }
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) =>
                            setFaqs((prev) =>
                              prev.map((item) =>
                                item.id === faq.id
                                  ? { ...item, question: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Question (e.g. Is LPU Online MBA UGC approved?)"
                          className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <textarea
                          rows={2}
                          value={faq.answer}
                          onChange={(e) =>
                            setFaqs((prev) =>
                              prev.map((item) =>
                                item.id === faq.id
                                  ? { ...item, answer: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Clear factual answer..."
                          className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                  <div className="sm:col-span-6">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-800">
                        Apply Now Form Heading
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ctaEnabled}
                          onChange={(e) => setCtaEnabled(e.target.checked)}
                          className="accent-[#DC2626]"
                        />
                        <span>Show Form</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                      placeholder="Apply Now for LPU Online Admission"
                      className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                      Default Course Pre-selection
                    </label>
                    <select
                      value={ctaCourse}
                      onChange={(e) => setCtaCourse(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    >
                      <option value="">Select Course * (User chooses)</option>
                      {PROGRAMS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.shortCode} — {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Card 1: SEO & Meta */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  SEO &amp; Meta
                </h2>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      Meta Title <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {metaTitle.length}/60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder="SEO title (60 chars ideal)"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                  <div className="mt-2 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${metaTitlePct}%` }}
                      className={`h-full transition-all ${
                        metaTitle.length > 60
                          ? 'bg-red-500'
                          : metaTitle.length >= 30
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    60 characters ideal for Google display.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-800">
                      Meta Description <span className="text-[#DC2626]">*</span>
                    </label>
                    <span className="text-xs font-semibold text-amber-500 tabular-nums">
                      {metaDescription.length}/250
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder="200–250 chars. Used in search results & blog listing."
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                  <div className="mt-2 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${metaDescPct}%` }}
                      className={`h-full transition-all ${
                        metaDescription.length > 250
                          ? 'bg-red-500'
                          : metaDescription.length >= 120
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Focus Keyword <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="e.g. online MBA course 2025"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Primary Keyword{' '}
                    <span className="font-normal text-slate-500">
                      (SEO Analytics)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={primaryKeyword}
                    onChange={(e) => setPrimaryKeyword(e.target.value)}
                    placeholder="Primary target keyword"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                  />
                </div>

                {/* Expandable SERP Preview & Technical SEO */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAdvancedSeoOpen((p) => !p)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-[#DC2626] cursor-pointer"
                  >
                    <span>
                      SERP Preview &amp; Technical SEO ({seoAudit.passedCount}/
                      {seoAudit.totalChecks})
                    </span>
                    <span>{advancedSeoOpen ? '−' : '+'}</span>
                  </button>

                  {advancedSeoOpen && (
                    <div className="mt-3 space-y-3 pt-3 border-t border-slate-100">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <p className="text-[11px] text-slate-500 truncate">
                          lpuonline.com › blogs ›{' '}
                          {slugifyValue(slug || title) || 'article-slug'}
                        </p>
                        <p className="text-xs font-semibold text-blue-700 line-clamp-1">
                          {metaTitle || title || 'SEO Meta Title Preview'}
                        </p>
                        <p className="text-[11px] text-slate-600 line-clamp-2">
                          {metaDescription ||
                            excerpt ||
                            'Google search snippet preview.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Robots
                          </label>
                          <select
                            value={robots}
                            onChange={(e) => setRobots(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                          >
                            <option value="index, follow">index, follow</option>
                            <option value="noindex, follow">noindex, follow</option>
                            <option value="index, nofollow">index, nofollow</option>
                            <option value="noindex, nofollow">
                              noindex, nofollow
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Schema Type
                          </label>
                          <select
                            value={schemaType}
                            onChange={(e) =>
                              setSchemaType(
                                e.target.value as
                                  | 'BlogPosting'
                                  | 'Article'
                                  | 'HowTo'
                                  | 'NewsArticle'
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                          >
                            <option value="BlogPosting">BlogPosting</option>
                            <option value="Article">Article</option>
                            <option value="HowTo">HowTo</option>
                            <option value="NewsArticle">NewsArticle</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Canonical URL Override
                        </label>
                        <input
                          type="text"
                          value={canonicalUrl}
                          onChange={(e) => setCanonicalUrl(e.target.value)}
                          placeholder="/blogs/your-slug"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          OG Title / Description Overrides
                        </label>
                        <input
                          type="text"
                          value={ogTitle}
                          onChange={(e) => setOgTitle(e.target.value)}
                          placeholder="OG Title (defaults to Meta Title)"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg mb-2"
                        />
                        <textarea
                          rows={2}
                          value={ogDescription}
                          onChange={(e) => setOgDescription(e.target.value)}
                          placeholder="OG Description (defaults to Meta Description)"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg mb-2"
                        />
                        <input
                          type="text"
                          value={ogImage}
                          onChange={(e) => setOgImage(e.target.value)}
                          placeholder="OG Image URL override"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: URL Slug */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Link2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <h2 className="font-display text-[15px] font-bold text-slate-900">
                    URL Slug
                  </h2>
                </div>
                {slugDuplicate && (
                  <span className="text-[11px] font-semibold text-red-600">
                    Duplicate slug!
                  </span>
                )}
              </div>

              <div className="p-5 space-y-2">
                <label className="block text-xs font-semibold text-slate-800">
                  Slug
                </label>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#DC2626]">
                  <span className="px-3 py-2.5 bg-slate-50 border-r border-slate-200 text-xs font-medium text-slate-500 shrink-0">
                    /blogs/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugifyValue(e.target.value));
                    }}
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 bg-white focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Lowercase, hyphens only. Auto-generated from title.
                </p>
              </div>
            </div>

            {/* Card 3: Publish Settings */}
            <div
              ref={scheduleSectionRef}
              className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Publish Settings
                </h2>
              </div>

              <div className="p-5 space-y-3">
                <label className="block text-xs font-semibold text-slate-800">
                  Publish Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'draft', label: 'Draft' },
                      { key: 'pending_review', label: 'Pending' },
                      { key: 'published', label: 'Published' },
                      { key: 'scheduled', label: 'Scheduled' },
                    ] as { key: BlogPostStatus; label: string }[]
                  ).map((opt) => {
                    const selected = status === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setStatus(opt.key);
                          if (opt.key === 'scheduled') setScheduleInputOpen(true);
                        }}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-red-50 border-[#DC2626] text-[#DC2626]'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {(status === 'scheduled' || scheduleInputOpen) && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Schedule Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Card 4: Categories * */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <Folder className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Categories <span className="text-[#DC2626]">*</span>
                </h2>
              </div>

              <div className="p-5 space-y-2.5">
                {categories.map((cat) => {
                  const checked = category === cat.name;
                  return (
                    <label
                      key={cat.id}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#DC2626] bg-red-50/40 text-slate-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCategory(checked ? '' : cat.name)
                        }
                        className="w-4 h-4 rounded border-slate-300 accent-[#DC2626] cursor-pointer"
                      />
                      <span>{cat.name}</span>
                    </label>
                  );
                })}

                {!addingCategory ? (
                  <button
                    type="button"
                    onClick={() => setAddingCategory(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline pt-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add new category</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleQuickCreateCategory}
                    className="pt-2 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Category name"
                      required
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <button
                      type="submit"
                      disabled={savingTaxonomy}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingCategory(false)}
                      className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Card 5: Tags (Optional) */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Tags{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </h2>
              </div>

              <div className="p-5 space-y-2.5">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type tag and press Enter"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
                />
                <p className="text-xs text-slate-500">
                  Press Enter or comma after each tag.
                </p>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
                      >
                        {t}
                        <button
                          type="button"
                          onClick={() =>
                            setTags((prev) => prev.filter((x) => x !== t))
                          }
                          className="text-slate-400 hover:text-slate-900 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Card 6: Author */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <UserCog className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Author
                </h2>
              </div>

              <div className="p-5 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-800">
                  Select Author
                </label>
                <select
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC2626] cursor-pointer"
                >
                  <option value="">— Select Author —</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.role})
                    </option>
                  ))}
                </select>

                {!addingAuthor ? (
                  <button
                    type="button"
                    onClick={() => setAddingAuthor(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline pt-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add new author</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleQuickCreateAuthor}
                    className="pt-2 space-y-2"
                  >
                    <input
                      type="text"
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="Author name"
                      required
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newAuthorRole}
                        onChange={(e) => setNewAuthorRole(e.target.value)}
                        placeholder="Role (e.g. Career Advisor)"
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                      />
                      <button
                        type="submit"
                        disabled={savingTaxonomy}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingAuthor(false)}
                        className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Card 7: Table of Contents */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                <ListOrdered className="w-4 h-4 text-[#DC2626] shrink-0" />
                <h2 className="font-display text-[15px] font-bold text-slate-900">
                  Table of Contents
                </h2>
              </div>

              <div className="p-5">
                {previewToc.length === 0 ? (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    TOC will auto-generate from H2/H3/H4 headings in content.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {previewToc.map((item) => (
                      <li
                        key={item.id}
                        style={{ paddingLeft: `${(item.level - 2) * 12}px` }}
                        className="truncate"
                      >
                        <span className="font-mono text-[10px] text-slate-400 mr-1.5">
                          H{item.level}
                        </span>
                        {item.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Bottom Action Buttons Stack */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('published')}
                className="w-full py-3 px-4 bg-[#DC2626] hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>Publish Now</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleScheduleClick}
                className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Clock className="w-4 h-4 text-slate-700" />
                <span>Schedule Post</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('draft')}
                className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <FileText className="w-4 h-4 text-slate-700" />
                <span>Save as Draft</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[#DC2626]">
                  Live Article Preview · {category || 'Uncategorized'}
                </p>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  {title || 'Untitled Article'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              {(featuredImage || DEFAULT_FALLBACK_IMAGE) && (
                <img
                  src={featuredImage || DEFAULT_FALLBACK_IMAGE}
                  alt={imageAlt || title}
                  className="w-full max-h-80 object-cover rounded-xl border border-slate-200"
                />
              )}

              {previewToc.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold text-slate-900 mb-2">
                    Table of Contents
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {previewToc.map((t) => (
                      <li
                        key={t.id}
                        style={{ paddingLeft: `${(t.level - 2) * 12}px` }}
                      >
                        · {t.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <RichHtmlRenderer
                html={contentHtml || '<p>No content written yet.</p>'}
                renderCtaBlock={() => (
                  <div className="my-5 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      {ctaText}
                    </span>
                    <span className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg">
                      Apply Now
                    </span>
                  </div>
                )}
                renderLeadFormBlock={(cfg) => (
                  <div className="my-5">
                    <GlobalAdmissionForm
                      sourceType="blog"
                      sourcePage={`/blogs/${slug || 'preview'}`}
                      sourceBlogTitle={title || 'Blog Preview'}
                      sourceBlogSlug={slug || 'preview'}
                      formName="Preview Inline Lead Form"
                      defaultCourseId={ctaCourse || ''}
                      heading={cfg?.heading || ctaText || 'Get Free Counseling'}
                      subheading={
                        cfg?.subtext !== undefined
                          ? cfg.subtext
                          : 'Fill the form and our team will call you back'
                      }
                      submitLabel={cfg?.buttonText || 'Apply Now'}
                    />
                  </div>
                )}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
