/**
 * Checks for requests to edit or delete an indicator or a benchmark
 * (src/lib/indicator-database/submissions.ts) and for the medians that the
 * Benchmarks page takes from the Scenarios data (scenario-source.ts).
 *
 * Run from the repository root:  npx tsx scripts/indicator-database/check_submissions.ts
 * Exits with code 1 when a case fails.
 *
 * AI-compiled — pending Secretariat verification.
 */
import { readFileSync } from 'node:fs';
import type { IndicatorDatabaseFile } from '../../src/lib/indicator-database/types';
import {
  applySubmissions, benchmarkInputOf, fromStored, metaChanges, metaOf, needsSource, openRequest, toStored, validateSubmission,
  type Submission, type SubmissionInput, type SubmissionStatus,
} from '../../src/lib/indicator-database/submissions';
import { DEFAULT_SET, PATHWAY_VARIABLES, SCENARIO_SETS, pathwaySeries, statsFor } from '../../src/lib/indicator-database/scenario-source';
import { ADVICE_SETTINGS, PRESETS, SECTORS, bandStats, median, netGhgValue, parseDataset, presetSettings, screenAll, sectorMatrix } from '../../src/lib/scenario-pathways/model';

let failed = 0, passed = 0;
function check(name: string, got: unknown, want: unknown) {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a === b) passed++;
  else { failed++; console.error(`FAIL  ${name}\n      got  ${a}\n      want ${b}`); }
}
const file = JSON.parse(readFileSync('public/data/indicator-database/indicators.json', 'utf8')) as IndicatorDatabaseFile;
const before = JSON.stringify(file);
const ind = file.indicators.find((d) => d.benchmarks.some((b) => b.low != null) && d.series.length > 5)!;
const bm = ind.benchmarks.find((b) => b.low != null)!;
const source = { producer: 'Test', title: 'Test', url: 'https://example.org/x', locator: 'p. 1', accessed: '2026-12-22' };
const none = { producer: '', title: '', url: '', locator: '', accessed: '' };
let t = 0;
const sub = (s: { kind: SubmissionInput['kind']; payload: object; source?: object }, status: SubmissionStatus): Submission => ({ // loosely typed on purpose: some cases are invalid
  indicatorId: ind.id, reason: 'A reason for the test', source: none, warnings: [], ...s, id: `${String(++t).padStart(8, '0')}-a`, status, submittedBy: 'u', submittedByName: 'Anna',
  createdAt: `2026-12-22T10:00:${String(t).padStart(2, '0')}Z`, reviewedByName: null, reviewedAt: null, reviewNote: null,
} as unknown as Submission);
const get = (subs: Submission[]) => applySubmissions(file, subs, true).indicators.find((d) => d.id === ind.id);
const errors = (s: Submission) => validateSubmission(s, file.indicators).filter((i) => i.level === 'error').map((i) => i.code);

// Deleting an indicator
const del = (st: SubmissionStatus) => sub({ kind: 'indicator-delete', payload: { name: ind.name } }, st);
check('a pending deletion leaves the indicator, with a mark', [!!get([del('pending')]), get([del('pending')])?.request?.op], [true, 'delete']);
check('a published deletion hides the indicator', get([del('published')]), undefined);
check('a withdrawn or rejected deletion changes nothing', [!!get([del('withdrawn')]), !!get([del('rejected')])], [true, true]);
check('a deletion needs no source', [needsSource(del('pending'), file.indicators), errors(del('pending'))], [false, []]);
check('a deletion needs a reason', errors({ ...del('pending'), reason: '' }).length, 1);

// Editing an indicator
const last = ind.series.at(-1)!, first = ind.series[0];
const flip = ind.direction === 'down' ? 'up' : 'down';
const edit = (st: SubmissionStatus, payload: object, src: object = none) => sub({ kind: 'indicator-edit', payload, source: src as typeof source }, st);
const full = { changes: { direction: flip }, points: [{ year: last.year, value: last.value + 1 }], removeYears: [first.year] };
check('a pending edit changes nothing', [get([edit('pending', full)])?.direction, get([edit('pending', full)])?.series.length], [ind.direction, ind.series.length]);
const after = get([edit('published', full)])!;
check('a published edit changes what it names', [after.direction, after.series.at(-1)!.value, after.series.some((p) => p.year === first.year), after.name], [flip, last.value + 1, false, ind.name]);
check('a new number needs a source, a new direction does not', [needsSource(edit('pending', full), file.indicators), needsSource(edit('pending', { ...full, points: [], removeYears: [] }), file.indicators)], [true, false]);
check('an edit without a change is refused', errors(edit('pending', { changes: {}, points: [], removeYears: [] })), ['no-change']);
check('all values cannot be taken out by an edit', errors(edit('pending', { changes: {}, points: [], removeYears: ind.series.map((p) => p.year) })), ['few-values']);
check('only changed fields are stored', metaChanges(ind, { ...metaOf(ind), name: ' A new name ' }), { name: 'A new name' });

// Editing and deleting a benchmark
const bmEdit = (st: SubmissionStatus, change: object, src: object = none) => sub({ kind: 'benchmark-edit', payload: { benchmarkId: bm.id, benchmark: { ...benchmarkInputOf(bm), ...change } }, source: src as typeof source }, st);
const at = (subs: Submission[]) => get(subs)?.benchmarks.find((b) => b.id === bm.id);
check('a pending benchmark edit changes nothing', [at([bmEdit('pending', { value: 1 })])?.value, at([bmEdit('pending', { value: 1 })])?.request?.op], [bm.value, 'edit']);
const changed = at([bmEdit('published', { value: bm.value + 1 }, source)])!;
check('a new value drops the range of the old one and takes the new source', [changed.value, changed.low, changed.n, changed.sourceUrl], [bm.value + 1, undefined, undefined, source.url]);
const worded = at([bmEdit('published', { label: 'New label' })])!;
check('a new label keeps range and source', [worded.label, worded.low, worded.source], ['New label', bm.low, bm.source]);
check('a benchmark edit without a change is refused', errors(bmEdit('pending', {})), ['no-change']);
const bmDel = (st: SubmissionStatus) => sub({ kind: 'benchmark-delete', payload: { benchmarkId: bm.id, name: bm.label } }, st);
check('a benchmark is deleted only once published', [!!at([bmDel('pending')]), at([bmDel('published')])], [true, undefined]);
check('several benchmarks in one submission', get([sub({ kind: 'benchmark', source, payload: { benchmark: benchmarkInputOf(bm), more: [benchmarkInputOf(bm)] } }, 'published')])!.benchmarks.length, ind.benchmarks.length + 2);

// The table and open requests
for (const s of [del('pending'), edit('pending', full), bmEdit('pending', { value: 1 }), bmDel('pending'), sub({ kind: 'values', payload: { points: [] } }, 'pending')]) {
  const row = toStored(s.kind, s.payload);
  check(`${s.kind} fits the table and reads back the same`, [['indicator', 'values', 'benchmark'].includes(row.kind), fromStored(row.kind, row.payload)], [true, { kind: s.kind, payload: s.payload }]);
}
check('one open request per record', [!!openRequest([del('pending')], ind.id), !!openRequest([del('published')], ind.id), !!openRequest([bmDel('pending')], ind.id, bm.id), !!openRequest([bmDel('pending')], ind.id)], [true, false, true, false]);
check('the built data are never changed', JSON.stringify(file) === before, true);

// Medians from the Scenarios data
const ds = parseDataset(JSON.parse(readFileSync('public/data/scenario-pathways/pathways.json', 'utf8')));
const net = PATHWAY_VARIABLES[0];
const all = pathwaySeries(ds, 'all', net);
check('the median over all pathways is the median of M·55', statsFor(all, 2040)!.median, median(ds.pathways.filter((p) => net.years.every((y) => netGhgValue(p, y) != null)).map((p) => netGhgValue(p, 2040)!)));
const sets = SCENARIO_SETS.map((x) => pathwaySeries(ds, x.id, net).length);
check('every set holds pathways, and none more than all pathways', sets.every((n) => n > 0 && n <= all.length), true);
check('every sector offers its emissions', SECTORS.every((x) => PATHWAY_VARIABLES.some((v) => v.id === `${x.key}:emissions` && pathwaySeries(ds, DEFAULT_SET, v).length > 0)), true);
// Every set and every sector against M·55's own calculation, including the 5–95 % range.
let differ = 0;
for (const p of PRESETS) {
  const screened = screenAll(ds, presetSettings(ADVICE_SETTINGS, p));
  const pass = ds.pathways.filter((_, i) => screened[i].stage === 4);
  for (const x of SECTORS) {
    const theirs = bandStats(sectorMatrix(pass, x.value));
    const ours = pathwaySeries(ds, p.key, PATHWAY_VARIABLES.find((v) => v.id === `${x.key}:emissions`)!);
    if (ours.length !== theirs.n) { differ++; continue; }
    if (!ours.length) continue;
    [2020, 2030, 2040, 2050].forEach((y, j) => {
      const m = statsFor(ours, y)!;
      if (m.median !== theirs.q[50][j] || m.p5 !== theirs.q[5][j] || m.p95 !== theirs.q[95][j]) differ++;
    });
  }
}
check('medians and ranges equal those of M·55 for every set and sector', differ, 0);
const empty = PATHWAY_VARIABLES.filter((v) => !pathwaySeries(ds, DEFAULT_SET, v).length).map((v) => v.id);
console.log(`Default set: ${DEFAULT_SET}. Pathways per set: ${SCENARIO_SETS.map((x, i) => `${x.id} ${sets[i]}`).join(', ')}. Variables without a pathway in the default set: ${empty.join(', ') || 'none'}.`);

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
