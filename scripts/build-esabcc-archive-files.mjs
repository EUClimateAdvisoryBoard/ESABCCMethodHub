#!/usr/bin/env node
/**
 * Copy the ESABCC report PDFs into the public archive so `/esabcc-archive/`
 * can offer them as downloads while climate-advisory-board.europa.eu is down.
 * Runs in `npm run build` via package.json's prebuild hook.
 *
 * Input:  esabcc-reports/<pdf_filename> for every entry in
 *         src/data/esabcc-reports.ts that has a pdf_filename
 * Output: public/esabcc-archive/reports/<pdf_filename> (gitignored)
 *
 * Fails loudly if a referenced PDF is missing, so the archive never ships
 * a download button that leads to a 404.
 */
import { readFileSync, mkdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'esabcc-reports');
const OUT_DIR = join(ROOT, 'public', 'esabcc-archive', 'reports');
const DATA = readFileSync(join(ROOT, 'src', 'data', 'esabcc-reports.ts'), 'utf8');

const files = [...DATA.matchAll(/pdf_filename:\s*'([^']+)'/g)].map((m) => m[1]);
if (files.length === 0) {
  console.error('[esabcc-archive] No pdf_filename entries found in src/data/esabcc-reports.ts — the parser is out of date.');
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
const missing = [];
let bytes = 0;
for (const f of files) {
  const src = join(SRC_DIR, f);
  if (!existsSync(src)) {
    missing.push(f);
    continue;
  }
  copyFileSync(src, join(OUT_DIR, f));
  bytes += statSync(src).size;
}
if (missing.length) {
  console.error(`[esabcc-archive] Missing PDFs in esabcc-reports/: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`[esabcc-archive] Copied ${files.length} PDFs (${(bytes / 1e6).toFixed(1)} MB) to public/esabcc-archive/reports/`);
