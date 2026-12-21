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
 * (paste, describe, benchmarks, source, submit, review), takes a screenshot
 * at each step, measures where the buttons and fields are so that the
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
 *     Directive 2008/98/EC; the figures and their locators are below, and
 *     VERIFY=1 compares them with the Eurostat API before building.
 *   • The two names on the screens ("Anna Analyst", "Rita Reviewer") are not
 *     real people.
 *
 * AI-compiled — pending Secretariat verification.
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
const GUIDE_VERSION = 'v2';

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

const comma = (v) => v.toFixed(1).replace('.', ','); // as a continental Excel shows it
const TWO_COLUMNS = ['Year\tRecycling rate', ...YEARS.map((y, i) => `${y}\t${comma(SERIES.EU27_2020.values[i])}`)].join('\n');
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

async function open(browser, { name, admin = false, submissions = [] }) {
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE, locale: 'en-GB' });
  await ctx.addCookies([siteCookie()]);
  const user = { id: admin ? '22222222-2222-4222-8222-222222222222' : '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'guide@example.org', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
  const session = { access_token: 'stub-access', refresh_token: 'stub-refresh', token_type: 'bearer', expires_in: 86400, expires_at: Math.floor(Date.now() / 1000) + 86400, user };
  await ctx.addInitScript((s) => {
    window.localStorage.setItem('sb-stub-auth-token', JSON.stringify(s));
    window.localStorage.setItem('esabcc-consent-v1', JSON.stringify({ acknowledged_at: new Date().toISOString(), optional_storage: false }));
    // Screenshots without moving parts: no sticky header over the content, no toasts, no development badge, no caret.
    const css = 'header.sticky{position:static!important}div.fixed[aria-live="polite"]{display:none!important}nextjs-portal{display:none!important}*{caret-color:transparent!important;scroll-behavior:auto!important}';
    const add = () => { const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, session);
  const store = { subs: submissions.map((s) => ({ ...s })), n: submissions.length };
  await ctx.route('https://stub.supabase.co/**', (route) => {
    const url = route.request().url();
    if (url.includes('/rest/v1/profiles')) return route.fulfill({ json: { display_name: name, role: admin ? 'admin' : 'user' } });
    if (url.includes('/auth/v1/user')) return route.fulfill({ json: user });
    return route.fulfill({ json: {} });
  });
  await ctx.route('**/api/indicator-database/submissions', (route) => {
    const req = route.request();
    const me = { id: user.id, name, isAdmin: admin };
    if (req.method() === 'GET') return route.fulfill({ json: { submissions: store.subs, me } });
    if (req.method() === 'POST') {
      const s = { ...req.postDataJSON(), id: `0000000${++store.n}-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, status: 'pending', submittedBy: me.id, submittedByName: me.name, createdAt: new Date().toISOString(), reviewedByName: null, reviewedAt: null, reviewNote: null };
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
  // The strip of views is in the clip so that it spans the full width of the page.
  shots.open = await capture(page, 'open', {
    clip: ['main h1', page.locator('main .grid').first(), g(page, 'add-button'), page.getByRole('link', { name: 'Indicators', exact: true })],
    pad: 14,
    marks: [
      { n: 1, at: page.getByRole('link', { name: 'Indicators', exact: true }), side: 'right' },
      { n: 2, at: g(page, 'add-button') },
      { n: 3, at: page.getByRole('button', { name: 'Add values or a benchmark' }), side: 'corner' },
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
      { n: 2, at: chooser.getByRole('button', { name: /^Use / }), side: 'bottom' },
    ],
  });
  await chooser.getByRole('button', { name: 'Cancel' }).click();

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
  const direction = form.getByRole('radiogroup');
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
  await form.getByRole('button', { name: /Check and submit/ }).click();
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

  // Slide: check and submit
  await g(page, 'continue').click();
  await g(page, 'reason').fill('New indicator: worked example for the step-by-step guide.');
  await page.waitForTimeout(200);
  if (await g(page, 'to-fix').count()) throw new Error(`The example is not complete: ${await g(page, 'to-fix').innerText()}`);
  for (const el of await g(page, 'warnings').locator('input').all()) await el.fill('Checked: it is a different indicator.');
  await g(page, 'reason').click();
  shots.check = [
    await capture(page, 'check (summary)', { clip: form, until: form.locator('figure'), marks: [{ n: 1, at: form.locator('dl'), inset: -6 }] }),
    await capture(page, 'check (reason and submit)', {
      clip: [form.locator('label', { has: g(page, 'reason') }), g(page, 'submit').locator('..')],
      marks: [
        { n: 2, at: g(page, 'reason') },
        { n: 3, at: g(page, 'submit') },
      ],
      pad: 14,
    }),
  ];

  // Slide: submitted
  await g(page, 'submit').click();
  await g(page, 'done').waitFor();
  if (author.store.subs.length !== 1 || author.store.subs[0].payload.points.length !== YEARS.length || author.store.subs[0].payload.benchmarks.length !== TARGETS.length) {
    throw new Error('The submission of the worked example is not what was entered.');
  }
  shots.done = await capture(page, 'done', { clip: g(page, 'done'), pad: [26, 8, 26, 8], marks: [{ n: 1, at: g(page, 'done').locator('h2'), inset: -4 }] });
  await g(page, 'done').getByRole('button', { name: 'Open the indicator' }).click();
  await g(page, 'analyse-chart').waitFor();
  await page.waitForTimeout(700);
  // Only the head of the indicator page (title and the "In short" box): with the chart below it the picture would be too small to read.
  shots.analyse = await capture(page, 'analyse', {
    clip: g(page, 'analyse-head'),
    pad: [26, 8, 26, 8],
    marks: [
      { n: 2, at: g(page, 'analyse-head').locator('h2'), inset: -4 },
      { n: 3, at: g(page, 'analyse-answer'), inset: 0 },
    ],
  });
  if (author.errors.length) throw new Error(`The page reported errors while the guide was built:\n${author.errors.join('\n')}`);
  const submitted = author.store.subs[0];
  await author.ctx.close();

  // Slide: the reviewer
  const reviewer = await open(browser, { name: 'Rita Reviewer', admin: true, submissions: [submitted] });
  page = reviewer.page;
  await page.goto(`${BASE}/indicator-database?view=contribute&task=review`, { waitUntil: 'networkidle' });
  const review = page.locator('section[aria-label="Review submissions"]');
  const publish = review.getByRole('button', { name: 'Publish', exact: true });
  await publish.waitFor();
  shots.review = await capture(page, 'review', {
    clip: review,
    marks: [
      { n: 1, at: review.locator('li').first().locator('p').first(), inset: -4 },
      { n: 2, at: review.getByLabel('Note for the author') },
      { n: 3, at: [publish, review.getByRole('button', { name: 'Reject', exact: true })], side: 'right' },
    ],
  });
  if (reviewer.errors.length) throw new Error(`The page reported errors while the guide was built:\n${reviewer.errors.join('\n')}`);
  await reviewer.ctx.close();

  // Slide: new years for an indicator that exists (stored up to 2022, published)
  const stored = { ...submitted, status: 'published', reviewedByName: 'Rita Reviewer', reviewedAt: new Date().toISOString(), payload: { ...submitted.payload, points: submitted.payload.points.filter((p) => p.year <= 2022) } };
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
const CAVEAT = 'AI-compiled — pending Secretariat verification';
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
    <p class="sub">Step by step, with screenshots: paste your numbers from Excel, describe them, and submit them for review.</p>
    <div class="five">${['Paste the values', 'Describe the indicator', 'Add benchmarks', 'Give the source', 'Check and submit'].map((t, i) => `<span><b>${i + 1}</b>${t}</span>`).join('<i>→</i>')}</div>
    <div class="caveat"><b>${CAVEAT}.</b> The screens show a worked example entered with a test sign-in on a development copy of MethodHub. Nothing was added to the live database.</div>
    <p class="meta">Guide ${GUIDE_VERSION} · screens captured on ${TODAY}</p>
  </section>`);

  out.push(`<section class="slide"><div class="head"><p class="kicker">Before you start</p><h1>What you need</h1></div>
    <div class="body two">
      <div><h2>Have ready</h2>${steps([
        '<b>Your numbers in Excel</b>: the years and one value for each year. At least two years.',
        '<b>The source</b>: who produced the figures, the title, a link, and where in the source they are (table code, page or article).',
        '<b>Benchmarks, if there are any</b>: a target or reference value for a later year, and where it comes from.',
        '<b>Your MethodHub sign-in.</b> You only need it at the last step.',
      ])}</div>
      <div><h2>The five steps</h2><ol class="plan">
        <li><b>Paste the values</b><span>Copy in Excel, paste into the table on the page.</span></li>
        <li><b>Describe the indicator</b><span>Name, system, unit, which way is progress.</span></li>
        <li><b>Add benchmarks (optional)</b><span>The values it is compared with.</span></li>
        <li><b>Give the source</b><span>Where the numbers come from.</span></li>
        <li><b>Check and submit</b><span>A reviewer publishes it.</span></li>
      </ol></div>
    </div>
    <p class="foot-note">It takes about five minutes. The page saves your draft in the browser as you go, so you can stop and come back.</p></section>`);

  out.push(stepSlide({
    kicker: 'Getting there', title: 'Open the Indicator Database and click “+ Add a new indicator”', shots: s.open,
    items: [
      'In the menu open <b>Data</b>, then choose <b>Indicators</b>.',
      'Click <b>+ Add a new indicator</b>.',
      'To add years or a benchmark to an indicator that is already in the database, use <b>Add values or a benchmark</b> instead (see the last slides).',
    ],
    note: tip('Not sure whether the indicator exists already? Search for it under “Find an indicator”: a few words in any order are enough. If nothing matches, the page offers to add it.'),
  }));

  out.push(`<section class="slide"><div class="head"><p class="kicker">In Excel</p><h1>Select the years and the values, and copy them</h1></div>
    <div class="body"><div class="left">${steps([
      'Select the cells with the years and the values. The heading row may be included.',
      `Press ${key('Ctrl')} + ${key('C')} (${key('⌘')} + ${key('C')} on a Mac).`,
    ])}${tip('Leave the numbers as they are. Decimal commas, thousands separators, % signs and empty cells are all understood by the page.')}</div>
    <div class="right">${excelPicture()}<p class="caption">Drawing of an Excel sheet, not a screenshot. Figures: Eurostat, recycling rate of municipal waste (sdg_11_60), EU-27, in %.</p></div></div></section>`);

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · Paste the values', title: 'Click the first cell of the table and paste', shots: s.empty,
    items: [
      'Click the first cell under <b>Year</b>.',
      `Press ${key('Ctrl')} + ${key('V')} (${key('⌘')} + ${key('V')} on a Mac), or click <b>Paste from Excel</b>.`,
      'Your sheet looks different? All of these layouts can be pasted as they are.',
    ],
    note: tip(`You can also simply type: a year, ${key('Tab')}, the value, ${key('Enter')}.`),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · Paste the values', title: 'Check what the page understood', shots: s.pasted,
    items: [
      'Every row that was read gets a green tick and “OK”. Numbers are shown with a decimal point: 38,9 became 38.9.',
      'The line under the table counts the values that are ready.',
      'This box says in words what was done with your paste, for example that the first row was taken as headings.',
      'Look at the preview: does the line look like your values?',
    ],
    note: tip('Not what you wanted? <b>Undo</b> takes the whole paste back.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · When something is wrong', title: 'A cell that cannot be read is marked red, never dropped', shots: s.typo,
    items: [
      'The row says what is wrong. Here a letter “o” was typed instead of the zero in 40,9.',
      'The count under the table shows how many rows are left to correct. You cannot submit while a row is red.',
      'Click the cell and type the right number, or remove the row with ✕. <b>Undo</b> and <b>Clear the table</b> start again.',
    ],
    note: tip('The page never guesses a number and never leaves one out silently. What the table shows is exactly what will be submitted. This holds for the years too: a row whose year cannot be read stays in the table, marked red.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 1 of 5 · A whole Eurostat table', title: 'Copied a table with several countries? Choose your row', shots: s.chooser,
    items: [
      'The page found three rows of values in the copied block and asks which one belongs to this indicator. Tick it.',
      'Click <b>Use “…”</b>. The other rows are not used.',
    ],
    note: tip('One indicator holds one value per year. Years that run across the top, as in Eurostat tables, are turned into one row per year for you.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 2 of 5 · Describe the indicator', title: 'Say what the numbers are', shots: s.describe,
    items: [
      '<b>Name</b>: what the indicator measures, as a reader would say it.',
      '<b>System</b> and <b>unit</b>.',
      '<b>Which way is progress?</b> Is a higher or a lower value better?',
      'Tick this if the indicator is measured in %. Type 25 % as 25, not as 0.25.',
      '<b>Description</b>: one or two sentences with the definition and the geography.',
    ],
    note: tip('If an indicator with a similar name exists already, the page tells you here and links to it. A name that exists exactly cannot be added twice.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 3 of 5 · Add benchmarks (optional)', title: 'Add the values the indicator is compared with', shots: s.benchmarks,
    items: [
      'One row for each target value: the year, the value and a short label.',
      'Choose the <b>type of benchmark</b>, for example “Policy target (law or strategy)”.',
      'Say what it is and where it comes from: the act and article, or the report and page.',
      'The preview shows the benchmarks as diamonds next to your values.',
    ],
    note: tip('No benchmark? Leave the rows empty and continue. A benchmark can also be added later with “Add a benchmark”.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 4 of 5 · Give the source', title: 'Say where the numbers come from', shots: s.source,
    items: [
      '<b>Who</b> produced the figures.',
      'The <b>title</b> of the dataset, report or act.',
      'A <b>link</b> the reviewer can open.',
      '<b>Where in the source</b>: table code, page, article or CELEX number (the EUR-Lex document number).',
      'The <b>date</b> you consulted it. “Today” fills it in.',
    ],
    note: tip('The reviewer uses these fields to check every number. A source you used before can be picked under “Reuse a source”.'),
  }));

  out.push(stepSlide({
    kicker: 'Step 5 of 5 · Check and submit', title: 'Read the summary, give a reason, submit', shots: s.check,
    items: [
      'Read the summary. Is everything as you meant it? The links under the chart take you back to any step.',
      'Say in one line why you add this.',
      'Click <b>Submit for review</b>.',
    ],
    note: tip('Until then nothing is sent. You can go back to any step and change it.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Step 5 of 5 · When something is missing', title: 'Not ready yet? The page says what is missing', shots: s.tofix,
    items: [
      'A red list names everything that is still missing, step by step. Here the source has not been filled in yet.',
      'Click the name of the step to go straight to it. The step is also marked “missing” in the row of steps at the top.',
      'The <b>Submit for review</b> button stays grey until nothing is missing.',
    ],
    note: tip('Not signed in? The button then reads “Sign in to submit”. What you entered is kept while you sign in.'),
  }));

  out.push(stepSlide({
    kicker: 'After you submit', title: 'Your indicator is on the page, marked “Pending review”', shots: [s.done, s.analyse],
    items: [
      'The page confirms that your indicator is waiting for review.',
      'It is already shown on the page, marked <b>Pending review</b>, so colleagues can see it.',
      'The box <b>In short</b> says in plain words how the change so far compares with the change needed. The chart and the tables follow below it.',
    ],
    note: tip('You get no e-mail about the result: look under “Submissions and review”. There you can also withdraw your submission while it is pending review. Nothing is ever deleted: the history keeps who did what.'),
  }));

  out.push(stepSlide({
    kicker: 'The reviewer', title: 'A reviewer checks the source and publishes', shots: s.review,
    items: [
      'The reviewer sees what was submitted, the reason and the source, can open the source, and can show the submitted numbers with <b>Show the data</b>.',
      'A note for the author. It is needed to reject.',
      '<b>Publish</b> makes the indicator part of the database. <b>Reject</b> sends it back with the note.',
    ],
    note: tip('Reviewers are colleagues with the administrator role. Ideally someone other than the author reviews a submission.', 'Good to know'),
  }));

  out.push(stepSlide({
    kicker: 'Later · New years for an indicator that exists', title: 'Update the values the same way', shots: s.values,
    items: [
      'Click <b>Add values or a benchmark</b>, choose <b>Add or update yearly values</b> and pick the indicator.',
      'Paste as before. You can paste more than the new years: here 2021 to 2024, while the database holds values up to 2022.',
      'The table shows what is in the database now and what each row does: a new year, or the same as in the database and therefore not submitted.',
    ],
    note: tip('A row that would replace a value in the database is marked ↻ and needs a one-line explanation, which the reviewer sees. The old value stays in the history.', 'Good to know'),
  }));

  out.push(`<section class="slide"><div class="head"><p class="kicker">To take away</p><h1>Good to know, and where the example comes from</h1></div>
    <div class="body two">
      <div><h2>Good to know</h2><ul class="bullets">
        <li>Your draft is saved in the browser as you type. On the same computer it is still there when you come back.</li>
        <li>You can fill in everything without being signed in. The page asks for the sign-in when you submit.</li>
        <li>Nothing is published without a review, and nothing is ever deleted.</li>
        <li>Indicators measured in % use the 0–100 scale: type 25 % as 25, not as 0.25.</li>
        <li>One indicator holds one value per year. For another country or breakdown, add another indicator.</li>
        <li>A new indicator has one source for its values. If a benchmark comes from somewhere else, name the act or report in the benchmark’s own row.</li>
      </ul></div>
      <div><h2>The figures in this guide</h2><ul class="bullets small">
        <li><b>Values.</b> Eurostat, “Recycling rate of municipal waste” (sdg_11_60), % of total waste generated, EU-27, Germany and France, 2010–2024. Dataset updated on 15 October 2026, consulted on 16 December 2026 and checked again on 21 December 2026.</li>
        <li><b>Benchmarks.</b> Directive 2008/98/EC on waste, Article 11(2)(c), (d) and (e): preparing for re-use and recycling of municipal waste of at least 55 % by weight by 2025, 60 % by 2030 and 65 % by 2035. Consolidated text of 16 October 2025 (CELEX 02008L0098-20251016).</li>
        <li><b>The example shows how the tool works. It is not an assessment.</b> The targets are set for each Member State and their attainment is calculated under Article 11a of the Directive. Whether the Eurostat indicator follows the same rules was not checked, so the EU-27 rate is placed next to them only as an illustration.</li>
        <li>“Anna Analyst” and “Rita Reviewer” are not real people.</li>
      </ul>
      <div class="caveat"><b>${CAVEAT}.</b> Screens captured on ${TODAY} from a development copy of MethodHub with a test sign-in. Nothing was added to the live database.</div></div>
    </div></section>`);

  const n = out.length;
  return out.map((html, i) => html.replace(/<\/section>$/, `<footer><span>Indicator Database (M · 57) · Adding an indicator, step by step</span><span>${CAVEAT}</span><span>${i + 1} / ${n}</span></footer></section>`));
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
.steps { list-style: none; display: flex; flex-direction: column; gap: 13px; }
.steps li { display: flex; gap: 11px; font-size: 15.5px; line-height: 1.42; }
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
.title .meta { margin-top: 14px; font-size: 13px; color: #54728C; }
.plan { list-style: none; counter-reset: p; display: flex; flex-direction: column; gap: 9px; }
.plan li { counter-increment: p; display: grid; grid-template-columns: 34px 1fr; align-items: center; column-gap: 12px; border: 1px solid #DCDDDE; border-radius: 8px; padding: 9px 14px; background: #F9FAFB; }
.plan li::before { content: counter(p); grid-row: span 2; width: 30px; height: 30px; border-radius: 50%; background: #004B7F; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 14.5px; }
.plan b { font-size: 15.5px; }
.plan span { font-size: 13.5px; color: #3D5265; }
.foot-note { position: absolute; left: 44px; right: 44px; bottom: 58px; font-size: 15px; padding: 11px 14px; border-radius: 8px; background: #EDF1F2; border-left: 4px solid #007B6C; }
.bullets { list-style: none; display: flex; flex-direction: column; gap: 11px; }
.bullets li { position: relative; padding-left: 20px; font-size: 15px; line-height: 1.42; }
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
