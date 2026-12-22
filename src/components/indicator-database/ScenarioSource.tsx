/**
 * M · 57 — scenarios as benchmarks: the pathways, their median, and the way
 * into a benchmark.
 *
 * Two sources, one chooser:
 *   • the Scenarios data (M·55): a sector, a variable, a scenario set;
 *   • a table of scenarios pasted from Excel or read from a file.
 * Either way the reader sees every pathway as a line, the median of the set,
 * and picks the median or one pathway for the years wanted.
 *
 * Used on the "Benchmarks" page and in the forms that add benchmarks.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useEffect, useId, useMemo, useState, type PointerEvent } from 'react';
import Skeleton from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import { parseDataset, type Dataset, type RawDataset } from '@/lib/scenario-pathways/model';
import { readScenarioTable, type ScenarioTable } from '@/lib/indicator-database/paste';
import {
  DEFAULT_SET, EMBARGO_NOTE, PATHWAYS_URL, PATHWAY_SECTORS, PATHWAY_VARIABLES, SCENARIO_SETS, pathwaySeries, statsFor,
  type ScenarioSeries,
} from '@/lib/indicator-database/scenario-source';
import { today, type BenchmarkInput, type SourceRef } from '@/lib/indicator-database/submissions';
import { useCategoryColour, usePalette } from './charts';
import { btnPrimary, btnSecondary, ink, input, link, muted, picked, unpicked } from './styles';

/** Benchmarks made from a scenario, with their source where it is known. */
export interface PickedBenchmarks {
  rows: BenchmarkInput[];
  source?: SourceRef;
}

const fmt = (v: number) => {
  const a = Math.abs(v);
  return v.toLocaleString('en-GB', { maximumFractionDigits: a >= 100 ? 0 : a >= 1 ? 1 : 3 }).replace('-', '−');
};
const tidy = (v: number) => Number(v.toPrecision(6));
const USUAL = [2030, 2040, 2050];
const s = (n: number) => (n === 1 ? '' : 's');

/** Round axis steps: 1, 2, 2.5 or 5 times a power of ten. */
export function axis(lo: number, hi: number): number[] {
  const raw = (hi - lo || Math.abs(hi) || 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((t) => t >= raw)!;
  const a = Math.floor(lo / step) * step;
  return Array.from({ length: Math.round((Math.ceil(hi / step) * step - a) / step) + 1 }, (_, i) => a + i * step);
}

/**
 * Every pathway as a thin line and the median on top. Pointing at a line names
 * it and shows its values; a click chooses it. The table beside the chart holds
 * the same numbers and works with the keyboard.
 */
function PathwayChart({ series, years, unit, chosen, onChoose }: { series: ScenarioSeries[]; years: number[]; unit: string; chosen: ScenarioSeries | null; onChoose: (id: string) => void }) {
  const cat = useCategoryColour();
  const { muted: grey } = usePalette();
  // The median is thicker and the chosen pathway dashed, so colour is never the only difference.
  const C = { line: grey, median: cat.scenario, chosen: cat.point };
  const [hover, setHover] = useState<ScenarioSeries | null>(null);
  const W = 680, H = 270, M = { l: 58, r: 14, t: 12, b: 26 };
  const all = series.flatMap((p) => years.map((y) => p.values[y])).filter((v) => Number.isFinite(v));
  if (!all.length) return null;
  const ticks = axis(all.reduce((a, b) => Math.min(a, b)), all.reduce((a, b) => Math.max(a, b)));
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const x0 = years[0], x1 = years[years.length - 1];
  const X = (y: number) => (x1 === x0 ? (M.l + W - M.r) / 2 : M.l + ((y - x0) / (x1 - x0)) * (W - M.l - M.r));
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo || 1)) * (H - M.t - M.b);
  const path = (v: Record<number, number>) => years.filter((y) => Number.isFinite(v[y])).map((y, i) => `${i ? 'L' : 'M'}${X(y).toFixed(1)},${Y(v[y]).toFixed(1)}`).join('');
  const med = Object.fromEntries(years.map((y) => [y, statsFor(series, y)?.median ?? NaN]));
  // Many lines need to be fainter than a few, or they turn into one grey area.
  const faint = series.length > 200 ? 0.12 : series.length > 40 ? 0.3 : 0.55;
  const at = (v: Record<number, number>, x: number) => {
    const i = Math.max(1, years.findIndex((y) => y >= x));
    const a = years[i - 1], b = years[i] ?? a;
    return b === a ? v[a] : v[a] + ((x - a) / (b - a)) * (v[b] - v[a]);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W, py = ((e.clientY - box.top) / box.height) * H;
    const year = Math.min(x1, Math.max(x0, x0 + ((px - M.l) / (W - M.l - M.r)) * (x1 - x0)));
    let best: ScenarioSeries | null = null, d = 14; // within 14 units of a line
    for (const p of series) {
      const gap = Math.abs(Y(at(p.values, year)) - py);
      if (gap < d) { d = gap; best = p; }
    }
    setHover(best);
  };
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)} onClick={() => { if (hover) onChoose(hover.id); }}
        className={`h-auto w-full text-tertiary dark:text-[var(--mh-muted)] ${hover ? 'cursor-pointer' : ''}`} role="img" aria-label={`${series.length} pathways and their median, ${x0} to ${x1}, in ${unit}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={Y(t)} y2={Y(t)} stroke="currentColor" strokeOpacity={t === 0 ? 0.55 : 0.18} />
            <text x={M.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">{fmt(t)}</text>
          </g>
        ))}
        {years.map((y) => <text key={y} x={X(y)} y={H - 7} textAnchor={x1 === x0 ? 'middle' : y === x0 ? 'start' : y === x1 ? 'end' : 'middle'} fontSize="11" fill="currentColor">{y}</text>)}
        {x1 === x0
          ? series.map((p) => <circle key={p.id} cx={X(x0)} cy={Y(p.values[x0])} r={3} fill={C.line} fillOpacity={faint} />)
          : <path d={series.map((p) => path(p.values)).join('')} fill="none" stroke={C.line} strokeWidth={1} strokeOpacity={faint} />}
        <path d={path(med)} fill="none" stroke={C.median} strokeWidth={3} />
        {years.filter((y) => Number.isFinite(med[y])).map((y) => <circle key={y} cx={X(y)} cy={Y(med[y])} r={4} fill={C.median} stroke="var(--mh-card)" />)}
        {hover && hover !== chosen && <path d={path(hover.values)} fill="none" stroke="currentColor" strokeWidth={2} />}
        {hover && x1 === x0 && <circle cx={X(x0)} cy={Y(hover.values[x0])} r={5} fill="none" stroke="currentColor" strokeWidth={2} />}
        {chosen && <path d={path(chosen.values)} fill="none" stroke={C.chosen} strokeWidth={2.4} strokeDasharray="6 3" />}
        {chosen && years.filter((y) => Number.isFinite(chosen.values[y])).map((y) => <circle key={y} cx={X(y)} cy={Y(chosen.values[y])} r={3.6} fill={C.chosen} />)}
      </svg>
      <figcaption className={`mt-1 flex flex-wrap gap-x-4 gap-y-1 ${muted}`}>
        <span><span className="mr-1 inline-block h-px w-4 align-middle" style={{ background: C.line }} />{series.length.toLocaleString('en-GB')} pathway{s(series.length)}</span>
        <span><span className="mr-1 inline-block h-[3px] w-4 align-middle" style={{ background: C.median }} />Median</span>
        {chosen && <span><span className="mr-1 inline-block w-4 border-t-2 border-dashed align-middle" style={{ borderColor: C.chosen }} />{chosen.name}</span>}
        <span>Unit: {unit || 'not given'}</span>
      </figcaption>
      <p className={`mt-1 min-h-[38px] ${muted}`}>
        {hover
          ? <><b className={ink}>{hover.name}</b> {hover.origin} · {years.filter((y) => Number.isFinite(hover.values[y])).filter((y, _, l) => l.length < 5 || USUAL.includes(y)).map((y) => `${y}: ${fmt(hover.values[y])}`).join(' · ')}</>
          : 'Point at a line to see which pathway it is. Click to choose it.'}
      </p>
    </figure>
  );
}

const SHOWN = 8;

/** The chart, the median per year, the list of pathways, and the button that turns the choice into benchmarks. */
function SeriesChooser({ series, years, unit, targetUnit, what, setText, origin, sourceFor, onUse, useLabel }: {
  series: ScenarioSeries[]; years: number[]; unit: string;
  /** Unit of the indicator the benchmarks are for, when that is already known. */
  targetUnit?: string;
  /** What the numbers are, e.g. "Energy supply, emissions". */
  what: string;
  /** Which set the median is taken over. */
  setText: string;
  /** Where the numbers were taken from, for the description. */
  origin: string;
  sourceFor?: (locator: string) => SourceRef;
  onUse: (x: PickedBenchmarks) => void;
  useLabel: string;
}) {
  const [choice, setChoice] = useState('median');
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);
  const [off, setOff] = useState<number[]>([]);
  const group = useId();
  const chosen = series.find((p) => p.id === choice) ?? null;
  const later = years.filter((y) => USUAL.includes(y));
  const offered = later.length ? later : years;
  const has = (y: number) => (chosen ? Number.isFinite(chosen.values[y]) : statsFor(series, y) != null);
  const use = offered.filter((y) => !off.includes(y) && has(y));
  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return series.filter((p) => words.every((w) => `${p.name} ${p.origin}`.toLowerCase().includes(w)));
  }, [series, q]);
  // The chosen pathway stays in sight while the list is searched or shortened.
  const list = all ? hits.slice(0, 200) : hits.slice(0, SHOWN);
  const rows = chosen && !list.includes(chosen) ? [chosen, ...list] : list;
  const embargo = chosen ? chosen.embargo : series.some((p) => p.embargo);
  const plain = (u: string) => u.normalize('NFKC').replace(/\s+/g, '').toLowerCase(); // “CO₂” and “CO2” are the same
  const sameUnit = !targetUnit || !unit || plain(targetUnit) === plain(unit);

  const take = () => {
    const tail = `${origin}${embargo ? ` ${EMBARGO_NOTE}` : ''}`;
    onUse({
      rows: use.map((year): BenchmarkInput => {
        if (chosen) return { year, value: tidy(chosen.values[year]), label: chosen.name.slice(0, 80), kind: 'scenario-pathway', description: `${what}${unit ? ` in ${unit}` : ''}, pathway “${chosen.name}”${chosen.origin ? ` (${chosen.origin})` : ''}. ${tail}`, defaultOn: false };
        const st = statsFor(series, year)!;
        return { year, value: tidy(st.median), label: `Median of ${st.n} pathways`, kind: 'scenario-median', description: `${what}${unit ? ` in ${unit}` : ''}, median of ${st.n} pathways (5–95 % range: ${fmt(st.p5)} to ${fmt(st.p95)}). ${setText} ${tail}`, defaultOn: true };
      }),
      source: sourceFor?.(chosen ? `${what}; pathway “${chosen.name}”` : `${what}; median. ${setText.replace(/\.$/, '')}`),
    });
  };
  const num = 'px-2.5 py-1.5 text-right font-mono tabular-nums';
  const head = `px-2.5 py-1.5 text-right text-[11px] font-bold uppercase tracking-[0.06em] ${ink}`;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0"><PathwayChart series={series} years={years} unit={unit} chosen={chosen} onChoose={setChoice} /></div>
      <div className="min-w-0 space-y-3">
        <div className="relative max-h-[420px] overflow-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
          <table className="w-full min-w-[420px] text-[12.5px]">
            <caption className="sr-only">Median and single pathways, in {unit}. Choose one to use as a benchmark.</caption>
            <thead className="sticky top-0 bg-grey-100 dark:bg-[var(--mh-bg)]">
              <tr>
                <th scope="col" className={`${head} !text-left`}>Choose</th>
                {offered.map((y) => <th key={y} scope="col" className={head}>{y}</th>)}
              </tr>
            </thead>
            <tbody className={ink}>
              <tr className="border-t border-grey-200 bg-secondary/5 dark:border-[var(--mh-border)]">
                <td className="px-2.5 py-1.5">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input type="radio" name={group} className="mh-focus mt-0.5" checked={!chosen} onChange={() => setChoice('median')} />
                    <span><b>Median</b> <span className={muted}>of {series.length.toLocaleString('en-GB')} pathway{s(series.length)}</span></span>
                  </label>
                </td>
                {offered.map((y) => {
                  const st = statsFor(series, y);
                  return (
                    <td key={y} className={num}>
                      <b>{st ? fmt(st.median) : '–'}</b>
                      {st && st.n > 1 && <span className={`block text-[11px] ${muted}`}>{fmt(st.p5)} to {fmt(st.p95)}</span>}
                    </td>
                  );
                })}
              </tr>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                  <td className="px-2.5 py-1.5">
                    <label className="flex cursor-pointer items-start gap-2">
                      <input type="radio" name={group} className="mh-focus mt-0.5" checked={choice === p.id} onChange={() => setChoice(p.id)} />
                      <span className="min-w-0 break-words">{p.name} {p.origin && <span className={`text-[11px] ${muted}`}>{p.origin}</span>}</span>
                    </label>
                  </td>
                  {offered.map((y) => <td key={y} className={num}>{Number.isFinite(p.values[y]) ? fmt(p.values[y]) : '–'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${muted}`}>
          {series.length > SHOWN && <input className={`${input} !w-56 !py-1.5`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a pathway" aria-label="Find a pathway by model, scenario or source" />}
          <span>{q && !hits.length ? 'No pathway matches.' : hits.length > list.length ? `${list.length} of ${hits.length.toLocaleString('en-GB')} pathways listed.` : ''}</span>
          {hits.length > SHOWN && <button type="button" className={`${link} font-normal`} onClick={() => setAll(!all)}>{all ? 'Show fewer' : hits.length > 200 ? 'Show the first 200' : 'Show all'}</button>}
          <span>Small numbers under the median: the range of 5–95 % of the pathways.</span>
        </div>
        {!sameUnit && (
          <p className={`rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${ink}`}>
            These numbers are in <b>{unit}</b>, but the indicator is measured in <b>{targetUnit}</b>. They are not converted.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {offered.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Years to use">
              {offered.map((y) => (
                <button key={y} type="button" aria-pressed={use.includes(y)} disabled={!has(y)} onClick={() => setOff(off.includes(y) ? off.filter((x) => x !== y) : [...off, y])}
                  className={`mh-focus rounded-md border px-2.5 py-1.5 font-mono text-[12.5px] font-semibold tabular-nums disabled:opacity-40 ${use.includes(y) ? picked : unpicked}`}>{y}</button>
              ))}
            </div>
          )}
          <button type="button" className={btnPrimary} disabled={!use.length} onClick={take}>{useLabel}</button>
        </div>
      </div>
    </div>
  );
}

// ── from the Scenarios data (M·55) ───────────────────────────────────────

type Load = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; ds: Dataset };

function usePathways(): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let gone = false;
    setLoad({ state: 'loading' });
    (async () => {
      try {
        const res = await fetch(PATHWAYS_URL, { credentials: 'same-origin' });
        if (!res.ok) throw new Error(`The server answered with code ${res.status}.`);
        const ds = parseDataset((await res.json()) as RawDataset);
        // An answer without pathways must not look like "no pathway matches".
        if (!ds.pathways.length) throw new Error('The file holds no pathways.');
        if (!gone) setLoad({ state: 'ready', ds });
      } catch (e) {
        if (!gone) setLoad({ state: 'error', message: (e as Error).message });
      }
    })();
    return () => { gone = true; };
  }, [nonce]);
  return [load, () => setNonce((n) => n + 1)];
}

const labelCls = `mb-1 block text-[12.5px] font-semibold ${ink}`;

function FromScenarios({ targetUnit, onUse, useLabel }: { targetUnit?: string; onUse: (x: PickedBenchmarks) => void; useLabel: string }) {
  const [load, retry] = usePathways();
  const [sector, setSector] = useState(PATHWAY_SECTORS[0]);
  const [varId, setVarId] = useState(PATHWAY_VARIABLES[0].id);
  const [setId, setSetId] = useState(DEFAULT_SET);
  const v = PATHWAY_VARIABLES.find((x) => x.id === varId)!;
  const ds = load.state === 'ready' ? load.ds : null;
  const series = useMemo(() => (ds ? pathwaySeries(ds, setId, v) : []), [ds, setId, v]);
  const set = SCENARIO_SETS.find((x) => x.id === setId)!;
  const pickSector = (x: string) => {
    setSector(x);
    setVarId(PATHWAY_VARIABLES.find((y) => y.sector === x)!.id); // the emissions come first in every sector
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sector">
        {PATHWAY_SECTORS.map((x) => (
          <button key={x} type="button" aria-pressed={x === sector} onClick={() => pickSector(x)} className={`mh-focus rounded-full border px-3 py-1.5 text-[12.5px] font-semibold ${x === sector ? picked : unpicked}`}>{x}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className={labelCls}>Variable</span>
          <select className={input} value={varId} onChange={(e) => setVarId(e.target.value)}>
            {PATHWAY_VARIABLES.filter((x) => x.sector === sector).map((x) => <option key={x.id} value={x.id}>{x.label} ({x.unit})</option>)}
          </select>
        </label>
        <label>
          <span className={labelCls}>Scenario set</span>
          <select className={input} value={setId} onChange={(e) => setSetId(e.target.value)}>
            {SCENARIO_SETS.map((x) => <option key={x.id} value={x.id}>{x.label}{x.id === DEFAULT_SET ? ' (2040 advice)' : ''}</option>)}
          </select>
        </label>
      </div>
      {v.detail && <p className={muted}>What is counted: {v.detail}.</p>}
      {load.state === 'loading' && <Skeleton.Block />}
      {load.state === 'error' && <ErrorState title="The scenarios could not be loaded" body={load.message} primaryAction={{ label: 'Try again', onClick: retry }} />}
      {ds && (series.length ? (
        <SeriesChooser
          key={`${varId}|${setId}`} series={series} years={[...v.years]} unit={v.unit} targetUnit={targetUnit}
          what={`${v.sector}, ${v.label.charAt(0).toLowerCase()}${v.label.slice(1)}${v.detail ? ` (${v.detail})` : ''}`}
          setText={`Set: ${set.label}${setId === 'all' ? '' : ', screened as for the 2040 advice'}.`}
          origin="From the MethodHub Scenarios page."
          sourceFor={(locator) => ({ producer: 'EEA, for the ESABCC Secretariat', title: `${ds.meta.title} (${ds.meta.source})`, url: `${window.location.origin}/scenario-pathways`, locator, accessed: today() })}
          onUse={onUse} useLabel={useLabel}
        />
      ) : <EmptyState title="No pathway of this set reports this variable" body="Choose another variable or another scenario set." />)}
    </div>
  );
}

// ── from a pasted table or a file ────────────────────────────────────────

/** The first sheet of a workbook that holds a table of scenarios, or why there is none. */
async function readWorkbook(file: File): Promise<{ table: ScenarioTable; sheet: string } | { error: string }> {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  let why = 'The workbook has no sheets.';
  for (const ws of wb.worksheets) {
    const lines: string[] = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      for (let c = 1; c <= ws.columnCount; c++) {
        let v: unknown = row.getCell(c).value;
        if (v && typeof v === 'object' && 'result' in v) v = (v as { result: unknown }).result; // a formula: its last result
        if (v && typeof v === 'object' && 'richText' in v) v = (v as { richText: { text: string }[] }).richText.map((t) => t.text).join('');
        if (v && typeof v === 'object' && 'text' in v) v = (v as { text: unknown }).text; // a link
        cells.push(v == null || typeof v === 'object' ? '' : String(v).replace(/[\t\n\r]+/g, ' '));
      }
      lines.push(cells.join('\t'));
    });
    const r = readScenarioTable(lines.join('\n'));
    if (!('error' in r)) return { table: r, sheet: ws.name };
    why = r.error;
  }
  return { error: wb.worksheets.length > 1 ? `None of the ${wb.worksheets.length} sheets holds a table of scenarios. ${why}` : why };
}

const EXAMPLE = [['Model', 'Scenario', 'Variable', 'Unit', '2030', '2040', '2050'], ['Model A', 'Scenario 1', 'Emissions', 'Mt CO₂e', '…', '…', '…'], ['Model B', 'Scenario 2', 'Emissions', 'Mt CO₂e', '…', '…', '…']];

function FromTable({ targetUnit, onUse, useLabel }: { targetUnit?: string; onUse: (x: PickedBenchmarks) => void; useLabel: string }) {
  const [text, setText] = useState('');
  const [got, setGot] = useState<{ table: ScenarioTable; from: string } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [group, setGroup] = useState('');
  const take = (r: ScenarioTable | { error: string }, from: string) => {
    setGroup('');
    if ('error' in r) { setGot(null); setError(r.error); } else { setError(''); setGot({ table: r, from }); }
  };
  const onText = (t: string) => {
    setText(t);
    if (t.trim()) take(readScenarioTable(t), 'a table pasted by the author'); else { setGot(null); setError(''); }
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setText('');
    try {
      if (/\.xlsx$/i.test(f.name)) {
        const r = await readWorkbook(f);
        take('error' in r ? r : r.table, 'error' in r ? '' : `the file “${f.name}”, sheet “${r.sheet}”`);
      } else if (/\.(csv|tsv|txt)$/i.test(f.name)) take(readScenarioTable(await f.text()), `the file “${f.name}”`);
      else take({ error: 'This type of file cannot be read. Save it as .xlsx or .csv, or copy the cells and paste them here.' }, '');
    } catch (e) {
      take({ error: `The file could not be read. Copy the cells in Excel and paste them here instead. (${(e as Error).message})` }, '');
    } finally {
      setBusy(false);
    }
  };
  // One table may hold several variables. A median over different variables means nothing, so they are kept apart.
  const groups = useMemo(() => {
    const m = new Map<string, ScenarioTable['scenarios']>();
    for (const x of got?.table.scenarios ?? []) {
      const k = x.fields.filter((f) => /^(variable|region|units?|area|geo|country)$/i.test(f.head.trim())).map((f) => f.text).join(' · ');
      m.set(k, [...(m.get(k) ?? []), x]);
    }
    return m;
  }, [got]);
  const key = groups.has(group) ? group : [...groups.keys()][0] ?? '';
  const inGroup = useMemo(() => groups.get(key) ?? [], [groups, key]);
  const unit = inGroup[0]?.unit ?? '';
  const series = useMemo<ScenarioSeries[]>(() => inGroup.map((x, i) => ({ id: `row-${i}`, name: x.label, origin: '', values: x.values, embargo: false })), [inGroup]);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <label className="block">
            <span className={labelCls}>Paste from Excel</span>
            <textarea className={`${input} h-28 font-mono text-[12px]`} value={text} onChange={(e) => onText(e.target.value)} placeholder="Copy the scenario rows in Excel, with the row of years, click here and press Ctrl+V" />
          </label>
          <label className={`flex flex-wrap items-center gap-2 text-[12.5px] ${ink}`}>
            <span className="font-semibold">or upload a file</span>
            <input type="file" accept=".xlsx,.csv,.tsv,.txt" disabled={busy} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} className="mh-focus max-w-full text-[12.5px] file:mr-2 file:rounded-md file:border file:border-grey-300 file:bg-white file:px-3 file:py-1.5 file:text-[12.5px] file:font-semibold dark:file:bg-[var(--mh-card)] dark:file:text-[var(--mh-fg)]" />
            {busy && <span role="status">Reading the file…</span>}
          </label>
          <p className={muted}>The file is read in your browser and is not stored. Only the benchmarks you submit are sent.</p>
        </div>
        <div className="min-w-0">
          <span className={labelCls}>What the table should look like</span>
          <div className="overflow-x-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
            <table className={`w-full text-[12px] ${ink}`}>
              <caption className="sr-only">Example: one scenario per row, years across the top</caption>
              <tbody>{EXAMPLE.map((r, i) => <tr key={i} className={i ? '' : 'bg-grey-100 font-semibold dark:bg-[var(--mh-bg)]'}>{r.map((c, j) => <td key={j} className="whitespace-nowrap border border-grey-200 px-2 py-1 dark:border-[var(--mh-border)]">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className={`mt-1 ${muted}`}>One scenario per row, the years across the top. Years down the first column work too.</p>
        </div>
      </div>
      {error && <p role="alert" className={`rounded-md border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-3 py-2 text-[12.5px] ${ink}`}><b>Not read.</b> {error}</p>}
      {got && (
        <div className="space-y-3">
          <p role="status" className={`text-[12.5px] ${ink}`}><b>{got.table.scenarios.length} scenario row{s(got.table.scenarios.length)} read.</b> {got.table.notes.join(' ')}</p>
          {groups.size > 1 && (
            <label className="block max-w-xl">
              <span className={labelCls}>The table holds {groups.size} variables. Which one do you want?</span>
              <select className={input} value={key} onChange={(e) => setGroup(e.target.value)}>
                {[...groups].map(([k, list]) => <option key={k} value={k}>{k || 'Rows without a variable'} ({list.length} row{s(list.length)})</option>)}
              </select>
            </label>
          )}
          <SeriesChooser
            key={`${got.from}|${key}`} series={series} years={[...got.table.years].sort((a, b) => a - b)} unit={unit} targetUnit={targetUnit}
            what={key || 'Values of the scenario table'} setText="Set: all rows of the table." origin={`Taken from ${got.from}.`} onUse={onUse} useLabel={useLabel}
          />
        </div>
      )}
    </div>
  );
}

// ── both, behind one switch ──────────────────────────────────────────────

export default function ScenarioSource({ targetUnit, onUse, useLabel }: { targetUnit?: string; onUse: (x: PickedBenchmarks) => void; useLabel: string }) {
  const [from, setFrom] = useState<'scenarios' | 'table'>('scenarios');
  return (
    <div className="space-y-4" data-guide="scenario-source">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Where are the scenarios?">
        {([['scenarios', 'From our Scenarios page'], ['table', 'Paste from Excel or upload a file']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={from === k} onClick={() => setFrom(k)} className={from === k ? btnPrimary : btnSecondary}>{l}</button>
        ))}
      </div>
      {from === 'scenarios' ? <FromScenarios targetUnit={targetUnit} onUse={onUse} useLabel={useLabel} /> : <FromTable targetUnit={targetUnit} onUse={onUse} useLabel={useLabel} />}
    </div>
  );
}
