import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProgramsSection } from './components/ProgramsSection';
import { LmsAndFacultySection } from './components/LmsAndFacultySection';
import { OutcomesAndCareersSection } from './components/OutcomesAndCareersSection';
import { AdmissionsAndFooter } from './components/AdmissionsAndFooter';
import { FloatingContactWidget } from './components/FloatingContactWidget';
import type {
  ApplicationModalLeadContext,
  SubmittedApplication,
} from './components/Modals';
import type { AdminRouteKey } from './components/admin/AdminLayout';
import { PROGRAMS, type ProgramItem } from './data/lpuData';
import { ADMISSION_PAGES } from './data/pagesData';
import { supabase } from './lib/supabase';
import {
  fetchPublicPublishedBlogs,
  verifyAdminSession,
} from './services/cmsService';
import type { CmsAuthor, CmsBlogPost, CmsCategory } from './types/cms';
import { DEFAULT_CMS_TAXONOMY } from './utils/blogCodec';
import { applyRouteSeo, buildCmsBlogPostJsonLd } from './utils/seo';

const ProgramLandingPage = lazy(() =>
  import('./components/ProgramLandingPage').then((m) => ({
    default: m.ProgramLandingPage,
  }))
);
const AdmissionLandingPage = lazy(() =>
  import('./components/AdmissionLandingPage').then((m) => ({
    default: m.AdmissionLandingPage,
  }))
);
const PublicBlogPortal = lazy(() =>
  import('./components/PublicBlogPortal').then((m) => ({
    default: m.PublicBlogPortal,
  }))
);

const AdminLoginView = lazy(() =>
  import('./components/admin/AdminLoginView').then((m) => ({
    default: m.AdminLoginView,
  }))
);
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  }))
);
const AdminDashboardView = lazy(() =>
  import('./components/admin/AdminDashboardView').then((m) => ({
    default: m.AdminDashboardView,
  }))
);
const AdminBlogsView = lazy(() =>
  import('./components/admin/AdminBlogsView').then((m) => ({
    default: m.AdminBlogsView,
  }))
);
const AdminBlogEditorView = lazy(() =>
  import('./components/admin/AdminBlogEditorView').then((m) => ({
    default: m.AdminBlogEditorView,
  }))
);
const AdminTaxonomiesAndMedia = lazy(() =>
  import('./components/admin/AdminTaxonomiesAndMedia').then((m) => ({
    default: m.AdminTaxonomiesAndMedia,
  }))
);
const AdminLeadsView = lazy(() =>
  import('./components/admin/AdminLeadsView').then((m) => ({
    default: m.AdminLeadsView,
  }))
);

const ProgramDetailModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ProgramDetailModal }))
);
const ApplicationModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ApplicationModal }))
);
const UgcNoticeModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.UgcNoticeModal }))
);
const StudentLoginModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.StudentLoginModal }))
);
const LmsTourModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.LmsTourModal }))
);
const CompareModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.CompareModal }))
);

const RouteLoadingFallback = () => (
  <div className="min-h-[45vh] flex items-center justify-center text-sm text-zinc-500">
    Loading LPU Online...
  </div>
);

const STORAGE_SHORTLIST_KEY = 'lpu_online_shortlist_v1';
const STORAGE_APPS_KEY = 'lpu_online_applications_v1';

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  return raw.length > 1 && raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizePath(window.location.pathname || '/');
  });

  const [selectedProgram, setSelectedProgram] = useState<ProgramItem | null>(null);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyProgramId, setApplyProgramId] = useState('mba');
  const [applyScholarshipMode, setApplyScholarshipMode] = useState<
    'standard' | 'jai-jawan' | 'student-grant'
  >('standard');
  const [applyLeadContext, setApplyLeadContext] = useState<
    ApplicationModalLeadContext | undefined
  >(undefined);
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [noticeTab, setNoticeTab] = useState<'equivalency' | 'aicte'>('equivalency');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [lmsTourOpen, setLmsTourOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Public Blogs State (fetched on demand when browsing /blogs* or refreshed after admin updates)
  const [publicPosts, setPublicPosts] = useState<CmsBlogPost[]>([]);
  const [publicCategories, setPublicCategories] = useState<CmsCategory[]>(
    DEFAULT_CMS_TAXONOMY.categories
  );
  const [publicAuthors, setPublicAuthors] = useState<CmsAuthor[]>(
    DEFAULT_CMS_TAXONOMY.authors
  );
  const [blogsLoading, setBlogsLoading] = useState(false);
  const blogsFetchedRef = useRef(false);

  // Protected Admin Session & Editing State
  const [adminChecking, setAdminChecking] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<CmsBlogPost | null>(null);

  const [shortlistIds, setShortlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHORTLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [submittedApps, setSubmittedApps] = useState<SubmittedApplication[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_APPS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHORTLIST_KEY, JSON.stringify(shortlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [shortlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPS_KEY, JSON.stringify(submittedApps));
    } catch {
      // Ignore storage quota errors
    }
  }, [submittedApps]);

  const reloadPublicBlogs = useCallback(async () => {
    setBlogsLoading(true);
    try {
      const res = await fetchPublicPublishedBlogs();
      blogsFetchedRef.current = true;
      setPublicPosts(res.posts || []);
      if (res.taxonomy?.categories?.length) {
        setPublicCategories(res.taxonomy.categories);
      }
      if (res.taxonomy?.authors?.length) {
        setPublicAuthors(res.taxonomy.authors);
      }
    } catch {
      // Keep current posts if network fails transiently
    } finally {
      setBlogsLoading(false);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname || '/'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((rawPath: string) => {
    const path = normalizePath(rawPath);
    if (typeof window !== 'undefined') {
      if (normalizePath(window.location.pathname) !== path) {
        window.history.pushState({}, '', path);
      }
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Resolve current route cleanly
  const routeInfo = useMemo(() => {
    if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
      const sub = currentPath === '/admin' ? '' : currentPath.replace('/admin/', '');
      let adminKey: AdminRouteKey | 'login' = 'dashboard';
      if (sub === 'login') adminKey = 'login';
      else if (sub === 'blogs') adminKey = 'blogs';
      else if (sub.startsWith('blog-editor')) adminKey = 'blog-editor';
      else if (sub === 'categories') adminKey = 'categories';
      else if (sub === 'authors') adminKey = 'authors';
      else if (sub === 'media') adminKey = 'media';
      else if (sub === 'leads') adminKey = 'leads';
      else if (sub === 'settings') adminKey = 'settings';
      return { type: 'admin' as const, adminKey };
    }

    if (currentPath.startsWith('/programs/')) {
      const id = currentPath.replace('/programs/', '').split('/')[0];
      const program = PROGRAMS.find((p) => p.id === id);
      if (program) return { type: 'program' as const, program };
    }

    if (currentPath.startsWith('/admissions/')) {
      const slug = currentPath.replace('/admissions/', '').split('/')[0];
      const page = ADMISSION_PAGES[slug];
      if (page) return { type: 'admission' as const, page };
    }

    if (
      currentPath === '/blogs' ||
      currentPath.startsWith('/blogs/') ||
      currentPath === '/blog' ||
      currentPath.startsWith('/blog/')
    ) {
      if (currentPath.startsWith('/blogs/category/')) {
        const categorySlug =
          currentPath.replace('/blogs/category/', '').split('/')[0] || null;
        return {
          type: 'blog' as const,
          slug: null,
          categorySlug,
        };
      }
      const prefix = currentPath.startsWith('/blogs/') ? '/blogs/' : '/blog/';
      const slug =
        currentPath === '/blogs' || currentPath === '/blog'
          ? null
          : currentPath.replace(prefix, '').split('/')[0] || null;
      return { type: 'blog' as const, slug, categorySlug: null };
    }

    if (currentPath === '/' || currentPath === '') {
      return { type: 'home' as const };
    }

    return { type: 'not-found' as const };
  }, [currentPath]);

  // Fetch public blogs strictly on /blogs* visits (never blocking homepage LCP)
  useEffect(() => {
    if (routeInfo.type === 'blog' && !blogsFetchedRef.current) {
      reloadPublicBlogs();
    }
  }, [routeInfo.type, reloadPublicBlogs]);

  // Verify admin session strictly when visiting /admin/*
  useEffect(() => {
    if (routeInfo.type !== 'admin') return;
    let cancelled = false;
    setAdminChecking(true);

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!data.session) {
          if (!cancelled) setAdminEmail(null);
          return;
        }
        try {
          const verified = await verifyAdminSession();
          if (!cancelled) {
            setAdminEmail(verified.authorized ? verified.email : null);
          }
        } catch {
          if (!cancelled) setAdminEmail(null);
        }
      })
      .finally(() => {
        if (!cancelled) setAdminChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [routeInfo.type, currentPath]);

  // Apply dynamic per-page Technical SEO + Schema.org JSON-LD
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    if (routeInfo.type === 'admin') {
      applyRouteSeo({
        title: 'Admin CMS & Lead Portal | LPU Online',
        description: 'Restricted administrator workspace for LPU Online.',
        path: currentPath,
        robots: 'noindex, nofollow',
      });
      return;
    }

    if (routeInfo.type === 'program') {
      const p = routeInfo.program;
      applyRouteSeo({
        title: `Online ${p.shortCode} — ${p.title} | Fees & Admissions | LPU Online`,
        description: `${p.summary} Duration: ${p.duration}. Semester Fee ₹${p.feePerSem.toLocaleString('en-IN')}. Apply now at NAAC A++ LPU Online.`,
        keywords: [
          `Online ${p.shortCode}`,
          `LPU Online ${p.shortCode}`,
          p.title,
          `${p.shortCode} fees`,
          'UGC entitled online degree',
        ],
        path: `/programs/${p.id}`,
        jsonLd: [
          {
            '@type': 'Course',
            name: `Online ${p.title} (${p.shortCode})`,
            description: p.summary,
            provider: {
              '@type': 'EducationalOrganization',
              name: 'Lovely Professional University Online',
            },
            offers: {
              '@type': 'Offer',
              price: p.feePerSem,
              priceCurrency: 'INR',
              category: 'Semester Fee',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: p.shortCode,
                item: `${origin}/programs/${p.id}`,
              },
            ],
          },
        ],
      });
      return;
    }

    if (routeInfo.type === 'admission') {
      const page = routeInfo.page;
      applyRouteSeo({
        title: page.seoTitle,
        description: page.metaDescription,
        keywords: page.keywords,
        path: `/admissions/${page.slug}`,
        jsonLd: [
          {
            '@type': 'WebPage',
            name: page.seoTitle,
            description: page.metaDescription,
          },
          ...(page.faqs
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: page.faqs.map((f) => ({
                    '@type': 'Question',
                    name: f.q,
                    acceptedAnswer: { '@type': 'Answer', text: f.a },
                  })),
                },
              ]
            : []),
        ],
      });
      return;
    }

    if (routeInfo.type === 'blog') {
      const post = routeInfo.slug
        ? publicPosts.find((b) => b.slug === routeInfo.slug) || null
        : null;
      if (post) {
        applyRouteSeo({
          title: post.metaTitle || post.title,
          description: post.metaDescription || post.excerpt,
          keywords: [post.focusKeyword, post.primaryKeyword, ...(post.tags || [])].filter(
            Boolean
          ),
          path: `/blogs/${post.slug}`,
          canonicalOverride: post.canonicalUrl,
          robots: post.robots || 'index, follow',
          type: 'article',
          image: post.ogImage?.startsWith('http')
            ? post.ogImage
            : `${origin}${post.ogImage || post.featuredImage}`,
          ogTitle: post.ogTitle,
          ogDescription: post.ogDescription,
          author: post.authorName,
          publishedTime: post.publishedAt || post.createdAt,
          modifiedTime: post.updatedAt || post.publishedAt || post.createdAt,
          jsonLd: buildCmsBlogPostJsonLd(post, origin),
        });
      } else if (routeInfo.categorySlug) {
        const cat = publicCategories.find((c) => c.slug === routeInfo.categorySlug);
        applyRouteSeo({
          title: `${cat?.name || 'Category'} Articles | LPU Online Blog`,
          description:
            cat?.description ||
            'Browse category guides on UGC-entitled online degrees, skills, and LPU Online admissions.',
          path: `/blogs/category/${routeInfo.categorySlug}`,
        });
      } else {
        applyRouteSeo({
          title: 'LPU Online Blog | Online Learning, Admissions & Career Insights',
          description:
            'Read expert guides on Online MBA, MCA, DEB-ID generation, UGC degree validity, No-Cost EMI, and career placement insights from LPU Online.',
          keywords: [
            'LPU Online blog',
            'Online MBA career guide',
            'UGC DEB ID tutorial',
            'NAAC A++ online degree insights',
          ],
          path: '/blogs',
          jsonLd: [
            {
              '@type': 'Blog',
              name: 'LPU Online Blog & Career Insights',
              description:
                'Official guides on UGC-entitled online degrees, skills, and admissions.',
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
              ],
            },
          ],
        });
      }
      return;
    }

    if (routeInfo.type === 'not-found') {
      applyRouteSeo({
        title: 'Page Not Found (404) | LPU Online',
        description: 'The requested LPU Online page could not be found.',
        path: currentPath,
        robots: 'noindex, follow',
      });
      return;
    }

    applyRouteSeo({
      title: 'LPU Online — UGC Entitled Online UG & PG Degrees | NAAC A++',
      description:
        'Earn UGC-entitled Online MBA, MCA, BBA, BCA & Diploma degrees from NAAC A++ Lovely Professional University with flexible exams and placement support.',
      keywords: [
        'LPU Online',
        'Online MBA',
        'Online MCA',
        'Online BBA',
        'Online BCA',
        'UGC entitled online degree',
      ],
      path: '/',
    });
  }, [routeInfo, publicPosts, publicCategories, currentPath]);

  const handleOpenApply = (
    programId?: string,
    scholarshipMode: 'standard' | 'jai-jawan' | 'student-grant' = 'standard',
    leadContext?: ApplicationModalLeadContext
  ) => {
    if (programId) setApplyProgramId(programId);
    setApplyScholarshipMode(scholarshipMode);
    setApplyLeadContext(
      leadContext || {
        sourceType:
          routeInfo.type === 'program'
            ? 'landing_page'
            : routeInfo.type === 'admission'
            ? 'admission_page'
            : routeInfo.type === 'blog'
            ? 'blog'
            : 'website',
        sourcePage: currentPath,
        formName: 'Apply Now Popup Modal',
      }
    );
    setApplyModalOpen(true);
  };

  const handleOpenNotice = (tab: 'equivalency' | 'aicte' = 'equivalency') => {
    setNoticeTab(tab);
    setNoticeModalOpen(true);
  };

  const handleToggleShortlist = (programId: string) => {
    setShortlistIds((prev) => {
      if (prev.includes(programId)) {
        return prev.filter((id) => id !== programId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), programId];
      }
      return [...prev, programId];
    });
  };

  const handleApplicationSubmitted = (app: SubmittedApplication) => {
    setSubmittedApps((prev) => [app, ...prev]);
  };

  const handleAdminLogout = async () => {
    await supabase.auth.signOut().catch(() => {});
    setAdminEmail(null);
    setEditingPost(null);
    navigateTo('/admin/login');
  };

  // =========================================================================
  // PROTECTED ADMIN PANEL ROUTES (/admin/*)
  // =========================================================================
  if (routeInfo.type === 'admin') {
    if (adminChecking && !adminEmail) {
      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-600">
          Verifying administrator session...
        </div>
      );
    }

    if (!adminEmail || routeInfo.adminKey === 'login') {
      if (adminEmail && routeInfo.adminKey === 'login') {
        return (
          <Suspense fallback={<RouteLoadingFallback />}>
            <AdminLayout
              activeKey="dashboard"
              adminEmail={adminEmail}
              onNavigateAdmin={(path) => {
                if (path === '/admin/blog-editor') setEditingPost(null);
                navigateTo(path);
              }}
              onViewWebsite={() => navigateTo('/')}
              onLogout={handleAdminLogout}
            >
              <AdminDashboardView
                onNavigateAdmin={(path) => {
                  if (path === '/admin/blog-editor') setEditingPost(null);
                  navigateTo(path);
                }}
                onEditBlog={(post) => {
                  setEditingPost(post);
                  navigateTo('/admin/blog-editor');
                }}
              />
            </AdminLayout>
          </Suspense>
        );
      }

      return (
        <Suspense fallback={<RouteLoadingFallback />}>
          <AdminLoginView
            onSuccess={(verifiedEmail) => {
              setAdminEmail(verifiedEmail);
              navigateTo('/admin');
            }}
            onBackToSite={() => navigateTo('/')}
          />
        </Suspense>
      );
    }

    const activeAdminKey = routeInfo.adminKey as AdminRouteKey;

    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminLayout
          activeKey={activeAdminKey}
          pageTitle={
            activeAdminKey === 'blog-editor'
              ? editingPost
                ? 'Edit Blog'
                : 'New Blog'
              : undefined
          }
          adminEmail={adminEmail}
          onNavigateAdmin={(path) => {
            if (path === '/admin/blog-editor') setEditingPost(null);
            navigateTo(path);
          }}
          onViewWebsite={() => navigateTo('/')}
          onLogout={handleAdminLogout}
        >
          {activeAdminKey === 'dashboard' && (
            <AdminDashboardView
              onNavigateAdmin={(path) => {
                if (path === '/admin/blog-editor') setEditingPost(null);
                navigateTo(path);
              }}
              onEditBlog={(post) => {
                setEditingPost(post);
                navigateTo('/admin/blog-editor');
              }}
            />
          )}

          {activeAdminKey === 'blogs' && (
            <AdminBlogsView
              onNewBlog={() => {
                setEditingPost(null);
                navigateTo('/admin/blog-editor');
              }}
              onEditBlog={(post) => {
                setEditingPost(post);
                navigateTo('/admin/blog-editor');
              }}
              onPostsUpdated={reloadPublicBlogs}
            />
          )}

          {activeAdminKey === 'blog-editor' && (
            <AdminBlogEditorView
              key={editingPost?.id || 'new-post'}
              initialPost={editingPost}
              onBack={() => {
                setEditingPost(null);
                navigateTo('/admin/blogs');
              }}
              onSaved={(savedPost) => {
                setEditingPost(savedPost);
                reloadPublicBlogs();
              }}
            />
          )}

          {(activeAdminKey === 'categories' ||
            activeAdminKey === 'authors' ||
            activeAdminKey === 'media' ||
            activeAdminKey === 'settings') && (
            <AdminTaxonomiesAndMedia section={activeAdminKey} />
          )}

          {activeAdminKey === 'leads' && <AdminLeadsView />}
        </AdminLayout>
      </Suspense>
    );
  }

  // =========================================================================
  // PUBLIC LPU ONLINE WEBSITE ROUTES
  // =========================================================================
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 overflow-x-clip">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigateTo}
        onApplyClick={handleOpenApply}
        onLoginClick={() => setLoginModalOpen(true)}
        shortlistCount={shortlistIds.length}
        onOpenCompare={() => setCompareModalOpen(true)}
      />

      <main className="flex-1">
        {routeInfo.type === 'program' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <ProgramLandingPage
              key={routeInfo.program.id}
              program={routeInfo.program}
              onNavigate={navigateTo}
              onApplyClick={(id, mode) =>
                handleOpenApply(id, mode || 'standard', {
                  sourceType: 'landing_page',
                  sourcePage: `/programs/${routeInfo.program.id}`,
                  formName: `${routeInfo.program.shortCode} Program Modal`,
                })
              }
              onSubmittedLead={handleApplicationSubmitted}
            />
            <AdmissionsAndFooter
              onApplyClick={() => handleOpenApply(routeInfo.program.id, 'standard')}
              onNavigate={navigateTo}
              compactFooterOnly
            />
          </Suspense>
        ) : routeInfo.type === 'admission' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <AdmissionLandingPage
              page={routeInfo.page}
              onNavigate={navigateTo}
              onApplyClick={(id, mode) =>
                handleOpenApply(id, mode || 'standard', {
                  sourceType: 'admission_page',
                  sourcePage: `/admissions/${routeInfo.page.slug}`,
                  formName: `${routeInfo.page.navLabel} Modal`,
                })
              }
              onSubmittedLead={handleApplicationSubmitted}
            />
            <AdmissionsAndFooter
              onApplyClick={() =>
                handleOpenApply(undefined, routeInfo.page.scholarshipMode || 'standard')
              }
              onNavigate={navigateTo}
              compactFooterOnly
            />
          </Suspense>
        ) : routeInfo.type === 'blog' ? (
          <Suspense fallback={<RouteLoadingFallback />}>
            <PublicBlogPortal
              posts={publicPosts}
              categories={publicCategories}
              authors={publicAuthors}
              loading={blogsLoading}
              activeSlug={routeInfo.slug}
              activeCategorySlug={routeInfo.categorySlug}
              onNavigate={navigateTo}
              onApplyClick={handleOpenApply}
              onSubmittedLead={handleApplicationSubmitted}
            />
            <AdmissionsAndFooter
              onApplyClick={() => handleOpenApply(undefined, 'standard')}
              onNavigate={navigateTo}
              compactFooterOnly
            />
          </Suspense>
        ) : routeInfo.type === 'not-found' ? (
          <>
            <section className="py-20 sm:py-28 bg-white">
              <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-5">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#F37321]">
                  Error 404
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950">
                  Page Not Found
                </h1>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  The URL <span className="font-mono text-zinc-800">{currentPath}</span> does not match an active LPU Online program, admission guide, or article.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('/')}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-md cursor-pointer"
                  >
                    Go to Homepage
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/programs/mba')}
                    className="px-5 py-2.5 text-sm font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-md cursor-pointer"
                  >
                    Explore Online MBA
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/blogs')}
                    className="px-5 py-2.5 text-sm font-semibold text-zinc-800 border border-zinc-300 hover:border-[#F37321] rounded-md cursor-pointer"
                  >
                    Read LPU Blogs
                  </button>
                </div>
              </div>
            </section>
            <AdmissionsAndFooter
              onApplyClick={() => handleOpenApply(undefined, 'standard')}
              onNavigate={navigateTo}
              compactFooterOnly
            />
          </>
        ) : (
          <>
            <HeroSection
              onApplyClick={handleOpenApply}
              onOpenNotice={handleOpenNotice}
            />

            <ProgramsSection
              onSelectProgram={(prog) => navigateTo(`/programs/${prog.id}`)}
              onApplyClick={(id) => handleOpenApply(id, 'standard')}
              shortlistIds={shortlistIds}
              onToggleShortlist={handleToggleShortlist}
              onOpenCompare={() => setCompareModalOpen(true)}
            />

            <LmsAndFacultySection
              onOpenLmsTour={() => setLmsTourOpen(true)}
              onOpenUgcNotice={() => handleOpenNotice('equivalency')}
            />

            <OutcomesAndCareersSection
              onApplyClick={() => handleOpenApply(undefined, 'standard')}
            />

            <AdmissionsAndFooter
              onApplyClick={() => handleOpenApply(undefined, 'standard')}
              onNavigate={navigateTo}
            />
          </>
        )}
      </main>

      {/* Lazy-loaded Interactive Modals (only loaded/rendered when triggered) */}
      <Suspense fallback={null}>
        {selectedProgram && (
          <ProgramDetailModal
            program={selectedProgram}
            onClose={() => setSelectedProgram(null)}
            onApply={(id) => handleOpenApply(id, 'standard')}
          />
        )}

        {applyModalOpen && (
          <ApplicationModal
            open={applyModalOpen}
            initialProgramId={applyProgramId}
            initialScholarshipMode={applyScholarshipMode}
            leadContext={applyLeadContext}
            onClose={() => setApplyModalOpen(false)}
            onSubmitted={handleApplicationSubmitted}
          />
        )}

        {noticeModalOpen && (
          <UgcNoticeModal
            open={noticeModalOpen}
            initialTab={noticeTab}
            onClose={() => setNoticeModalOpen(false)}
          />
        )}

        {loginModalOpen && (
          <StudentLoginModal
            open={loginModalOpen}
            onClose={() => setLoginModalOpen(false)}
          />
        )}

        {lmsTourOpen && (
          <LmsTourModal
            open={lmsTourOpen}
            onClose={() => setLmsTourOpen(false)}
          />
        )}

        {compareModalOpen && (
          <CompareModal
            open={compareModalOpen}
            shortlistIds={shortlistIds}
            onClose={() => setCompareModalOpen(false)}
            onRemove={(id) =>
              setShortlistIds((prev) => prev.filter((item) => item !== id))
            }
            onApply={(id) => handleOpenApply(id, 'standard')}
          />
        )}
      </Suspense>

      <FloatingContactWidget />
    </div>
  );
}
