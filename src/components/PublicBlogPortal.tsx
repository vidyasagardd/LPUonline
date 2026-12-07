import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  Loader2,
  Search,
  Tag,
  User,
} from 'lucide-react';
import type { CmsAuthor, CmsBlogPost, CmsCategory } from '../types/cms';
import { extractTocFromHtml } from '../utils/blogCodec';
import { GlobalAdmissionForm } from './GlobalAdmissionForm';
import type { ApplicationModalLeadContext, SubmittedApplication } from './Modals';
import { RichHtmlRenderer } from './RichHtmlRenderer';

interface PublicBlogPortalProps {
  posts: CmsBlogPost[];
  categories: CmsCategory[];
  authors: CmsAuthor[];
  loading: boolean;
  activeSlug: string | null;
  activeCategorySlug: string | null;
  onNavigate: (path: string) => void;
  onApplyClick: (
    programId?: string,
    scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant',
    leadContext?: ApplicationModalLeadContext
  ) => void;
  onSubmittedLead: (app: SubmittedApplication) => void;
}

function estimateReadTime(html: string): string {
  const plain = html.replace(/<[^>]+>/g, ' ').trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const mins = Math.max(2, Math.ceil(words / 200));
  return `${mins} min read`;
}

function formatDisplayDate(iso: string | null): string {
  if (!iso) return 'Recent';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const PublicBlogPortal: React.FC<PublicBlogPortalProps> = ({
  posts,
  categories,
  authors,
  loading,
  activeSlug,
  activeCategorySlug,
  onNavigate,
  onApplyClick,
  onSubmittedLead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const activePost = useMemo(
    () => (activeSlug ? posts.find((p) => p.slug === activeSlug) || null : null),
    [activeSlug, posts]
  );

  const activeCategoryObj = useMemo(
    () =>
      activeCategorySlug
        ? categories.find((c) => c.slug === activeCategorySlug) || null
        : null,
    [activeCategorySlug, categories]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategorySlug && p.categorySlug !== activeCategorySlug) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, activeCategorySlug, searchQuery]);

  if (loading && posts.length === 0) {
    return (
      <section className="py-24 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex flex-col items-center justify-center gap-3 text-zinc-500">
          <Loader2 className="w-6 h-6 animate-spin text-[#F37321]" />
          <p className="text-sm font-medium">Loading LPU Online Blog & Insights...</p>
        </div>
      </section>
    );
  }

  // =========================================================================
  // ARTICLE DETAIL VIEW (/blogs/:slug/)
  // =========================================================================
  if (activeSlug) {
    if (!activePost) {
      return (
        <section className="py-20 bg-white">
          <div className="max-w-[820px] mx-auto px-4 sm:px-6 text-center space-y-4">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Article Not Found
            </h1>
            <p className="text-sm text-zinc-600">
              This LPU Online article may have been moved, unpublished, or scheduled for a future date.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/blogs')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#F37321] rounded-md cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Browse All LPU Blogs
            </button>
          </div>
        </section>
      );
    }

    const authorObj =
      authors.find((a) => a.id === activePost.authorId) || {
        name: activePost.authorName || 'LPU Editorial Desk',
        role: 'Academic Advisory Team',
        avatarUrl: '/assets/lpu-ref/master-1.webp',
        bio: 'Official academic and career guidance desk for LPU Online UGC-DEB entitled programs.',
      };

    const { htmlWithAnchors, toc } = extractTocFromHtml(activePost.contentHtml || '');
    const relatedPosts = posts
      .filter((p) => p.id !== activePost.id)
      .sort((a, b) =>
        a.category === activePost.category && b.category !== activePost.category ? -1 : 1
      )
      .slice(0, 3);

    const blogLeadContext: ApplicationModalLeadContext = {
      sourceType: 'blog',
      sourcePage: `/blogs/${activePost.slug}`,
      sourceBlogTitle: activePost.title,
      sourceBlogSlug: activePost.slug,
      formName: 'Blog Article Apply Now Modal',
    };

    return (
      <article className="bg-white py-8 sm:py-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="text-xs text-zinc-500 mb-6 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#F37321] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate('/blogs')}
              className="hover:text-[#F37321] cursor-pointer"
            >
              Blogs
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate(`/blogs/category/${activePost.categorySlug}`)}
              className="hover:text-[#F37321] cursor-pointer"
            >
              {activePost.category}
            </button>
            <span>/</span>
            <span className="text-zinc-900 font-medium truncate max-w-[260px]">
              {activePost.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Article Column */}
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onNavigate(`/blogs/category/${activePost.categorySlug}`)}
                  className="inline-block text-xs font-bold uppercase tracking-wider text-[#F37321] hover:underline cursor-pointer"
                >
                  {activePost.category}
                </button>
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-zinc-950 leading-tight">
                  {activePost.title}
                </h1>
                {activePost.excerpt && (
                  <p className="text-base text-zinc-600 leading-relaxed">
                    {activePost.excerpt}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-zinc-500 border-t border-zinc-200">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
                    <User className="w-3.5 h-3.5 text-[#F37321]" />
                    {authorObj.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    Published: {formatDisplayDate(activePost.publishedAt || activePost.createdAt)}
                  </span>
                  {activePost.updatedAt && (
                    <span className="text-zinc-400">
                      Updated: {formatDisplayDate(activePost.updatedAt)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    {estimateReadTime(activePost.contentHtml)}
                  </span>
                </div>
              </div>

              {activePost.featuredImage && (
                <img
                  src={activePost.featuredImage}
                  alt={activePost.imageAlt || activePost.title}
                  title={activePost.imageTitle || activePost.title}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full rounded-xl border border-zinc-200 object-cover max-h-[440px]"
                />
              )}

              {/* Table of Contents */}
              {toc.length > 0 && (
                <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200">
                  <h2 className="font-display text-sm font-bold text-zinc-950 mb-2.5 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#F37321]" />
                    Table of Contents
                  </h2>
                  <ul className="space-y-1.5 text-sm">
                    {toc.map((item) => (
                      <li
                        key={item.id}
                        style={{ paddingLeft: `${(item.level - 2) * 14}px` }}
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            const target = document.getElementById(item.id);
                            target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="text-zinc-700 hover:text-[#F37321] font-medium"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Rich Article Body with Inline CTA & Inline Lead Form Support */}
              <RichHtmlRenderer
                html={htmlWithAnchors}
                renderCtaBlock={() => (
                  <div className="my-6 p-5 sm:p-6 rounded-xl bg-orange-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#F37321]">
                        Lovely Professional University (LPU Online)
                      </p>
                      <p className="font-display text-lg font-bold text-zinc-950 mt-0.5">
                        {activePost.ctaText || 'Apply Now for LPU Online Admission'}
                      </p>
                      <p className="text-xs text-zinc-600 mt-1">
                        UGC-DEB Entitled · NAAC A++ Grade · Weekend Live Classes &amp; No-Cost EMI
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyClick(
                          activePost.ctaCourse || 'mba',
                          'standard',
                          blogLeadContext
                        )
                      }
                      className="shrink-0 px-5 py-2.5 text-sm font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-md cursor-pointer"
                    >
                      Apply Now
                    </button>
                  </div>
                )}
                renderLeadFormBlock={(cfg) => (
                  <div className="my-7">
                    <GlobalAdmissionForm
                      sourceType="blog"
                      sourcePage={`/blogs/${activePost.slug}`}
                      sourceBlogTitle={activePost.title}
                      sourceBlogSlug={activePost.slug}
                      formName="Inline Blog Lead Form"
                      defaultCourseId={activePost.ctaCourse || ''}
                      heading={
                        cfg?.heading ||
                        activePost.ctaText ||
                        'Get Free Counseling'
                      }
                      subheading={
                        cfg?.subtext !== undefined
                          ? cfg.subtext
                          : 'Fill the form and our team will call you back'
                      }
                      submitLabel={cfg?.buttonText || 'Apply Now'}
                      onSuccess={onSubmittedLead}
                    />
                  </div>
                )}
              />

              {/* Tags */}
              {activePost.tags.length > 0 && (
                <div className="pt-4 border-t border-zinc-200 flex flex-wrap items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-zinc-400" />
                  {activePost.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-xs bg-zinc-100 text-zinc-700 rounded-md border border-zinc-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* FAQ Accordion */}
              {activePost.faqs && activePost.faqs.length > 0 && (
                <section className="pt-6 border-t border-zinc-200 space-y-4">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-950">
                    Frequently Asked Questions
                  </h2>
                  <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl overflow-hidden">
                    {activePost.faqs.map((faq) => {
                      const isOpen = openFaqId === faq.id;
                      return (
                        <div key={faq.id} className="bg-white">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                            className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-zinc-900 hover:bg-zinc-50 cursor-pointer"
                          >
                            <span>{faq.question}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 text-sm text-zinc-600 leading-relaxed">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Author Bio Box */}
              <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-start gap-4">
                <img
                  src={authorObj.avatarUrl || '/assets/lpu-ref/master-1.webp'}
                  alt={authorObj.name}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 rounded-full object-cover border border-zinc-200 shrink-0"
                />
                <div>
                  <p className="text-xs font-semibold text-[#F37321] uppercase">
                    Written By
                  </p>
                  <p className="font-display text-base font-bold text-zinc-950">
                    {authorObj.name}
                  </p>
                  <p className="text-xs text-zinc-500 mb-1">{authorObj.role}</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">{authorObj.bio}</p>
                </div>
              </div>

              {/* End-of-Article Lead Capture Form */}
              {activePost.ctaEnabled && (
                <GlobalAdmissionForm
                  sourceType="blog"
                  sourcePage={`/blogs/${activePost.slug}`}
                  sourceBlogTitle={activePost.title}
                  sourceBlogSlug={activePost.slug}
                  formName="Article Bottom Admission Form"
                  defaultCourseId={activePost.ctaCourse || ''}
                  heading={activePost.ctaText || 'Apply Now for LPU Online Admission'}
                  submitLabel="Apply Now"
                  onSuccess={onSubmittedLead}
                />
              )}
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <GlobalAdmissionForm
                compact
                sourceType="blog"
                sourcePage={`/blogs/${activePost.slug}`}
                sourceBlogTitle={activePost.title}
                sourceBlogSlug={activePost.slug}
                formName="Blog Sidebar Quick Enquiry"
                defaultCourseId={activePost.ctaCourse || ''}
                heading="Get Free LPU Counseling"
                subheading="Download fee brochure, syllabus & check scholarship eligibility."
                submitLabel="Apply Now"
                onSuccess={onSubmittedLead}
              />

              {relatedPosts.length > 0 && (
                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
                  <h3 className="font-display text-base font-bold text-zinc-950">
                    Related LPU Guides
                  </h3>
                  <div className="space-y-3.5">
                    {relatedPosts.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onNavigate(`/blogs/${rel.slug}`)}
                        className="w-full text-left flex items-start gap-3 group cursor-pointer"
                      >
                        <img
                          src={rel.featuredImage}
                          alt={rel.imageAlt || rel.title}
                          loading="lazy"
                          decoding="async"
                          className="w-16 h-12 rounded object-cover border border-zinc-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 group-hover:text-[#F37321] line-clamp-2">
                            {rel.title}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {rel.category}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </article>
    );
  }

  // =========================================================================
  // PUBLIC BLOG LISTING & CATEGORY VIEW (/blogs/ & /blogs/category/:slug/)
  // =========================================================================
  const featuredPost = filteredPosts[0] || null;
  const remainingPosts = featuredPost ? filteredPosts.slice(1) : [];

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-zinc-50 border-b border-zinc-200 py-10 sm:py-14">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-5">
          <div className="max-w-3xl space-y-2.5">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#F37321]">
              {activeCategoryObj ? activeCategoryObj.name : 'LPU Online Official Blog'}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950">
              {activeCategoryObj
                ? `${activeCategoryObj.name} Guides & Insights`
                : 'Career, Admissions & Online Degree Insights'}
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {activeCategoryObj?.description ||
                'Expert career guides on UGC-entitled Online MBA, MCA, BBA, BCA, DEB-ID generation, degree equivalence, and LPU Online admissions.'}
            </p>
          </div>

          {/* Search & Category Navigation */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/blogs')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  !activeCategorySlug
                    ? 'bg-[#F37321] text-white border-[#F37321]'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#F37321]'
                }`}
              >
                All Articles
              </button>
              {categories.map((cat) => {
                const isActive = activeCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate(`/blogs/category/${cat.slug}`)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F37321] text-white border-[#F37321]'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#F37321]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, MBA, DEB-ID..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Articles Feed */}
      <section className="py-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-12">
          {filteredPosts.length === 0 ? (
            <div className="p-10 rounded-xl bg-zinc-50 border border-zinc-200 text-center space-y-3">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                No Published Articles Yet
              </h2>
              <p className="text-sm text-zinc-600 max-w-lg mx-auto">
                No published LPU Online articles matched your filter. Published articles created from the protected CMS portal will appear here automatically.
              </p>
              {activeCategorySlug && (
                <button
                  type="button"
                  onClick={() => onNavigate('/blogs')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#F37321] rounded-md cursor-pointer"
                >
                  View All Categories
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Featured Article Card */}
              {featuredPost && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
                  <div className="lg:col-span-6">
                    <img
                      src={featuredPost.featuredImage}
                      alt={featuredPost.imageAlt || featuredPost.title}
                      decoding="async"
                      className="w-full h-64 lg:h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-[#F37321] uppercase">
                          Featured · {featuredPost.category}
                        </span>
                        <span className="text-zinc-300">·</span>
                        <span className="text-zinc-500">
                          {estimateReadTime(featuredPost.contentHtml)}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 leading-snug">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/blogs/${featuredPost.slug}`)}
                          className="text-left hover:text-[#F37321] cursor-pointer"
                        >
                          {featuredPost.title}
                        </button>
                      </h2>
                      <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-200 text-xs">
                      <span className="text-zinc-500">
                        By <strong className="text-zinc-800">{featuredPost.authorName}</strong> ·{' '}
                        {formatDisplayDate(featuredPost.publishedAt || featuredPost.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/blogs/${featuredPost.slug}`)}
                        className="inline-flex items-center gap-1 font-semibold text-[#F37321] hover:underline cursor-pointer"
                      >
                        Read Article <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Article Grid */}
              {remainingPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {remainingPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#F37321] transition-colors"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/blogs/${post.slug}`)}
                          className="block w-full cursor-pointer"
                        >
                          <img
                            src={post.featuredImage}
                            alt={post.imageAlt || post.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-48 object-cover border-b border-zinc-200"
                          />
                        </button>
                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate(`/blogs/category/${post.categorySlug}`)
                              }
                              className="font-bold text-[#F37321] hover:underline cursor-pointer"
                            >
                              {post.category}
                            </button>
                            <span className="text-zinc-500">
                              {estimateReadTime(post.contentHtml)}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-zinc-950 leading-snug">
                            <button
                              type="button"
                              onClick={() => onNavigate(`/blogs/${post.slug}`)}
                              className="text-left hover:text-[#F37321] cursor-pointer"
                            >
                              {post.title}
                            </button>
                          </h3>
                          <p className="text-xs text-zinc-600 leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-zinc-100 flex items-center justify-between text-xs">
                        <span className="text-zinc-500">
                          {formatDisplayDate(post.publishedAt || post.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/blogs/${post.slug}`)}
                          className="inline-flex items-center gap-1 font-semibold text-[#F37321] hover:underline cursor-pointer"
                        >
                          Read More <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Global Lead Form Below Blog Directory */}
          <GlobalAdmissionForm
            sourceType="blog"
            sourcePage={
              activeCategorySlug ? `/blogs/category/${activeCategorySlug}` : '/blogs'
            }
            formName="Blog Directory Enquiry Form"
            heading="Need Help Choosing the Right LPU Online Degree?"
            subheading="Submit your details for instant fee details, eligibility verification, and Jan 2027 admission counseling."
            submitLabel="Apply Now"
            onSuccess={onSubmittedLead}
          />
        </div>
      </section>
    </div>
  );
};
