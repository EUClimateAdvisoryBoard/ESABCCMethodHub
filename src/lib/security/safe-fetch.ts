/**
 * SSRF-safe server-side fetch for URLs that come from users.
 *
 * MethodHub will run inside the EEA network, where an unchecked "fetch this
 * URL for me" endpoint lets an attacker reach internal services, admin
 * panels or cloud metadata endpoints through the server. `safeFetch`:
 *
 *   - accepts only http(s) URLs without embedded credentials, on the
 *     default ports (80/443);
 *   - rejects hosts that are, or resolve to, loopback, private, link-local,
 *     CGNAT, multicast or otherwise reserved addresses (IPv4 and IPv6);
 *   - follows redirects manually and re-validates every hop (a public URL
 *     that 302s to http://169.254.169.254/ is refused);
 *   - applies a timeout and a response-size cap.
 *
 * Residual risk: the DNS answer is checked before the request, and Node
 * resolves again when it connects, so a hostile DNS server could still race
 * a rebinding attack. Network-level egress rules on the EEA side remain the
 * real backstop; see docs/infrastructure/security.md.
 *
 * Node runtime only (uses `dns`).
 */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const BLOCKED_HOSTS = new Set(['localhost', 'metadata.google.internal', 'metadata.goog', 'metadata']);
const BLOCKED_SUFFIXES = ['.internal', '.local', '.localhost', '.localdomain', '.lan', '.intranet', '.corp', '.home.arpa'];

export function isBlockedIpv4(ip: string): boolean {
  const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return true; // not a dotted quad after normalisation: refuse
  const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (a === 0 || a === 10 || a === 127) return true;          // this-net, private, loopback
  if (a === 169 && b === 254) return true;                     // link-local, cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;            // private
  if (a === 192 && b === 168) return true;                     // private
  if (a === 100 && b >= 64 && b <= 127) return true;           // CGNAT
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // IETF protocol assignments, TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true;        // benchmarking
  if (a === 198 && b === 51 && c === 100) return true;         // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true;          // TEST-NET-3
  if (a >= 224) return true;                                   // multicast, reserved, broadcast
  return false;
}

export function isBlockedIpv6(ip: string): boolean {
  const h = ip.replace(/^\[|\]$/g, '').toLowerCase();
  if (h === '::' || h === '::1') return true;
  // IPv4-mapped / -compatible addresses: check the embedded IPv4 address.
  const mapped = h.match(/^(?:::ffff:|::)(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isBlockedIpv4(mapped[1]);
  if (h.startsWith('::ffff:')) return true; // hex-form mapped address: refuse rather than parse
  const first = parseInt(h.split(':')[0] || '0', 16);
  if ((first & 0xfe00) === 0xfc00) return true; // unique-local fc00::/7
  if ((first & 0xffc0) === 0xfe80) return true; // link-local fe80::/10
  if ((first & 0xff00) === 0xff00) return true; // multicast
  if (h.startsWith('64:ff9b:')) return true;    // NAT64 can reach IPv4 private space
  if (h.startsWith('2001:db8:')) return true;   // documentation
  return false;
}

export function isBlockedIp(ip: string): boolean {
  const v = isIP(ip.replace(/^\[|\]$/g, ''));
  if (v === 4) return isBlockedIpv4(ip);
  if (v === 6) return isBlockedIpv6(ip);
  return true;
}

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafeUrlError';
  }
}

/** Syntactic checks only (no DNS). Throws UnsafeUrlError. Returns the parsed URL. */
export function assertPublicUrlSyntax(raw: string): URL {
  if (typeof raw !== 'string' || raw.length === 0) throw new UnsafeUrlError('URL is required');
  if (raw.length > 2048) throw new UnsafeUrlError('URL is too long');
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError('URL is not valid');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new UnsafeUrlError('Only http(s) URLs are allowed');
  if (url.username || url.password) throw new UnsafeUrlError('URLs with credentials are not allowed');
  if (url.port && url.port !== '80' && url.port !== '443') throw new UnsafeUrlError('Non-standard ports are not allowed');
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!host) throw new UnsafeUrlError('URL has no host');
  if (BLOCKED_HOSTS.has(host) || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new UnsafeUrlError('Host is not allowed');
  }
  const bare = host.replace(/^\[|\]$/g, '');
  if (isIP(bare)) {
    if (isBlockedIp(bare)) throw new UnsafeUrlError('Private or reserved addresses are not allowed');
  } else if (!host.includes('.')) {
    throw new UnsafeUrlError('Single-label hostnames are not allowed');
  }
  return url;
}

/** Syntactic checks plus DNS resolution: every resolved address must be public. */
export async function assertPublicUrl(raw: string): Promise<URL> {
  const url = assertPublicUrlSyntax(raw);
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host)) return url;
  let addrs: { address: string }[];
  try {
    addrs = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new UnsafeUrlError('Host could not be resolved');
  }
  if (addrs.length === 0 || addrs.some((a) => isBlockedIp(a.address))) {
    throw new UnsafeUrlError('Host resolves to a private or reserved address');
  }
  return url;
}

export type SafeFetchOptions = {
  maxRedirects?: number;
  timeoutMs?: number;
  /** Response bodies larger than this are refused (checked on Content-Length and while reading). */
  maxBytes?: number;
};

/**
 * Fetches a user-supplied URL with SSRF protections. Redirects are followed
 * manually (up to `maxRedirects`), each hop re-validated. Returns the final
 * Response and the final URL. Throws UnsafeUrlError for refused URLs.
 */
export async function safeFetch(
  raw: string,
  init: RequestInit = {},
  opts: SafeFetchOptions = {},
): Promise<{ response: Response; url: string }> {
  const maxRedirects = opts.maxRedirects ?? 3;
  const timeoutMs = opts.timeoutMs ?? 15_000;
  let current = raw;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const url = await assertPublicUrl(current);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(url.toString(), { ...init, redirect: 'manual', signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      current = new URL(res.headers.get('location') as string, url).toString();
      continue;
    }
    if (opts.maxBytes) {
      const len = Number(res.headers.get('content-length') || '0');
      if (len > opts.maxBytes) throw new UnsafeUrlError('Response is too large');
    }
    return { response: res, url: url.toString() };
  }
  throw new UnsafeUrlError('Too many redirects');
}

/** Reads a response body as bytes, refusing to buffer more than maxBytes. */
export async function readBodyCapped(res: Response, maxBytes: number): Promise<Uint8Array> {
  if (!res.body) return new Uint8Array(0);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new UnsafeUrlError('Response is too large');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
}
