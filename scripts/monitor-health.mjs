#!/usr/bin/env node
import tls from 'node:tls';
import { URL } from 'node:url';

function parseTargetUrl() {
  const argUrl = process.argv.find((a) => a.startsWith('--url='))?.slice(6);
  const raw = (argUrl || process.env.MONITOR_SITE_URL || process.env.SITE_URL || 'https://lpuadmission.online').trim();
  const parsed = new URL(raw);
  return parsed.origin;
}

const TARGET_ORIGIN = parseTargetUrl();
const REQUEST_TIMEOUT_MS = Number(process.env.MONITOR_TIMEOUT_MS || 20000);
const MAX_PUBLIC_BLOG_JSON_BYTES = 500 * 1024;

const results = [];
let hasFailure = false;

function recordCheck(name, ok, detail) {
  results.push({ name, ok, detail });
  if (!ok) hasFailure = true;
}

async function timedFetch(path, options = {}) {
  const url = `${TARGET_ORIGIN}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const start = performance.now();
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      ...options,
      headers: {
        'Accept-Encoding': 'gzip, br, deflate',
        'User-Agent': 'LPUOnline-Daily-Monitor/1.0',
        ...(options.headers || {}),
      },
    });
    const buffer = Buffer.from(await res.arrayBuffer());
    const elapsedMs = Math.round(performance.now() - start);
    return { ok: true, res, buffer, elapsedMs, url };
  } catch (err) {
    const elapsedMs = Math.round(performance.now() - start);
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      elapsedMs,
      url,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function checkTlsCertificate(origin) {
  const parsed = new URL(origin);
  if (parsed.protocol !== 'https:') {
    recordCheck('TLS Certificate', true, `Skipped (${parsed.protocol} local/non-TLS target)`);
    return;
  }

  const host = parsed.hostname;
  const port = Number(parsed.port || 443);

  await new Promise((resolve) => {
    const socket = tls.connect(
      { host, port, servername: host, rejectUnauthorized: false, timeout: 10000 },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          if (!cert || !cert.valid_to) {
            recordCheck('TLS Certificate', false, 'No peer certificate returned');
            socket.end();
            resolve();
            return;
          }
          const expiresAt = new Date(cert.valid_to);
          const daysRemaining = Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          const authorized = socket.authorized || daysRemaining > 0;
          const ok = authorized && daysRemaining >= 14;
          recordCheck(
            'TLS Certificate',
            ok,
            `authorized=${socket.authorized}, expires=${cert.valid_to} (${daysRemaining} days left)`
          );
        } catch (err) {
          recordCheck('TLS Certificate', false, String(err));
        } finally {
          socket.end();
          resolve();
        }
      }
    );
    socket.on('error', (err) => {
      recordCheck('TLS Certificate', false, err.message);
      resolve();
    });
    socket.on('timeout', () => {
      recordCheck('TLS Certificate', false, 'TLS handshake timed out');
      socket.destroy();
      resolve();
    });
  });
}

async function main() {
  console.log(`\n=== LPU Online Website Monitor ===`);
  console.log(`Target: ${TARGET_ORIGIN}`);
  console.log(`Timestamp (UTC): ${new Date().toISOString()}\n`);

  // 1. Core HTML routes + Security Headers
  const home = await timedFetch('/');
  if (!home.ok) {
    recordCheck('GET / (Home)', false, `${home.error} (${home.elapsedMs}ms)`);
  } else {
    const html = home.buffer.toString('utf8');
    const hasTitle = /<title>[^<]*LPU Online[^<]*<\/title>/i.test(html);
    const hasCanonical = /<link[^>]+rel="canonical"/i.test(html);
    const hasRootDiv = /<div id="root">/i.test(html);
    const ok = home.res.status === 200 && hasTitle && hasCanonical && hasRootDiv;
    recordCheck(
      'GET / (Home)',
      ok,
      `HTTP ${home.res.status}, ${home.elapsedMs}ms, ${(home.buffer.length / 1024).toFixed(1)} KB, encoding=${home.res.headers.get('content-encoding') || 'none'}`
    );

    // Security Headers Verification
    const nosniff = home.res.headers.get('x-content-type-options') === 'nosniff';
    const csp = Boolean(home.res.headers.get('content-security-policy'));
    const refPol = Boolean(home.res.headers.get('referrer-policy'));
    recordCheck(
      'Security Headers',
      nosniff && csp && refPol,
      `nosniff=${nosniff}, csp=${csp}, referrer-policy=${refPol}`
    );

    // Critical Static Asset Check (Hero WebP + Logo)
    const heroAsset = await timedFetch('/assets/lpu-ref/hero-campus.webp', { method: 'HEAD' });
    recordCheck(
      'Hero WebP Asset',
      heroAsset.ok && heroAsset.res.status === 200,
      heroAsset.ok ? `HTTP ${heroAsset.res.status}, ${heroAsset.elapsedMs}ms` : heroAsset.error
    );
  }

  for (const route of ['/programs/mba', '/admissions/how-to-apply', '/blogs']) {
    const res = await timedFetch(route);
    const ok = res.ok && res.res.status === 200 && res.buffer.length > 500;
    recordCheck(
      `GET ${route}`,
      ok,
      res.ok ? `HTTP ${res.res.status}, ${res.elapsedMs}ms` : res.error
    );
  }

  // 2. Technical SEO Endpoints
  const robots = await timedFetch('/robots.txt');
  recordCheck(
    'GET /robots.txt',
    robots.ok && robots.res.status === 200 && /User-agent:/i.test(robots.buffer.toString('utf8')),
    robots.ok ? `HTTP ${robots.res.status}, ${robots.elapsedMs}ms` : robots.error
  );

  const sitemap = await timedFetch('/sitemap.xml');
  const sitemapText = sitemap.ok ? sitemap.buffer.toString('utf8') : '';
  recordCheck(
    'GET /sitemap.xml',
    sitemap.ok &&
      sitemap.res.status === 200 &&
      sitemapText.includes('<urlset') &&
      !sitemapText.includes('undefined'),
    sitemap.ok ? `HTTP ${sitemap.res.status}, ${sitemap.elapsedMs}ms, ${sitemap.buffer.length} B` : sitemap.error
  );

  // 3. Backend Health & Database Reachability
  const health = await timedFetch('/api/health');
  if (!health.ok) {
    recordCheck('GET /api/health', false, health.error);
  } else {
    try {
      const json = JSON.parse(health.buffer.toString('utf8'));
      const ok = health.res.status === 200 && json.ok === true && json.dbReachable === true;
      recordCheck(
        'GET /api/health',
        ok,
        `HTTP ${health.res.status}, ${health.elapsedMs}ms, dbReachable=${Boolean(json.dbReachable)}`
      );
    } catch {
      recordCheck('GET /api/health', false, 'Invalid JSON from /api/health');
    }
  }

  // 4. Public Blogs API Latency & Payload Size Guardrail
  const blogs = await timedFetch('/api/public/blogs');
  if (!blogs.ok) {
    recordCheck('GET /api/public/blogs', false, blogs.error);
  } else {
    try {
      const json = JSON.parse(blogs.buffer.toString('utf8'));
      const sizeBytes = blogs.buffer.length;
      const ok =
        blogs.res.status === 200 &&
        Array.isArray(json.posts) &&
        Boolean(json.taxonomy) &&
        sizeBytes <= MAX_PUBLIC_BLOG_JSON_BYTES;
      recordCheck(
        'GET /api/public/blogs',
        ok,
        `HTTP ${blogs.res.status}, ${blogs.elapsedMs}ms, ${json.posts?.length ?? 0} posts, ${(sizeBytes / 1024).toFixed(1)} KB decoded`
      );
    } catch {
      recordCheck('GET /api/public/blogs', false, 'Invalid JSON from /api/public/blogs');
    }
  }

  // 5. TLS Check (for HTTPS targets)
  await checkTlsCertificate(TARGET_ORIGIN);

  // Output summary table
  for (const item of results) {
    const badge = item.ok ? 'PASS' : 'FAIL';
    console.log(`[${badge}] ${item.name.padEnd(22)} -> ${item.detail}`);
  }

  console.log(`\nSummary: ${results.filter((r) => r.ok).length}/${results.length} checks passed.\n`);

  if (hasFailure) {
    process.exitCode = 1;
  }
}

main();
