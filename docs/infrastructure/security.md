# Security model and hardening

This page describes how MethodHub is protected, what was hardened in the
December 2026 security pass, and what is still open. It is written for the
CCE5 maintainers and for EEA IT (DTL1) reviewing the service before
deployment on EEA infrastructure.

!!! warning "No web application is unbreakable"
    The aim is defence in depth: several independent layers, each of which
    fails closed, so that one defect does not expose the data. The
    "Known gaps" section lists what is not yet covered, and it should be
    read before any claim about the service's security is made.

## Layers at a glance

| Layer | What protects it | Where |
|---|---|---|
| Transport | HTTPS with HSTS (`max-age=31536000; includeSubDomains`); TLS terminated by the host (Vercel today, the EEA reverse proxy later) | [`next.config.js`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/next.config.js) |
| Site access | Shared password, checked on the server; HMAC-signed `HttpOnly` cookie, valid 30 days, bound to the current password | [`src/lib/site-auth.ts`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/src/lib/site-auth.ts), [`src/middleware.ts`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/src/middleware.ts) |
| API access | **Default deny**: every `/api/*` request needs the site cookie, except a short allowlist of routes with their own secret | `src/middleware.ts` (`PUBLIC_API_ROUTES`) |
| Per-user actions | Supabase Auth JWT checked in the route, plus row-level security (RLS) in Postgres | individual route handlers, `supabase/` migrations |
| Machine callers | Shared secrets compared in constant time; routes fail closed when the secret is unset | [`src/lib/security/secrets.ts`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/src/lib/security/secrets.ts) |
| Outbound fetches | SSRF guard: public http(s) hosts only, DNS checked, every redirect re-validated | [`src/lib/security/safe-fetch.ts`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/src/lib/security/safe-fetch.ts) |
| Browser | CSP, `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, restrictive `Permissions-Policy` | `next.config.js` |

## Site access gate

- The password lives only in the server environment (`SITE_PASSWORD`); it
  never reaches the browser bundle.
- A correct password sets the `esabcc_site_auth` cookie: `HttpOnly`,
  `SameSite=Lax`, `Secure` in production, signed with `SITE_AUTH_SECRET`.
- **The signature includes a fingerprint of `SITE_PASSWORD`.** Changing
  the password therefore logs every user out at once. Before December 2026
  a changed password left all existing 30-day cookies valid.
- Login attempts are limited to 10 per client address per 15 minutes, on
  top of a fixed delay after each wrong password (`src/lib/security/rate-limit.ts`).
- The post-login redirect (`?next=`) accepts only same-origin paths; `//host`,
  `/\host` and paths with control characters fall back to `/`
  (`src/lib/security/safe-redirect.ts`, used by both the login API and the
  login page).

## API gate (default deny)

Until December 2026, `/api/*` was exempt from the site gate and each route
had to protect itself. An audit found **69 of 159 API routes with no
authentication check at all**, including routes that read and delete
records using the Supabase service-role key (which bypasses RLS). The
middleware now refuses any `/api/*` request without a valid site cookie
with `401`, except for the routes below. The browser app is unaffected:
its same-origin requests carry the cookie automatically.

| Route | Methods | Why it is reachable without the cookie | Its own protection |
|---|---|---|---|
| `/api/auth/site-login` | POST | the login form itself | rate limit, constant-time compare |
| `/api/auth/site-logout` | POST | clears the cookie | none needed |
| `/api/voting/ballot/<token>` | GET, POST | external Board members vote via a link | single-use ballot token |
| `/api/inbound-email` | POST only | Outlook webhook | `INBOUND_EMAIL_SECRET`, fails closed |
| `/api/admin/retention` | POST | weekly GDPR retention workflow | `RETENTION_CRON_SECRET`, fails closed |
| `/api/media-monitoring/fetch`, `/cluster` | GET | daily media-monitoring workflow | `MEDIA_MONITORING_SECRET`, fails closed |
| `/api/references/library/backfill` | POST | admin job | `REFS_ADMIN_TOKEN`, fails closed |
| `/api/citations/used` | POST only | Word add-in citation log | `BRIDGE_AUTH_TOKEN`, fails closed |
| `/api/doi-lookup`, `/api/similar-papers` | GET | Word add-in taskpane, which runs inside Office without the cookie | read-only public lookups |

Rules for changing this list:

- Every entry must enforce its own authentication and fail closed, or be a
  read-only lookup of public data.
- Prefer `exact: true` and an explicit `methods` list, so that sibling
  routes and other HTTP methods stay gated (for example, only `POST` on
  `/api/inbound-email` is public; its `GET`, `PATCH` and `DELETE` are not).
- An operator can add an exact path at deploy time with the
  `API_EXTRA_PUBLIC_PATHS` environment variable (comma-separated). Use it
  only as a stop-gap and add a proper entry in code afterwards.

## Machine secrets

| Variable | Used by | Notes |
|---|---|---|
| `SITE_PASSWORD` | site gate | changing it logs everyone out |
| `SITE_AUTH_SECRET` | cookie signature | at least 32 random characters; required in production |
| `INBOUND_EMAIL_SECRET` | Outlook webhook | **no default any more**; the Outlook installer asks for it |
| `RETENTION_CRON_SECRET` | GDPR retention job | sent as `x-cron-secret` |
| `MEDIA_MONITORING_SECRET` | media-monitoring cron | sent as `?secret=` by the workflow |
| `REFS_ADMIN_TOKEN` | references backfill | |
| `BRIDGE_AUTH_TOKEN` | reference bridge | |

Generate each with `openssl rand -hex 32`, store it only in the host's
secret store (Vercel project settings or the EEA secret store, and GitHub
Actions secrets for the workflows), and never commit it. All comparisons
use `secretMatches()`, which runs in constant time and returns `false`
whenever the expected secret is unset.

!!! danger "Rotate the inbound-email secret"
    Earlier versions of the repository contained a default webhook secret
    in `src/app/api/inbound-email/route.ts`, in `.env.local.example`, in
    the Outlook VBA macro and in the Outlook feed-sync installer. Because
    the repository is public, the secret in use on the live deployment
    must be treated as known and replaced.

## Outbound requests (SSRF)

Routes that fetch a URL supplied by a user (`/api/references/fetch-pdf`,
`/api/link-preview`) go through `safeFetch()`. It accepts only `http`/`https`
on ports 80 and 443 without embedded credentials; refuses loopback,
private, link-local (cloud metadata), CGNAT, multicast and reserved
addresses for IPv4 and IPv6, both as written and after DNS resolution;
follows at most three redirects and re-validates every hop; and applies a
timeout and a size cap. Routes that build URLs to fixed hosts (EUR-Lex,
Eurostat, IIASA) validate their identifiers instead (for example the CELEX
pattern and the PyPSA job id).

Residual risk: DNS is checked before the request and resolved again when
connecting, so a hostile DNS server could still attempt a rebinding race.
**On EEA infrastructure, an egress firewall that blocks the container
from reaching internal networks is the real backstop** and should be part
of the deployment.

## Dependencies and platform

- `npm audit fix` (non-breaking only) was applied in December 2026,
  reducing production advisories from 31 to 12.
- **Next.js 14 has unpatched critical advisories** (remote code execution
  and denial of service in the Image Optimization API, among others); no
  14.x release fixes them. As mitigation the image optimiser is switched
  off (`images.unoptimized`) and `/_next/image` answers `404` in the
  middleware. The app does not use `next/image`. **Upgrading to a patched
  Next.js release is the most important open item** (see below).
- The remaining advisories (`exceljs` and its zip dependencies, `postcss`
  through Next.js) need breaking upgrades and are tracked below.

## Checks

```bash
npm run check:security   # unit checks for the security helpers (no network)
npx tsc --noEmit
npm audit --omit=dev
```

End-to-end checks against a production build (`npm run build && npm start`
with `SITE_PASSWORD` and `SITE_AUTH_SECRET` set):

- `GET /api/references/library/` without a cookie → `401`.
- `POST /api/inbound-email/` without the secret → `401` (also when
  `INBOUND_EMAIL_SECRET` is unset).
- `GET /api/doi-lookup/?doi=…` without a cookie → not `401`.
- `GET /_next/image?url=…` → `404`.
- `GET /api/link-preview/?url=http://169.254.169.254/` with a cookie → `400`.
- Ten wrong passwords from one address, then the eleventh request → `429`.

## Known gaps (deferred backlog)

In order of priority:

1. **Upgrade Next.js** to a patched release (15.5.x or later). This is a
   major-version migration (async request APIs, React 19) and needs its
   own PR and a full functional review.
2. **Per-user sign-in for everything** (OIDC / EU Login or Entra ID, as
   discussed with DTL1). The shared site password gives every holder the
   same access; per-user identity would also make the audit log
   meaningful. Until then, the shared password should be rotated whenever
   staff leave and whenever it has been shared outside CCE5.
3. **Service-role routes**: several routes use the Supabase service-role
   key, which bypasses RLS. They are now behind the site gate, but should
   additionally check the signed-in user and their role.
4. **Content Security Policy** still allows `'unsafe-inline'` and
   `'unsafe-eval'` for scripts. Moving to nonces needs testing of every
   module that relies on inline scripts or `eval` (charting libraries).
5. **Cost limits on AI routes**: LLM-backed routes are now behind the
   gate, but have no per-user rate limit.
6. **`exceljs`** and its zip dependencies (Zip Slip advisory): replace or
   upgrade once a fixed release is available; only process spreadsheets
   from trusted sources until then.
7. **Automated dependency scanning in CI** (`npm audit` gate, Dependabot
   version updates).
8. **Public repository**: the code is public while the service is
   internal-only. Decide with DTL1 whether the repository should be
   private after transfer to the EEA GitHub organisation, and check that
   no embargoed data files are committed.

## Reporting a vulnerability

See [`SECURITY.md`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/SECURITY.md).
Do not open a public issue for a vulnerability.
