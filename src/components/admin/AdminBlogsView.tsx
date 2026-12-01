import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  DownloadCloud,
  Edit3,
  Eye,
  FilePlus2,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { INITIAL_BLOG_POSTS } from '../../data/pagesData';
import {
  createAdminBlog,
  deleteAdminBlog,
  fetchAdminBlogs,
  fetchAdminTaxonomy,
  updateAdminBlog,
} from '../../services/cmsService';
import type { BlogPostStatus, CmsBlogPost, CmsCategory } from '../../types/cms';
import { slugifyValue } from '../../utils/blogCodec';
import { RichHtmlRenderer } from '../RichHtmlRenderer';

interface AdminBlogsViewProps {
  onNewBlog: () => void;
  onEditBlog: (post: CmsBlogPost) => void;
  onPostsUpdated?: () => void;
}

const PAGE_SIZE = 10;

export const AdminBlogsView: React.FC<AdminBlogsViewProps> = ({
  onNewBlog,
  onEditBlog,
  onPostsUpdated,
}) => {
  const [posts, setPosts] = useState<CmsBlogPost[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [importingStarters, setImportingStarters] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BlogPostStatus>('all');
  const [page, setPage] = useState(1);

  const [previewPost, setPreviewPost] = useState<CmsBlogPost | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [blogsRes, taxRes] = await Promise.all([
        fetchAdminBlogs(),
        fetchAdminTaxonomy(),
      ]);
      setPosts(blogsRes.posts);
      setCategories(taxRes.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blogs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.focusKeyword.toLowerCase().includes(q)
      );
    });
  }, [posts, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const pagedPosts = filteredPosts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, statusFilter]);

  const handleTogglePublish = async (post: CmsBlogPost) => {
    setBusyId(post.id);
    setError('');
    setNotice('');
    try {
      const nextStatus: BlogPostStatus =
        post.status === 'published' ? 'draft' : 'published';
      const { post: updated } = await updateAdminBlog(post.id, {
        status: nextStatus,
        publishedAt:
          nextStatus === 'published' ? new Date().toISOString() : null,
      });
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setNotice(
        `Updated "${updated.title}" to ${
          nextStatus === 'published' ? 'Published' : 'Draft'
        }.`
      );
      onPostsUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (post: CmsBlogPost) => {
    setBusyId(post.id);
    setError('');
    setNotice('');
    try {
      const { post: created } = await createAdminBlog({
        ...post,
        id: undefined,
        title: `${post.title} (Copy)`,
        slug: `${post.slug}-copy-${Date.now().toString().slice(-4)}`,
        status: 'draft',
        publishedAt: null,
      });
      setPosts((prev) => [created, ...prev]);
      setNotice(`Duplicated "${post.title}" as a new draft.`);
      onPostsUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not duplicate blog post.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (postId: string) => {
    setBusyId(postId);
    setError('');
    setNotice('');
    try {
      await deleteAdminBlog(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setConfirmDeleteId(null);
      setNotice('Blog post permanently deleted from Supabase.');
      onPostsUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete blog post.');
    } finally {
      setBusyId(null);
    }
  };

  const handleImportStarterArticles = async () => {
    setImportingStarters(true);
    setError('');
    setNotice('');
    try {
      let imported = 0;
      for (const starter of INITIAL_BLOG_POSTS) {
        const htmlParts = starter.sections
          .map((sec) => {
            const bulletHtml = sec.bullets?.length
              ? `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
              : '';
            return `<h2>${sec.heading}</h2><p>${sec.body}</p>${bulletHtml}`;
          })
          .join('\n');

        await createAdminBlog({
          title: starter.title,
          slug: starter.slug,
          excerpt: starter.excerpt,
          contentHtml: `${htmlParts}\n<p>[[APPLY_NOW_CTA]]</p>`,
          featuredImage: starter.coverImage,
          imageAlt: starter.coverImageAlt || starter.title,
          imageTitle: starter.title,
          status: 'published',
          category: starter.category,
          categorySlug: slugifyValue(starter.category),
          tags: starter.focusKeywords,
          authorId: 'author-lpu-desk',
          authorName: starter.author,
          metaTitle: starter.seoTitle,
          metaDescription: starter.metaDescription,
          focusKeyword: starter.focusKeywords[0] || '',
          primaryKeyword: starter.focusKeywords[0] || '',
          robots: 'index, follow',
          faqs: (starter.faqs || []).map((f, i) => ({
            id: `faq-${i}-${Date.now()}`,
            question: f.q,
            answer: f.a,
          })),
          ctaEnabled: true,
          ctaText: 'Apply Now for LPU Online Admission',
          schemaType: starter.schemaType || 'BlogPosting',
          relatedPaths: starter.relatedPaths,
        });
        imported += 1;
      }
      await loadAll();
      setNotice(`Imported ${imported} LPU Online starter articles into Supabase.`);
      onPostsUpdated?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to import starter articles.'
      );
    } finally {
      setImportingStarters(false);
    }
  };

  const statusBadge = (status: BlogPostStatus) => {
    switch (status) {
      case 'published':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'scheduled':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'pending_review':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-950">
            All LPU Blog Posts
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Scoped strictly to website_id = lpu · Publish, schedule, edit, preview, or delete articles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {posts.length === 0 && !loading && (
            <button
              type="button"
              onClick={handleImportStarterArticles}
              disabled={importingStarters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-800 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer"
            >
              {importingStarters ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <DownloadCloud className="w-3.5 h-3.5 text-[#F37321]" />
              )}
              Import 4 Starter LPU Articles
            </button>
          )}
          <button
            type="button"
            onClick={onNewBlog}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            New Blog
          </button>
        </div>
      </div>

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

      {/* Filters */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, slug, keyword..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | BlogPostStatus)}
          className="px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending Review</option>
          <option value="scheduled">Scheduled</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#F37321]" />
            Loading articles...
          </div>
        ) : pagedPosts.length === 0 ? (
          <div className="py-16 text-center px-4 space-y-2">
            <p className="text-sm font-semibold text-zinc-900">
              No matching blog articles found
            </p>
            <p className="text-xs text-zinc-500">
              Create a new SEO article or import starter LPU Online articles to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] font-bold text-zinc-600 uppercase tracking-wide">
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">SEO Keyword</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-xs">
                {pagedPosts.map((post) => {
                  const isBusy = busyId === post.id;
                  return (
                    <tr key={post.id} className="hover:bg-zinc-50/70">
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.featuredImage}
                            alt={post.imageAlt || post.title}
                            className="w-12 h-9 rounded object-cover border border-zinc-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onEditBlog(post)}
                              className="font-semibold text-zinc-900 hover:text-[#F37321] truncate block text-left cursor-pointer"
                            >
                              {post.title}
                            </button>
                            <p className="font-mono text-[11px] text-zinc-400 truncate">
                              /blogs/{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-700 whitespace-nowrap">
                        {post.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded ${statusBadge(
                            post.status
                          )}`}
                        >
                          {post.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-600 max-w-[160px] truncate">
                        {post.focusKeyword || post.primaryKeyword || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                        {post.updatedAt ? post.updatedAt.slice(0, 10) : '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePublish(post)}
                            className="px-2 py-1 text-[11px] font-semibold border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                          >
                            {post.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            title="Preview"
                            onClick={() => setPreviewPost(post)}
                            className="p-1.5 text-zinc-600 hover:text-zinc-950 rounded hover:bg-zinc-100 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => onEditBlog(post)}
                            className="p-1.5 text-zinc-600 hover:text-[#F37321] rounded hover:bg-orange-50 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Duplicate"
                            disabled={isBusy}
                            onClick={() => handleDuplicate(post)}
                            className="p-1.5 text-zinc-600 hover:text-zinc-950 rounded hover:bg-zinc-100 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === post.id ? (
                            <div className="inline-flex items-center gap-1 ml-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(post.id)}
                                className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-1 text-[11px] text-zinc-600 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              title="Delete"
                              onClick={() => setConfirmDeleteId(post.id)}
                              className="p-1.5 text-zinc-500 hover:text-red-600 rounded hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
            <span>
              Page {page} of {totalPages} ({filteredPosts.length} posts)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-zinc-300 rounded disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-zinc-300 rounded disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-zinc-950/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewPost(null)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-[#F37321] uppercase">
                  Article Preview · {previewPost.status}
                </span>
                <h2 className="font-display text-base font-bold text-zinc-950 truncate">
                  {previewPost.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                className="p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5">
              {previewPost.featuredImage && (
                <img
                  src={previewPost.featuredImage}
                  alt={previewPost.imageAlt || previewPost.title}
                  className="w-full max-h-72 object-cover rounded-xl border border-zinc-200"
                />
              )}
              <p className="text-sm text-zinc-600">{previewPost.excerpt}</p>
              <RichHtmlRenderer
                html={previewPost.contentHtml}
                renderCtaBlock={() => (
                  <div className="my-5 p-4 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-zinc-900">
                      {previewPost.ctaText || 'Apply Now for LPU Online Admission'}
                    </span>
                    <span className="px-3 py-1.5 text-xs font-semibold text-white bg-[#F37321] rounded">
                      Apply Now
                    </span>
                  </div>
                )}
                renderLeadFormBlock={() => (
                  <div className="my-5 p-4 rounded-xl bg-zinc-100 border border-zinc-200 text-xs text-zinc-600">
                    [Inline LPU Admission Lead Form renders here on public blog view]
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
