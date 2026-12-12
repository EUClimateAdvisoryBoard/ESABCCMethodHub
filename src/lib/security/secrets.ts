/**
 * Shared-secret checks for machine-to-machine API routes (cron jobs,
 * webhooks, the reference bridge).
 *
 * Two rules, both learned the hard way:
 *
 * 1. Fail closed. A route whose secret env var is unset must reject every
 *    request. Several routes used to skip the check entirely when the
 *    variable was missing, which silently turned them into public endpoints
 *    on any deployment that forgot to set it.
 * 2. Compare in constant time, so the response time does not leak how much
 *    of a guessed secret was correct.
 *
 * Edge-runtime safe: no Node `crypto`.
 */

/** Constant-time string comparison. Returns false for any non-string input. */
export function constantTimeEqual(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  // Compare against the full length of the longer string so that the time
  // taken does not reveal the expected length either.
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/**
 * True only when `expected` is configured and `provided` matches it. An
 * unset secret always fails. Use at least 32 random characters in
 * production (see docs/infrastructure/security.md).
 */
export function secretMatches(provided: string | null | undefined, expected: string | undefined): boolean {
  if (!expected) return false;
  if (!provided) return false;
  return constantTimeEqual(provided, expected);
}

/** Reads a bearer token from the Authorization header, if any. */
export function bearerToken(header: string | null | undefined): string | null {
  if (!header) return null;
  const m = /^Bearer\s+(.+)$/i.exec(header.trim());
  return m ? m[1].trim() : null;
}
