# Security Summary

**Reviewed Files**: 28
**Issues Resolved**: 9

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Obfuscated HTML / SVG Script Injection | `src/utils/blogCodec.ts` | 46 | HTML sanitizer stripped `<script>`/`<iframe>` tags and double-quoted `on*` attributes, leaving `<svg>`, `<math>`, unquoted `on*` handlers, `srcdoc`, `formaction`, and HTML-entity/control-character obfuscated URIs (`java&#x09;script:`) unhandled. | High | Fixed | Upgraded `stripUnsafeHtmlTags` and `isAllowedHrefOrSrc` to remove `<svg>`, `<math>`, `<template>`, `<base>`, `<meta>`, `<link>`, `<noscript>`, unquoted handlers, comments, and entity-decoded dangerous URIs while allowing only verified raster `data:image/*` payloads on `<img>`. |
| Unbounded Body Parsing & Unscoped Media Uploads | `server.ts` | 719 | Every route shared a single 25 MB `express.json()` parser without media magic-byte verification, allowing huge unauthenticated requests on public routes and arbitrary spoofed MIME strings on upload. | High | Fixed | Scoped request limits by route (`100kb` default on `/api/leads` and public APIs, `1.5mb` for CMS blog/taxonomy edits, `6mb` for media upload) and added binary magic-byte header validation (`hasValidImageMagicBytes`) in `/api/admin/media/upload`. |
| Cross-Origin Mutation Exposure (CSRF) | `server.ts` | 288 | Browser `POST`/`PATCH`/`DELETE` requests to `/api/leads` and `/api/admin/*` lacked `Origin` header host verification. | High | Fixed | Added `isOriginAllowedForMutation(req)` enforcing strict same-host or configured `APP_URL` origin checks on `/api/leads` and all mutating `/api/admin/*` routes. |
| Host-Header Spoofing in Sitemaps & Robots | `server.ts` | 251 | `/sitemap.xml` and `/robots.txt` built canonical XML/text links directly from unvalidated `Host` / `X-Forwarded-Host` headers without character filtering or XML escaping. | Medium | Fixed | Added `resolveSafeOrigin(req)` (preferring `CONFIGURED_APP_ORIGIN`, strict hostname regex validation) and `escapeXml()` across all sitemap `<loc>` and `<lastmod>` nodes. |
| Missing HTTP Security Headers & Strict Production CSP | `server.ts` | 739 | Server responses did not emit `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, or `X-Robots-Tag` on `/api` and `/admin`. | Medium | Fixed | Added iframe-compatible security middleware setting `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS over HTTPS, strict production CSP (`script-src 'self'`), and `noindex` headers on `/api` and `/admin`. |
| Unbounded Rate-Limiter Memory Growth | `server.ts` | 112 | Lead submissions had a single unbounded IP map that could grow without cap; public and admin API endpoints lacked per-IP throttling. | Medium | Fixed | Replaced with bounded-capacity sliding-window rate limiters (`isLeadRateLimited`, `isPublicApiRateLimited`, `isAdminApiRateLimited`) capping stored keys with stale eviction. |
| Unsanitized Lead Tracking Tag Delimiters | `src/utils/blogCodec.ts` | 305 | Free-form user/page metadata written into Supabase lead tracking strings could inject `[TAG]` brackets or newline characters to forge log fields. | Low | Fixed | Added `sanitizeTrackingTagValue` stripping `[`, `]`, `|`, and control/newline characters before building `[WEBSITE]`, `[PAGE]`, `[FORM]`, and `[NOTES]` records. |
| Leaked Internal Database Error Details | `server.ts` | 1024 | Public routes (`POST /api/leads`, `GET /api/public/blogs`) could surface raw Supabase driver messages to public callers. | Low | Fixed | Logged internal Supabase diagnostics server-side only and returned generic user-safe messages on all public error responses. |
| Bloated Public Blog Payload Exposing Admin Media Blob Array | `server.ts` | 454 | `GET /api/public/blogs` previously returned full `taxonomy.media` base64 blobs (`~5.37 MB`) and raw inline article base64 images (`8.27 MB` total per visit). | Medium | Fixed | Excluded admin media blobs from public feeds, offloaded article images to immutable ETag-cached `GET /api/public/blog-image/:slug`, and added 60s server TTL caching + in-flight request deduplication. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Admin Authentication & Role Verification | `server.ts` | Every `/api/admin/*` endpoint passes through `requireMasterAdmin`, validating the Supabase JWT via `publicClient.auth.getUser(token)` and authorizing only `master_admin`/`lpu` entries in `blog_admins` or `MASTER_ADMIN_EMAIL`. |
| Secret Management | `server.ts`, `.env.example` | `SUPABASE_SERVICE_ROLE_KEY` stays strictly server-side in `process.env` and is never exposed in client bundles (`VITE_*` variables contain only the public anon/publishable client keys). |
| DOM Rendering & Link Handling | `src/components/RichHtmlRenderer.tsx` | Parses sanitized article HTML into an inert DOM fragment (`DOMParser`), maps only whitelisted tags to React nodes, validates URL protocols (`isSafeUrl`), enforces `rel="noopener noreferrer"` on external links, and sets `loading="lazy" decoding="async"` on embedded visuals. |
| Input & Route Parameter Validation | `server.ts` | Validates email format, 10–15 digit phone numbers, safe canonical URLs, sanitized plain-text lengths, slug formatting, and URL-safe path IDs before persisting or querying records. |

---

## PoC Verification

### 1. Obfuscated HTML / SVG Script Injection in CMS Blog Content

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Site Scripting via Obfuscated HTML & Foreign Namespaces |
| Impact | High |
| Affected File | `src/utils/blogCodec.ts:88` |
| Test Scenario | `<svg onload=alert(1)><a href="java&#x09;script:alert(1)" onclick=alert(2)>Click</a>` submitted into article body HTML |

#### How It Was Fixed
`stripUnsafeHtmlTags` decodes numeric/hex/named HTML entities and strips whitespace/control bytes inside URL values before validating protocols, removes `<svg>`/`<math>`/`<template>`/`<base>`/`<noscript>` elements, and strips unquoted event attributes (`onclick=alert(2)`). `RichHtmlRenderer.tsx` subsequently allows only whitelisted React element mappings.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives in `encodeContentWithMeta` (`blogCodec.ts:154`) and `RichHtmlRenderer` (`RichHtmlRenderer.tsx:303`) | Enters `stripUnsafeHtmlTags` |
| 2 | `<svg ...>` subtree regex (`blogCodec.ts:92-93`) deletes the `<svg>` container and `onload` attribute; `on*` regex (`blogCodec.ts:97`) removes unquoted `onclick=alert(2)` | Executable tags & handlers removed |
| 3 | `href` attribute enters `isAllowedHrefOrSrc` (`blogCodec.ts:61`), which entity-decodes `&#x09;`, strips control chars (`javascript:alert(1)`), rejects non-HTTP(S) scheme, and rewrites to `href="#"` | Dangerous URI neutralized |

#### Conclusion
**Fix Verified** — Obfuscated event handlers, `<svg>` vectors, and entity-encoded `javascript:` URIs are stripped before saving and again before rendering.

---

### 2. Cross-Origin & Oversized Payload Submission on `POST /api/leads`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Origin Mutation & Unbounded JSON Body Denial of Service |
| Impact | High |
| Affected File | `server.ts:288,719,868` |
| Test Scenario | Cross-origin `POST /api/leads` with `Origin: https://evil.example` and a `150 KB` JSON payload from `localhost` |

#### How It Was Fixed
Route-scoped `express.json({ limit: '100kb' })` rejects bodies over 100 KB with HTTP `413`, and `isOriginAllowedForMutation` checks `req.headers.origin` against the active host and `APP_URL` before touching validation or Supabase.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Cross-origin request reaches `app.post('/api/leads')` (`server.ts:868`) | `isOriginAllowedForMutation(req)` runs (`server.ts:870`) |
| 2 | `evil.example` does not match active host or `CONFIGURED_APP_ORIGIN` (`server.ts:321`) | Returns HTTP `403` JSON (`Cross-origin submission blocked.`) |
| 3 | Same-origin `150 KB` JSON request reaches body-parser middleware (`server.ts:719,735`) | Express body parser throws `entity.too.large`; JSON error handler returns HTTP `413` |

#### Conclusion
**Fix Verified** — Cross-origin form posts receive `403` and oversized lead submissions are terminated with `413` before application processing.

---

### 3. Unauthenticated Admin Access & Spoofed Image Upload (`MIME` Mismatch)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Admin Auth & Unverified Binary File Upload |
| Impact | High |
| Affected File | `server.ts:221,497,1222` |
| Test Scenario | Unauthenticated `GET /api/admin/dashboard` without Bearer JWT, and binary upload claiming `image/png` containing plain HTML bytes (`<html>`) |

#### How It Was Fixed
Every `/api/admin/*` route enforces `requireMasterAdmin`, rejecting missing/invalid tokens with `401`. Authorized uploads then pass through `hasValidImageMagicBytes(buffer, mimeType)` checking exact file-header signatures (`89 50 4E 47` for PNG, `FF D8 FF` for JPEG, `RIFF...WEBP`, `GIF87a/89a`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /api/admin/dashboard` arrives without `Authorization: Bearer` header | Enters `requireMasterAdmin` (`server.ts:497`) |
| 2 | Empty token triggers early exit (`server.ts:508`) | Returns HTTP `401` (`Authentication required.`) |
| 3 | Even for authenticated admins, `hasValidImageMagicBytes` (`server.ts:221`) rejects HTML/script bytes masquerading as `image/png` | Returns HTTP `400` (`Uploaded file content does not match its declared image format.`) |

#### Conclusion
**Fix Verified** — Unauthenticated callers cannot access CMS data or media upload routes, and non-image payloads cannot bypass upload MIME checks.
