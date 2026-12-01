import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { PROGRAMS } from '../../data/lpuData';
import { UNIVERSITY_IDENTITY } from '../../lib/supabase';
import {
  fetchAdminBlogs,
  fetchAdminTaxonomy,
  saveAdminTaxonomy,
  uploadAdminMediaImage,
} from '../../services/cmsService';
import type {
  CmsAuthor,
  CmsBlogPost,
  CmsCategory,
  CmsGlobalSettings,
  CmsMediaItem,
} from '../../types/cms';
import { DEFAULT_CMS_TAXONOMY, slugifyValue } from '../../utils/blogCodec';

const MIGRATION_SQL_SNIPPET = `-- Run in Supabase SQL Editor (non-destructive)
INSERT INTO public.websites (website_id, website_name, is_active)
VALUES ('lpu', 'Lovely Professional University (LPU) Online', true)
ON CONFLICT (website_id) DO NOTHING;

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS mobile TEXT,
  ADD COLUMN IF NOT EXISTS university_name TEXT DEFAULT 'Lovely Professional University (LPU)',
  ADD COLUMN IF NOT EXISTS university_slug TEXT DEFAULT 'lpu',
  ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS source_page TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_title TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_slug TEXT,
  ADD COLUMN IF NOT EXISTS form_name TEXT,
  ADD COLUMN IF NOT EXISTS lead_status TEXT DEFAULT 'new';

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authorized admins to view leads" ON public.leads;
CREATE POLICY "Allow authorized admins to view leads"
  ON public.leads FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = 'lpu')
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );`;

interface AdminTaxonomiesProps {
  section: 'categories' | 'authors' | 'media' | 'settings';
}

export const AdminTaxonomiesAndMedia: React.FC<AdminTaxonomiesProps> = ({
  section,
}) => {
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [authors, setAuthors] = useState<CmsAuthor[]>([]);
  const [media, setMedia] = useState<CmsMediaItem[]>([]);
  const [settings, setSettings] = useState<CmsGlobalSettings>(
    DEFAULT_CMS_TAXONOMY.settings
  );
  const [blogs, setBlogs] = useState<CmsBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // New Category state
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // New Author state
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('');
  const [authAvatar, setAuthAvatar] = useState('/assets/lpu-ref/master-1.webp');
  const [authBio, setAuthBio] = useState('');

  // Media upload
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [tax, blogRes] = await Promise.all([
        fetchAdminTaxonomy(),
        fetchAdminBlogs(),
      ]);
      setCategories(tax.categories);
      setAuthors(tax.authors);
      setMedia(tax.media);
      setSettings(tax.settings);
      setBlogs(blogRes.posts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load CMS data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [section]);

  const handleSaveBundle = async (
    partial: {
      categories?: CmsCategory[];
      authors?: CmsAuthor[];
      media?: CmsMediaItem[];
      settings?: CmsGlobalSettings;
    },
    successMessage: string
  ) => {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await saveAdminTaxonomy(partial);
      setCategories(saved.categories);
      setAuthors(saved.authors);
      setMedia(saved.media);
      setSettings(saved.settings);
      setNotice(successMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const cleanSlug = slugifyValue(catSlug || catName);
    if (categories.some((c) => c.slug === cleanSlug)) {
      setError(`Category slug "${cleanSlug}" already exists.`);
      return;
    }
    const next: CmsCategory[] = [
      ...categories,
      {
        id: `cat-${Date.now()}`,
        name: catName.trim(),
        slug: cleanSlug,
        description: catDesc.trim(),
        createdAt: new Date().toISOString(),
      },
    ];
    await handleSaveBundle({ categories: next }, 'Category added.');
    setCatName('');
    setCatSlug('');
    setCatDesc('');
  };

  const handleDeleteCategory = async (cat: CmsCategory) => {
    const inUse = blogs.filter(
      (b) => b.category === cat.name || b.categorySlug === cat.slug
    );
    if (inUse.length > 0) {
      setError(
        `Cannot delete "${cat.name}" because ${inUse.length} blog post(s) currently use it. Reassign those posts first.`
      );
      return;
    }
    const next = categories.filter((c) => c.id !== cat.id);
    await handleSaveBundle({ categories: next }, `Removed category "${cat.name}".`);
  };

  const handleAddAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim()) return;
    const next: CmsAuthor[] = [
      ...authors,
      {
        id: `author-${Date.now()}`,
        name: authName.trim(),
        role: authRole.trim() || 'Editorial Contributor',
        avatarUrl: authAvatar.trim() || '/assets/lpu-ref/master-1.webp',
        bio: authBio.trim(),
        createdAt: new Date().toISOString(),
      },
    ];
    await handleSaveBundle({ authors: next }, 'Author added.');
    setAuthName('');
    setAuthRole('');
    setAuthBio('');
  };

  const handleDeleteAuthor = async (author: CmsAuthor) => {
    const inUse = blogs.filter((b) => b.authorId === author.id);
    if (inUse.length > 0) {
      setError(
        `Cannot delete "${author.name}" because ${inUse.length} blog post(s) are assigned to this author. Reassign posts first.`
      );
      return;
    }
    const next = authors.filter((a) => a.id !== author.id);
    await handleSaveBundle({ authors: next }, `Removed author "${author.name}".`);
  };

  const handleUploadMedia = async (file: File) => {
    setError('');
    setNotice('');
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      return;
    }
    setUploadingMedia(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const str = String(reader.result || '');
          resolve(str.includes(',') ? str.split(',')[1] : str);
        };
        reader.onerror = () => reject(new Error('File read error.'));
        reader.readAsDataURL(file);
      });
      const res = await uploadAdminMediaImage({
        fileName: file.name,
        mimeType: file.type,
        base64Data: base64,
        title: file.name.replace(/\.[^/.]+$/, ''),
        altText: `LPU Online ${file.name.replace(/\.[^/.]+$/, '')}`,
      });
      setMedia((prev) => [res.item, ...prev]);
      setNotice(
        res.storageMode === 'supabase-storage'
          ? 'Uploaded to Supabase Storage bucket blog-media.'
          : 'Saved to Media Library.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingMedia(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-xs text-zinc-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#F37321]" />
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
          {notice}
        </div>
      )}

      {/* CATEGORIES */}
      {section === 'categories' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              Blog Categories
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Powers category filters and SEO landing pages (/blogs/category/:slug/).
            </p>
          </div>

          <form
            onSubmit={handleAddCategory}
            className="bg-white border border-zinc-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Executive MBA"
                required
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                URL Slug
              </label>
              <input
                type="text"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder={slugifyValue(catName) || 'executive-mba'}
                className="w-full px-3 py-2 text-xs font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Description
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short SEO category summary"
                  className="flex-1 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] rounded-lg cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
            {categories.map((cat) => {
              const count = blogs.filter(
                (b) => b.category === cat.name || b.categorySlug === cat.slug
              ).length;
              return (
                <div
                  key={cat.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      {cat.name}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-400">
                      /blogs/category/{cat.slug} · {count} post(s)
                    </p>
                    {cat.description && (
                      <p className="text-xs text-zinc-600 mt-1">{cat.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteCategory(cat)}
                    className="p-2 text-zinc-500 hover:text-red-600 rounded hover:bg-red-50 cursor-pointer"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AUTHORS */}
      {section === 'authors' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              Editorial Authors
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Manage author profiles for E-E-A-T authority and BlogPosting JSON-LD attribution.
            </p>
          </div>

          <form
            onSubmit={handleAddAuthor}
            className="bg-white border border-zinc-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Author Name *
              </label>
              <input
                type="text"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                required
                placeholder="e.g. Dr. Rajesh Verma"
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Designation / Role
              </label>
              <input
                type="text"
                value={authRole}
                onChange={(e) => setAuthRole(e.target.value)}
                placeholder="e.g. Senior Management Faculty"
                className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Avatar Image URL
              </label>
              <input
                type="text"
                value={authAvatar}
                onChange={(e) => setAuthAvatar(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Short Bio
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={authBio}
                  onChange={(e) => setAuthBio(e.target.value)}
                  placeholder="Expertise & credentials..."
                  className="flex-1 px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {authors.map((a) => {
              const count = blogs.filter((b) => b.authorId === a.id).length;
              return (
                <div
                  key={a.id}
                  className="bg-white border border-zinc-200 rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={a.avatarUrl || '/assets/lpu-ref/master-1.webp'}
                      alt={a.name}
                      className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        {a.name}
                      </p>
                      <p className="text-xs font-medium text-[#F37321]">
                        {a.role}
                      </p>
                      <p className="text-xs text-zinc-600 mt-1">{a.bio}</p>
                      <p className="font-mono text-[11px] text-zinc-400 mt-1">
                        {count} assigned article(s)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteAuthor(a)}
                    className="p-1.5 text-zinc-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MEDIA LIBRARY */}
      {section === 'media' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-950">
                Media Library
              </h1>
              <p className="text-xs text-zinc-500 mt-1">
                Upload JPG, PNG, WebP, or GIF images (under 4 MB) for articles & featured banners.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg cursor-pointer">
              {uploadingMedia ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              Upload Image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadMedia(f);
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {media.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
              >
                <img
                  src={item.url}
                  alt={item.altText}
                  className="w-full h-44 object-cover border-b border-zinc-200"
                />
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      Alt: {item.altText}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                    <span className="font-mono text-[11px] text-zinc-400">
                      {Math.round((item.sizeBytes || 0) / 1024)} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.url);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1800);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-zinc-300 rounded hover:bg-zinc-50 cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy URL
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS & SQL MIGRATION */}
      {section === 'settings' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-950">
              CMS, CTA & Supabase Settings
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Configure global blog conversion CTA defaults and verify Supabase schema readiness.
            </p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-zinc-950">
              Global Blog Conversion CTA Defaults
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  University Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={UNIVERSITY_IDENTITY.universityName}
                  className="w-full px-3 py-2 text-xs bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Website Identifier (website_id)
                </label>
                <input
                  type="text"
                  readOnly
                  value={UNIVERSITY_IDENTITY.websiteId}
                  className="w-full px-3 py-2 text-xs font-mono bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Default CTA Heading / Button Text
                </label>
                <input
                  type="text"
                  value={settings.defaultCtaText}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, defaultCtaText: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Default Pre-Selected Program
                </label>
                <select
                  value={settings.defaultCtaCourse}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, defaultCtaCourse: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg"
                >
                  {PROGRAMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortCode} — {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.ctaEnabledByDefault}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    ctaEnabledByDefault: e.target.checked,
                  }))
                }
                className="accent-[#F37321]"
              />
              Enable bottom Lead Conversion Form automatically on all new blog posts
            </label>

            <div>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleSaveBundle({ settings }, 'Global CTA settings updated.')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Global Settings
              </button>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#F37321]" />
                <h2 className="font-display text-base font-bold text-zinc-950">
                  Supabase Schema & RLS Migration SQL
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(MIGRATION_SQL_SNIPPET);
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied SQL
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy SQL Snippet
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-zinc-600">
              Full non-destructive migration file is saved at{' '}
              <span className="font-mono text-zinc-900">
                supabase/migrations/20261129_lpu_cms_and_leads.sql
              </span>
              . Execute it once in your Supabase SQL Editor to enable extended tracking columns and admin SELECT RLS on <span className="font-mono">public.leads</span>.
            </p>
            <pre className="p-3.5 rounded-lg bg-zinc-950 text-zinc-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
              {MIGRATION_SQL_SNIPPET}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
