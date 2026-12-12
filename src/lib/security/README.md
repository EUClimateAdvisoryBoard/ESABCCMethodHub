# src/lib/security

Small, dependency-free helpers shared by the middleware and the API routes.
The security model they implement is described in
[docs/infrastructure/security.md](../../../docs/infrastructure/security.md).

| File | What it does | Runtime |
|---|---|---|
| [`secrets.ts`](secrets.ts) | `secretMatches()` (constant-time, fails closed when the secret is unset), `bearerToken()` | Edge and Node |
| [`rate-limit.ts`](rate-limit.ts) | In-memory fixed-window limiter, `clientIp()` | Edge and Node |
| [`safe-redirect.ts`](safe-redirect.ts) | `safeNextPath()` for post-login redirects (blocks `//host`, `/\host`) | Edge, Node, browser |
| [`safe-fetch.ts`](safe-fetch.ts) | `safeFetch()` and `assertPublicUrl()`: SSRF guard for URLs supplied by users | Node only |

Rules for using them:

- Any route that accepts a shared secret must compare it with
  `secretMatches()`, never with `===` and never with a hard-coded fallback.
- Any server-side fetch of a URL that a user can influence must go through
  `safeFetch()`.
- A new route that must be reachable without the site cookie needs an entry
  in `PUBLIC_API_ROUTES` in [`src/middleware.ts`](../../middleware.ts) and a
  row in the table in the security docs page.

Checks: `npm run check:security` (no network needed).
