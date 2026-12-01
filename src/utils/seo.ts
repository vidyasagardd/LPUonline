import { BlogPostItem } from '../data/pagesData';
import type { CmsBlogPost } from '../types/cms';

export interface PageSeoConfig {
  title: string;
  description: string;
  keywords?: string[];
  path: string;
  canonicalOverride?: string;
  robots?: string;
  type?: 'website' | 'article';
  image?: string;
  ogTitle?: string;
  ogDescription?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export interface OnPageSeoCheck {
  id: string;
  label: string;
  status: 'pass' | 'warning' | 'fail';
  detail: string;
}

export interface OnPageSeoAuditResult {
  passedCount: number;
  totalChecks: number;
  wordCount: number;
  headingCount: number;
  checks: OnPageSeoCheck[];
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeo(config: PageSeoConfig) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const fullUrl = `${window.location.origin}${config.path}`;
  const canonicalHref = config.canonicalOverride?.trim() || fullUrl;
  const effectiveOgTitle = config.ogTitle?.trim() || config.title;
  const effectiveOgDescription = config.ogDescription?.trim() || config.description;
  const effectiveImage =
    config.image || `${window.location.origin}/assets/aistudio/image_8853e130.png`;

  document.title = config.title;

  setMetaTag('name', 'description', config.description);
  setMetaTag(
    'name',
    'robots',
    config.robots?.trim() ||
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  if (config.keywords && config.keywords.length > 0) {
    setMetaTag('name', 'keywords', config.keywords.join(', '));
  }
  if (config.author) {
    setMetaTag('name', 'author', config.author);
  }

  setMetaTag('property', 'og:type', config.type || 'website');
  setMetaTag('property', 'og:site_name', 'LPU Online');
  setMetaTag('property', 'og:title', effectiveOgTitle);
  setMetaTag('property', 'og:description', effectiveOgDescription);
  setMetaTag('property', 'og:url', canonicalHref);
  setMetaTag('property', 'og:image', effectiveImage);

  if (config.type === 'article' && config.publishedTime) {
    setMetaTag('property', 'article:published_time', config.publishedTime);
  }
  if (config.type === 'article' && config.modifiedTime) {
    setMetaTag('property', 'article:modified_time', config.modifiedTime);
  }

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', effectiveOgTitle);
  setMetaTag('name', 'twitter:description', effectiveOgDescription);
  setMetaTag('name', 'twitter:image', effectiveImage);

  setLinkTag('canonical', canonicalHref);
  setLinkTag('alternate', fullUrl, 'en-IN');
  setLinkTag('alternate', fullUrl, 'x-default');

  const schemaId = 'dynamic-route-jsonld';
  let script = document.getElementById(schemaId) as HTMLScriptElement | null;
  if (config.jsonLd) {
    if (!script) {
      script = document.createElement('script');
      script.id = schemaId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': Array.isArray(config.jsonLd) ? config.jsonLd : [config.jsonLd],
    });
  } else if (script) {
    script.remove();
  }
}

export function buildBlogPostJsonLd(
  post: BlogPostItem,
  origin: string
): Record<string, unknown>[] {
  const articleUrl = post.canonicalUrl?.trim() || `${origin}/blogs/${post.slug}`;
  const coverUrl = post.coverImage.startsWith('http')
    ? post.coverImage
    : `${origin}${post.coverImage}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': post.schemaType || 'BlogPosting',
      headline: post.title,
      description: post.metaDescription || post.excerpt,
      image: coverUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': articleUrl,
      },
      author: {
        '@type': 'Person',
        name: post.author || 'LPU Editorial Desk',
      },
      publisher: {
        '@type': 'EducationalOrganization',
        name: 'Lovely Professional University Online',
      },
      datePublished: post.publishedDate,
      dateModified: post.updatedDate || post.publishedDate,
      articleSection: post.category,
      keywords: post.focusKeywords.join(', '),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
        { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
      ],
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs
        .filter((f) => f.q.trim() && f.a.trim())
        .map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
    });
  }

  return graph;
}

export function buildCmsBlogPostJsonLd(
  post: CmsBlogPost,
  origin: string
): Record<string, unknown>[] {
  const articleUrl = post.canonicalUrl?.trim() || `${origin}/blogs/${post.slug}`;
  const coverUrl = post.featuredImage?.startsWith('http')
    ? post.featuredImage
    : `${origin}${post.featuredImage || '/assets/lpu-ref/placement-support.webp'}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': post.schemaType || 'BlogPosting',
      headline: post.title,
      description: post.metaDescription || post.excerpt,
      image: coverUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': articleUrl,
      },
      author: {
        '@type': 'Person',
        name: post.authorName || 'LPU Editorial Desk',
      },
      publisher: {
        '@type': 'EducationalOrganization',
        name: 'Lovely Professional University Online',
      },
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt || post.publishedAt || post.createdAt,
      articleSection: post.category,
      keywords: [post.focusKeyword, post.primaryKeyword, ...(post.tags || [])]
        .filter(Boolean)
        .join(', '),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
        {
          '@type': 'ListItem',
          position: 3,
          name: post.category,
          item: `${origin}/blogs/category/${post.categorySlug}`,
        },
        { '@type': 'ListItem', position: 4, name: post.title, item: articleUrl },
      ],
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs
        .filter((f) => f.question.trim() && f.answer.trim())
        .map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
    });
  }

  return graph;
}

export function analyzeBlogOnPageSeo(post: {
  title: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  focusKeywords: string[];
  coverImageAlt?: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
  faqs?: { q: string; a: string }[];
  relatedPaths?: { label: string; path: string }[];
}): OnPageSeoAuditResult {
  const effectiveTitle = (post.seoTitle || post.title || '').trim();
  const effectiveDesc = (post.metaDescription || '').trim();
  const primaryKw = (post.focusKeywords[0] || '').trim().toLowerCase();
  const fullBodyText = post.sections
    .map((s) => `${s.heading} ${s.body} ${(s.bullets || []).join(' ')}`)
    .join(' ');
  const wordCount = fullBodyText.trim() ? fullBodyText.trim().split(/\s+/).length : 0;
  const headingCount = post.sections.filter((s) => s.heading.trim().length > 0).length;

  const checks: OnPageSeoCheck[] = [];

  // 1. SEO Title Length (30-60 chars)
  if (effectiveTitle.length >= 30 && effectiveTitle.length <= 60) {
    checks.push({
      id: 'seo-title-len',
      label: 'SEO Title Length',
      status: 'pass',
      detail: `${effectiveTitle.length} chars (ideal 30–60 chars)`,
    });
  } else if (effectiveTitle.length > 0) {
    checks.push({
      id: 'seo-title-len',
      label: 'SEO Title Length',
      status: 'warning',
      detail: `${effectiveTitle.length} chars (target 30–60 chars to avoid SERP truncation)`,
    });
  } else {
    checks.push({
      id: 'seo-title-len',
      label: 'SEO Title Length',
      status: 'fail',
      detail: 'Missing SEO Title tag',
    });
  }

  // 2. Meta Description Length (120-160 chars)
  if (effectiveDesc.length >= 120 && effectiveDesc.length <= 160) {
    checks.push({
      id: 'meta-desc-len',
      label: 'Meta Description Length',
      status: 'pass',
      detail: `${effectiveDesc.length} chars (ideal 120–160 chars)`,
    });
  } else if (effectiveDesc.length >= 60) {
    checks.push({
      id: 'meta-desc-len',
      label: 'Meta Description Length',
      status: 'warning',
      detail: `${effectiveDesc.length} chars (target 120–160 chars for full snippet)`,
    });
  } else {
    checks.push({
      id: 'meta-desc-len',
      label: 'Meta Description Length',
      status: 'fail',
      detail: `${effectiveDesc.length} chars — write 120–160 chars summarizing value`,
    });
  }

  // 3. Focus Keyword Presence (Title + Meta)
  if (!primaryKw) {
    checks.push({
      id: 'focus-kw',
      label: 'Primary Focus Keyword',
      status: 'fail',
      detail: 'Add at least 1 focus keyword to measure keyword targeting',
    });
  } else {
    const inTitle = effectiveTitle.toLowerCase().includes(primaryKw);
    const inDesc = effectiveDesc.toLowerCase().includes(primaryKw);
    const inBody = fullBodyText.toLowerCase().includes(primaryKw);
    if (inTitle && inDesc && inBody) {
      checks.push({
        id: 'focus-kw',
        label: 'Focus Keyword Placement',
        status: 'pass',
        detail: `"${post.focusKeywords[0]}" appears in Title, Meta & Body`,
      });
    } else {
      const missing: string[] = [];
      if (!inTitle) missing.push('Title');
      if (!inDesc) missing.push('Meta Description');
      if (!inBody) missing.push('Body');
      checks.push({
        id: 'focus-kw',
        label: 'Focus Keyword Placement',
        status: 'warning',
        detail: `Include "${post.focusKeywords[0]}" in: ${missing.join(', ')}`,
      });
    }
  }

  // 4. Clean URL Slug
  const slugValid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) && post.slug.length <= 75;
  checks.push({
    id: 'slug',
    label: 'Clean SEO URL Slug',
    status: slugValid ? 'pass' : 'warning',
    detail: slugValid
      ? `/blogs/${post.slug} (${post.slug.length} chars)`
      : 'Use lowercase hyphenated words under 75 characters',
  });

  // 5. H2 Structure
  checks.push({
    id: 'headings',
    label: 'Structured H2 Sections',
    status: headingCount >= 2 ? 'pass' : headingCount === 1 ? 'warning' : 'fail',
    detail:
      headingCount >= 2
        ? `${headingCount} H2 headings structured cleanly`
        : 'Add at least 2 H2 subheadings for readable hierarchy',
  });

  // 6. Content Word Depth
  checks.push({
    id: 'word-count',
    label: 'Article Content Depth',
    status: wordCount >= 120 ? 'pass' : wordCount >= 40 ? 'warning' : 'fail',
    detail:
      wordCount >= 120
        ? `${wordCount} words indexed`
        : `${wordCount} words — expand with 120+ words for stronger ranking`,
  });

  // 7. Image Alt Text
  const hasAlt = Boolean(post.coverImageAlt && post.coverImageAlt.trim().length >= 10);
  checks.push({
    id: 'img-alt',
    label: 'Cover Image Alt Attribute',
    status: hasAlt ? 'pass' : 'warning',
    detail: hasAlt
      ? 'Descriptive image alt text configured'
      : 'Add descriptive 10+ char alt text for Image Search & Accessibility',
  });

  // 8. Internal Links & FAQ Schema
  const linkCount = post.relatedPaths?.length || 0;
  const faqCount = post.faqs?.filter((f) => f.q.trim() && f.a.trim()).length || 0;
  checks.push({
    id: 'internal-links',
    label: 'Internal Links & FAQ Schema',
    status: linkCount >= 1 && faqCount >= 1 ? 'pass' : linkCount >= 1 || faqCount >= 1 ? 'warning' : 'fail',
    detail: `${linkCount} internal link(s) · ${faqCount} FAQ schema item(s)`,
  });

  const passedCount = checks.filter((c) => c.status === 'pass').length;
  return {
    passedCount,
    totalChecks: checks.length,
    wordCount,
    headingCount,
    checks,
  };
}

export function buildSitemapXml(
  postsOrSlugs: (string | BlogPostItem)[],
  origin: string
): string {
  const staticPaths = [
    { path: '/', priority: '1.0', freq: 'daily' },
    { path: '/blogs', priority: '0.9', freq: 'daily' },
    { path: '/programs/mba', priority: '0.9', freq: 'weekly' },
    { path: '/programs/mca', priority: '0.9', freq: 'weekly' },
    { path: '/programs/msc-ds', priority: '0.9', freq: 'weekly' },
    { path: '/programs/mcom', priority: '0.8', freq: 'weekly' },
    { path: '/programs/msc-math', priority: '0.8', freq: 'weekly' },
    { path: '/programs/ma-english', priority: '0.8', freq: 'weekly' },
    { path: '/programs/bba', priority: '0.9', freq: 'weekly' },
    { path: '/programs/bca', priority: '0.9', freq: 'weekly' },
    { path: '/programs/ba', priority: '0.8', freq: 'weekly' },
    { path: '/programs/dba', priority: '0.7', freq: 'weekly' },
    { path: '/programs/dca', priority: '0.7', freq: 'weekly' },
    { path: '/admissions/post-graduate-admissions', priority: '0.9', freq: 'weekly' },
    { path: '/admissions/under-graduate-admissions', priority: '0.9', freq: 'weekly' },
    { path: '/admissions/diploma-admissions', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/international-applicants', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/jai-jawan-scholarship', priority: '0.9', freq: 'weekly' },
    { path: '/admissions/alumni', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/download-prospectus', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/why-lpu-online', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/how-to-apply', priority: '0.9', freq: 'weekly' },
    { path: '/admissions/important-dates', priority: '0.9', freq: 'weekly' },
    { path: '/admissions/faq', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/deb-id-generation', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/approval-and-recognitions', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/placement-support', priority: '0.8', freq: 'weekly' },
    { path: '/admissions/jobs-at-lpuonline', priority: '0.7', freq: 'monthly' },
    { path: '/admissions/contact-us', priority: '0.7', freq: 'monthly' },
    { path: '/admissions/convocation', priority: '0.7', freq: 'monthly' },
  ];

  const blogEntries = postsOrSlugs
    .filter((entry) => {
      if (typeof entry === 'string') return true;
      const isPublished = (entry.status || 'published') === 'published';
      const isIndexable = !(entry.robotsMeta || '').startsWith('noindex');
      return isPublished && isIndexable;
    })
    .map((entry) => {
      const slug = typeof entry === 'string' ? entry : entry.slug;
      return `  <url>\n    <loc>${origin}/blogs/${slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    });

  const allUrls = [
    ...staticPaths.map(
      (item) =>
        `  <url>\n    <loc>${origin}${item.path}</loc>\n    <changefreq>${item.freq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
    ),
    ...blogEntries,
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls.join('\n')}\n</urlset>`;
}

export function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    'Allow: /programs/',
    'Allow: /admissions/',
    'Allow: /blogs/',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
  ].join('\n');
}
