/**
 * Checks for the changes of the team (src/lib/indicator-database/submissions.ts:
 * edits, deletions, validation marks, project databases), for values calculated
 * from raw data (derive.ts), and for the medians that the Benchmarks page takes
 * from the Scenarios data (scenario-source.ts).
 *
 * Run from the repository root:  npx tsx scripts/indicator-database/check_submissions.ts
 * Exits with code 1 when a case fails.
 *
 * AI-compiled — pending Secretariat verification.
 */
import { readFileSync } from 'node:fs';
import type { DbIndicator, IndicatorDatabaseFile } from '../../src/lib/indicator-database/types';
import {
  GENERAL, PROJECTS, applySubmissions, benchmarkInputOf, fromStored, metaChanges, metaOf, needsSource, projectOf, scopeTo, slugId, toStored, validateSubmission, versionOf,
  type Submission, type SubmissionInput, type SubmissionStatus,
} from '../../src/lib/indicator-database/submissions';
import { derive } from '../../src/lib/indicator-database/derive';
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
const get = (subs: Submission[], id = ind.id) => applySubmissions(file, subs).indicators.find((d) => d.id === id);
const errors = (s: Submission, all = file.indicators) => validateSubmission(s, all).filter((i) => i.level === 'error').map((i) => i.code);

// Deleting an indicator
const del = (st: SubmissionStatus) => sub({ kind: 'indicator-delete', payload: { name: ind.name } }, st);
check('a deletion takes effect at once, also one from the time of the review step', [get([del('published')]), get([del('pending')])], [undefined, undefined]);
check('an undone or rejected deletion changes nothing', [!!get([del('withdrawn')]), !!get([del('rejected')])], [true, true]);
check('a deletion needs no source', [needsSource(del('published'), file.indicators), errors(del('published'))], [false, []]);
check('a deletion needs a reason', errors({ ...del('published'), reason: '' }), ['reason']);

// Editing an indicator
const last = ind.series.at(-1)!, first = ind.series[0];
const flip = ind.direction === 'down' ? 'up' : 'down';
const edit = (st: SubmissionStatus, payload: object, src: object = none) => sub({ kind: 'indicator-edit', payload, source: src as typeof source }, st);
const full = { changes: { direction: flip }, points: [{ year: last.year, value: last.value + 1 }], removeYears: [first.year] };
const after = get([edit('published', full)])!;
check('an edit changes what it names', [after.direction, after.series.at(-1)!.value, after.series.some((p) => p.year === first.year), after.name], [flip, last.value + 1, false, ind.name]);
check('an undone edit changes nothing', get([edit('withdrawn', full)])?.direction, ind.direction);
check('a new number needs a source, a new direction does not', [needsSource(edit('published', full), file.indicators), needsSource(edit('published', { ...full, points: [], removeYears: [] }), file.indicators)], [true, false]);
check('an edit without a change is refused', errors(edit('published', { changes: {}, points: [], removeYears: [] })), ['no-change']);
check('all values cannot be taken out by an edit', errors(edit('published', { changes: {}, points: [], removeYears: ind.series.map((p) => p.year) })), ['few-values']);
check('only changed fields are stored', metaChanges(ind, { ...metaOf(ind), name: ' A new name ' }), { name: 'A new name' });
const vals = sub({ kind: 'values', source, reason: '', payload: { points: [{ year: last.year + 1, value: last.value }] } } as never, 'published');
check('an addition needs no reason', errors(vals), []);

// Editing and deleting a benchmark
const bmEdit = (st: SubmissionStatus, change: object, src: object = none) => sub({ kind: 'benchmark-edit', payload: { benchmarkId: bm.id, benchmark: { ...benchmarkInputOf(bm), ...change } }, source: src as typeof source }, st);
const at = (subs: Submission[]) => get(subs)?.benchmarks.find((b) => b.id === bm.id);
const changed = at([bmEdit('published', { value: bm.value + 1 }, source)])!;
check('a new value drops the range of the old one and takes the new source', [changed.value, changed.low, changed.n, changed.sourceUrl], [bm.value + 1, undefined, undefined, source.url]);
const worded = at([bmEdit('published', { label: 'New label' })])!;
check('a new label keeps range and source', [worded.label, worded.low, worded.source], ['New label', bm.low, bm.source]);
check('a benchmark edit without a change is refused', errors(bmEdit('published', {})), ['no-change']);
const bmDel = (st: SubmissionStatus) => sub({ kind: 'benchmark-delete', payload: { benchmarkId: bm.id, name: bm.label } }, st);
check('a benchmark is deleted, and comes back when that is undone', [at([bmDel('published')]), !!at([bmDel('withdrawn')])], [undefined, true]);
check('several benchmarks in one change', get([sub({ kind: 'benchmark', source, payload: { benchmark: benchmarkInputOf(bm), more: [benchmarkInputOf(bm)] } }, 'published')])!.benchmarks.length, ind.benchmarks.length + 2);

// Validation belongs to one version of the data
const tick = (d: DbIndicator, valid = true) => sub({ kind: 'indicator-validate', payload: { valid, version: versionOf(d) } }, 'published');
const vOf = (subs: Submission[]) => get(subs)?.validation?.by;
check('built data start as not validated', [ind.validation, get([vals])?.validation], [undefined, undefined]);
check('a tick validates', vOf([tick(ind)]), 'Anna');
check('a tick can be removed', vOf([tick(ind), tick(ind, false)]), undefined);
const ticked = tick(ind);
check('the tick lapses with every kind of change', [vals, edit('published', full), bmEdit('published', { value: 1 }, source), bmEdit('published', { defaultOn: !bm.defaultOn }), bmDel('published')].map((x) => vOf([ticked, { ...x, createdAt: '2026-12-23T00:00:00Z' }])), [undefined, undefined, undefined, undefined, undefined]);
check('the tick is back when the change is undone', vOf([ticked, { ...vals, status: 'withdrawn' }]), 'Anna');
check('a tick for the new version holds', vOf([{ ...vals, createdAt: '2026-01-01T00:00:00Z' }, tick(get([vals])!)]), 'Anna');
check('a tick for data that have changed is refused', errors(tick(get([vals])!)), ['stale']);
check('a tick for the data as they are is accepted, without reason or source', errors({ ...tick(ind), reason: '' }), []);
check('every built indicator has its own version', new Set(file.indicators.map(versionOf)).size, file.indicators.length);

// Values calculated from raw data
const col = (label: string, ...v: [number, number][]) => ({ label, unit: 'TWh', points: v.map(([year, value]) => ({ year, value })) });
const A = col('Part', [2020, 10], [2021, 12], [2022, 15]), B = col('Total', [2020, 40], [2021, 0], [2022, 50], [2023, 60]);
const calc = (formula: string, columns = [A, B]) => { const r = derive({ formula, columns }); return r.error ?? r.points.map((p) => p.value); };
check('a share in %', derive({ formula: 'A / B * 100', columns: [A, B] }), {
  points: [{ year: 2020, value: 25 }, { year: 2022, value: 30 }],
  left: [{ year: 2021, why: 'the result is not a number (for example a division by zero)' }, { year: 2023, why: 'A has no value' }],
});
check('the signs of a keyboard and of a page', [calc('A × 2'), calc('= A ÷ 2'), calc('A − 1')], [[20, 24, 30], [5, 6, 7.5], [9, 11, 14]]);
check('order of operations and brackets', [calc('A + 2 * 3', [A]), calc('(A + 2) * 3', [A]), calc('A ^ 2', [A])], [[16, 18, 21], [36, 42, 51], [100, 144, 225]]);
check('the year before, and a fixed year', [calc('A - PREV(A)', [A]), calc('A / AT(A, 2020) * 100', [A])], [[2, 3], [100, 120, 150]]);
check('functions', [calc('ROUND(A / 7, 1)', [A]), calc('MAX(A, 12)', [A]), calc('ABS(0 - A)', [A])], [[1.4, 1.7, 2.1], [12, 12, 15], [10, 12, 15]]);
check('a missing value is never passed over', calc('MAX(A, B)'), [40, 12, 50]);
check('no rounding dust', calc('A * 0.1 + 0.2', [col('x', [2020, 1])]), [0.3]);
check('what is wrong is said', ['', 'A +', 'C * 2', 'Total * 2', 'SUM(A, B)', 'PREV(2)', '2 * 3', 'A * 0,5', 'SUMIF(A)'].map((f) => typeof calc(f) === 'string'), Array(9).fill(true));
const der = { formula: 'A / B * 100', columns: [A, B] };
const withDer = (points: object[], derivation: object = der) => sub({ kind: 'values', source, payload: { points, derivation } }, 'published');
check('the values must be those of the formula', [errors(withDer([{ year: 2020, value: 25 }])), errors(withDer([{ year: 2020, value: 26 }])), errors(withDer([{ year: 2021, value: 1 }]))], [[], ['derivation-mismatch'], ['derivation-mismatch']]);
check('columns need a name', errors(withDer([{ year: 2020, value: 25 }], { ...der, columns: [A, { ...B, label: '' }] })), ['raw-label']);
check('the calculation is on the indicator, and can be taken off again', [get([withDer([{ year: 2020, value: 25 }])])?.derivation, get([withDer([{ year: 2020, value: 25 }]), edit('published', { changes: {}, points: [], removeYears: [], derivation: null })])?.derivation], [der, undefined]);
check('another formula lapses the validation', versionOf({ ...ind, derivation: der }) === versionOf(ind), false);
const shuffled = { columns: der.columns.map((c) => ({ points: c.points, unit: c.unit, label: c.label })), formula: der.formula };
check('the order of the keys in the database does not', versionOf({ ...ind, derivation: shuffled }) === versionOf({ ...ind, derivation: der }), true);

// Project databases
const P = PROJECTS[0].id;
const proj = (kind: 'project-pick' | 'project-name', payload: object) => ({ ...sub({ kind, payload }, 'published'), indicatorId: P } as Submission);
const names = (subs: Submission[], db: string) => { const f = applySubmissions(file, subs); return scopeTo(f, db).indicators.map((d) => d.id); };
const two = file.indicators.slice(0, 2).map((d) => d.id);
check('a project starts empty; the general database holds everything', [names([], P), names([], GENERAL).length], [[], file.indicators.length]);
check('picked indicators appear in the project and stay in the general database', [names([proj('project-pick', { add: two, remove: [] })], P), names([proj('project-pick', { add: two, remove: [] })], GENERAL).length], [two, file.indicators.length]);
check('taking one out leaves the other', names([proj('project-pick', { add: two, remove: [] }), proj('project-pick', { add: [], remove: [two[0]] })], P), [two[1]]);
const own = { ...sub({ kind: 'indicator', source, payload: { meta: { ...metaOf(ind), name: 'Only here' }, points: [{ year: 2020, value: 1 }, { year: 2021, value: 2 }], benchmarks: [], home: P } }, 'published'), indicatorId: slugId('Only here') } as Submission;
check('an indicator made in a project is only there', [errors(own), names([own], P), names([own], GENERAL).length], [[], [slugId('Only here')], file.indicators.length]);
check('a project has a name', [projectOf(file, P)?.name, projectOf(applySubmissions(file, [proj('project-name', { name: 'Report 2027' })]), P)?.name, errors(proj('project-name', { name: ' ' }))], ['New project', 'Report 2027', ['project']]);
check('only general indicators can be picked', [errors(proj('project-pick', { add: two, remove: [] })), errors(proj('project-pick', { add: ['nonsense'], remove: [] }))], [[], ['project']]);

// The table of migration 092
for (const s of [del('published'), edit('published', full), bmEdit('published', { value: 1 }), bmDel('published'), tick(ind), proj('project-pick', { add: two, remove: [] }), proj('project-name', { name: 'x' }), sub({ kind: 'values', payload: { points: [] } }, 'published')]) {
  const row = toStored(s.kind, s.payload);
  check(`${s.kind} fits the table and reads back the same`, [['indicator', 'values', 'benchmark'].includes(row.kind), fromStored(row.kind, row.payload)], [true, { kind: s.kind, payload: s.payload }]);
}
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
