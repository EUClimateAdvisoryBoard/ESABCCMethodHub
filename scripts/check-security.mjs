#!/usr/bin/env node
/**
 * Self-checks for the security helpers in src/lib/security/.
 *
 *   npm run check:security
 *
 * No test framework is installed in this repository, so this script
 * transpiles each helper with the TypeScript compiler, imports it and runs
 * plain assertions. It needs no network access (DNS-dependent paths of
 * safeFetch are not exercised here; see docs/infrastructure/security.md
 * for the end-to-end checks run against a production build).
 */
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = mkdtempSync(join(tmpdir(), 'mh-security-check-'));

async function load(rel) {
  const src = readFileSync(join(root, rel), 'utf8');
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const file = join(out, rel.replace(/[\\/]/g, '_').replace(/\.ts$/, '.mjs'));
  writeFileSync(file, js);
  return import(pathToFileURL(file).href);
}

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL ${name}\n  ${e.message}`);
    process.exitCode = 1;
  }
}

try {
  const secrets = await load('src/lib/security/secrets.ts');
  check('secretMatches fails closed when the secret is unset', () => {
    assert.equal(secrets.secretMatches('anything', undefined), false);
    assert.equal(secrets.secretMatches('', ''), false);
    assert.equal(secrets.secretMatches(null, 'x'.repeat(32)), false);
  });
  check('secretMatches accepts only the exact secret', () => {
    const s = 'a'.repeat(32);
    assert.equal(secrets.secretMatches(s, s), true);
    assert.equal(secrets.secretMatches(s + 'b', s), false);
    assert.equal(secrets.secretMatches(s.slice(1), s), false);
  });
  check('bearerToken parses the Authorization header', () => {
    assert.equal(secrets.bearerToken('Bearer abc'), 'abc');
    assert.equal(secrets.bearerToken('bearer  abc '), 'abc');
    assert.equal(secrets.bearerToken('Basic abc'), null);
    assert.equal(secrets.bearerToken(null), null);
  });

  const redirect = await load('src/lib/security/safe-redirect.ts');
  check('safeNextPath allows same-origin paths', () => {
    assert.equal(redirect.safeNextPath('/references?x=1'), '/references?x=1');
  });
  check('safeNextPath refuses open redirects', () => {
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', '/\t/evil.example', 'evil', '', null, 42]) {
      assert.equal(redirect.safeNextPath(bad), '/', `should refuse ${JSON.stringify(bad)}`);
    }
  });

  const rl = await load('src/lib/security/rate-limit.ts');
  check('rateLimit blocks after the limit and reports Retry-After', () => {
    rl.__resetRateLimits();
    for (let i = 0; i < 3; i++) assert.equal(rl.rateLimit('k', 3, 60_000).ok, true);
    const r = rl.rateLimit('k', 3, 60_000);
    assert.equal(r.ok, false);
    assert.ok(r.retryAfterSeconds >= 1);
    assert.equal(rl.rateLimit('other', 3, 60_000).ok, true);
  });

  const sf = await load('src/lib/security/safe-fetch.ts');
  check('blocked IPv4 ranges', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255']) {
      assert.equal(sf.isBlockedIp(ip), true, ip);
    }
    for (const ip of ['8.8.8.8', '172.32.0.1', '193.5.10.1']) assert.equal(sf.isBlockedIp(ip), false, ip);
  });
  check('blocked IPv6 ranges', () => {
    for (const ip of ['::1', '::', 'fe80::1', 'fc00::1', 'fd12::1', '::ffff:127.0.0.1', '::ffff:10.0.0.1', 'ff02::1']) {
      assert.equal(sf.isBlockedIp(ip), true, ip);
    }
    assert.equal(sf.isBlockedIp('2a00:1450:4001:80b::200e'), false);
  });
  check('assertPublicUrlSyntax refuses unsafe URLs', () => {
    for (const bad of [
      'file:///etc/passwd', 'ftp://example.org/x', 'http://localhost/', 'http://127.0.0.1/',
      'http://2130706433/', 'http://0x7f.0.0.1/', 'http://[::1]/', 'http://169.254.169.254/latest/meta-data/',
      'http://user:pw@example.org/', 'http://example.org:8080/', 'http://intranet/', 'http://db.internal/',
    ]) {
      assert.throws(() => sf.assertPublicUrlSyntax(bad), sf.UnsafeUrlError, bad);
    }
  });
  check('assertPublicUrlSyntax accepts ordinary public URLs', () => {
    assert.equal(sf.assertPublicUrlSyntax('https://doi.org/10.1000/xyz').hostname, 'doi.org');
    assert.equal(sf.assertPublicUrlSyntax('http://example.org:80/a').hostname, 'example.org');
  });
} finally {
  rmSync(out, { recursive: true, force: true });
}

console.log(`check:security — ${passed} checks passed${process.exitCode ? ', some FAILED' : ''}`);
