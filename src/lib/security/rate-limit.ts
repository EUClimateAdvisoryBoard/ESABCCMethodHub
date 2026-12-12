/**
 * Small fixed-window rate limiter kept in process memory.
 *
 * MethodHub runs as a single container on EEA infrastructure, so an
 * in-memory counter is effective there. On a multi-instance host (Vercel)
 * each instance counts separately, so the limit is per instance: still a
 * useful brake on brute force and cost-abuse, not a hard global quota.
 * Edge-runtime safe.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

export type RateLimitResult = { ok: true; remaining: number } | { ok: false; retryAfterSeconds: number };

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) {
      // Drop expired buckets; if still full, drop the oldest entry so memory stays bounded.
      buckets.forEach((v, k) => {
        if (v.resetAt <= now) buckets.delete(k);
      });
      if (buckets.size >= MAX_KEYS) {
        const first = buckets.keys().next().value;
        if (first !== undefined) buckets.delete(first);
      }
    }
    b = { count: 0, resetAt: now + windowMs };
    buckets.set(key, b);
  }
  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true, remaining: limit - b.count };
}

/**
 * Best-effort client address. Behind the EEA reverse proxy (or Vercel) the
 * left-most X-Forwarded-For entry is the client; this value can be spoofed
 * when the app is exposed directly, so use it only for rate limiting, never
 * for access decisions.
 */
export function clientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim() || 'unknown';
  return headers.get('x-real-ip') || 'unknown';
}

/** Test helper. */
export function __resetRateLimits(): void {
  buckets.clear();
}
