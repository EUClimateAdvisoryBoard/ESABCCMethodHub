import { NextRequest, NextResponse } from 'next/server';
import { SITE_AUTH_COOKIE, verifySiteAuthToken } from '@/lib/site-auth';

/**
 * GDPR/security middleware.
 *
 * Two responsibilities:
 *
 * 1. Site-wide access gate. The legacy `PasswordGate` React component
 *    embedded the password in the client bundle, which leaked it to anyone
 *    who viewed source. This middleware enforces the gate at the edge using
 *    a server-only `SITE_PASSWORD` env var and an HMAC-signed HttpOnly
 *    cookie (see `src/lib/site-auth.ts`). Page requests without a valid
 *    cookie are 302'd to `/site-login`.
 *
 *    The same gate now also covers `/api/*` (default deny). Until December
 *    2026 the API was exempt and every route had to protect itself; an
 *    audit found 69 of 159 routes with no auth check at all, several of
 *    them writing to the database with the service-role key. Requests to
 *    `/api/*` without a valid site cookie now get 401, except for the
 *    short, explicit `PUBLIC_API_ROUTES` list below: machine-to-machine
 *    routes that verify their own shared secret (and fail closed), the
 *    single-use voting ballot, and the two read-only lookups the Word
 *    add-in taskpane calls from inside Office. Routes keep their own
 *    checks as a second layer. See docs/infrastructure/security.md.
 *
 * 2. Dynamic CORS for /api/*. The Office host set we need to accept
 *    (word.office.com, outlook.office.com, *.officeapps.live.com,
 *    *.office.microsoft.com) can't be expressed as a single static
 *    Access-Control-Allow-Origin value. Origins are matched against an
 *    allowlist and reflected back per-request with Vary: Origin so caches
 *    stay honest. Localhost is allowed in development so the Word add-in
 *    dev build and the main web app can share the API.
 */

const OFFICE_HOST_PATTERNS: RegExp[] = [
  /^https:\/\/word\.office\.com$/,
  /^https:\/\/outlook\.office\.com$/,
  /^https:\/\/[a-z0-9-]+\.officeapps\.live\.com$/,
  /^https:\/\/[a-z0-9-]+\.office\.com$/,
  /^https:\/\/[a-z0-9-]+\.office\.microsoft\.com$/,
];

const DEV_HOST_PATTERNS: RegExp[] = [
  /^https?:\/\/localhost(?::\d+)?$/,
  /^https?:\/\/127\.0\.0\.1(?::\d+)?$/,
];

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (OFFICE_HOST_PATTERNS.some((re) => re.test(origin))) return true;
  if (process.env.NODE_ENV !== 'production' && DEV_HOST_PATTERNS.some((re) => re.test(origin))) {
    return true;
  }
  const configured = (process.env.API_EXTRA_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return configured.includes(origin);
}

function withCors(req: NextRequest, res: NextResponse): NextResponse {
  const origin = req.headers.get('origin') || '';
  if (isAllowedOrigin(origin)) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Vary', 'Origin');
    res.headers.set('Access-Control-Allow-Credentials', 'true');
    res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.headers.set(
      'Access-Control-Allow-Headers',
      'Authorization, Content-Type, X-Cron-Secret',
    );
    res.headers.set('Access-Control-Max-Age', '86400');
  }
  return res;
}

// API routes reachable WITHOUT the site cookie. Keep this list short and
// justify every entry: each one must enforce its own authentication.
// `exact: true` matches only that path (sub-paths stay gated); `methods`
// restricts which HTTP methods are let through (OPTIONS is always allowed
// for CORS preflight). Trailing slashes are normalised away first
// (next.config.js sets trailingSlash: true).
type PublicApiRoute = { path: string; exact?: boolean; methods?: string[]; why: string };
const PUBLIC_API_ROUTES: PublicApiRoute[] = [
  { path: '/api/auth/site-login', exact: true, methods: ['POST'], why: 'the login form itself; rate-limited' },
  { path: '/api/auth/site-logout', exact: true, methods: ['POST'], why: 'clears the cookie' },
  { path: '/api/voting/ballot', methods: ['GET', 'POST'], why: 'external Board members vote with a single-use token' },
  { path: '/api/inbound-email', exact: true, methods: ['POST'], why: 'Outlook webhook; INBOUND_EMAIL_SECRET, fails closed' },
  { path: '/api/admin/retention', exact: true, methods: ['POST'], why: 'GDPR cron; RETENTION_CRON_SECRET, fails closed' },
  { path: '/api/media-monitoring/fetch', exact: true, methods: ['GET'], why: 'cron; MEDIA_MONITORING_SECRET, fails closed' },
  { path: '/api/media-monitoring/cluster', exact: true, methods: ['GET'], why: 'cron; MEDIA_MONITORING_SECRET, fails closed' },
  { path: '/api/references/library/backfill', exact: true, methods: ['POST'], why: 'admin job; REFS_ADMIN_TOKEN, fails closed' },
  { path: '/api/citations/used', exact: true, methods: ['POST'], why: 'Word add-in citation log; BRIDGE_AUTH_TOKEN, fails closed (reads stay gated)' },
  { path: '/api/doi-lookup', exact: true, methods: ['GET'], why: 'Word add-in taskpane (Office iframe, no cookie); read-only public lookup' },
  { path: '/api/similar-papers', exact: true, methods: ['GET'], why: 'Word add-in taskpane (Office iframe, no cookie); read-only public lookup' },
];

function normalisePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

function isPublicApiRoute(pathname: string, method: string): boolean {
  const p = normalisePath(pathname);
  const extra = (process.env.API_EXTRA_PUBLIC_PATHS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((path) => ({ path: normalisePath(path), exact: true, why: 'API_EXTRA_PUBLIC_PATHS' }) as PublicApiRoute);
  return [...PUBLIC_API_ROUTES, ...extra].some((r) => {
    const pathOk = r.exact ? p === r.path : p === r.path || p.startsWith(r.path + '/');
    if (!pathOk) return false;
    return !r.methods || r.methods.includes(method);
  });
}

// Path prefixes that bypass the site-wide password gate.
const SITE_AUTH_BYPASS_PREFIXES = [
  '/site-login',
  '/word-addin',         // Office Add-in taskpane (Next route, served to Word)
  '/word-addin-dist',    // Built Office Add-in assets (served from /public)
  '/api/auth/site-login',
  '/api/auth/site-logout',
  // Voting Tool — public ballot pages. Externals (Advisory Board members)
  // hit `/vote/<token>` to cast a single-use ballot. They must NOT be able
  // to reach the rest of the Method Hub, so this prefix only opens the
  // ballot page itself; the matching JSON API lives at /api/voting/ballot
  // and is accepted because /api/* is exempt from the site gate above.
  '/vote',
];

// ESABCC publication archive — a temporary public mirror of the official
// website's publications while climate-advisory-board.europa.eu is down.
// Opt-in: it stays behind the site password unless the deployment sets
// ESABCC_ARCHIVE_PUBLIC=1. Only the archive pages open; the rest of the
// Hub stays gated. (The archive PDFs under /esabcc-archive/*.pdf are
// static files that the matcher below never gates, like every other PDF.)
const ESABCC_ARCHIVE_PREFIX = '/esabcc-archive';

function isSiteAuthBypass(pathname: string): boolean {
  if (
    process.env.ESABCC_ARCHIVE_PUBLIC === '1' &&
    (pathname === ESABCC_ARCHIVE_PREFIX || pathname.startsWith(ESABCC_ARCHIVE_PREFIX + '/'))
  ) {
    return true;
  }
  return SITE_AUTH_BYPASS_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // The Next.js 14 image optimiser has unpatched critical advisories (RCE,
  // DoS). The app does not use it (images.unoptimized in next.config.js),
  // so refuse the endpoint outright instead of exposing it.
  if (pathname === '/_next/image' || pathname === '/_next/image/') {
    return new NextResponse(null, { status: 404 });
  }

  // CORS for API routes (preflight + actual). API routes are site-gated
  // (default deny) except for PUBLIC_API_ROUTES; routes keep their own
  // auth checks (Bearer secret, Supabase JWT, RLS) as a second layer.
  if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
    return withCors(req, new NextResponse(null, { status: 204 }));
  }
  if (pathname.startsWith('/api/')) {
    if (isPublicApiRoute(pathname, req.method)) {
      return withCors(req, NextResponse.next());
    }
    const apiToken = req.cookies.get(SITE_AUTH_COOKIE)?.value;
    if (await verifySiteAuthToken(apiToken)) {
      return withCors(req, NextResponse.next());
    }
    return withCors(
      req,
      NextResponse.json(
        { error: 'Authentication required' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      ),
    );
  }

  // Site-wide access gate for HTML pages.
  if (isSiteAuthBypass(pathname)) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SITE_AUTH_COOKIE)?.value;
  if (await verifySiteAuthToken(token)) {
    return NextResponse.next();
  }

  const loginUrl = new URL('/site-login', req.url);
  const target = pathname + (req.nextUrl.search || '');
  if (target && target !== '/') loginUrl.searchParams.set('next', target);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Run on every request except Next internals and obvious static assets.
  // The function above further routes API hits to CORS-only handling.
  matcher: [
    '/_next/image',
    '/((?!_next/static|_next/image|_next/data|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt|webmanifest|js|css|map|woff|woff2|ttf|otf|eot|mp4|webm|mp3|wav|pdf)$).*)',
  ],
};
