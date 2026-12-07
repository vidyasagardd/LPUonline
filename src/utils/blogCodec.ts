import type {
  BlogPostStatus,
  CmsAuthor,
  CmsBlogPost,
  CmsCategory,
  CmsFaqItem,
  CmsGlobalSettings,
  CmsMediaItem,
  TocItem,
} from '../types/cms';

const META_MARKER_START = '<!-- LPU_CMS_META:';
const META_MARKER_END = ':END_LPU_CMS_META -->';

export interface EncodedCmsExtras {
  category?: string;
  categorySlug?: string;
  tags?: string[];
  authorId?: string;
  authorName?: string;
  imageAlt?: string;
  imageTitle?: string;
  primaryKeyword?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  faqs?: CmsFaqItem[];
  ctaEnabled?: boolean;
  ctaText?: string;
  ctaCourse?: string;
  scheduledAt?: string | null;
  schemaType?: 'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle';
  relatedPaths?: { label: string; path: string }[];
}

export function slugifyValue(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function decodeHtmlEntitiesForSchemeCheck(value: string): string {
  return value
    .replace(/&#(\d+);?/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);?/gi, (_m, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n');
}

function isAllowedHrefOrSrc(rawUrl: string, allowRasterDataImage: boolean): boolean {
  const decoded = decodeHtmlEntitiesForSchemeCheck(rawUrl || '')
    .replace(/[\u0000-\u0020\u007f]+/g, '')
    .trim();
  if (!decoded) return false;
  if (decoded.startsWith('//')) return false;
  if (decoded.startsWith('/') || decoded.startsWith('#')) return true;

  const lower = decoded.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    (!allowRasterDataImage && (lower.startsWith('mailto:') || lower.startsWith('tel:')))
  ) {
    return true;
  }

  if (
    allowRasterDataImage &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(decoded)
  ) {
    return true;
  }

  return false;
}

export function stripUnsafeHtmlTags(html: string): string {
  if (!html) return '';
  let clean = html
    // Remove executable, active, metadata, and foreign-namespace subtrees
    .replace(/<\s*(script|style|iframe|object|embed|applet|svg|math|template|noscript|form|base|meta|link)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|applet|svg|math|template|noscript|form|base|meta|link)\b[^>]*\/?\s*>/gi, '')
    // Remove HTML comments except none left at this layer (meta envelope already stripped beforehand)
    .replace(/<!--[\s\S]*?-->/g, '')
    // Strip inline JS event handlers (quoted, unquoted, or spaced) and dangerous attributes
    .replace(/\s+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(srcdoc|formaction|xlink:href)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Neutralize unsafe URI schemes in quoted/unquoted href & src attributes
  clean = clean.replace(
    /<\s*([a-z0-9]+)([^>]*?)>/gi,
    (fullTag, tagName: string, rawAttrs: string) => {
      const lowerTag = tagName.toLowerCase();
      const updatedAttrs = rawAttrs.replace(
        /\s(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
        (_attrMatch, attrName: string, dq?: string, sq?: string, uq?: string) => {
          const val = dq ?? sq ?? uq ?? '';
          const allowRasterData =
            lowerTag === 'img' && attrName.toLowerCase() === 'src';
          if (isAllowedHrefOrSrc(val, allowRasterData)) {
            return ` ${attrName.toLowerCase()}="${val.replace(/"/g, '&quot;')}"`;
          }
          return ` ${attrName.toLowerCase()}="#"`;
        }
      );
      return `<${tagName}${updatedAttrs}>`;
    }
  );
  return clean;
}

export function extractTocFromHtml(html: string): {
  htmlWithAnchors: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();

  const htmlWithAnchors = html.replace(
    /<h([2-4])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_full, lvlStr, attrs, inner) => {
      const level = Number(lvlStr) as 2 | 3 | 4;
      const plainText = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!plainText) return _full;

      const existingIdMatch = attrs.match(/\sid\s*=\s*["']([^"']+)["']/i);
      let id = existingIdMatch ? slugifyValue(existingIdMatch[1]) : slugifyValue(plainText);
      if (!id) id = `section-${toc.length + 1}`;
      if (usedIds.has(id)) {
        id = `${id}-${toc.length + 1}`;
      }
      usedIds.add(id);

      toc.push({ id, text: plainText, level });
      const cleanedAttrs = attrs.replace(/\sid\s*=\s*["'][^"']*["']/gi, '');
      return `<h${level}${cleanedAttrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { htmlWithAnchors, toc };
}

export function encodeContentWithMeta(contentHtml: string, extras: EncodedCmsExtras): string {
  const clean = stripUnsafeHtmlTags(stripMetaEnvelope(contentHtml)).trim();
  const payload = JSON.stringify(extras);
  return `${clean}\n${META_MARKER_START}${encodeURIComponent(payload)}${META_MARKER_END}`;
}

export function stripMetaEnvelope(rawContent: string): string {
  if (!rawContent) return '';
  const idx = rawContent.indexOf(META_MARKER_START);
  if (idx === -1) return rawContent;
  return rawContent.slice(0, idx).trim();
}

export function decodeContentWithMeta(rawContent: string): {
  contentHtml: string;
  extras: EncodedCmsExtras;
} {
  if (!rawContent) return { contentHtml: '', extras: {} };
  const startIdx = rawContent.indexOf(META_MARKER_START);
  const endIdx = rawContent.indexOf(META_MARKER_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return { contentHtml: stripUnsafeHtmlTags(rawContent), extras: {} };
  }
  const encodedJson = rawContent
    .slice(startIdx + META_MARKER_START.length, endIdx)
    .trim();
  let extras: EncodedCmsExtras = {};
  try {
    extras = JSON.parse(decodeURIComponent(encodedJson));
  } catch {
    extras = {};
  }
  const cleanHtml = stripUnsafeHtmlTags(rawContent.slice(0, startIdx).trim());
  return { contentHtml: cleanHtml, extras };
}

export function mapDbRowToCmsBlogPost(row: Record<string, unknown>): CmsBlogPost {
  const rawContent = String(row.content || '');
  const { contentHtml, extras } = decodeContentWithMeta(rawContent);
  const { htmlWithAnchors, toc } = extractTocFromHtml(contentHtml);

  const category = String(row.category || extras.category || 'Online MBA');
  const categorySlug = String(
    row.category_slug || extras.categorySlug || slugifyValue(category) || 'general'
  );
  const statusRaw = String(row.status || 'draft') as BlogPostStatus;
  const status: BlogPostStatus = ['draft', 'pending_review', 'published', 'scheduled'].includes(
    statusRaw
  )
    ? statusRaw
    : 'draft';

  return {
    id: String(row.id || ''),
    websiteId: String(row.website_id || 'lpu'),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    excerpt: String(row.excerpt || ''),
    contentHtml: htmlWithAnchors,
    featuredImage: String(
      row.featured_image_url || '/assets/lpu-ref/placement-support.webp'
    ),
    imageAlt: String(row.image_alt || extras.imageAlt || row.title || ''),
    imageTitle: String(row.image_title || extras.imageTitle || row.title || ''),
    status,
    category,
    categorySlug,
    tags: Array.isArray(row.tags)
      ? row.tags.map(String)
      : Array.isArray(extras.tags)
      ? extras.tags
      : [],
    authorId: String(row.author_id || extras.authorId || 'author-lpu-desk'),
    authorName: String(row.author_name || extras.authorName || 'LPU Editorial Desk'),
    metaTitle: String(row.meta_title || row.title || ''),
    metaDescription: String(row.meta_description || row.excerpt || ''),
    focusKeyword: String(row.focus_keyword || ''),
    primaryKeyword: String(
      row.primary_keyword || extras.primaryKeyword || row.focus_keyword || ''
    ),
    canonicalUrl: String(row.canonical_url || ''),
    robots: String(
      row.robots ||
        extras.robots ||
        (status === 'published' ? 'index, follow' : 'noindex, nofollow')
    ),
    ogTitle: String(row.og_title || extras.ogTitle || row.meta_title || row.title || ''),
    ogDescription: String(
      row.og_description ||
        extras.ogDescription ||
        row.meta_description ||
        row.excerpt ||
        ''
    ),
    ogImage: String(row.og_image || extras.ogImage || row.featured_image_url || ''),
    faqs: Array.isArray(row.faqs)
      ? (row.faqs as CmsFaqItem[])
      : Array.isArray(extras.faqs)
      ? extras.faqs
      : [],
    toc,
    ctaEnabled:
      typeof row.cta_enabled === 'boolean'
        ? row.cta_enabled
        : typeof extras.ctaEnabled === 'boolean'
        ? extras.ctaEnabled
        : true,
    ctaText: String(
      row.cta_text || extras.ctaText || 'Apply Now for LPU Online Admission'
    ),
    ctaCourse: String(row.cta_course || extras.ctaCourse || ''),
    publishedAt: row.published_at ? String(row.published_at) : null,
    scheduledAt: row.scheduled_at
      ? String(row.scheduled_at)
      : extras.scheduledAt || null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
    schemaType: extras.schemaType || 'BlogPosting',
    relatedPaths: extras.relatedPaths,
  };
}

export interface CmsTaxonomyBundle {
  categories: CmsCategory[];
  authors: CmsAuthor[];
  media: CmsMediaItem[];
  settings: CmsGlobalSettings;
}

export const DEFAULT_CMS_TAXONOMY: CmsTaxonomyBundle = {
  categories: [
    {
      id: 'cat-career-guidance',
      name: 'Career Guidance',
      slug: 'career-guidance',
      description: 'Career roadmaps, salary trends, virtual placement drives & upskilling advice.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-education-news',
      name: 'Education News',
      slug: 'education-news',
      description: 'UGC-DEB updates, ABC ID guidelines, exam notices, and higher education news.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-online-bba',
      name: 'Online BBA',
      slug: 'online-bba',
      description: 'Undergraduate business administration guides, eligibility & specializations at LPU Online.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-online-bca',
      name: 'Online BCA',
      slug: 'online-bca',
      description: 'Programming, software development, and Online BCA admission insights at LPU Online.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-online-mba',
      name: 'Online MBA',
      slug: 'online-mba',
      description: 'Specializations, fees, placements, and management career guides for LPU Online MBA.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-online-mca',
      name: 'Online MCA',
      slug: 'online-mca',
      description: 'Online MCA in AI, Data Science, Cloud Computing, fees & placement guides.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'cat-university-news',
      name: 'University News',
      slug: 'university-news',
      description: 'NAAC Grade A++, NIRF rankings, UGC Regulation 22 equivalence & LPU milestones.',
      createdAt: '2026-09-01T00:00:00Z',
    },
  ],
  authors: [
    {
      id: 'author-lpu-desk',
      name: 'LPU Editorial Desk',
      role: 'Academic Content & Admissions Team',
      avatarUrl: '/assets/lpu-ref/master-1.webp',
      bio: 'Official academic editorial team covering LPU Online UGC-DEB entitled degrees, curriculum insights, and admissions.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'author-governance',
      name: 'Academic Governance Cell',
      role: 'UGC & Accreditation Advisory',
      avatarUrl: '/assets/lpu-ref/master-2.webp',
      bio: 'Statutory compliance specialists explaining NAAC A++, AICTE approvals, and UGC Regulation 22 equivalence.',
      createdAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'author-kang',
      name: 'Dr. Harpreet Singh Kang',
      role: 'Computer Applications Faculty Lead',
      avatarUrl: '/assets/lpu-ref/master-3.webp',
      bio: 'Faculty mentor specializing in Artificial Intelligence, Cloud Architecture, and Online MCA/BCA skill pathways.',
      createdAt: '2026-09-01T00:00:00Z',
    },
  ],
  media: [
    {
      id: 'media-placement',
      title: 'Placement Support Studio',
      altText: 'LPU Online students attending career readiness mentoring session',
      url: '/assets/lpu-ref/placement-support.webp',
      mimeType: 'image/webp',
      sizeBytes: 48200,
      width: 1200,
      height: 628,
      uploadedAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'media-industry',
      title: 'Industry Readiness Workshop',
      altText: 'Executive academic session on UGC degree equivalence and rankings at LPU Online',
      url: '/assets/lpu-ref/industry-readiness.webp',
      mimeType: 'image/webp',
      sizeBytes: 51400,
      width: 1200,
      height: 628,
      uploadedAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'media-interview',
      title: 'Interview & DEB-ID Counseling',
      altText: 'Admissions counselor guiding learner through UGC DEB-ID verification step',
      url: '/assets/lpu-ref/interview-preparation.webp',
      mimeType: 'image/webp',
      sizeBytes: 44800,
      width: 1200,
      height: 628,
      uploadedAt: '2026-09-01T00:00:00Z',
    },
    {
      id: 'media-growth',
      title: 'Career Growth Network',
      altText: 'Software engineering learner reviewing cloud computing growth metrics at LPU Online',
      url: '/assets/lpu-ref/career-growth-network.webp',
      mimeType: 'image/webp',
      sizeBytes: 49900,
      width: 1200,
      height: 628,
      uploadedAt: '2026-09-01T00:00:00Z',
    },
  ],
  settings: {
    websiteId: 'lpu',
    universityName: 'Lovely Professional University (LPU)',
    ctaEnabledByDefault: true,
    defaultCtaText: 'Apply Now for LPU Online Admission',
    defaultCtaSubtext: 'Jan 2027 Session Open · UGC-DEB Entitled · No-Cost EMI Available',
    defaultCtaCourse: 'mba',
    defaultCanonicalBase: '',
  },
};

function sanitizeTrackingTagValue(value: string | undefined, maxLen = 200): string {
  return String(value || '')
    .replace(/[\r\n\x00-\x1f\x7f[\]|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function formatLeadTrackingMessage(input: {
  universityName: string;
  universitySlug: string;
  sourceType: string;
  sourcePage: string;
  sourceUrl: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName: string;
  notes?: string;
}): string {
  const parts = [
    `[University: ${sanitizeTrackingTagValue(input.universityName, 120)}]`,
    `[Website: ${sanitizeTrackingTagValue(input.universitySlug, 40)}]`,
    `[Source Type: ${sanitizeTrackingTagValue(input.sourceType, 40)}]`,
    `[Form: ${sanitizeTrackingTagValue(input.formName, 120)}]`,
    `[Page: ${sanitizeTrackingTagValue(input.sourcePage, 200)}]`,
    `[URL: ${sanitizeTrackingTagValue(input.sourceUrl, 300)}]`,
  ];
  if (input.sourceBlogTitle) {
    const safeTitle = sanitizeTrackingTagValue(input.sourceBlogTitle, 180);
    const safeSlug = sanitizeTrackingTagValue(input.sourceBlogSlug, 120);
    parts.push(`[Blog: ${safeTitle} (${safeSlug})]`);
  }
  if (input.notes?.trim()) {
    parts.push(`Notes: ${sanitizeTrackingTagValue(input.notes, 300)}`);
  }
  return parts.join(' | ');
}

export function parseLeadRow(row: Record<string, unknown>) {
  const msg = String(row.message || '');
  const extractTag = (prefix: string) => {
    const regex = new RegExp(`\\[${prefix}:\\s*([^\\]]+)\\]`, 'i');
    const match = msg.match(regex);
    return match ? match[1].trim() : '';
  };

  const blogRaw = extractTag('Blog');
  let parsedBlogTitle = String(row.source_blog_title || '');
  let parsedBlogSlug = String(row.source_blog_slug || '');
  if (!parsedBlogTitle && blogRaw) {
    const parenIdx = blogRaw.lastIndexOf('(');
    if (parenIdx > 0 && blogRaw.endsWith(')')) {
      parsedBlogTitle = blogRaw.slice(0, parenIdx).trim();
      parsedBlogSlug = blogRaw.slice(parenIdx + 1, -1).trim();
    } else {
      parsedBlogTitle = blogRaw;
    }
  }

  return {
    id: String(row.id || ''),
    studentName: String(row.student_name || row.name || ''),
    phone: String(row.mobile || row.phone || ''),
    email: String(row.email || ''),
    course: String(row.course || ''),
    city: String(row.city || ''),
    universityName: String(
      row.university_name ||
        extractTag('University') ||
        'Lovely Professional University (LPU)'
    ),
    universitySlug: String(
      row.website_source || row.university_slug || extractTag('Website') || 'lpu'
    ),
    sourceType: String(
      row.source_type || extractTag('Source Type') || 'website'
    ),
    sourcePage: String(row.source_page || extractTag('Page') || '/'),
    sourceUrl: String(row.source_url || extractTag('URL') || ''),
    sourceBlogTitle: parsedBlogTitle,
    sourceBlogSlug: parsedBlogSlug,
    formName: String(row.form_name || extractTag('Form') || 'Admission Form'),
    leadStatus: String(row.lead_status || 'new'),
    rawMessage: msg,
    createdAt: String(row.created_at || ''),
  };
}
