#!/usr/bin/env node
/**
 * M · 57 — builds the teaching guide "Adding an indicator — step by step":
 * PDF slides made of screenshots of the real page.
 *
 *   node scripts/indicator-database/guide/build-guide.mjs
 *   → public/data/indicator-database/Adding_an_indicator_step_by_step.pdf
 *
 * How it works. The script opens the Indicator Database in a headless
 * browser, walks through a worked example exactly as a colleague would
 * (paste, calculate, describe, benchmarks, source, save, validate), takes a
 * screenshot at each step, measures where the buttons and fields are so that the
 * numbered marks sit on them, and lays the screenshots out as 16:9 slides.
 * Because the screenshots are taken from the page itself, re-running the
 * script after a change to the page brings the guide up to date.
 *
 * It needs a development server of this repository with a stub sign-in
 * backend (see README.md next to this file):
 *
 *   NEXT_PUBLIC_SUPABASE_URL=https://stub.supabase.co \
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=stub-anon-key npx next dev -p 3111
 *   BASE=http://localhost:3111 node scripts/indicator-database/guide/build-guide.mjs
 *
 * Safety.
 *   • Nothing is written to any database: the sign-in and the submissions
 *     API are answered inside the browser by this script. It refuses to run
 *     against anything but a local server.
 *   • No embargoed data: PDF files under public/ are served without the site
 *     login, so the guide shows only the add-data screens and the worked
 *     example's own indicator. It never captures a system indicator, a
 *     pathway value or a scenario chart. Keep it that way when adding slides.
 *   • No invented numbers: the worked example is Eurostat's "Recycling rate
 *     of municipal waste" (sdg_11_60) with the targets of Article 11(2) of
 *     Directive 2008/98/EC, and for the formula the tonnes behind that rate
 *     (env_wasmun); the figures and their locators are below, and VERIFY=1
 *     compares them with the Eurostat API before building.
 *   • The two names on the screens ("Anna Analyst", "Ben Colleague") are not
 *     real people.
 *
 * AI-compiled — pending Secretariat verification. The slides themselves do
 * not print this label: the steward asked on 21 December 2026 for it to be
 * taken off the deck and for less text on the slides (guide v3). The last
 * slide still gives the source of every figure and says that the example is
 * an illustration, not an assessment.
 */
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is needed to build the guide (npm i -D playwright && npx playwright install chromium).');
  process.exit(1);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const BASE = (process.env.BASE || 'http://localhost:3000').replace(/\/$/, '');
const OUT = path.join(ROOT, 'public/data/indicator-database/Adding_an_indicator_step_by_step.pdf');
const SHOTS_DIR = process.env.SHOTS_DIR || ''; // optional: also write the slides as PNG files, for a visual check
const GUIDE_VERSION = 'v4';

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error(`BASE is ${BASE}. The guide is built against a local development server only.`);
  process.exit(1);
}

// ── the worked example (every figure has a source and a locator) ─────────

/**
 * Eurostat, "Recycling rate of municipal waste", dataset sdg_11_60, annual,
 * unit PC ("% of total waste generated"). Dataset last updated 2026-10-15;
 * read from the dissemination API on 2026-12-16. Status flags at the source:
 * EU-27 2019 and 2024 "i" (imputed); Germany 2019 "e"; France several "e"
 * and 2024 "b" (break in series).
 */
const YEARS = [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
const SERIES = {
  EU27_2020: { label: 'European Union - 27 countries (from 2020)', values: [38.0, 38.9, 40.9, 41.5, 43.4, 44.9, 45.9, 46.3, 46.4, 47.2, 48.5, 49.7, 49.1, 47.9, 49.4] },
  DE: { label: 'Germany', values: [62.5, 63.0, 65.2, 63.8, 65.6, 66.7, 67.1, 67.2, 67.1, 66.7, 70.3, 71.4, 69.6, 68.7, 69.0] },
  FR: { label: 'France', values: [36.0, 36.8, 37.7, 38.7, 39.7, 40.7, 39.7, 40.2, 40.7, 41.0, 39.3, 40.9, 40.1, 40.3, 45.5] },
};
const EUROSTAT = {
  producer: 'Eurostat',
  title: 'Recycling rate of municipal waste',
  url: 'https://ec.europa.eu/eurostat/databrowser/view/sdg_11_60/default/table',
  locator: 'sdg_11_60, geo EU27_2020, unit PC',
};
/** Definition: Eurostat metadata of sdg_11_60 (ESMS), section 4.1 "Data description". */
const META = {
  name: 'Recycling rate of municipal waste',
  system: 'cross-cutting',
  unit: '%',
  description: 'Tonnage recycled from municipal waste divided by the total municipal waste arising, EU-27. Recycling includes material recycling, composting, preparing for re-use and anaerobic digestion (Eurostat definition).',
};
/**
 * Directive 2008/98/EC on waste, Article 11(2)(c), (d) and (e), consolidated
 * text of 16.10.2025 (CELEX 02008L0098-20251016): "by 2025 [2030, 2035], the
 * preparing for re-use and the recycling of municipal waste shall be
 * increased to a minimum of 55 % [60 %, 65 %] by weight".
 */
const TARGETS = [
  { year: 2025, value: 55, point: 'c' },
  { year: 2030, value: 60, point: 'd' },
  { year: 2035, value: 65, point: 'e' },
].map((t) => ({
  ...t,
  label: `Recycling target ${t.year}`,
  description: `Minimum of ${t.value} % by weight for preparing for re-use and recycling of municipal waste by ${t.year}: Art. 11(2)(${t.point}) of Directive 2008/98/EC, consolidated text of 16.10.2025 (CELEX 02008L0098-20251016).`,
}));

/**
 * The raw data behind the rate: Eurostat, "Municipal waste by waste management
 * operations", dataset env_wasmun, EU27_2020, unit THS_T (thousand tonnes),
 * operations RCY ("Recycling") and GEN ("Waste generated"). Dataset last
 * updated 2026-10-15; read on 2026-12-22. 2019 and 2024 are flagged "i"
 * (imputed). RCY / GEN * 100, rounded to one decimal, gives the published rate
 * of sdg_11_60 for each of these years; the build checks this.
 */
const RAW = { years: [2018, 2019, 2020, 2021, 2022, 2023, 2024], RCY: [103603, 106261, 112745, 118419, 112790, 109716, 114085], GEN: [223113, 225329, 232627, 238108, 229690, 229021, 230800] };
const RAW_FORMULA = 'A / B * 100';
RAW.years.forEach((y, i) => {
  const rate = Number(((RAW.RCY[i] / RAW.GEN[i]) * 100).toFixed(1));
  if (rate !== SERIES.EU27_2020.values[YEARS.indexOf(y)]) throw new Error(`The raw data for ${y} give ${rate} %, the published rate is ${SERIES.EU27_2020.values[YEARS.indexOf(y)]} %.`);
});

const comma = (v) => v.toFixed(1).replace('.', ','); // as a continental Excel shows it
const TWO_COLUMNS = ['Year\tRecycling rate', ...YEARS.map((y, i) => `${y}\t${comma(SERIES.EU27_2020.values[i])}`)].join('\n');
const RAW_BLOCK = ['Year\tRecycled\tGenerated', ...RAW.years.map((y, i) => `${y}\t${RAW.RCY[i]}\t${RAW.GEN[i]}`)].join('\n');
const EUROSTAT_TABLE = [['TIME', ...YEARS].join('\t'), ...Object.values(SERIES).map((s) => [s.label, ...s.values.map((v) => v.toFixed(1))].join('\t'))].join('\n');
const TYPO_BLOCK = YEARS.slice(0, 5).map((y, i) => `${y}\t${i === 2 ? '4o,9' : comma(SERIES.EU27_2020.values[i])}`).join('\n'); // a letter "o" for the zero of 40,9
const UPDATE_BLOCK = YEARS.slice(11).map((y, i) => `${y}\t${comma(SERIES.EU27_2020.values[11 + i])}`).join('\n'); // 2021–2024

/** VERIFY=1: the figures above must still be what Eurostat publishes. Fails loudly on any difference or an empty answer. */
async function verifyFigures() {
  const url = `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sdg_11_60?format=JSON&lang=EN&sinceTimePeriod=${YEARS[0]}&untilTimePeriod=${YEARS.at(-1)}&${Object.keys(SERIES).map((g) => `geo=${g}`).join('&')}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Eurostat answered ${res.status} for sdg_11_60.`);
  const d = await res.json();
  if (!d?.value || !Object.keys(d.value).length) throw new Error('Eurostat answered 200 with no values for sdg_11_60: the query is wrong or the dataset moved.');
  const nT = d.size[d.id.indexOf('time')];
  const problems = [];
  for (const [geo, s] of Object.entries(SERIES)) {
    YEARS.forEach((y, i) => {
      const got = d.value[String(d.dimension.geo.category.index[geo] * nT + d.dimension.time.category.index[String(y)])];
      if (got !== s.values[i]) problems.push(`${geo} ${y}: guide ${s.values[i]}, Eurostat ${got}`);
    });
  }
  if (problems.length) throw new Error(`The worked example no longer matches Eurostat (dataset updated ${d.updated}):\n  ${problems.join('\n  ')}`);
  console.log(`Verified ${Object.keys(SERIES).length * YEARS.length} figures against Eurostat sdg_11_60 (dataset updated ${d.updated}).`);

  const res2 = await fetch(`https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/env_wasmun?format=JSON&lang=EN&geo=EU27_2020&unit=THS_T&wst_oper=GEN&wst_oper=RCY&sinceTimePeriod=${RAW.years[0]}&untilTimePeriod=${RAW.years.at(-1)}`);
  if (!res2.ok) throw new Error(`Eurostat answered ${res2.status} for env_wasmun.`);
  const w = await res2.json();
  if (!w?.value || !Object.keys(w.value).length) throw new Error('Eurostat answered 200 with no values for env_wasmun: the query is wrong or the dataset moved.');
  const wT = w.size[w.id.indexOf('time')];
  const wrong = ['RCY', 'GEN'].flatMap((op) => RAW.years.map((y, i) => [op, y, RAW[op][i], w.value[String(w.dimension.wst_oper.category.index[op] * wT + w.dimension.time.category.index[String(y)])]])).filter(([, , ours, theirs]) => ours !== theirs);
  if (wrong.length) throw new Error(`The raw data of the example no longer match Eurostat (dataset updated ${w.updated}):\n  ${wrong.map(([op, y, a, b]) => `${op} ${y}: guide ${a}, Eurostat ${b}`).join('\n  ')}`);
  console.log(`Verified ${2 * RAW.years.length} figures against Eurostat env_wasmun (dataset updated ${w.updated}).`);
}

// ── browser with a stub sign-in and an in-memory submissions API ─────────

const VIEW = { width: 1120, height: 860 };
const SCALE = 1.6;

function siteCookie() {
  const secret = process.env.SITE_AUTH_SECRET || 'dev-only-site-auth-secret-do-not-use-in-prod'; // the development fallback of src/lib/site-auth.ts
  const exp = String(Date.now() + 86400e3);
  const sig = crypto.createHmac('sha256', secret).update(exp).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return { name: 'esabcc_site_auth', value: `${exp}.${sig}`, url: BASE };
}

async function open(browser, { name, submissions = [] }) {
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE, locale: 'en-GB' });
  await ctx.addCookies([siteCookie()]);
  const user = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'guide@example.org', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
  const session = { access_token: 'stub-access', refresh_token: 'stub-refresh', token_type: 'bearer', expires_in: 86400, expires_at: Math.floor(Date.now() / 1000) + 86400, user };
  await ctx.addInitScript((s) => {
    window.localStorage.setItem('sb-stub-auth-token', JSON.stringify(s));
    window.localStorage.setItem('esabcc-consent-v1', JSON.stringify({ acknowledged_at: new Date().toISOString(), optional_storage: false }));
    // Screenshots without moving parts: no sticky header over the content, no toasts, no development badge, no caret.
    // No scroll bar either: a full-page screenshot is taken without it, and the marks were measured with it.
    const css = 'html{scrollbar-width:none}header.sticky{position:static!important}div.fixed[aria-live="polite"]{display:none!important}nextjs-portal{display:none!important}*{caret-color:transparent!important;scroll-behavior:auto!important}';
    const add = () => { const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, session);
  const store = { subs: submissions.map((s) => ({ ...s })), n: submissions.length };
  await ctx.route('https://stub.supabase.co/**', (route) => {
    const url = route.request().url();
    if (url.includes('/rest/v1/profiles')) return route.fulfill({ json: { display_name: name, role: 'user' } });
    if (url.includes('/auth/v1/user')) return route.fulfill({ json: user });
    return route.fulfill({ json: {} });
  });
  await ctx.route('**/api/indicator-database/submissions', (route) => {
    const req = route.request();
    const me = { id: user.id, name, isAdmin: false };
    if (req.method() === 'GET') return route.fulfill({ json: { submissions: store.subs, me } });
    if (req.method() === 'POST') {
      const s = { ...req.postDataJSON(), id: `0000000${++store.n}-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, status: 'published', submittedBy: me.id, submittedByName: me.name, createdAt: new Date().toISOString(), reviewedByName: null, reviewedAt: null, reviewNote: null };
      store.subs.push(s);
      return route.fulfill({ status: 201, json: { submission: s } });
    }
    return route.fulfill({ status: 405, json: { error: 'The guide build does not change submissions.' } });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return { ctx, page, store, errors };
}

/** Paste text into the focused field the way the browser does on Ctrl+V. */
const paste = (page, text) => page.evaluate((t) => {
  const dt = new DataTransfer();
  dt.setData('text/plain', t);
  document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
}, text);

const g = (page, id) => page.locator(`[data-guide="${id}"]`);
const gridCell = (page, row, col) => page.locator(`[data-guide="grid"] tbody tr:nth-child(${row + 1}) [data-cell="${col}"]`);
const gridCount = (page) => page.$$eval('[data-guide="grid"] [data-cell="value"]', (els) => els.filter((e) => e.value).length);

/** Position of an element on the page; of the smallest rectangle around several when given a list. */
async function box(page, target) {
  if (Array.isArray(target)) {
    const bs = await Promise.all(target.map((t) => box(page, t)));
    const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
    return { x, y, width: Math.max(...bs.map((b) => b.x + b.width)) - x, height: Math.max(...bs.map((b) => b.y + b.height)) - y };
  }
  const b = await (typeof target === 'string' ? page.locator(target) : target).first().boundingBox();
  if (!b) throw new Error(`Nothing to capture for ${typeof target === 'string' ? target : 'a locator'}: the page changed, update the guide script.`);
  return b;
}

/**
 * Screenshot of the smallest rectangle around `clip` (one or more elements),
 * with the position of each mark as a fraction of that rectangle.
 */
async function capture(page, name, { clip, marks = [], pad = 10, until = null }) {
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  const around = await box(page, [clip].flat());
  // `pad` is one margin for all four sides, or [left, top, right, bottom].
  const [pl, pt, pr, pb] = Array.isArray(pad) ? pad : [pad, pad, pad, pad];
  const x0 = Math.max(0, around.x - pl), y0 = Math.max(0, around.y - pt);
  const rect = { x: x0, y: y0, width: around.x + around.width + pr - x0, height: around.y + around.height + pb - y0 };
  // `until`: stop just above that element, so that a long screen can be shown in two readable pieces.
  if (until) rect.height = (await box(page, until)).y - y0;
  const out = [];
  for (const m of marks) {
    const b = await box(page, m.at);
    const inset = m.inset ?? -4;
    out.push({ n: m.n, x: (b.x - x0 + inset) / rect.width, y: (b.y - y0 + inset) / rect.height, w: (b.width - 2 * inset) / rect.width, h: (b.height - 2 * inset) / rect.height, frame: m.frame !== false, side: m.side ?? 'left' });
  }
  const png = await page.screenshot({ fullPage: true, clip: rect });
  console.log(`  captured ${name} (${Math.round(rect.width)} × ${Math.round(rect.height)})`);
  return { name, w: rect.width, h: rect.height, src: `data:image/png;base64,${png.toString('base64')}`, marks: out, cut: !!until };
}

// ── walk through the example and take the screenshots ────────────────────

async function takeShots(browser) {
  const shots = {};
  const author = await open(browser, { name: 'Anna Analyst' });
  let page = author.page;

  // Slide: open the page
  await page.goto(`${BASE}/indicator-database`, { waitUntil: 'networkidle' });
  await g(page, 'add-button').waitFor();
  const indicatorsLink = page.getByRole('link', { name: 'Indicator data', exact: true });
  const addTab = page.locator('main').getByText('Add data', { exact: true }).first();
  // The menu, the title, the databases and the row of views: nothing below them, because the list shows system indicators.
  shots.open = await capture(page, 'open', {
    clip: [indicatorsLink, page.locator('main h1'), g(page, 'db-general'), g(page, 'add-button'), addTab],
    pad: [38, 14, 14, 14],
    marks: [
      { n: 1, at: indicatorsLink, side: 'right' },
      { n: 2, at: g(page, 'add-button') },
      { n: 3, at: addTab, side: 'right' },
    ],
  });

  // Slide: the empty table
  await g(page, 'add-button').click();
  await g(page, 'grid').waitFor();
  const form = page.locator('section[aria-label="Add a new indicator"]');
  await gridCell(page, 0, 'year').click();
  shots.empty = await capture(page, 'empty', {
    clip: form,
    marks: [
      { n: 1, at: gridCell(page, 0, 'year') },
      { n: 2, at: g(page, 'paste-button') },
      { n: 3, at: g(page, 'layouts'), inset: -6 },
    ],
  });

  // Slide: a cell that cannot be read
  await paste(page, TYPO_BLOCK);
  await page.waitForFunction(() => document.querySelectorAll('[data-guide="grid"] [aria-invalid="true"]').length === 1);
  shots.typo = await capture(page, 'typo', {
    clip: [g(page, 'paste-button'), g(page, 'grid'), g(page, 'grid-summary'), page.getByRole('button', { name: 'Clear the table' })],
    pad: 12,
    marks: [
      { n: 1, at: page.locator('[data-guide="grid"] tbody tr:nth-child(3)'), inset: 0 },
      { n: 2, at: g(page, 'grid-summary'), inset: -2 },
      { n: 3, at: page.getByRole('button', { name: 'Undo' }), side: 'top' },
    ],
  });
  await page.getByRole('button', { name: 'Clear the table' }).click();

  // Slide: several series
  await gridCell(page, 0, 'year').click();
  await paste(page, EUROSTAT_TABLE);
  const chooser = g(page, 'chooser');
  await chooser.waitFor();
  shots.chooser = await capture(page, 'chooser', {
    clip: [g(page, 'paste-button'), chooser, page.getByRole('button', { name: 'Clear the table' })],
    pad: 12,
    marks: [
      { n: 1, at: chooser.locator('ul'), inset: -2 },
      { n: 2, at: chooser.getByRole('button', { name: /^Use / }), side: 'right' },
      { n: 3, at: g(page, 'use-raw'), side: 'bottom' },
    ],
  });
  await chooser.getByRole('button', { name: 'Cancel' }).click();

  // Slide: raw data and a formula. The worked example then goes on with the published rate.
  await g(page, 'mode-raw').click();
  await g(page, 'raw-data').waitFor();
  await page.locator('[data-guide="raw-grid"] tbody input').first().click();
  await page.evaluate(() => document.activeElement.blur());
  await page.locator('[data-guide="raw-grid"] tbody input').nth(1).click();
  await paste(page, RAW_BLOCK);
  for (const c of ['A', 'B']) await page.getByLabel(`Unit of column ${c}`, { exact: true }).fill('thousand tonnes');
  await page.locator('#idb-formula').fill(RAW_FORMULA);
  await page.waitForTimeout(200);
  const finals = await page.$$eval('[data-guide="raw-grid"] tbody tr td:last-child', (els) => els.map((e) => e.textContent.trim()).filter(Boolean).map((x) => Number(x).toFixed(1)));
  if (finals.join() !== RAW.years.map((y) => SERIES.EU27_2020.values[YEARS.indexOf(y)].toFixed(1)).join()) throw new Error(`The page calculates ${finals.join()} from the raw data, not the published rates.`);
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(400);
  const lastCol = page.locator('[data-guide="raw-grid"] tr > :last-child');
  shots.raw = await capture(page, 'raw data and formula', {
    clip: [g(page, 'mode-final'), g(page, 'raw-paste'), g(page, 'raw-grid'), g(page, 'formula')],
    pad: [38, 10, 14, 10],
    marks: [
      { n: 1, at: g(page, 'mode-raw'), side: 'right' },
      { n: 2, at: [page.locator('[data-guide="raw-grid"] thead th').nth(1), page.locator('[data-guide="raw-grid"] thead th').nth(2)], inset: 0, side: 'corner' },
      { n: 3, at: g(page, 'formula'), inset: 0 },
      { n: 4, at: [lastCol.first(), lastCol.nth(RAW.years.length)], inset: 0, side: 'top' },
    ],
  });
  // What the formula gives must be in the other tab without any copying; then a fresh form for the published rate.
  await g(page, 'mode-final').click();
  await g(page, 'grid').waitFor();
  if ((await gridCount(page)) !== RAW.years.length) throw new Error('The calculated values did not arrive in the tab “Final values”.');
  await page.goto(`${BASE}/indicator-database`, { waitUntil: 'networkidle' });
  await page.evaluate(() => Object.keys(window.localStorage).filter((k) => k.startsWith('mh-idb-draft')).forEach((k) => window.localStorage.removeItem(k)));
  await page.goto(`${BASE}/indicator-database?view=contribute&task=new`, { waitUntil: 'networkidle' });
  await g(page, 'grid').waitFor();
  if (await gridCount(page)) throw new Error('The form is not empty before the worked example goes on.');

  // Slide: the pasted series, as the page understood it
  await gridCell(page, 0, 'year').click();
  await paste(page, TWO_COLUMNS);
  await page.waitForFunction((n) => document.querySelectorAll('[data-guide="grid"] [data-cell="value"]').length > n, YEARS.length);
  if ((await gridCount(page)) !== YEARS.length) throw new Error(`Expected ${YEARS.length} pasted values, the table holds ${await gridCount(page)}.`);
  await gridCell(page, 0, 'year').click();
  const gridRow = (n) => page.locator(`[data-guide="grid"] tbody tr:nth-child(${n})`);
  shots.pasted = [
    await capture(page, 'pasted (table and preview)', {
      clip: form, until: gridRow(9),
      marks: [
        { n: 1, at: [gridRow(1).locator('td').nth(3), gridRow(8).locator('td').nth(3)], inset: 0, side: 'top' },
        { n: 4, at: form.locator('figure'), inset: -2, side: 'right' },
      ],
    }),
    await capture(page, 'pasted (summary and notes)', {
      clip: [g(page, 'grid-summary'), g(page, 'paste-notes')],
      marks: [
        { n: 2, at: g(page, 'grid-summary'), inset: -3 },
        { n: 3, at: g(page, 'paste-notes'), inset: 0 },
      ],
      pad: [38, 6, 14, 12], // room on the left for the numbers beside the frames: they must not hide the count
    }),
  ];

  // Slide: describe it
  await g(page, 'continue').click();
  await g(page, 'name').fill(META.name);
  const system = form.locator('select').first();
  await system.selectOption(META.system);
  const unit = form.getByPlaceholder('e.g. Mt CO₂e or %');
  await unit.fill(META.unit);
  const direction = form.getByRole('radiogroup').last();
  await form.getByRole('radio', { name: /Higher is better/ }).click();
  const share = form.getByLabel(/The indicator is measured in %/);
  await share.check();
  const description = form.locator('textarea');
  await description.fill(META.description);
  await g(page, 'name').click();
  shots.describe = await capture(page, 'describe', {
    clip: form,
    marks: [
      { n: 1, at: g(page, 'name') },
      { n: 2, at: [system, unit] },
      { n: 3, at: direction },
      { n: 4, at: share, inset: -6 },
      { n: 5, at: description },
    ],
  });

  // Slide: benchmarks
  await g(page, 'continue').click();
  const table = g(page, 'bm-table');
  await table.waitFor();
  const rows = table.locator('tbody tr');
  for (const [i, t] of TARGETS.entries()) {
    const r = rows.nth(i);
    await r.locator('input').nth(0).fill(String(t.year));
    await r.locator('input').nth(1).fill(String(t.value));
    await r.locator('input').nth(2).fill(t.label);
    await r.locator('select').selectOption('policy-target');
    await r.locator('textarea').fill(t.description);
  }
  await rows.nth(0).locator('input').nth(0).click();
  const heading = table.locator('thead th');
  shots.benchmarks = [
    await capture(page, 'benchmarks (table)', {
      clip: form, until: form.locator('figure'),
      marks: [
        { n: 1, at: [heading.nth(0), heading.nth(2)], inset: 0 },
        { n: 2, at: heading.nth(3), inset: 0, side: 'corner' },
        { n: 3, at: heading.nth(4), inset: 0, side: 'corner' },
      ],
    }),
    await capture(page, 'benchmarks (preview)', { clip: form.locator('figure'), marks: [{ n: 4, at: form.locator('figure svg'), inset: 0 }], pad: 12 }),
  ];

  // Inset: what the last step says while the source is still missing
  await form.getByRole('button', { name: /Check and save/ }).click();
  await g(page, 'to-fix').waitFor();
  shots.tofix = await capture(page, 'tofix', {
    clip: [g(page, 'to-fix'), g(page, 'submit').locator('..')],
    marks: [
      { n: 1, at: g(page, 'to-fix'), inset: 0 },
      { n: 2, at: g(page, 'to-fix').locator('li button').first(), inset: -2, side: 'right', frame: false },
      { n: 3, at: g(page, 'submit') },
    ],
    pad: [38, 8, 14, 12],
  });
  await g(page, 'to-fix').locator('button').first().click();

  // Slide: the source
  const producer = form.getByPlaceholder('e.g. Eurostat');
  await producer.fill(EUROSTAT.producer);
  const title = form.getByPlaceholder('e.g. Greenhouse gas emissions by source sector');
  await title.fill(EUROSTAT.title);
  const link = form.getByPlaceholder('https://…');
  await link.fill(EUROSTAT.url);
  const locator = form.getByPlaceholder('e.g. env_air_gge, sector CRF1A1');
  await locator.fill(EUROSTAT.locator);
  const consulted = form.locator('input[type="date"]');
  await producer.click();
  shots.source = await capture(page, 'source', {
    clip: form,
    marks: [
      { n: 1, at: producer },
      { n: 2, at: title, side: 'right' },
      { n: 3, at: link },
      { n: 4, at: locator, side: 'right' },
      { n: 5, at: consulted },
    ],
    pad: [30, 10, 30, 10], // room for the numbers on the right
  });

  // Slide: check and save
  await g(page, 'continue').click();
  await page.waitForTimeout(200);
  if (await g(page, 'to-fix').count()) throw new Error(`The example is not complete: ${await g(page, 'to-fix').innerText()}`);
  for (const el of await g(page, 'warnings').locator('input').all()) await el.fill('Checked: it is a different indicator.');
  shots.check = [
    await capture(page, 'check (summary)', { clip: form, until: form.locator('figure'), marks: [{ n: 1, at: form.locator('dl'), inset: -6 }] }),
    await capture(page, 'check (save)', { clip: [g(page, 'submit').locator('..'), g(page, 'reason')], marks: [{ n: 2, at: g(page, 'submit') }], pad: [38, 34, 14, 14] }),
  ];

  // Slide: saved
  await g(page, 'submit').click();
  await g(page, 'done').waitFor();
  if (author.store.subs.length !== 1 || author.store.subs[0].payload.points.length !== YEARS.length || author.store.subs[0].payload.benchmarks.length !== TARGETS.length) {
    throw new Error('What was saved is not what was entered in the worked example.');
  }
  shots.done = await capture(page, 'done', { clip: g(page, 'done'), pad: [26, 8, 26, 8], marks: [{ n: 1, at: g(page, 'done').locator('h2'), inset: -4 }] });
  await g(page, 'done').getByRole('button', { name: 'Open the indicator' }).click();
  await g(page, 'analyse-chart').waitFor();
  await page.waitForTimeout(700);
  // Only the head of the indicator page: with the chart below it the picture would be too small to read.
  shots.analyse = await capture(page, 'analyse', {
    clip: g(page, 'analyse-head'),
    pad: [26, 8, 26, 8],
    marks: [
      { n: 2, at: g(page, 'analyse-answer'), inset: 0 },
      { n: 3, at: g(page, 'validation'), inset: -3, side: 'bottom' },
    ],
  });
  if (author.errors.length) throw new Error(`The page reported errors while the guide was built:\n${author.errors.join('\n')}`);
  const submitted = author.store.subs[0];
  await author.ctx.close();

  // Slide: a colleague validates it
  const colleague = await open(browser, { name: 'Ben Colleague', submissions: [submitted] });
  page = colleague.page;
  await page.goto(`${BASE}/indicator-database?view=analyse&id=${submitted.indicatorId}`, { waitUntil: 'networkidle' });
  const mark = g(page, 'validation');
  const tick = mark.getByRole('button', { name: /Mark as validated/ });
  await tick.waitFor();
  const before = await capture(page, 'not validated', { clip: mark, pad: [38, 10, 14, 10], marks: [{ n: 1, at: tick, side: 'bottom' }] });
  await tick.click();
  await mark.getByText('Ben Colleague').waitFor();
  shots.validate = [before, await capture(page, 'validated', { clip: mark, pad: [38, 10, 14, 10], marks: [{ n: 2, at: mark, inset: 0 }] })];

  // Slide: the database of a project. The search keeps the list to the example's subject; no system indicator is shown.
  await page.goto(`${BASE}/indicator-database?db=project-1`, { waitUntil: 'networkidle' });
  await g(page, 'project-empty').waitFor();
  shots.project = [await capture(page, 'project (empty)', {
    clip: [g(page, 'db-general'), g(page, 'project-empty')], pad: [38, 10, 14, 10],
    marks: [{ n: 1, at: g(page, 'db-project-1'), side: 'corner' }, { n: 2, at: page.getByRole('button', { name: 'Add from the general database' }) }],
  })];
  await page.getByRole('button', { name: 'Add from the general database' }).click();
  await g(page, 'pick').waitFor();
  await g(page, 'pick').locator('input:not([type=checkbox])').first().fill('municipal waste');
  await page.waitForTimeout(300);
  const own = g(page, 'pick').locator('li', { hasText: META.name }).first();
  await own.locator('input[type=checkbox]').check();
  if (/SYS-/.test(await g(page, 'pick').innerText())) throw new Error('A system indicator is in the picture of the project database.');
  shots.project.push(await capture(page, 'project (choose)', { clip: g(page, 'pick'), pad: [38, 8, 14, 8], marks: [{ n: 3, at: own, inset: 0 }, { n: 4, at: g(page, 'pick-add') }] }));
  if (colleague.errors.length) throw new Error(`The page reported errors while the guide was built:\n${colleague.errors.join('\n')}`);
  await colleague.ctx.close();

  // Slide: new years for an indicator that exists (stored up to 2022)
  const stored = { ...submitted, payload: { ...submitted.payload, points: submitted.payload.points.filter((p) => p.year <= 2022) } };
  const later = await open(browser, { name: 'Anna Analyst', submissions: [stored] });
  page = later.page;
  await page.goto(`${BASE}/indicator-database?view=contribute&task=values&cid=${submitted.indicatorId}`, { waitUntil: 'networkidle' });
  await g(page, 'grid').waitFor();
  await gridCell(page, 0, 'year').click();
  await paste(page, UPDATE_BLOCK);
  await page.waitForFunction(() => document.querySelectorAll('[data-guide="grid"] [data-cell="value"]').length > 4);
  const values = page.locator('section[aria-label="Add or update yearly values"]');
  await gridCell(page, 0, 'year').click();
  shots.values = [
    await capture(page, 'values (which indicator)', {
      clip: values.locator('> div').nth(0), pad: [30, 8, 14, 8],
      marks: [{ n: 1, at: values.locator('> div').nth(0).locator('div.rounded-md').first(), inset: 0 }],
    }),
    await capture(page, 'values (table)', {
      clip: [g(page, 'paste-button'), g(page, 'grid'), g(page, 'grid-summary')], pad: [38, 8, 12, 8],
      marks: [
        { n: 2, at: g(page, 'grid'), inset: 0 },
        { n: 3, at: g(page, 'grid-summary'), inset: -6 },
      ],
    }),
  ];
  if (later.errors.length) throw new Error(`The page reported errors while the guide was built:\n${later.errors.join('\n')}`);
  await later.ctx.close();
  return shots;
}

// ── the slides ───────────────────────────────────────────────────────────

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TODAY = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const key = (k) => `<kbd>${k}</kbd>`;

/** A screenshot with its numbered marks, fitted into a box of maxW × maxH slide pixels. */
function figure(shot, maxW, maxH) {
  const k = Math.min(maxW / shot.w, maxH / shot.h);
  const w = Math.round(shot.w * k), h = Math.round(shot.h * k);
  const marks = shot.marks.map((m) => {
    // The number sits outside its frame (left, right, top, bottom) or on its top-left corner, so that it hides as little as possible.
    const pos = {
      left: [m.x * w - 31, (m.y + m.h / 2) * h - 13],
      top: [(m.x + m.w / 2) * w - 13, m.y * h - 31],
      bottom: [(m.x + m.w / 2) * w - 13, (m.y + m.h) * h + 5],
      right: [(m.x + m.w) * w + 5, (m.y + m.h / 2) * h - 13],
      corner: [m.x * w - 20, m.y * h - 20],
    }[m.side];
    const num = `<span class="num" style="left:${Math.max(-13, pos[0]).toFixed(1)}px;top:${Math.max(-13, pos[1]).toFixed(1)}px">${m.n}</span>`;
    const frame = m.frame ? `<span class="frame" style="left:${(m.x * w).toFixed(1)}px;top:${(m.y * h).toFixed(1)}px;width:${(m.w * w).toFixed(1)}px;height:${(m.h * h).toFixed(1)}px"></span>` : '';
    return frame + num;
  }).join('');
  return `<div class="shot${shot.cut ? ' cut' : ''}" style="width:${w}px;height:${h}px"><img src="${shot.src}" alt="">${marks}</div>`;
}

const steps = (items) => `<ol class="steps">${items.map((t, i) => `<li><span class="num static">${i + 1}</span><span>${t}</span></li>`).join('')}</ol>`;
const tip = (html, label = 'Tip') => `<div class="tip"><b>${label}</b> ${html}</div>`;

/** A standard slide: what to do on the left, the screen on the right. */
function stepSlide({ kicker, title, items, note, shots, extra = '' }) {
  const list = [shots].flat(2);
  const gap = 14;
  const total = list.reduce((a, s) => a + s.h, 0);
  const figs = list.map((s) => figure(s, 838, (552 - gap * (list.length - 1)) * (s.h / total))).join('');
  return `<section class="slide"><div class="head"><p class="kicker">${kicker}</p><h1>${title}</h1></div>
    <div class="body"><div class="left">${steps(items)}${note ?? ''}${extra}</div><div class="right">${figs}</div></div></section>`;
}

function excelPicture() {
  const letters = ['', 'A', 'B', 'C'];
  const head = `<tr>${letters.map((l) => `<th>${l}</th>`).join('')}</tr>`;
  const body = [['Year', 'Recycling rate'], ...YEARS.map((y, i) => [y, comma(SERIES.EU27_2020.values[i])])]
    .map((r, i) => `<tr><th>${i + 1}</th><td class="sel ${i === 0 ? 'first' : ''} ${i === YEARS.length ? 'last' : ''} l${i === 0 ? ' b' : ''}">${r[0]}</td><td class="sel ${i === 0 ? 'first' : ''} ${i === YEARS.length ? 'last' : ''} r${i === 0 ? ' b' : ''}">${r[1]}</td><td></td></tr>`).join('');
  return `<div class="excel"><div class="bar"><span class="name">A1</span><span class="fx">fx</span><span class="formula">Year</span></div><table>${head}${body}</table></div>`;
}

function slides(s) {
  const out = [];
  out.push(`<section class="slide title">
    <p class="kicker">ESABCC MethodHub · Indicator Database (M · 57)</p>
    <h1>Adding an indicator</h1>
    <p class="sub">Paste your numbers from Excel, describe them, save.</p>
    <div class="five">${['Paste the values', 'Describe the indicator', 'Add benchmarks', 'Give the source', 'Check and save'].map((t, i) => `<span><b>${i + 1}</b>${t}</span>`).join('<i>→</i>')}</div>
    <p class="meta">Guide ${GUIDE_VERSION} · screens from a test copy of MethodHub, ${TODAY}</p>
  </section>`);

  out.push(`<section class="slide"><div class="head"><p class="kicker">Before you start</p><h1>What you need</h1></div>
    <div class="body two">
      <div><h2>Have ready</h2>${steps([
        '<b>Your numbers in Excel</b>: final values, or raw data and how to calculate with them.',
        '<b>The source</b>: who, title, link, table or page.',
        '<b>Benchmarks</b>, if there are any.',
        '<b>Your MethodHub sign-in.</b>',
      ])}</div>
      <div><h2>The five steps</h2><ol class="plan">
        <li><b>Paste the values</b></li>
        <li><b>Describe the indicator</b></li>
        <li><b>Add benchmarks (optional)</b></li>
        <li><b>Give the source</b></li>
        <li><b>Check and save</b></li>
      </ol></div>
    </div>
    <p class="foot-note">About five minutes. Your draft is saved in the browser as you go.</p></section>`);

  out.push(stepSlide({
    kicker: 'Getting there', title: 'Open the Indicator Database', shots: s.open,
    items: [
      'Open <b>Data</b>, then <b>Indicator data</b>.',
      'Click <b>+ New indicator</b>.',
      'The indicator exists already? Use <b>Add data</b>.',
    ],
  }));

  out.push(`<section class="slide"><div class="head"><p class="kicker">In Excel</p><h1>Copy the years and the values</h1></div>
    <div class="body"><div class="left">${steps([
      'Select the years and the values.',
      `Press ${key('Ctrl')} + ${key('C')}.`,
    ])}${tip('Leave the numbers as they are. Decimal commas and % signs are understood.')}</div>
    <div class="right">${excelPicture()}<p class="caption">Drawing, not a screenshot. Figures: Eurostat sdg_11_60, EU-27, in %.</p></div></div></section>`);

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · Paste the values', title: 'Click the first cell and paste', shots: s.empty,
    items: [
      'Click the first cell under <b>Year</b>.',
      `Press ${key('Ctrl')} + ${key('V')}, or click <b>Paste from Excel</b>.`,
      'All of these layouts work.',
    ],
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · Paste the values', title: 'Check what the page understood', shots: s.pasted,
    items: [
      'A green tick for every row that was read.',
      'The number of values that are ready.',
      'What the page did with your paste. Click to open.',
      'Does the line look right?',
    ],
    note: tip('<b>Undo</b> takes the paste back.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · Raw data instead of final values', title: 'Let the page calculate the final values', shots: s.raw,
    items: [
      'Choose <b>Raw data + formula</b> and paste several columns.',
      'Each column gets a letter.',
      'Write the formula, with + − × ÷ and brackets, or pick a ready-made one.',
      'The final values. They go into the tab <b>Final values</b> by themselves.',
    ],
    note: tip('Raw data and formula stay with the indicator, so anyone can check them.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · When something is wrong', title: 'A cell that cannot be read is marked red', shots: s.typo,
    items: [
      'The row says what is wrong. Here: a letter “o” instead of a zero.',
      'You cannot save while a row is red.',
      'Correct the cell, or remove the row with ✕.',
    ],
    note: tip('Nothing is guessed. Nothing is left out silently.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · A whole Eurostat table', title: 'Several countries copied? Choose your row', shots: s.chooser,
    items: [
      'Tick the row that belongs to this indicator.',
      'Click <b>Use “…”</b>.',
      'Or calculate with several rows, for example their sum.',
    ],
    note: tip('Years across the top become one row per year.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 2 of 5 · Describe the indicator', title: 'Say what the numbers are', shots: s.describe,
    items: [
      '<b>Name</b>',
      '<b>System</b> and <b>unit</b>',
      '<b>Which way is progress?</b>',
      'Measured in %? Tick this, and type 25 % as 25.',
      '<b>Description</b>: one or two sentences.',
    ],
  }));

  out.push(stepSlide({
    kicker: 'Step 3 of 5 · Add benchmarks (optional)', title: 'Add the values it is compared with', shots: s.benchmarks,
    items: [
      'Year, value and a short label.',
      'The <b>type of benchmark</b>.',
      'What it is and where it comes from.',
      'The preview shows the benchmarks as diamonds.',
    ],
    note: tip('A benchmark from a scenario? Click <b>+ Add from a scenario</b>. No benchmark? Leave the rows empty.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 4 of 5 · Give the source', title: 'Say where the numbers come from', shots: s.source,
    items: [
      '<b>Who</b> produced the figures',
      'The <b>title</b>',
      'A <b>link</b>',
      '<b>Where in the source</b>: table code, page or article',
      'The <b>date</b> you consulted it',
    ],
  }));

  out.push(stepSlide({
    kicker: 'Step 5 of 5 · Check and save', title: 'Read the summary and save', shots: s.check,
    items: [
      'Read the summary.',
      'Click <b>Save to the database</b>.',
    ],
    note: tip('Nothing is stored before that.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 5 of 5 · When something is missing', title: 'The page says what is missing', shots: s.tofix,
    items: [
      'The red list names what is missing.',
      'Click the step to go there.',
      'The button stays grey until nothing is missing.',
    ],
    note: tip('Not signed in? The page asks you to sign in first.'),
  }));

  out.push(stepSlide({
    kicker: 'After you save', title: 'Your indicator is in the database at once', shots: [s.done, s.analyse],
    items: [
      'The page confirms it. <b>Undo</b> takes it back.',
      'The change so far and the change needed.',
      'New data start as <b>Not validated</b>.',
    ],
  }));

  out.push(stepSlide({
    kicker: 'Validation', title: 'One click says: checked against the source', shots: s.validate,
    items: [
      'Compare the numbers with the source. Then click <b>Mark as validated</b>.',
      'Everyone sees who checked it, and when.',
    ],
    note: tip('Nobody has to wait for it. When the data change, the mark goes back to “Not validated” by itself.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'A new project', title: 'Start with an empty database', shots: s.project,
    items: [
      'Switch to the project at the top of the page.',
      'Click <b>Add from the general database</b>.',
      'Tick what you need.',
      'Add it.',
    ],
    note: tip('It stays one indicator: a correction shows in both databases.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Later · New years for an indicator that exists', title: 'Update the values the same way', shots: s.values,
    items: [
      'Click <b>Add data</b>, then <b>Yearly values</b>, and pick the indicator.',
      'Paste as before. Years that are there already may be included.',
      'Each row says what it does: a new year, or the same as in the database.',
    ],
    note: tip('Replacing a value needs a one-line explanation.', 'Good to know'),
  }));

  out.push(`<section class="slide"><div class="head"><p class="kicker">To take away</p><h1>Good to know</h1></div>
    <div class="body two">
      <div><h2>Remember</h2><ul class="bullets">
        <li>Your draft is saved in the browser.</li>
        <li>You sign in only when you save.</li>
        <li>What you save shows at once, as “Not validated”.</li>
        <li>To edit or delete something, use the buttons on the page of the indicator. Every change can be undone.</li>
        <li>One indicator holds one value per year.</li>
        <li>A benchmark from another source? Name it in the benchmark’s row.</li>
      </ul></div>
      <div><h2>The figures in this guide</h2><ul class="bullets small">
        <li><b>Values.</b> Eurostat, “Recycling rate of municipal waste” (sdg_11_60), EU-27, Germany and France, 2010–2024. Raw data: “Municipal waste by waste management operations” (env_wasmun), EU-27, 2018–2024. Both updated on 15 October 2026.</li>
        <li><b>Benchmarks.</b> Directive 2008/98/EC, Article 11(2)(c) to (e): 55 % by 2025, 60 % by 2030, 65 % by 2035. Consolidated text of 16 October 2025 (CELEX 02008L0098-20251016).</li>
        <li><b>The example is an illustration, not an assessment.</b> The targets apply to each Member State under the Directive’s own calculation rules (Article 11a). These were not compared with the Eurostat indicator.</li>
        <li>The screens come from a test copy of MethodHub. Nothing was added to the live database. “Anna Analyst” and “Ben Colleague” are not real people.</li>
      </ul></div>
    </div></section>`);

  const n = out.length;
  return out.map((html, i) => html.replace(/<\/section>$/, `<footer><span>Indicator Database (M · 57) · Adding an indicator, step by step</span><span>${i + 1} / ${n}</span></footer></section>`));
}

// Colours of the MethodHub design system (tailwind.config.ts): primary, secondary, tertiary, grey, surface, accent orange.
const CSS = `
@page { size: 1280px 720px; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, 'Segoe UI', Arial, sans-serif; color: #2E3E4C; }
.slide { position: relative; width: 1280px; height: 720px; padding: 34px 44px 0; overflow: hidden; page-break-after: always; background: #fff; }
.kicker { font-size: 12.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #007B6C; }
h1 { font-size: 29px; line-height: 1.18; font-weight: 800; letter-spacing: -.01em; margin-top: 5px; color: #2E3E4C; }
h2 { font-size: 16px; font-weight: 800; color: #004B7F; margin-bottom: 12px; }
.head { height: 86px; }
.body { display: flex; gap: 26px; height: 560px; }
.left { width: 328px; flex: none; padding-top: 4px; }
.right { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.body.two { gap: 44px; }
.body.two > div { flex: 1; }
.steps { list-style: none; display: flex; flex-direction: column; gap: 16px; }
.steps li { display: flex; gap: 11px; font-size: 17px; line-height: 1.4; }
.num { position: absolute; width: 26px; height: 26px; border-radius: 50%; background: #B83230; color: #fff; font-size: 14px; font-weight: 800; display: grid; place-items: center; box-shadow: 0 0 0 2.5px #fff, 0 2px 6px rgba(0,0,0,.35); z-index: 2; }
.num.static { position: static; flex: none; margin-top: 0; box-shadow: none; }
.frame { position: absolute; border: 2.5px solid #B83230; border-radius: 6px; z-index: 1; }
.shot { position: relative; flex: none; border: 1px solid #DCDDDE; border-radius: 8px; box-shadow: 0 6px 22px rgba(46,62,76,.16); background: #fff; }
.shot img { width: 100%; height: 100%; display: block; border-radius: 7px; }
.shot.cut { border-bottom: 2px dashed #BCBEC0; border-radius: 8px 8px 0 0; }
.shot.cut img { border-radius: 7px 7px 0 0; }
.shot.cut::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 26px; background: linear-gradient(180deg, rgba(255,255,255,0), #fff); }
.tip { margin-top: 18px; padding: 11px 13px; border-radius: 8px; background: #EDF1F2; border-left: 4px solid #007B6C; font-size: 13.5px; line-height: 1.45; }
.tip b:first-child { color: #007B6C; margin-right: 4px; }
.tip .shot { margin-top: 10px; box-shadow: none; }
kbd { display: inline-block; padding: 0 6px; border: 1px solid #BCBEC0; border-bottom-width: 2.5px; border-radius: 5px; background: #F9FAFB; font: 600 12.5px/1.6 'DejaVu Sans Mono', ui-monospace, monospace; }
.caption { font-size: 12px; color: #54728C; }
footer { position: absolute; left: 44px; right: 44px; bottom: 14px; display: flex; justify-content: space-between; font-size: 10.5px; color: #54728C; border-top: 1px solid #E6E7E8; padding-top: 7px; }
.caveat { border: 2px solid #FF9933; background: #FFEDDE; border-radius: 8px; padding: 11px 14px; font-size: 13px; line-height: 1.45; }
.title { padding: 92px 90px 0; background: linear-gradient(180deg, #F2F6F8 0, #fff 62%); }
.title h1 { font-size: 62px; margin-top: 12px; color: #004B7F; }
.title .sub { font-size: 21px; line-height: 1.4; margin-top: 16px; max-width: 860px; }
.title .five { display: flex; align-items: center; gap: 10px; margin-top: 44px; }
.title .five span { display: flex; align-items: center; gap: 9px; border: 1.5px solid #004B7F; border-radius: 999px; padding: 8px 16px 8px 8px; font-size: 15px; font-weight: 700; color: #004B7F; background: #fff; }
.title .five b { width: 26px; height: 26px; border-radius: 50%; background: #004B7F; color: #fff; display: grid; place-items: center; font-size: 13.5px; }
.title .five i { color: #7495B2; font-style: normal; font-size: 18px; }
.title .caveat { margin-top: 50px; max-width: 900px; }
.title .meta { margin-top: 48px; font-size: 13px; color: #54728C; }
.plan { list-style: none; counter-reset: p; display: flex; flex-direction: column; gap: 9px; }
.plan li { counter-increment: p; display: grid; grid-template-columns: 34px 1fr; align-items: center; column-gap: 12px; border: 1px solid #DCDDDE; border-radius: 8px; padding: 9px 14px; background: #F9FAFB; }
.plan li::before { content: counter(p); width: 30px; height: 30px; border-radius: 50%; background: #004B7F; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 14.5px; }
.plan b { font-size: 17px; }
.plan span { font-size: 13.5px; color: #3D5265; }
.foot-note { position: absolute; left: 44px; right: 44px; bottom: 58px; font-size: 15px; padding: 11px 14px; border-radius: 8px; background: #EDF1F2; border-left: 4px solid #007B6C; }
.bullets { list-style: none; display: flex; flex-direction: column; gap: 11px; }
.bullets li { position: relative; padding-left: 20px; font-size: 17px; line-height: 1.42; }
.bullets li::before { content: ''; position: absolute; left: 2px; top: 8px; width: 8px; height: 8px; border-radius: 50%; background: #007B6C; }
.bullets.small { gap: 9px; margin-bottom: 16px; }
.bullets.small li { font-size: 13.5px; }
.excel { border: 1px solid #BCBEC0; border-radius: 6px; overflow: hidden; box-shadow: 0 6px 22px rgba(46,62,76,.16); font-family: Arial, 'Liberation Sans', sans-serif; }
.excel .bar { display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: #F3F4F5; border-bottom: 1px solid #BCBEC0; font-size: 13px; }
.excel .name { border: 1px solid #BCBEC0; background: #fff; padding: 2px 22px 2px 8px; }
.excel .fx { color: #808285; font-style: italic; }
.excel .formula { flex: 1; border: 1px solid #BCBEC0; background: #fff; padding: 2px 8px; }
.excel table { border-collapse: collapse; font-size: 14.5px; }
.excel th { background: #F3F4F5; color: #54728C; font-weight: 400; border: 1px solid #DCDDDE; width: 38px; height: 28px; font-size: 12.5px; }
.excel tr:first-child th { height: 24px; }
.excel td { border: 1px solid #E6E7E8; width: 150px; height: 28px; padding: 0 10px; text-align: right; font-variant-numeric: tabular-nums; }
.excel td.sel { background: #E5F3EC; }
.excel td.b { font-weight: 700; text-align: left; background: #fff; }
.excel td.sel.l { border-left: 2.5px solid #1F7A3A; }
.excel td.sel.r { border-right: 2.5px solid #1F7A3A; }
.excel td.sel.first { border-top: 2.5px solid #1F7A3A; }
.excel td.sel.last { border-bottom: 2.5px solid #1F7A3A; }
`;

// ── build ────────────────────────────────────────────────────────────────

if (process.env.VERIFY === '1') await verifyFigures();
const probe = await fetch(`${BASE}/data/indicator-database/indicators.json`, { headers: { cookie: `${siteCookie().name}=${siteCookie().value}` } }).catch((e) => e);
if (!(probe instanceof Response) || !probe.ok) {
  console.error(`No MethodHub development server answers at ${BASE} (${probe instanceof Response ? `status ${probe.status}` : probe.message}). Start one first; see the README next to this script.`);
  process.exit(1);
}

const browser = await chromium.launch();
try {
  console.log('Taking the screenshots…');
  const shots = await takeShots(browser);
  const list = slides(shots);
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Adding an indicator — step by step (Indicator Database, M · 57)</title><style>${CSS}</style></head><body>${list.join('\n')}</body></html>`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // A slide whose content is taller than the slide would be cut without notice: stop instead.
  const over = await page.$$eval('.slide', (els) => els.map((el, i) => {
    const limit = el.getBoundingClientRect().bottom - 40;
    const low = Math.max(...[...el.querySelectorAll('.left > *, .right > *, .body.two > div > *')].map((c) => c.getBoundingClientRect().bottom), 0);
    return low > limit ? `slide ${i + 1} by ${Math.round(low - limit)} px` : null;
  }).filter(Boolean));
  if (over.length) throw new Error(`Content does not fit on ${over.join(', ')}. Shorten the text or the screenshot.`);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await page.pdf({ path: OUT, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  if (SHOTS_DIR) {
    fs.mkdirSync(SHOTS_DIR, { recursive: true });
    const els = await page.$$('.slide');
    for (const [i, el] of els.entries()) await el.screenshot({ path: path.join(SHOTS_DIR, `slide-${String(i + 1).padStart(2, '0')}.png`), scale: 'css' });
  }
  const kb = Math.round(fs.statSync(OUT).size / 1024);
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${list.length} slides, ${kb} KB.`);
} finally {
  await browser.close();
}
