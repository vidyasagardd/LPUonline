import 'dotenv/config';
import compression from 'compression';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEFAULT_CMS_TAXONOMY,
  encodeContentWithMeta,
  formatLeadTrackingMessage,
  mapDbRowToCmsBlogPost,
  parseLeadRow,
  slugifyValue,
  stripUnsafeHtmlTags,
  type CmsTaxonomyBundle,
} from './src/utils/blogCodec';
import type { CmsBlogPost } from './src/types/cms';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const WEBSITE_ID = 'lpu';
const UNIVERSITY_NAME = 'Lovely Professional University (LPU)';
const MASTER_ADMIN_EMAIL = (
  process.env.MASTER_ADMIN_EMAIL || 'vidyasagarchaurasiya38@gmail.com'
).toLowerCase().trim();
const TAXONOMY_SYSTEM_SLUG = '__lpu_cms_taxonomy_v1__';

const PUBLIC_CACHE_TTL_MS = 60 * 1000;
const HEALTH_CACHE_TTL_MS = 15 * 1000;

const RAW_SUPABASE_API_URL = String(
  process.env.SUPABASE_API_URL ||
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    'https://alczjjbvtiepelkttarr.supabase.co'
).trim();

const SUPABASE_URL = (() => {
  try {
    return new URL(RAW_SUPABASE_API_URL).origin;
  } catch {
    return RAW_SUPABASE_API_URL.replace(
      /\/(rest|auth|storage)\/v1.*$/i,
      ''
    ).replace(/\/+$/, '');
  }
})();

const SUPABASE_PUBLISHABLE_KEY = String(
  process.env.SUPABASE_API_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9'
).trim();

const SUPABASE_LEADS_TABLE =
  (process.env.SUPABASE_TABLE_NAME || 'leads').replace(/[^a-zA-Z0-9_]/g, '') ||
  'leads';

const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const CONFIGURED_APP_ORIGIN = (() => {
  const raw = String(process.env.APP_URL || '').trim();
  if (!raw || raw === 'MY_APP_URL') return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
    return '';
  } catch {
    return '';
  }
})();

const publicClient: SupabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const serviceClient: SupabaseClient | null = SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

function createUserScopedClient(accessToken: string): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getPrivilegedClient(accessToken?: string): SupabaseClient {
  if (serviceClient) return serviceClient;
  if (accessToken) return createUserScopedClient(accessToken);
  return publicClient;
}

// ===========================================================================
// BOUNDED IN-MEMORY SLIDING-WINDOW RATE LIMITER
// ===========================================================================
function createRateLimiter(options: {
  windowMs: number;
  maxAttempts: number;
  maxEntries?: number;
}) {
  const store = new Map<string, number[]>();
  const maxEntries = options.maxEntries ?? 4000;

  return function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const recent = (store.get(ip) || []).filter(
      (ts) => now - ts < options.windowMs
    );

    if (recent.length >= options.maxAttempts) {
      store.set(ip, recent);
      return true;
    }

    recent.push(now);
    store.set(ip, recent);

    if (store.size > maxEntries) {
      for (const [key, timestamps] of store.entries()) {
        if (
          timestamps.length === 0 ||
          now - timestamps[timestamps.length - 1] >= options.windowMs
        ) {
          store.delete(key);
        }
        if (store.size <= maxEntries * 0.8) break;
      }
      if (store.size > maxEntries) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) store.delete(oldestKey);
      }
    }

    return false;
  };
}

const isLeadRateLimited = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxAttempts: 15,
});
const isPublicApiRateLimited = createRateLimiter({
  windowMs: 60 * 1000,
  maxAttempts: 180,
});
const isAdminApiRateLimited = createRateLimiter({
  windowMs: 60 * 1000,
  maxAttempts: 120,
});

function getClientIp(req: Request): string {
  const fwd = (req.headers['x-forwarded-for'] as string)
    ?.split(',')[0]
    ?.trim();
  return fwd || req.ip || 'unknown';
}

// ===========================================================================
// INPUT & BINARY VALIDATION HELPERS
// ===========================================================================
function sanitizePlainText(raw: unknown, maxLen: number): string {
  return String(raw ?? '')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeImageUrlInput(raw: unknown, fallback = ''): string {
  const value = String(raw ?? '').trim();
  if (!value) return fallback;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(
      value
    )
  ) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed/dangerous schemes
  }
  return fallback;
}

function sanitizeCanonicalUrlInput(raw: unknown): string {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return value.slice(0, 300);
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 400);
    }
  } catch {
    // Ignore invalid URL
  }
  return '';
}

function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function resolveSafeOrigin(req: Request): string {
  if (CONFIGURED_APP_ORIGIN) return CONFIGURED_APP_ORIGIN;

  const rawProto = String(
    req.headers['x-forwarded-proto'] || req.protocol || 'https'
  )
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';

  const rawHost = String(
    req.headers['x-forwarded-host'] || req.headers.host || ''
  )
    .split(',')[0]
    .trim();

  if (
    rawHost &&
    /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(rawHost) &&
    !rawHost.includes('..')
  ) {
    return `${proto}://${rawHost}`;
  }

  return `http://localhost:${PORT}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isOriginAllowedForMutation(req: Request): boolean {
  const originHeader = String(req.headers.origin || '').trim();
  if (!originHeader) {
    // Non-browser or same-origin callers without Origin header rely on Auth JWT / rate limits
    return true;
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (reqHost) allowedHosts.add(reqHost);

  if (CONFIGURED_APP_ORIGIN) {
    try {
      allowedHosts.add(new URL(CONFIGURED_APP_ORIGIN).host.toLowerCase());
    } catch {
      // Ignore
    }
  }

  if (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1') {
    return process.env.NODE_ENV !== 'production' || allowedHosts.has(parsedOrigin.host.toLowerCase());
  }

  return allowedHosts.has(parsedOrigin.host.toLowerCase());
}

// ===========================================================================
// IN-MEMORY TTL CACHE FOR PUBLIC BLOGS, SITEMAP & BINARY BLOG IMAGES
// ===========================================================================
interface CachedBlogImage {
  buffer: Buffer;
  contentType: string;
  etag: string;
}

interface PublicBlogsCacheEntry {
  posts: CmsBlogPost[];
  taxonomy: CmsTaxonomyBundle;
  serializedJson: string;
  etag: string;
  expiresAt: number;
}

let publicBlogsCache: PublicBlogsCacheEntry | null = null;
let publicBlogsInFlight: Promise<PublicBlogsCacheEntry> | null = null;
const publicBlogImageCache = new Map<string, CachedBlogImage>();
const sitemapXmlCache = new Map<string, { xml: string; etag: string; expiresAt: number }>();

let cachedHealthStatus: {
  checkedAt: number;
  dbReachable: boolean;
  latencyMs: number;
} = {
  checkedAt: 0,
  dbReachable: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY),
  latencyMs: 0,
};

function invalidatePublicBlogCaches() {
  publicBlogsCache = null;
  publicBlogsInFlight = null;
  publicBlogImageCache.clear();
  sitemapXmlCache.clear();
}

function storeBase64ImageInCache(
  cacheKey: string,
  dataUrl: string
): boolean {
  const match = dataUrl.match(
    /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/i
  );
  if (!match) return false;
  const contentType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length === 0) return false;
  const etag = `"${crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 16)}"`;
  publicBlogImageCache.set(cacheKey, { buffer, contentType, etag });
  return true;
}

function slimPostForPublicDelivery(post: CmsBlogPost): CmsBlogPost {
  const next: CmsBlogPost = { ...post };
  const safeSlug = encodeURIComponent(post.slug);
  let coverWasExtracted = false;

  if (next.featuredImage?.startsWith('data:image/')) {
    const ok = storeBase64ImageInCache(`${post.slug}:cover`, next.featuredImage);
    if (ok) {
      next.featuredImage = `/api/public/blog-image/${safeSlug}?slot=cover`;
      coverWasExtracted = true;
    }
  }

  if (next.ogImage?.startsWith('data:image/')) {
    if (coverWasExtracted && post.ogImage === post.featuredImage) {
      next.ogImage = `/api/public/blog-image/${safeSlug}?slot=cover`;
    } else {
      const ok = storeBase64ImageInCache(`${post.slug}:og`, next.ogImage);
      if (ok) {
        next.ogImage = `/api/public/blog-image/${safeSlug}?slot=og`;
      }
    }
  }

  // Extract inline raster data-URI images larger than 4 KB from article HTML
  if (next.contentHtml && next.contentHtml.includes('data:image/')) {
    let inlineIdx = 0;
    next.contentHtml = next.contentHtml.replace(
      /(<img\b[^>]*\bsrc\s*=\s*["'])(data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+)(["'])/gi,
      (full, prefix: string, dataUri: string, suffix: string) => {
        if (dataUri.length <= 4096) return full;
        inlineIdx += 1;
        const slot = `inline-${inlineIdx}`;
        if (storeBase64ImageInCache(`${post.slug}:${slot}`, dataUri)) {
          return `${prefix}/api/public/blog-image/${safeSlug}?slot=${slot}${suffix}`;
        }
        return full;
      }
    );
  }

  return next;
}

async function getPublicBlogsCached(): Promise<PublicBlogsCacheEntry> {
  const now = Date.now();
  if (publicBlogsCache && publicBlogsCache.expiresAt > now) {
    return publicBlogsCache;
  }
  if (publicBlogsInFlight) {
    return publicBlogsInFlight;
  }

  publicBlogsInFlight = (async () => {
    const db = serviceClient || publicClient;
    const [postsRes, fullTaxonomy] = await Promise.all([
      db
        .from('blog_posts')
        .select('*')
        .eq('website_id', WEBSITE_ID)
        .eq('status', 'published')
        .neq('slug', TAXONOMY_SYSTEM_SLUG)
        .order('published_at', { ascending: false, nullsFirst: false }),
      loadTaxonomyFromDb(db),
    ]);

    if (postsRes.error) {
      throw new Error(postsRes.error.message);
    }

    const posts = (postsRes.data || [])
      .map((row) => mapDbRowToCmsBlogPost(row))
      .filter((post) => isPostCurrentlyPublic(post))
      .map((post) => slimPostForPublicDelivery(post));

    // Never ship heavy admin media base64 blobs on public blog feeds
    const publicTaxonomy: CmsTaxonomyBundle = {
      categories: fullTaxonomy.categories,
      authors: fullTaxonomy.authors,
      media: [],
      settings: fullTaxonomy.settings,
    };

    const payload = { posts, taxonomy: publicTaxonomy };
    const serializedJson = JSON.stringify(payload);
    const etag = `"${crypto
      .createHash('sha1')
      .update(serializedJson)
      .digest('hex')
      .slice(0, 20)}"`;

    const entry: PublicBlogsCacheEntry = {
      posts,
      taxonomy: publicTaxonomy,
      serializedJson,
      etag,
      expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS,
    };
    publicBlogsCache = entry;
    return entry;
  })();

  try {
    return await publicBlogsInFlight;
  } finally {
    publicBlogsInFlight = null;
  }
}

interface AuthedAdminRequest extends Request {
  adminUser?: {
    id: string;
    email: string;
    role: string;
    accessToken: string;
  };
}

async function requireMasterAdmin(
  req: AuthedAdminRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

    if (!token) {
      res.status(401).json({ error: 'Authentication required. Please log in.' });
      return;
    }

    const { data: userResult, error: userErr } = await publicClient.auth.getUser(token);
    if (userErr || !userResult?.user) {
      res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
      return;
    }

    const user = userResult.user;
    const email = (user.email || '').toLowerCase().trim();
    const db = getPrivilegedClient(token);

    let role = '';
    const { data: adminRows } = await db
      .from('blog_admins')
      .select('user_id, role, website_id')
      .eq('user_id', user.id);

    if (adminRows && adminRows.length > 0) {
      const authorizedRow = adminRows.find(
        (r) => r.role === 'master_admin' || r.website_id === WEBSITE_ID
      );
      if (authorizedRow) {
        role = String(authorizedRow.role || 'website_admin');
      }
    }

    const isConfiguredMasterEmail = email === MASTER_ADMIN_EMAIL;
    if (!role && isConfiguredMasterEmail) {
      role = 'master_admin';
    }

    if (!role) {
      res.status(403).json({
        error: `Access denied for ${email || 'user'}. Only authorized LPU Master Administrators can access this panel.`,
      });
      return;
    }

    req.adminUser = {
      id: user.id,
      email,
      role,
      accessToken: token,
    };
    next();
  } catch (err) {
    console.error('[auth] requireMasterAdmin error:', err);
    res.status(500).json({
      error: 'Admin verification service unavailable.',
    });
  }
}

async function loadTaxonomyFromDb(db: SupabaseClient): Promise<CmsTaxonomyBundle> {
  const { data } = await db
    .from('blog_posts')
    .select('id, content')
    .eq('website_id', WEBSITE_ID)
    .eq('slug', TAXONOMY_SYSTEM_SLUG)
    .maybeSingle();

  if (!data?.content) {
    return DEFAULT_CMS_TAXONOMY;
  }

  try {
    const parsed = JSON.parse(String(data.content)) as Partial<CmsTaxonomyBundle>;
    return {
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : DEFAULT_CMS_TAXONOMY.categories,
      authors:
        Array.isArray(parsed.authors) && parsed.authors.length > 0
          ? parsed.authors
          : DEFAULT_CMS_TAXONOMY.authors,
      media:
        Array.isArray(parsed.media) && parsed.media.length > 0
          ? parsed.media
          : DEFAULT_CMS_TAXONOMY.media,
      settings: parsed.settings
        ? { ...DEFAULT_CMS_TAXONOMY.settings, ...parsed.settings }
        : DEFAULT_CMS_TAXONOMY.settings,
    };
  } catch {
    return DEFAULT_CMS_TAXONOMY;
  }
}

async function saveTaxonomyToDb(
  db: SupabaseClient,
  bundle: CmsTaxonomyBundle
): Promise<CmsTaxonomyBundle> {
  const { data: existing } = await db
    .from('blog_posts')
    .select('id')
    .eq('website_id', WEBSITE_ID)
    .eq('slug', TAXONOMY_SYSTEM_SLUG)
    .maybeSingle();

  const serialized = JSON.stringify(bundle);
  const nowIso = new Date().toISOString();

  if (existing?.id) {
    const { error } = await db
      .from('blog_posts')
      .update({
        content: serialized,
        updated_at: nowIso,
      })
      .eq('id', existing.id)
      .eq('website_id', WEBSITE_ID);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await db.from('blog_posts').insert({
      website_id: WEBSITE_ID,
      title: 'LPU CMS System Configuration',
      slug: TAXONOMY_SYSTEM_SLUG,
      excerpt: 'Internal CMS metadata store for categories, authors, media, and CTA config.',
      content: serialized,
      status: 'draft',
      created_at: nowIso,
      updated_at: nowIso,
    });
    if (error) throw new Error(error.message);
  }
  return bundle;
}

function isPostCurrentlyPublic(post: CmsBlogPost): boolean {
  if (post.status !== 'published') return false;
  if (!post.publishedAt) return true;
  const ts = Date.parse(post.publishedAt);
  return Number.isNaN(ts) || ts <= Date.now();
}

function buildDynamicSitemapXml(posts: CmsBlogPost[], origin: string): string {
  const safeOrigin = escapeXml(origin.replace(/\/+$/, ''));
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

  const publishedBlogUrls = posts
    .filter(
      (p) =>
        isPostCurrentlyPublic(p) &&
        !(p.robots || '').toLowerCase().includes('noindex')
    )
    .map((p) => {
      const lastmod = escapeXml(
        (p.updatedAt || p.publishedAt || new Date().toISOString()).slice(0, 10)
      );
      const safeSlug = escapeXml(encodeURIComponent(p.slug));
      return `  <url>\n    <loc>${safeOrigin}/blogs/${safeSlug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    });

  const staticXml = staticPaths.map(
    (s) =>
      `  <url>\n    <loc>${safeOrigin}${escapeXml(s.path)}</loc>\n    <changefreq>${s.freq}</changefreq>\n    <priority>${s.priority}</priority>\n  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...staticXml,
    ...publishedBlogUrls,
  ].join('\n')}\n</urlset>`;
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Enable Gzip / Deflate compression across HTML, JSON, XML, CSS, and JS responses
  app.use(compression({ threshold: 1024 }));

  // Scoped JSON body parsers (strict least-privilege payload limits)
  const json100k = express.json({ limit: '100kb' });
  const jsonBlog = express.json({ limit: '1.5mb' });
  const jsonUpload = express.json({ limit: '6mb' });

  app.use((req, res, next) => {
    if (req.path === '/api/admin/media/upload') {
      jsonUpload(req, res, next);
      return;
    }
    if (
      req.path.startsWith('/api/admin/blogs') ||
      req.path === '/api/admin/taxonomy'
    ) {
      jsonBlog(req, res, next);
      return;
    }
    json100k(req, res, next);
  });

  // Security headers (iframe-compatible CSP + standard browser hardening)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader(
      'Cross-Origin-Opener-Policy',
      'same-origin-allow-popups'
    );
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );

    const scriptSrc = isProd
      ? "script-src 'self'"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        scriptSrc,
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' https: http: data: blob:",
        "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
    );

    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (proto === 'https') {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
    }
    next();
  });

  // Prevent search indexing of API endpoints and Admin routes
  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  app.use('/api/admin', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    if (isAdminApiRateLimited(getClientIp(req))) {
      res.status(429).json({ error: 'Too many admin requests. Please slow down.' });
      return;
    }
    if (
      ['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) &&
      !isOriginAllowedForMutation(req)
    ) {
      res.status(403).json({ error: 'Cross-origin mutation blocked.' });
      return;
    }
    next();
  });

  app.use('/api/public', (req, res, next) => {
    if (isPublicApiRateLimited(getClientIp(req))) {
      res.status(429).json({ error: 'Rate limit exceeded. Please try again shortly.' });
      return;
    }
    next();
  });

  app.use('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  // Lightweight cached Healthcheck (verifies server + Supabase connectivity with 2.5s timeout)
  app.get('/api/health', async (_req, res) => {
    const now = Date.now();
    if (now - cachedHealthStatus.checkedAt > HEALTH_CACHE_TTL_MS) {
      const started = Date.now();
      try {
        const dbCheck = Promise.race([
          publicClient
            .from('blog_posts')
            .select('id', { head: true, count: 'exact' })
            .eq('website_id', WEBSITE_ID)
            .limit(1),
          new Promise<{ error: Error }>((resolve) =>
            setTimeout(() => resolve({ error: new Error('timeout') }), 2500)
          ),
        ]);
        const result = await dbCheck;
        cachedHealthStatus = {
          checkedAt: Date.now(),
          dbReachable: !result.error,
          latencyMs: Date.now() - started,
        };
      } catch {
        cachedHealthStatus = {
          checkedAt: Date.now(),
          dbReachable: false,
          latencyMs: Date.now() - started,
        };
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      status: cachedHealthStatus.dbReachable ? 'healthy' : 'degraded',
      websiteId: WEBSITE_ID,
      university: UNIVERSITY_NAME,
      supabaseConnected: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY),
      dbReachable: cachedHealthStatus.dbReachable,
      dbLatencyMs: cachedHealthStatus.latencyMs,
      cacheWarm: Boolean(publicBlogsCache && publicBlogsCache.expiresAt > Date.now()),
      uptimeSec: Math.round(process.uptime()),
    });
  });

  // ===========================================================================
  // PUBLIC LEAD SUBMISSION -> CENTRALIZED SUPABASE public.leads TABLE
  // ===========================================================================
  app.post('/api/leads', async (req: Request, res: Response) => {
    try {
      if (!isOriginAllowedForMutation(req)) {
        res.status(403).json({ ok: false, error: 'Cross-origin submission blocked.' });
        return;
      }

      const body = req.body || {};

      // Silent honeypot spam check
      if (body.honeypot && String(body.honeypot).trim().length > 0) {
        res.json({
          ok: true,
          referenceId: `LPUO-2027-${Math.floor(1000 + Math.random() * 9000)}`,
          message: 'Application registered.',
        });
        return;
      }

      const clientIp = getClientIp(req);
      if (isLeadRateLimited(clientIp)) {
        res.status(429).json({
          ok: false,
          error: 'Too many submissions. Please wait a few minutes and try again.',
        });
        return;
      }

      const studentName = sanitizePlainText(body.studentName || body.name, 120);
      const email = sanitizePlainText(body.email, 160);
      const phone = String(body.phone || body.mobile || '').replace(/\D/g, '');
      const course = sanitizePlainText(body.course || 'Online MBA', 180) || 'Online MBA';
      const city = sanitizePlainText(body.city || 'India', 100) || 'India';
      const sourceType = [
        'website',
        'blog',
        'landing_page',
        'admission_page',
      ].includes(String(body.sourceType))
        ? String(body.sourceType)
        : 'website';
      const sourcePage = sanitizePlainText(body.sourcePage || '/', 200) || '/';
      const sourceUrl = sanitizeCanonicalUrlInput(body.sourceUrl);
      const sourceBlogTitle = body.sourceBlogTitle
        ? sanitizePlainText(body.sourceBlogTitle, 240)
        : undefined;
      const sourceBlogSlug = body.sourceBlogSlug
        ? slugifyValue(String(body.sourceBlogSlug)).slice(0, 160)
        : undefined;
      const formName =
        sanitizePlainText(body.formName || 'Admission Enquiry Form', 120) ||
        'Admission Enquiry Form';
      const notes = body.notes ? sanitizePlainText(body.notes, 400) : undefined;

      if (studentName.length < 2 || studentName.length > 120) {
        res.status(400).json({ ok: false, error: 'Please provide a valid full name.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
        return;
      }
      if (phone.length < 10 || phone.length > 15) {
        res.status(400).json({
          ok: false,
          error: 'Please enter a valid 10-digit mobile number.',
        });
        return;
      }

      const trackingMessage = formatLeadTrackingMessage({
        universityName: UNIVERSITY_NAME,
        universitySlug: WEBSITE_ID,
        sourceType,
        sourcePage,
        sourceUrl,
        sourceBlogTitle,
        sourceBlogSlug,
        formName,
        notes,
      });

      const db = serviceClient || publicClient;

      const extendedPayload: Record<string, unknown> = {
        name: studentName,
        student_name: studentName,
        email,
        phone,
        mobile: phone,
        course,
        city,
        message: trackingMessage,
        website_source: WEBSITE_ID,
        university_name: UNIVERSITY_NAME,
        university_slug: WEBSITE_ID,
        source_type: sourceType,
        source_page: sourcePage,
        source_url: sourceUrl,
        source_blog_title: sourceBlogTitle || null,
        source_blog_slug: sourceBlogSlug || null,
        form_name: formName,
        lead_status: 'new',
      };

      const corePayload = {
        name: studentName,
        email,
        phone,
        course,
        city,
        message: trackingMessage,
        website_source: WEBSITE_ID,
      };

      let insertedData: { id?: string } | null = null;
      let insertErr = null;

      const firstAttempt = await db
        .from(SUPABASE_LEADS_TABLE)
        .insert(extendedPayload)
        .select('id')
        .maybeSingle();

      if (firstAttempt.error) {
        const msg = firstAttempt.error.message || '';
        const isMissingCol =
          msg.includes('column') ||
          msg.includes('PGRST204') ||
          firstAttempt.error.code === 'PGRST204';

        if (isMissingCol) {
          const secondAttempt = await db
            .from(SUPABASE_LEADS_TABLE)
            .insert(corePayload)
            .select('id')
            .maybeSingle();

          if (secondAttempt.error) {
            const minimalAttempt = await db
              .from(SUPABASE_LEADS_TABLE)
              .insert(corePayload);
            insertErr = minimalAttempt.error;
          } else {
            insertedData = secondAttempt.data;
          }
        } else {
          const minimalAttempt = await db
            .from(SUPABASE_LEADS_TABLE)
            .insert(corePayload);
          insertErr = minimalAttempt.error;
        }
      } else {
        insertedData = firstAttempt.data;
      }

      if (insertErr) {
        console.error('[leads] Supabase insert error:', insertErr.message, insertErr.code);
        res.status(500).json({
          ok: false,
          error: 'Unable to submit your application right now. Please try again or call 01824-520001.',
        });
        return;
      }

      const referenceId = insertedData?.id
        ? `LPUO-${String(insertedData.id).slice(0, 8).toUpperCase()}`
        : `LPUO-2027-${Math.floor(1000 + Math.random() * 9000)}`;

      res.json({
        ok: true,
        referenceId,
        leadId: insertedData?.id || undefined,
        message: 'Application saved successfully to centralized LPU Supabase database.',
      });
    } catch (err) {
      console.error('[leads] Unexpected server error:', err);
      res.status(500).json({
        ok: false,
        error: 'Unable to process submission right now. Please try again.',
      });
    }
  });

  // ===========================================================================
  // PUBLIC BLOG ENDPOINTS (CACHED, SLIMMED BINARY IMAGES, STRICTLY website_id='lpu')
  // ===========================================================================
  app.get('/api/public/blog-image/:slug', async (req: Request, res: Response) => {
    try {
      const slug = slugifyValue(String(req.params.slug || ''));
      const slot = String(req.query.slot || 'cover').replace(/[^a-z0-9_-]/gi, '');
      if (!slug || !slot || slug === TAXONOMY_SYSTEM_SLUG) {
        res.status(404).end();
        return;
      }

      const cacheKey = `${slug}:${slot}`;
      let img = publicBlogImageCache.get(cacheKey);
      if (!img) {
        await getPublicBlogsCached();
        img = publicBlogImageCache.get(cacheKey);
      }

      if (!img) {
        res.status(404).end();
        return;
      }

      if (req.headers['if-none-match'] === img.etag) {
        res.status(304).end();
        return;
      }

      res.setHeader('Content-Type', img.contentType);
      res.setHeader('ETag', img.etag);
      res.setHeader(
        'Cache-Control',
        'public, max-age=86400, stale-while-revalidate=604800'
      );
      res.send(img.buffer);
    } catch (err) {
      console.error('[public/blog-image] error:', err);
      res.status(404).end();
    }
  });

  app.get('/api/public/blogs', async (req: Request, res: Response) => {
    try {
      const entry = await getPublicBlogsCached();
      res.setHeader('ETag', entry.etag);
      res.setHeader(
        'Cache-Control',
        'public, max-age=60, stale-while-revalidate=300'
      );
      if (req.headers['if-none-match'] === entry.etag) {
        res.status(304).end();
        return;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(entry.serializedJson);
    } catch (err) {
      console.error('[public/blogs] error:', err);
      res.status(500).json({ error: 'Unable to load blog articles right now.' });
    }
  });

  app.get('/api/public/blogs/:slug', async (req: Request, res: Response) => {
    try {
      const slug = slugifyValue(String(req.params.slug || ''));
      if (!slug || slug === TAXONOMY_SYSTEM_SLUG) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }

      const entry = await getPublicBlogsCached();
      const cachedPost = entry.posts.find((p) => p.slug === slug);
      if (cachedPost) {
        const postEtag = `"${crypto
          .createHash('sha1')
          .update(`${cachedPost.id}:${cachedPost.updatedAt}`)
          .digest('hex')
          .slice(0, 16)}"`;
        res.setHeader('ETag', postEtag);
        res.setHeader(
          'Cache-Control',
          'public, max-age=60, stale-while-revalidate=300'
        );
        if (req.headers['if-none-match'] === postEtag) {
          res.status(304).end();
          return;
        }
        res.json({ post: cachedPost });
        return;
      }

      res.status(404).json({ error: 'Article not found.' });
    } catch (err) {
      console.error('[public/blogs/:slug] error:', err);
      res.status(500).json({ error: 'Unable to load blog article right now.' });
    }
  });

  // ===========================================================================
  // DYNAMIC SITEMAP.XML & ROBOTS.TXT
  // ===========================================================================
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    try {
      const origin = resolveSafeOrigin(req);
      const now = Date.now();
      const cached = sitemapXmlCache.get(origin);
      if (cached && cached.expiresAt > now) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('ETag', cached.etag);
        res.setHeader(
          'Cache-Control',
          'public, max-age=300, stale-while-revalidate=900'
        );
        if (req.headers['if-none-match'] === cached.etag) {
          res.status(304).end();
          return;
        }
        res.send(cached.xml);
        return;
      }

      const entry = await getPublicBlogsCached();
      const xml = buildDynamicSitemapXml(entry.posts, origin);
      const etag = `"${crypto
        .createHash('sha1')
        .update(xml)
        .digest('hex')
        .slice(0, 16)}"`;

      sitemapXmlCache.set(origin, {
        xml,
        etag,
        expiresAt: now + 5 * 60 * 1000,
      });

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('ETag', etag);
      res.setHeader(
        'Cache-Control',
        'public, max-age=300, stale-while-revalidate=900'
      );
      res.send(xml);
    } catch (err) {
      console.error('[sitemap.xml] error:', err);
      res.status(500).send('Unable to generate sitemap');
    }
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveSafeOrigin(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Allow: /blogs/',
        'Allow: /programs/',
        'Allow: /admissions/',
        'Disallow: /admin/',
        'Disallow: /api/',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
      ].join('\n')
    );
  });

  // ===========================================================================
  // PROTECTED ADMIN ENDPOINTS (/api/admin/*)
  // ===========================================================================
  app.post(
    '/api/admin/verify',
    requireMasterAdmin,
    (req: AuthedAdminRequest, res: Response) => {
      res.json({
        authorized: true,
        email: req.adminUser?.email,
        role: req.adminUser?.role,
        websiteId: WEBSITE_ID,
      });
    }
  );

  app.get(
    '/api/admin/dashboard',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);

        const { data: blogRows, error: blogErr } = await db
          .from('blog_posts')
          .select('*')
          .eq('website_id', WEBSITE_ID)
          .neq('slug', TAXONOMY_SYSTEM_SLUG)
          .order('updated_at', { ascending: false });

        if (blogErr) {
          res.status(500).json({ error: blogErr.message });
          return;
        }

        const blogs = (blogRows || []).map((r) => mapDbRowToCmsBlogPost(r));
        const taxonomy = await loadTaxonomyFromDb(db);

        const { data: leadRows, error: leadErr } = await db
          .from(SUPABASE_LEADS_TABLE)
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200);

        const parsedLeads = (leadRows || []).map((r) => parseLeadRow(r));
        const leadsAccessNote = leadErr
          ? `Leads select notice: ${leadErr.message}. Run the RLS policy migration or add SUPABASE_SERVICE_ROLE_KEY in server secrets.`
          : !serviceClient && parsedLeads.length === 0
          ? 'Note: If RLS restricts non-service reads on leads, add SUPABASE_SERVICE_ROLE_KEY or the authenticated admin SELECT policy from the SQL migration.'
          : undefined;

        res.json({
          totalBlogs: blogs.length,
          publishedBlogs: blogs.filter((b) => b.status === 'published').length,
          draftBlogs: blogs.filter((b) => b.status === 'draft').length,
          pendingBlogs: blogs.filter((b) => b.status === 'pending_review').length,
          scheduledBlogs: blogs.filter((b) => b.status === 'scheduled').length,
          totalCategories: taxonomy.categories.length,
          totalAuthors: taxonomy.authors.length,
          totalLeads: parsedLeads.length,
          recentBlogs: blogs.slice(0, 6),
          recentLeads: parsedLeads.slice(0, 6),
          leadsAccessNote,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Dashboard load error.',
        });
      }
    }
  );

  app.get(
    '/api/admin/blogs',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const { data, error } = await db
          .from('blog_posts')
          .select('*')
          .eq('website_id', WEBSITE_ID)
          .neq('slug', TAXONOMY_SYSTEM_SLUG)
          .order('updated_at', { ascending: false });

        if (error) {
          res.status(500).json({ error: error.message });
          return;
        }
        const posts = (data || []).map((row) => mapDbRowToCmsBlogPost(row));
        res.json({ posts });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to list blogs.',
        });
      }
    }
  );

  app.post(
    '/api/admin/blogs',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const body = req.body || {};

        const title = sanitizePlainText(body.title, 220);
        if (title.length < 4) {
          res.status(400).json({ error: 'Blog title must be at least 4 characters.' });
          return;
        }

        const requestedSlug = slugifyValue(String(body.slug || title)).slice(0, 120);
        if (!requestedSlug || requestedSlug === TAXONOMY_SYSTEM_SLUG) {
          res.status(400).json({ error: 'Please provide a valid URL slug.' });
          return;
        }

        const { data: existingSlug } = await db
          .from('blog_posts')
          .select('id')
          .eq('website_id', WEBSITE_ID)
          .eq('slug', requestedSlug)
          .maybeSingle();

        const finalSlug = existingSlug
          ? `${requestedSlug}-${Date.now().toString().slice(-4)}`
          : requestedSlug;

        const cleanHtml = stripUnsafeHtmlTags(String(body.contentHtml || ''));
        const safeFeaturedImage = sanitizeImageUrlInput(
          body.featuredImage,
          '/assets/lpu-ref/placement-support.webp'
        );
        const safeOgImage = sanitizeImageUrlInput(
          body.ogImage || safeFeaturedImage,
          safeFeaturedImage
        );

        const encodedContent = encodeContentWithMeta(cleanHtml, {
          category: sanitizePlainText(body.category || 'Online MBA', 80),
          categorySlug: slugifyValue(String(body.category || 'Online MBA')),
          tags: Array.isArray(body.tags)
            ? body.tags.slice(0, 20).map((t: unknown) => sanitizePlainText(t, 60))
            : [],
          authorId: sanitizePlainText(body.authorId || 'author-lpu-desk', 80),
          authorName: sanitizePlainText(body.authorName || 'LPU Editorial Desk', 120),
          imageAlt: sanitizePlainText(body.imageAlt || title, 220),
          imageTitle: sanitizePlainText(body.imageTitle || title, 220),
          primaryKeyword: sanitizePlainText(body.primaryKeyword || body.focusKeyword || '', 120),
          robots: sanitizePlainText(
            body.robots ||
              (body.status === 'published' ? 'index, follow' : 'noindex, nofollow'),
            80
          ),
          ogTitle: sanitizePlainText(body.ogTitle || body.metaTitle || title, 160),
          ogDescription: sanitizePlainText(
            body.ogDescription || body.metaDescription || body.excerpt || '',
            320
          ),
          ogImage: safeOgImage,
          faqs: Array.isArray(body.faqs) ? body.faqs.slice(0, 30) : [],
          ctaEnabled: body.ctaEnabled !== false,
          ctaText: sanitizePlainText(
            body.ctaText || 'Apply Now for LPU Online Admission',
            160
          ),
          ctaCourse: sanitizePlainText(body.ctaCourse || '', 60),
          scheduledAt: body.scheduledAt || null,
          schemaType: ['BlogPosting', 'Article', 'HowTo', 'NewsArticle'].includes(
            String(body.schemaType)
          )
            ? body.schemaType
            : 'BlogPosting',
          relatedPaths: Array.isArray(body.relatedPaths) ? body.relatedPaths.slice(0, 12) : undefined,
        });

        const nowIso = new Date().toISOString();
        const status = ['draft', 'pending_review', 'published', 'scheduled'].includes(
          String(body.status)
        )
          ? String(body.status)
          : 'draft';

        const publishedAt =
          status === 'published'
            ? body.publishedAt || nowIso
            : status === 'scheduled' && body.scheduledAt
            ? body.scheduledAt
            : null;

        const coreRow = {
          website_id: WEBSITE_ID,
          title,
          slug: finalSlug,
          excerpt: sanitizePlainText(body.excerpt || '', 500),
          content: encodedContent,
          featured_image_url: safeFeaturedImage,
          status,
          meta_title: sanitizePlainText(body.metaTitle || title, 160),
          meta_description: sanitizePlainText(
            body.metaDescription || body.excerpt || '',
            320
          ),
          focus_keyword: sanitizePlainText(
            body.focusKeyword || body.primaryKeyword || '',
            120
          ),
          canonical_url: sanitizeCanonicalUrlInput(body.canonicalUrl),
          published_at: publishedAt,
          created_at: nowIso,
          updated_at: nowIso,
        };

        const { data: inserted, error } = await db
          .from('blog_posts')
          .insert(coreRow)
          .select('*')
          .single();

        if (error) {
          res.status(500).json({ error: error.message });
          return;
        }

        invalidatePublicBlogCaches();
        res.status(201).json({ post: mapDbRowToCmsBlogPost(inserted) });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to create blog post.',
        });
      }
    }
  );

  app.patch(
    '/api/admin/blogs/:id',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const postId = String(req.params.id || '').trim();
        if (!/^[a-zA-Z0-9_-]{1,80}$/.test(postId)) {
          res.status(400).json({ error: 'Invalid blog post identifier.' });
          return;
        }
        const body = req.body || {};

        const { data: existing, error: fetchErr } = await db
          .from('blog_posts')
          .select('*')
          .eq('id', postId)
          .eq('website_id', WEBSITE_ID)
          .maybeSingle();

        if (fetchErr) {
          res.status(500).json({ error: fetchErr.message });
          return;
        }
        if (!existing) {
          res.status(404).json({
            error: 'Blog post not found for LPU website or access restricted.',
          });
          return;
        }

        const currentMapped = mapDbRowToCmsBlogPost(existing);
        const nextTitle =
          body.title !== undefined
            ? sanitizePlainText(body.title, 220)
            : currentMapped.title;
        if (nextTitle.length < 4) {
          res.status(400).json({ error: 'Blog title must be at least 4 characters.' });
          return;
        }

        const nextSlug =
          body.slug !== undefined
            ? slugifyValue(String(body.slug)).slice(0, 120) || currentMapped.slug
            : currentMapped.slug;

        if (nextSlug === TAXONOMY_SYSTEM_SLUG) {
          res.status(400).json({ error: 'Reserved slug cannot be used.' });
          return;
        }

        if (nextSlug !== currentMapped.slug) {
          const { data: conflict } = await db
            .from('blog_posts')
            .select('id')
            .eq('website_id', WEBSITE_ID)
            .eq('slug', nextSlug)
            .neq('id', postId)
            .maybeSingle();

          if (conflict) {
            res.status(400).json({
              error: `Slug "${nextSlug}" is already used by another LPU blog post.`,
            });
            return;
          }
        }

        const nextStatus =
          body.status &&
          ['draft', 'pending_review', 'published', 'scheduled'].includes(
            String(body.status)
          )
            ? String(body.status)
            : currentMapped.status;

        const cleanHtml = stripUnsafeHtmlTags(
          body.contentHtml !== undefined
            ? String(body.contentHtml)
            : currentMapped.contentHtml
        );

        const nextCategory =
          body.category !== undefined
            ? sanitizePlainText(body.category, 80)
            : currentMapped.category;
        const nextScheduledAt =
          body.scheduledAt !== undefined ? body.scheduledAt : currentMapped.scheduledAt;

        const nextFeaturedImage =
          body.featuredImage !== undefined
            ? sanitizeImageUrlInput(body.featuredImage, currentMapped.featuredImage)
            : currentMapped.featuredImage;

        const nextOgImage =
          body.ogImage !== undefined
            ? sanitizeImageUrlInput(body.ogImage, nextFeaturedImage)
            : currentMapped.ogImage;

        const encodedContent = encodeContentWithMeta(cleanHtml, {
          category: nextCategory,
          categorySlug: slugifyValue(nextCategory),
          tags: Array.isArray(body.tags)
            ? body.tags.slice(0, 20).map((t: unknown) => sanitizePlainText(t, 60))
            : currentMapped.tags,
          authorId:
            body.authorId !== undefined
              ? sanitizePlainText(body.authorId, 80)
              : currentMapped.authorId,
          authorName:
            body.authorName !== undefined
              ? sanitizePlainText(body.authorName, 120)
              : currentMapped.authorName,
          imageAlt:
            body.imageAlt !== undefined
              ? sanitizePlainText(body.imageAlt, 220)
              : currentMapped.imageAlt,
          imageTitle:
            body.imageTitle !== undefined
              ? sanitizePlainText(body.imageTitle, 220)
              : currentMapped.imageTitle,
          primaryKeyword:
            body.primaryKeyword !== undefined
              ? sanitizePlainText(body.primaryKeyword, 120)
              : currentMapped.primaryKeyword,
          robots:
            body.robots !== undefined
              ? sanitizePlainText(body.robots, 80)
              : nextStatus === 'published'
              ? 'index, follow'
              : 'noindex, nofollow',
          ogTitle:
            body.ogTitle !== undefined
              ? sanitizePlainText(body.ogTitle, 160)
              : currentMapped.ogTitle,
          ogDescription:
            body.ogDescription !== undefined
              ? sanitizePlainText(body.ogDescription, 320)
              : currentMapped.ogDescription,
          ogImage: nextOgImage,
          faqs: Array.isArray(body.faqs) ? body.faqs.slice(0, 30) : currentMapped.faqs,
          ctaEnabled:
            typeof body.ctaEnabled === 'boolean'
              ? body.ctaEnabled
              : currentMapped.ctaEnabled,
          ctaText:
            body.ctaText !== undefined
              ? sanitizePlainText(body.ctaText, 160)
              : currentMapped.ctaText,
          ctaCourse:
            body.ctaCourse !== undefined
              ? sanitizePlainText(body.ctaCourse, 60)
              : currentMapped.ctaCourse,
          scheduledAt: nextScheduledAt,
          schemaType: ['BlogPosting', 'Article', 'HowTo', 'NewsArticle'].includes(
            String(body.schemaType)
          )
            ? body.schemaType
            : currentMapped.schemaType || 'BlogPosting',
          relatedPaths:
            body.relatedPaths !== undefined
              ? Array.isArray(body.relatedPaths)
                ? body.relatedPaths.slice(0, 12)
                : currentMapped.relatedPaths
              : currentMapped.relatedPaths,
        });

        const nowIso = new Date().toISOString();
        const nextPublishedAt =
          nextStatus === 'published'
            ? existing.published_at || body.publishedAt || nowIso
            : nextStatus === 'scheduled' && nextScheduledAt
            ? nextScheduledAt
            : null;

        const { data: updated, error: updErr } = await db
          .from('blog_posts')
          .update({
            title: nextTitle,
            slug: nextSlug,
            excerpt:
              body.excerpt !== undefined
                ? sanitizePlainText(body.excerpt, 500)
                : currentMapped.excerpt,
            content: encodedContent,
            featured_image_url: nextFeaturedImage,
            status: nextStatus,
            meta_title:
              body.metaTitle !== undefined
                ? sanitizePlainText(body.metaTitle, 160)
                : currentMapped.metaTitle,
            meta_description:
              body.metaDescription !== undefined
                ? sanitizePlainText(body.metaDescription, 320)
                : currentMapped.metaDescription,
            focus_keyword:
              body.focusKeyword !== undefined
                ? sanitizePlainText(body.focusKeyword, 120)
                : currentMapped.focusKeyword,
            canonical_url:
              body.canonicalUrl !== undefined
                ? sanitizeCanonicalUrlInput(body.canonicalUrl)
                : currentMapped.canonicalUrl,
            published_at: nextPublishedAt,
            updated_at: nowIso,
          })
          .eq('id', postId)
          .eq('website_id', WEBSITE_ID)
          .select('*')
          .single();

        if (updErr) {
          res.status(500).json({ error: updErr.message });
          return;
        }

        invalidatePublicBlogCaches();
        res.json({ post: mapDbRowToCmsBlogPost(updated) });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to update blog post.',
        });
      }
    }
  );

  app.delete(
    '/api/admin/blogs/:id',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const postId = String(req.params.id || '').trim();
        if (!/^[a-zA-Z0-9_-]{1,80}$/.test(postId)) {
          res.status(400).json({ error: 'Invalid blog post identifier.' });
          return;
        }

        const { error } = await db
          .from('blog_posts')
          .delete()
          .eq('id', postId)
          .eq('website_id', WEBSITE_ID)
          .neq('slug', TAXONOMY_SYSTEM_SLUG);

        if (error) {
          res.status(500).json({ error: error.message });
          return;
        }
        invalidatePublicBlogCaches();
        res.json({ ok: true });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to delete blog post.',
        });
      }
    }
  );

  // Taxonomy & Global CTA Settings (Categories, Authors, Media, CTA Defaults)
  app.get(
    '/api/admin/taxonomy',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const bundle = await loadTaxonomyFromDb(db);
        res.json(bundle);
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to load CMS taxonomy.',
        });
      }
    }
  );

  app.post(
    '/api/admin/taxonomy',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const existing = await loadTaxonomyFromDb(db);
        const body = req.body || {};

        const merged: CmsTaxonomyBundle = {
          categories: Array.isArray(body.categories)
            ? body.categories.slice(0, 60)
            : existing.categories,
          authors: Array.isArray(body.authors)
            ? body.authors.slice(0, 60)
            : existing.authors,
          media: Array.isArray(body.media)
            ? body.media.slice(0, 120)
            : existing.media,
          settings: body.settings
            ? {
                websiteId: WEBSITE_ID,
                universityName: sanitizePlainText(
                  body.settings.universityName || existing.settings.universityName,
                  140
                ),
                ctaEnabledByDefault: Boolean(body.settings.ctaEnabledByDefault),
                defaultCtaText: sanitizePlainText(
                  body.settings.defaultCtaText || existing.settings.defaultCtaText,
                  160
                ),
                defaultCtaSubtext: sanitizePlainText(
                  body.settings.defaultCtaSubtext || existing.settings.defaultCtaSubtext,
                  240
                ),
                defaultCtaCourse: sanitizePlainText(
                  body.settings.defaultCtaCourse ?? existing.settings.defaultCtaCourse,
                  40
                ),
                defaultCanonicalBase: sanitizeCanonicalUrlInput(
                  body.settings.defaultCanonicalBase ?? existing.settings.defaultCanonicalBase
                ),
              }
            : existing.settings,
        };

        const saved = await saveTaxonomyToDb(db, merged);
        invalidatePublicBlogCaches();
        res.json(saved);
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save CMS settings.',
        });
      }
    }
  );

  // Media Upload (validates image MIME + binary magic bytes + size <= 4MB)
  app.post(
    '/api/admin/media/upload',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const body = req.body || {};
        const fileName = String(body.fileName || 'blog-image.jpg')
          .replace(/[^a-zA-Z0-9._-]/g, '-')
          .slice(0, 100);
        const mimeType = String(body.mimeType || 'image/jpeg').toLowerCase().trim();
        const rawBase64 = String(body.base64Data || '').replace(
          /^data:image\/[a-z0-9.+-]+;base64,/i,
          ''
        );
        const title = sanitizePlainText(body.title || fileName, 140);
        const altText = sanitizePlainText(body.altText || title, 200);

        const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!allowedMimes.includes(mimeType)) {
          res.status(400).json({
            error: 'Invalid file format. Only JPEG, PNG, WebP, or GIF images are allowed.',
          });
          return;
        }

        const buffer = Buffer.from(rawBase64, 'base64');
        if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
          res.status(400).json({
            error: 'Image file must be non-empty and under 4 MB.',
          });
          return;
        }

        if (!hasValidImageMagicBytes(buffer, mimeType)) {
          res.status(400).json({
            error: 'Uploaded file signature does not match declared image format.',
          });
          return;
        }

        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const storagePath = `lpu/${Date.now()}-${fileName}`;
        let finalUrl = '';
        let storageMode: 'supabase-storage' | 'inline-asset' = 'supabase-storage';

        const uploadRes = await db.storage
          .from('blog-media')
          .upload(storagePath, buffer, {
            contentType: mimeType,
            upsert: false,
          });

        if (!uploadRes.error) {
          const { data: pubUrl } = db.storage
            .from('blog-media')
            .getPublicUrl(storagePath);
          finalUrl = pubUrl.publicUrl;
        } else {
          storageMode = 'inline-asset';
          finalUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
        }

        const mediaItem = {
          id: `media-${Date.now()}`,
          title,
          altText,
          url: finalUrl,
          mimeType,
          sizeBytes: buffer.length,
          uploadedAt: new Date().toISOString(),
        };

        const taxonomy = await loadTaxonomyFromDb(db);
        const updatedBundle: CmsTaxonomyBundle = {
          ...taxonomy,
          media: [mediaItem, ...taxonomy.media],
        };
        await saveTaxonomyToDb(db, updatedBundle);
        invalidatePublicBlogCaches();

        res.status(201).json({ item: mediaItem, storageMode });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Media upload error.',
        });
      }
    }
  );

  // Admin Leads Console -> Centralized Supabase public.leads
  app.get(
    '/api/admin/leads',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const db = getPrivilegedClient(req.adminUser?.accessToken);
        const { data, error } = await db
          .from(SUPABASE_LEADS_TABLE)
          .select('*')
          .order('created_at', { ascending: false })
          .limit(500);

        if (error) {
          res.json({
            leads: [],
            accessMode: 'restricted',
            note: `Supabase leads read blocked by RLS (${error.message}). Configure SUPABASE_SERVICE_ROLE_KEY in server Secrets or run the Admin SELECT RLS policy in Supabase SQL Editor.`,
          });
          return;
        }

        const leads = (data || []).map((row) => parseLeadRow(row));
        res.json({
          leads,
          accessMode: serviceClient ? 'service-role' : 'user-rls',
          note:
            !serviceClient && leads.length === 0
              ? 'No leads visible to non-service client yet. Configure SUPABASE_SERVICE_ROLE_KEY or apply the admin SELECT policy in SQL Editor if you have existing leads.'
              : undefined,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to retrieve leads.',
        });
      }
    }
  );

  // Clean JSON parser / payload limit error handler
  app.use(
    (err: unknown, req: Request, res: Response, next: NextFunction) => {
      if (err && typeof err === 'object') {
        const errObj = err as { type?: string; status?: number };
        if (errObj.type === 'entity.too.large' || errObj.status === 413) {
          res.status(413).json({ error: 'Request payload exceeds allowed limit.' });
          return;
        }
        if (errObj.type === 'entity.parse.failed' || errObj.status === 400) {
          res.status(400).json({ error: 'Malformed JSON request body.' });
          return;
        }
      }
      if (req.path.startsWith('/api')) {
        res.status(500).json({ error: 'Unexpected API server error.' });
        return;
      }
      next(err);
    }
  );

  // Vite dev middleware vs optimized static production serving
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const fallbackDistDir = path.resolve(__dirname, '.');
    const resolvedDist = fs.existsSync(path.join(distDir, 'index.html'))
      ? distDir
      : fallbackDistDir;

    app.use(
      express.static(resolvedDist, {
        index: false,
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('/index.html')) {
            res.setHeader(
              'Cache-Control',
              'no-store, no-cache, must-revalidate'
            );
          } else if (
            normalized.includes('/assets/') &&
            !normalized.includes('/assets/aistudio/') &&
            !normalized.includes('/assets/lpu-ref/')
          ) {
            // Vite content-hashed assets
            res.setHeader(
              'Cache-Control',
              'public, max-age=31536000, immutable'
            );
          } else if (
            /\.(webp|png|jpg|jpeg|svg|ico|woff2?)$/i.test(normalized)
          ) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=604800, stale-while-revalidate=86400'
            );
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(resolvedDist, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LPU Online server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
