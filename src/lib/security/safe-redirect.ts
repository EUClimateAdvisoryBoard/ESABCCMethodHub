/**
 * Validates a post-login redirect target. Only same-origin relative paths
 * are allowed; anything else falls back to "/". Shared by the login API
 * route and the login page so the server and client apply the same rule.
 *
 * Browsers treat a backslash like a slash, so "/\evil.example" is as
 * dangerous as "//evil.example"; both are refused, as are control
 * characters (which some browsers strip, turning "/\t/evil" into "//evil").
 */
export function safeNextPath(raw: unknown): string {
  if (typeof raw !== 'string' || !raw) return '/';
  if (raw.length > 2048) return '/';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  if (raw.includes('\\')) return '/';
  if (/[\u0000-\u001f\u007f]/.test(raw)) return '/';
  return raw;
}
