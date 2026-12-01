import 'dotenv/config';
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
const MASTER_ADMIN_EMAIL = 'vidyasagarchaurasiya38@gmail.com';
const TAXONOMY_SYSTEM_SLUG = '__lpu_cms_taxonomy_v1__';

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

const SUPABASE_LEADS_TABLE = (process.env.SUPABASE_TABLE_NAME || 'leads')
  .replace(/[^a-zA-Z0-9_]/g, '') || 'leads';

const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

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

// Per-IP in-memory sliding window rate limiter for public lead submissions
const leadRateMap = new Map<string, number[]>();
function isLeadRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxAttempts = 15;
  const recent = (leadRateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    leadRateMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  leadRateMap.set(ip, recent);
  return false;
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

    const isConfiguredMasterEmail = email === MASTER_ADMIN_EMAIL.toLowerCase();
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
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Admin verification error.',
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
      const lastmod = (p.updatedAt || p.publishedAt || new Date().toISOString()).slice(
        0,
        10
      );
      return `  <url>\n    <loc>${origin}/blogs/${p.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    });

  const staticXml = staticPaths.map(
    (s) =>
      `  <url>\n    <loc>${origin}${s.path}</loc>\n    <changefreq>${s.freq}</changefreq>\n    <priority>${s.priority}</priority>\n  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...staticXml,
    ...publishedBlogUrls,
  ].join('\n')}\n</urlset>`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '8mb' }));

  // Baseline HTTP security headers (iframe-compatible)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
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

  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    next();
  });

  app.use('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      websiteId: WEBSITE_ID,
      university: UNIVERSITY_NAME,
      supabaseConnected: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY),
      serviceRoleConfigured: Boolean(serviceClient),
    });
  });

  // ===========================================================================
  // PUBLIC LEAD SUBMISSION -> CENTRALIZED SUPABASE public.leads TABLE
  // ===========================================================================
  app.post('/api/leads', async (req: Request, res: Response) => {
    try {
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

      const clientIp =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.ip ||
        'unknown';
      if (isLeadRateLimited(clientIp)) {
        res.status(429).json({
          ok: false,
          error: 'Too many submissions. Please wait a few minutes and try again.',
        });
        return;
      }

      const studentName = String(body.studentName || body.name || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || body.mobile || '').replace(/\D/g, '');
      const course = String(body.course || 'Online MBA').trim();
      const city = String(body.city || 'India').trim();
      const sourceType = ['website', 'blog', 'landing_page', 'admission_page'].includes(
        String(body.sourceType)
      )
        ? String(body.sourceType)
        : 'website';
      const sourcePage = String(body.sourcePage || '/').slice(0, 200);
      const sourceUrl = String(body.sourceUrl || '').slice(0, 500);
      const sourceBlogTitle = body.sourceBlogTitle
        ? String(body.sourceBlogTitle).slice(0, 240)
        : undefined;
      const sourceBlogSlug = body.sourceBlogSlug
        ? String(body.sourceBlogSlug).slice(0, 160)
        : undefined;
      const formName = String(body.formName || 'Admission Enquiry Form').slice(0, 120);
      const notes = body.notes ? String(body.notes).slice(0, 400) : undefined;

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

      // Attempt extended multi-university schema first; automatically fallback to core columns if un-migrated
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

      // First try extended payload; fallback to core 6 columns if un-migrated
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
            const minimalAttempt = await db.from(SUPABASE_LEADS_TABLE).insert(corePayload);
            insertErr = minimalAttempt.error;
          } else {
            insertedData = secondAttempt.data;
          }
        } else {
          const minimalAttempt = await db.from(SUPABASE_LEADS_TABLE).insert(corePayload);
          insertErr = minimalAttempt.error;
        }
      } else {
        insertedData = firstAttempt.data;
      }

      if (insertErr) {
        const detailMsg =
          insertErr.message ||
          insertErr.details ||
          insertErr.hint ||
          (insertErr.code ? `Code ${insertErr.code}` : 'Row-level security policy or network error');
        res.status(500).json({
          ok: false,
          error: `Lead database error: ${detailMsg}`,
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
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected server error.',
      });
    }
  });

  // ===========================================================================
  // PUBLIC BLOG ENDPOINTS (STRICTLY website_id = 'lpu' AND published ONLY)
  // ===========================================================================
  app.get('/api/public/blogs', async (_req: Request, res: Response) => {
    try {
      const db = serviceClient || publicClient;
      const { data, error } = await db
        .from('blog_posts')
        .select('*')
        .eq('website_id', WEBSITE_ID)
        .eq('status', 'published')
        .neq('slug', TAXONOMY_SYSTEM_SLUG)
        .order('published_at', { ascending: false, nullsFirst: false });

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }

      const posts = (data || [])
        .map((row) => mapDbRowToCmsBlogPost(row))
        .filter((post) => isPostCurrentlyPublic(post));

      const taxonomy = await loadTaxonomyFromDb(db);
      res.json({ posts, taxonomy });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load blogs.',
      });
    }
  });

  app.get('/api/public/blogs/:slug', async (req: Request, res: Response) => {
    try {
      const slug = slugifyValue(String(req.params.slug || ''));
      if (!slug || slug === TAXONOMY_SYSTEM_SLUG) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }

      const db = serviceClient || publicClient;
      const { data, error } = await db
        .from('blog_posts')
        .select('*')
        .eq('website_id', WEBSITE_ID)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }
      if (!data) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }

      const post = mapDbRowToCmsBlogPost(data);
      if (!isPostCurrentlyPublic(post)) {
        res.status(404).json({ error: 'Article not yet published.' });
        return;
      }

      res.json({ post });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load blog article.',
      });
    }
  });

  // ===========================================================================
  // DYNAMIC SITEMAP.XML & ROBOTS.TXT
  // ===========================================================================
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    try {
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
      const origin = `${proto}://${host}`;
      const db = serviceClient || publicClient;
      const { data } = await db
        .from('blog_posts')
        .select('*')
        .eq('website_id', WEBSITE_ID)
        .eq('status', 'published')
        .neq('slug', TAXONOMY_SYSTEM_SLUG);

      const posts = (data || []).map((row) => mapDbRowToCmsBlogPost(row));
      const xml = buildDynamicSitemapXml(posts, origin);
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(xml);
    } catch {
      res.status(500).send('Unable to generate sitemap');
    }
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
    const origin = `${proto}://${host}`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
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

        // Fetch blogs scoped strictly to website_id = 'lpu'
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

        // Fetch leads from centralized Supabase leads table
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

        const title = String(body.title || '').trim();
        if (title.length < 4) {
          res.status(400).json({ error: 'Blog title must be at least 4 characters.' });
          return;
        }

        const requestedSlug = slugifyValue(String(body.slug || title));
        if (!requestedSlug || requestedSlug === TAXONOMY_SYSTEM_SLUG) {
          res.status(400).json({ error: 'Please provide a valid URL slug.' });
          return;
        }

        // Duplicate slug check strictly within website_id = 'lpu'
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
        const encodedContent = encodeContentWithMeta(cleanHtml, {
          category: String(body.category || 'Online MBA'),
          categorySlug: slugifyValue(String(body.category || 'Online MBA')),
          tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
          authorId: String(body.authorId || 'author-lpu-desk'),
          authorName: String(body.authorName || 'LPU Editorial Desk'),
          imageAlt: String(body.imageAlt || title),
          imageTitle: String(body.imageTitle || title),
          primaryKeyword: String(body.primaryKeyword || body.focusKeyword || ''),
          robots: String(
            body.robots ||
              (body.status === 'published' ? 'index, follow' : 'noindex, nofollow')
          ),
          ogTitle: String(body.ogTitle || body.metaTitle || title),
          ogDescription: String(body.ogDescription || body.metaDescription || body.excerpt || ''),
          ogImage: String(body.ogImage || body.featuredImage || ''),
          faqs: Array.isArray(body.faqs) ? body.faqs : [],
          ctaEnabled: body.ctaEnabled !== false,
          ctaText: String(body.ctaText || 'Apply Now for LPU Online Admission'),
          ctaCourse: String(body.ctaCourse || ''),
          scheduledAt: body.scheduledAt || null,
          schemaType: body.schemaType || 'BlogPosting',
          relatedPaths: Array.isArray(body.relatedPaths) ? body.relatedPaths : undefined,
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

        // Strictly force website_id = 'lpu' (ignoring any client website_id)
        const coreRow = {
          website_id: WEBSITE_ID,
          title,
          slug: finalSlug,
          excerpt: String(body.excerpt || '').trim(),
          content: encodedContent,
          featured_image_url: String(
            body.featuredImage || '/assets/lpu-ref/placement-support.webp'
          ),
          status,
          meta_title: String(body.metaTitle || title).trim(),
          meta_description: String(body.metaDescription || body.excerpt || '').trim(),
          focus_keyword: String(body.focusKeyword || body.primaryKeyword || '').trim(),
          canonical_url: String(body.canonicalUrl || '').trim(),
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
          body.title !== undefined ? String(body.title).trim() : currentMapped.title;
        const nextSlug =
          body.slug !== undefined
            ? slugifyValue(String(body.slug)) || currentMapped.slug
            : currentMapped.slug;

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
          body.category !== undefined ? String(body.category) : currentMapped.category;
        const nextScheduledAt =
          body.scheduledAt !== undefined ? body.scheduledAt : currentMapped.scheduledAt;

        const encodedContent = encodeContentWithMeta(cleanHtml, {
          category: nextCategory,
          categorySlug: slugifyValue(nextCategory),
          tags: Array.isArray(body.tags) ? body.tags.map(String) : currentMapped.tags,
          authorId:
            body.authorId !== undefined ? String(body.authorId) : currentMapped.authorId,
          authorName:
            body.authorName !== undefined
              ? String(body.authorName)
              : currentMapped.authorName,
          imageAlt:
            body.imageAlt !== undefined ? String(body.imageAlt) : currentMapped.imageAlt,
          imageTitle:
            body.imageTitle !== undefined
              ? String(body.imageTitle)
              : currentMapped.imageTitle,
          primaryKeyword:
            body.primaryKeyword !== undefined
              ? String(body.primaryKeyword)
              : currentMapped.primaryKeyword,
          robots:
            body.robots !== undefined
              ? String(body.robots)
              : nextStatus === 'published'
              ? 'index, follow'
              : 'noindex, nofollow',
          ogTitle:
            body.ogTitle !== undefined ? String(body.ogTitle) : currentMapped.ogTitle,
          ogDescription:
            body.ogDescription !== undefined
              ? String(body.ogDescription)
              : currentMapped.ogDescription,
          ogImage:
            body.ogImage !== undefined ? String(body.ogImage) : currentMapped.ogImage,
          faqs: Array.isArray(body.faqs) ? body.faqs : currentMapped.faqs,
          ctaEnabled:
            typeof body.ctaEnabled === 'boolean'
              ? body.ctaEnabled
              : currentMapped.ctaEnabled,
          ctaText:
            body.ctaText !== undefined ? String(body.ctaText) : currentMapped.ctaText,
          ctaCourse:
            body.ctaCourse !== undefined
              ? String(body.ctaCourse)
              : currentMapped.ctaCourse,
          scheduledAt: nextScheduledAt,
          schemaType: body.schemaType || currentMapped.schemaType || 'BlogPosting',
          relatedPaths:
            body.relatedPaths !== undefined
              ? body.relatedPaths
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
                ? String(body.excerpt).trim()
                : currentMapped.excerpt,
            content: encodedContent,
            featured_image_url:
              body.featuredImage !== undefined
                ? String(body.featuredImage)
                : currentMapped.featuredImage,
            status: nextStatus,
            meta_title:
              body.metaTitle !== undefined
                ? String(body.metaTitle).trim()
                : currentMapped.metaTitle,
            meta_description:
              body.metaDescription !== undefined
                ? String(body.metaDescription).trim()
                : currentMapped.metaDescription,
            focus_keyword:
              body.focusKeyword !== undefined
                ? String(body.focusKeyword).trim()
                : currentMapped.focusKeyword,
            canonical_url:
              body.canonicalUrl !== undefined
                ? String(body.canonicalUrl).trim()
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

        const { error } = await db
          .from('blog_posts')
          .delete()
          .eq('id', postId)
          .eq('website_id', WEBSITE_ID);

        if (error) {
          res.status(500).json({ error: error.message });
          return;
        }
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
            ? body.categories
            : existing.categories,
          authors: Array.isArray(body.authors) ? body.authors : existing.authors,
          media: Array.isArray(body.media) ? body.media : existing.media,
          settings: body.settings
            ? { ...existing.settings, ...body.settings, websiteId: WEBSITE_ID }
            : existing.settings,
        };

        const saved = await saveTaxonomyToDb(db, merged);
        res.json(saved);
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save CMS settings.',
        });
      }
    }
  );

  // Media Upload (validates image MIME + size <= 4MB; uploads to Supabase Storage bucket 'blog-media' if configured)
  app.post(
    '/api/admin/media/upload',
    requireMasterAdmin,
    async (req: AuthedAdminRequest, res: Response) => {
      try {
        const body = req.body || {};
        const fileName = String(body.fileName || 'blog-image.jpg').replace(
          /[^a-zA-Z0-9._-]/g,
          '-'
        );
        const mimeType = String(body.mimeType || 'image/jpeg');
        const base64Data = String(body.base64Data || '');
        const title = String(body.title || fileName).slice(0, 140);
        const altText = String(body.altText || title).slice(0, 200);

        const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!allowedMimes.includes(mimeType)) {
          res.status(400).json({
            error: 'Invalid file format. Only JPEG, PNG, WebP, or GIF images are allowed.',
          });
          return;
        }

        const buffer = Buffer.from(base64Data, 'base64');
        if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
          res.status(400).json({
            error: 'Image file must be non-empty and under 4 MB.',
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
          // If 'blog-media' bucket isn't created yet, fall back safely so user isn't blocked during draft testing
          storageMode = 'inline-asset';
          finalUrl = `data:${mimeType};base64,${base64Data}`;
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

  // Vite dev middleware vs static production serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LPU Online server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
