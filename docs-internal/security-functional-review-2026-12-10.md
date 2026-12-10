# Security review and hardening pass — 10 December 2026

AI-compiled — pending Secretariat verification.

Scope: the deployed Next.js application (`src/`, `beta/` routes through
`src/app/`), its middleware, API routes, configuration, production
dependencies and the client scripts shipped in `public/outlook-vba/`.
Trigger: request from the Secretariat to harden MethodHub against attacks
before the EEA infrastructure move. The resulting design is documented in
[docs/infrastructure/security.md](../docs/infrastructure/security.md).

## Method

1. Listed every `src/app/api/**/route.ts` (159 files) and classified each by
   whether it contains any authentication check (site cookie, Supabase JWT,
   shared secret, ballot token).
2. Mapped every caller that reaches the API without a browser session:
   GitHub workflows, the Outlook VBA macro and PowerShell feed sync, the
   Word add-in taskpane, the browser extension and the voting ballot page.
3. Read the site-gate, login and cookie code; the security headers; every
   route that fetches a URL derived from user input.
4. Scanned the tracked files for committed credentials.
5. Ran `npm audit --omit=dev`.

## Findings and fixes

Severity: Critical = exploitable without credentials with data loss or code
execution; High = exploitable without credentials, limited impact, or
secret exposure; Medium = needs a precondition; Low = hardening.

| # | Severity | Finding | Location | Fix in this pass |
|---|---|---|---|---|
| S-1 | Critical | `/api/*` was exempt from the site gate; 69 of 159 routes had no auth check, including `references/library` (read/write/delete with the service-role key, bypassing RLS) and `member-states/submissions/[id]/approve`/`reject` | `src/middleware.ts` | API is now default deny (`401` without the site cookie); explicit, method-restricted `PUBLIC_API_ROUTES` allowlist |
| S-2 | Critical | Next.js 14 has unpatched RCE and DoS advisories in the Image Optimization API; no 14.x fix exists | `package.json` (`next@14.2.x`) | `images.unoptimized`, `/_next/image` answered with `404` in middleware (app does not use `next/image`); upgrade deferred, see backlog |
| S-3 | High | Inbound-email webhook fell back to a secret hard-coded in the public repository (`esabcc-email-webhook-2024`); same value in `.env.local.example` and both copies of the Outlook VBA macro | `src/app/api/inbound-email/route.ts:92`, `.env.local.example:70`, `outlook-vba/*.bas`, `public/outlook-vba/*.bas` | Fallback removed (fails closed); placeholders in the example and macros. **The live secret must be rotated.** |
| S-4 | High | A second webhook secret was hard-coded in the Outlook feed-sync script and its installer zip, and sent in the query string | `public/outlook-vba/OutlookFeedSync.ps1:37`, `esabcc-outlook-setup.zip` | Secret removed; installer asks for it once and stores it per user; sent as a Bearer header; zip rebuilt. **Rotate.** |
| S-5 | High | SSRF: `references/fetch-pdf` fetched any http(s) URL, followed redirects and followed `citation_pdf_url` links found in fetched pages | `src/app/api/references/fetch-pdf/route.ts` | All hops go through `safeFetch()` (public hosts only, DNS checked, every redirect re-validated) |
| S-6 | Medium | SSRF: `link-preview` had a host blocklist but followed redirects to any host, and missed `169.254.x`, IPv6 and DNS-resolved private addresses | `src/app/api/link-preview/route.ts` | `safeFetch()`; cache header changed from `public` to `private` |
| S-7 | Medium | Machine routes skipped the secret check when the env var was unset (fail open): `media-monitoring/fetch`, `media-monitoring/cluster`, `references/library/backfill` | respective `route.ts` | `secretMatches()` (fails closed, constant time); also applied to `admin/retention`, `citations/used`, `inbound-email` |
| S-8 | Medium | Changing `SITE_PASSWORD` did not invalidate existing 30-day cookies, so a leaked password could not be revoked by rotation | `src/lib/site-auth.ts` | Cookie signature now covers a fingerprint of the password; far-future expiries refused |
| S-9 | Medium | No brute-force limit on the site login (250 ms delay only) | `src/app/api/auth/site-login/route.ts` | 10 attempts per address per 15 minutes (`429` with `Retry-After`) |
| S-10 | Medium | Open redirect after login: server accepted `/\host`; client accepted `//host` | `site-login/route.ts`, `site-login/LoginForm.tsx`, `site-login/page.tsx` | Shared `safeNextPath()` used on server and client |
| S-11 | Low | User-supplied `job` id interpolated into a path on the internal PyPSA service (path traversal on that service) | `src/app/api/energy-optimization/route.ts` | Restricted to `[A-Za-z0-9_-]{1,128}` |
| S-12 | Low | `scenarios/ar6` built its self-call URL from a mis-parenthesised expression (`https://undefined` when self-hosted) and would have lost the user's cookie under the new gate | `src/app/api/scenarios/ar6/route.ts` | Calls the IIASA handler in-process |
| S-13 | Info | 31 production dependency advisories (3 critical, 16 high) | `package-lock.json` | `npm audit fix` without `--force`: 12 remain, all needing breaking upgrades (next, exceljs chain, postcss via next) |

## Recorded alongside

- `npm run lint` cannot run in this repository: there is no ESLint
  configuration, and `next lint` stops at its interactive set-up prompt.
  This predates this pass; type-checking (`npx tsc --noEmit`) and
  `npm run build` were used instead.
- The root `README.md` currently describes a scenario dataset export and
  states that some data files are embargoed ("Do not upload them to
  external services"), while the repository is public. Not changed here;
  raised with the owner.
- GitHub private vulnerability reporting is disabled on the repository;
  `SECURITY.md` asks reporters to use it, so it should be enabled.

## Verified correct — no action

- Site cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, HMAC
  with Web Crypto, constant-time signature compare; `SITE_AUTH_SECRET`
  required in production.
- Security headers: HSTS, `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, CSP with `frame-ancestors 'none'`
  (relaxed only for the Word add-in pages).
- CORS: origins reflected only from an explicit allowlist, with `Vary: Origin`.
- `content-analysis/ingest-upload`: server-side fetch restricted to an
  allowlist of Supabase hosts.
- `content-analysis/ingest` and `policy-text`: CELEX identifiers validated
  or sanitised before building EUR-Lex URLs.
- `media-press-feeds` and `media-monitoring/press-sources`: already used a
  feed-URL SSRF validator (`src/lib/media-url-safety.ts`).
- `admin/retention`, `admin/users`, `user/*`, `project-workspace/*`:
  Supabase JWT checks present.

## Deliberately not covered in this pass

- No penetration test or dynamic scan against the live Vercel deployment.
- Supabase RLS policies were not re-audited table by table.
- The Python `pypsa-service` and `bridge-service`, the browser extension
  and the Word add-in bundle were reviewed only as API callers.
- The client-side password in `word-addin-app/renderer/app.js` (Electron
  app) is visible in the code and protects nothing; it was left as is
  because the app holds no server credentials. It must not be relied on.
- Per-route business-logic authorisation (which signed-in user may do
  what) beyond the presence of a check.

## Deferred backlog — good ideas deliberately not in this round

1. Upgrade Next.js to a patched major release (removes S-2 mitigation and
   most remaining advisories). Own PR, full functional review.
2. Per-user sign-in (OIDC / EU Login or Entra ID) replacing the shared
   password; role checks in service-role routes.
3. CSP without `'unsafe-inline'`/`'unsafe-eval'` (nonces).
4. Per-user rate limits on LLM-backed routes.
5. Replace or upgrade `exceljs` (Zip Slip in `unzipper`).
6. `npm audit` gate and Dependabot version updates in CI.
7. Egress firewall for the container on EEA infrastructure (backstop for
   SSRF and DNS rebinding).
8. Decide repository visibility with DTL1 before the transfer to the EEA
   GitHub organisation.
