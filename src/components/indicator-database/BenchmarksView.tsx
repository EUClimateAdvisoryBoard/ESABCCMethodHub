/**
 * M · 57 — the "Benchmarks" page (URL: view=benchmarks).
 *
 * Every benchmark of the database in one place, in three categories:
 * benchmark points, policy targets and scenario data. Each indicator shows its
 * yearly values with its benchmarks in one chart, and every benchmark can be
 * edited or deleted from its row (both go to a reviewer first).
 *
 * Under "Scenario data" the page also shows the pathways of the Scenarios page
 * (M·55) and the median of a set, per sector and variable, and turns them into
 * benchmarks (ScenarioSource.tsx).
 *
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useMemo, useState } from 'react';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState } from '@/components/ui/StateView';
import {
  CATEGORY_LABEL, CATEGORY_OF, KIND_LABEL, SYSTEMS, SYSTEM_BY_ID,
  type Benchmark, type BenchmarkCategory, type DbIndicator, type IndicatorDatabaseFile,
} from '@/lib/indicator-database/types';
import { fmt } from '@/lib/indicator-database/calc';
import { RequestBadge, StatusBadge } from './ContributeView';
import ScenarioSource, { axis, type PickedBenchmarks } from './ScenarioSource';
import { useCategoryColour, usePalette } from './charts';
import { btnPrimary, btnSecondary, card, ink, input, link, muted } from './styles';

const CATS = Object.keys(CATEGORY_LABEL) as BenchmarkCategory[];
const CATEGORY_TEXT: Record<BenchmarkCategory | 'all', string> = {
  all: 'Everything the indicators are compared with. The benchmarks ticked as pre-selected count towards the score.',
  point: 'Single values from reports or industry, or entered by the team.',
  policy: 'Targets set in EU law or policy.',
  scenario: 'Values from modelled scenarios: the median of a set of pathways, or a single pathway.',
};
const PAGE = 10;
const ROWS = 6;

/** A category has its own shape as well as its own colour: diamond, square, circle. */
const shape = (c: BenchmarkCategory, x: number, y: number, r: number) =>
  c === 'point' ? `M${x},${y - r * 1.25}l${r * 1.25},${r * 1.25}l${-r * 1.25},${r * 1.25}l${-r * 1.25},${-r * 1.25}z`
  : c === 'policy' ? `M${x - r},${y - r}h${2 * r}v${2 * r}h${-2 * r}z`
  : `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;

export function CategoryMark({ c }: { c: BenchmarkCategory }) {
  const col = useCategoryColour();
  return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="inline-block shrink-0 align-[-2px]"><path d={shape(c, 7, 7, 4.6)} fill={col[c]} /></svg>;
}

function BenchChart({ ind, list, active, setActive }: { ind: DbIndicator; list: Benchmark[]; active: string; setActive: (id: string) => void }) {
  const col = useCategoryColour();
  const pal = usePalette();
  const W = 460, H = 220, M = { l: 54, r: 14, t: 14, b: 26 };
  const all = [...ind.series, ...list];
  const vs = all.map((p) => p.value), xs = all.map((p) => p.year);
  const min = Math.min(...vs), max = Math.max(...vs);
  const ticks = axis(min > 0 && min < max * 0.5 ? 0 : min, max);
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
  const X = (y: number) => M.l + ((y - x0) / (x1 - x0)) * (W - M.l - M.r);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo || 1)) * (H - M.t - M.b);
  const line = ind.series.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.value).toFixed(1)}`).join('');
  const step = Math.max(5, Math.ceil((x1 - x0) / 5 / 5) * 5);
  const years: number[] = [];
  for (let y = Math.ceil(x0 / step) * step; y <= x1; y += step) years.push(y);
  const on = list.find((b) => b.id === active);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[520px] text-tertiary dark:text-[var(--mh-muted)]" role="img" aria-label={`${ind.name}: yearly values and ${list.length} benchmark${list.length === 1 ? '' : 's'}, in ${ind.unit}. The table holds the same benchmarks.`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={M.l} x2={W - M.r} y1={Y(t)} y2={Y(t)} stroke="currentColor" strokeOpacity={t === 0 ? 0.5 : 0.16} />
          <text x={M.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">{Number(t.toPrecision(10)).toLocaleString('en-GB', { maximumFractionDigits: 6 })}</text>
        </g>
      ))}
      {years.map((y) => <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="11" fill="currentColor">{y}</text>)}
      <path d={line} fill="none" stroke={pal.series} strokeWidth={2} />
      {ind.series.length === 1 && <circle cx={X(ind.series[0].year)} cy={Y(ind.series[0].value)} r={4} fill={pal.series} />}
      {list.map((b) => (
        <g key={b.id} onPointerEnter={() => setActive(b.id)} onPointerLeave={() => setActive('')}>
          <circle cx={X(b.year)} cy={Y(b.value)} r={11} fill="transparent" />
          <path d={shape(CATEGORY_OF[b.kind], X(b.year), Y(b.value), 4.6)} fill={col[CATEGORY_OF[b.kind]]} fillOpacity={on && on !== b ? 0.35 : 1} stroke="var(--mh-card)" strokeWidth={1.2} />
        </g>
      ))}
      {on && (
        <g pointerEvents="none">
          <path d={shape(CATEGORY_OF[on.kind], X(on.year), Y(on.value), 7)} fill={col[CATEGORY_OF[on.kind]]} stroke="var(--mh-card)" strokeWidth={1.5} />
          <text x={X(on.year) - 11} y={Math.max(M.t + 8, Y(on.value) - 8)} textAnchor="end" fontSize="12" fontWeight="700" className="fill-tertiary-dark dark:fill-[var(--mh-fg)]" stroke="var(--mh-card)" strokeWidth={3} paintOrder="stroke">{on.year}: {fmt(on.value, 2)}</text>
        </g>
      )}
    </svg>
  );
}

function IndicatorCard({ ind, list, open, change, add }: {
  ind: DbIndicator; list: Benchmark[]; open: (id: string) => void; change: (op: 'edit' | 'delete', id: string, bm: string) => void; add: (id: string) => void;
}) {
  const [active, setActive] = useState('');
  const [all, setAll] = useState(false);
  // Single pathways come after the rest, so that a target or a median is not buried under them.
  const rows = [...list].sort((a, b) => Number(a.kind === 'scenario-pathway') - Number(b.kind === 'scenario-pathway') || a.year - b.year);
  const shown = all || rows.length <= ROWS + 1 ? rows : rows.slice(0, ROWS);
  const th = `px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] ${ink}`;
  return (
    <li className={card} data-guide="benchmark-card">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className={`min-w-0 text-[14.5px] font-bold ${ink}`}>
          <button type="button" className="mh-focus rounded-sm text-left hover:underline" onClick={() => open(ind.id)}>{ind.code ? `${ind.code} · ` : ''}{ind.name}</button> {ind.team && <StatusBadge s={ind.team.status} />}
        </h3>
        <span className={muted}>{SYSTEM_BY_ID[ind.system].name} · in {ind.unit}</span>
      </div>
      <div className="mt-3 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BenchChart ind={ind} list={list} active={active} setActive={setActive} />
        <div className="min-w-0">
          <div className="relative overflow-x-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
            <table className={`w-full min-w-[520px] text-[12.5px] ${ink}`}>
              <caption className="sr-only">Benchmarks of {ind.name}</caption>
              <thead className="bg-grey-100 dark:bg-[var(--mh-bg)]">
                <tr><th scope="col" className={th}>Year</th><th scope="col" className={`${th} !text-right`}>Value</th><th scope="col" className={th}>Benchmark</th><th scope="col" className={th}><span className="sr-only">Edit or delete</span></th></tr>
              </thead>
              <tbody>
                {shown.map((b) => (
                  <tr key={b.id} onPointerEnter={() => setActive(b.id)} onPointerLeave={() => setActive('')} className={`border-t border-grey-200 align-top dark:border-[var(--mh-border)] ${active === b.id ? 'bg-grey-50 dark:bg-[var(--mh-bg)]' : ''}`}>
                    <td className="px-2.5 py-2 font-mono tabular-nums">{b.year}</td>
                    <td className="px-2.5 py-2 text-right font-mono font-semibold tabular-nums">{fmt(b.value, 2)}</td>
                    <td className="min-w-0 px-2.5 py-2">
                      <span className="flex items-start gap-1.5"><span className="pt-px"><CategoryMark c={CATEGORY_OF[b.kind]} /></span><span className="font-semibold">{b.label}</span></span>
                      <span className={`block pl-5 text-[11.5px] ${muted}`}>
                        {KIND_LABEL[b.kind]}{b.low != null ? `, range ${fmt(b.low)} to ${fmt(b.high)}` : ''}{b.defaultOn ? ' · pre-selected' : ''}
                        {b.edited && ` · edited by the team on ${b.edited.at}`}
                      </span>
                      {(b.request || b.team) && <span className="mt-1 block pl-5">{b.request ? <RequestBadge r={b.request} /> : b.team!.status === 'pending' ? <StatusBadge s="pending" /> : <span className={`text-[11.5px] ${muted}`}>Added by the team</span>}</span>}
                      <details className="pl-5">
                        <summary className="mh-focus w-fit cursor-pointer rounded-sm text-[11.5px] font-semibold text-primary dark:text-secondary-lighter">Description and source</summary>
                        <p className={`mt-1 max-w-prose text-[12px] ${muted}`}>{b.description}</p>
                        <p className={`mt-1 max-w-prose break-words text-[12px] ${muted}`}>Source: {b.source} {b.sourceUrl && <a href={b.sourceUrl} target="_blank" rel="noreferrer" className={link}>Open ↗</a>}</p>
                      </details>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-1.5 text-right">
                      <button type="button" className={`${link} mr-3`} onClick={() => change('edit', ind.id, b.id)} aria-label={`Edit ${b.year}: ${b.label}`}>Edit</button>
                      <button type="button" className={link} onClick={() => change('delete', ind.id, b.id)} aria-label={`Delete ${b.year}: ${b.label}`}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 text-[12.5px]">
            {shown.length < rows.length && <button type="button" className={link} onClick={() => setAll(true)}>Show all {rows.length} benchmarks</button>}
            <button type="button" className={link} onClick={() => add(ind.id)}>+ Add a benchmark to this indicator</button>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function BenchmarksView({ file, cat, sys, q, only, set, open, change, add, usePicked }: {
  file: IndicatorDatabaseFile; cat: BenchmarkCategory | 'all'; sys: string; q: string;
  /** Show one indicator only (its id), when the reader comes from its page. */
  only: string;
  set: (x: { cat?: BenchmarkCategory | 'all'; sys?: string; q?: string; only?: string }) => void;
  open: (id: string) => void; change: (op: 'edit' | 'delete', id: string, bm: string) => void; add: (id: string) => void;
  usePicked: (x: PickedBenchmarks) => void;
}) {
  const [n, setN] = useState(PAGE);
  const [pathways, setPathways] = useState(true);
  const one = only ? file.indicators.find((d) => d.id === only) : undefined;
  // First everything but the category, so that the category buttons count what they would show.
  const scope = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return file.indicators
      .filter((d) => (one ? d === one : sys === 'all' || d.system === sys))
      .map((d) => {
        const name = `${d.code ?? ''} ${d.name}`.toLowerCase();
        return { d, list: d.benchmarks.filter((b) => words.every((w) => name.includes(w) || `${b.label} ${b.year} ${b.source}`.toLowerCase().includes(w))) };
      });
  }, [file, one, sys, q]);
  const count = (c: BenchmarkCategory | 'all') => scope.reduce((k, x) => k + x.list.filter((b) => c === 'all' || CATEGORY_OF[b.kind] === c).length, 0);
  const rows = scope.map((x) => ({ d: x.d, list: x.list.filter((b) => cat === 'all' || CATEGORY_OF[b.kind] === cat) })).filter((x) => x.list.length);
  const pick = (x: Parameters<typeof set>[0]) => { setN(PAGE); set(x); };
  return (
    <section aria-label="Benchmarks" className="space-y-4">
      <div className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className={`text-[18px] font-bold ${ink}`}>Benchmarks</h2>
          <button type="button" className={btnPrimary} onClick={() => add(one?.id ?? '')}>+ Add a benchmark</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Category">
          <FilterPill label="All" active={cat === 'all'} count={count('all')} onClick={() => pick({ cat: 'all' })} />
          {CATS.map((c) => <FilterPill key={c} icon={<CategoryMark c={c} />} label={CATEGORY_LABEL[c]} active={cat === c} count={count(c)} onClick={() => pick({ cat: c })} />)}
        </div>
        <p className={`mt-2 max-w-4xl ${muted}`}>{CATEGORY_TEXT[cat]}</p>
        {one ? (
          <p className={`mt-3 text-[13px] ${ink}`}>Showing only <b>{one.name}</b>. <button type="button" className={link} onClick={() => pick({ only: '' })}>Show all indicators</button></p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3">
            <input type="search" className={`${input} max-w-sm`} value={q} onChange={(e) => pick({ q: e.target.value })} placeholder="Search indicator, benchmark or source" aria-label="Search the benchmarks" />
            <select className={`${input} !w-auto`} value={sys} onChange={(e) => pick({ sys: e.target.value })} aria-label="System">
              <option value="all">All systems</option>
              {SYSTEMS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {cat === 'scenario' && (
        <div className={card} data-guide="scenario-panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={`text-[15px] font-bold ${ink}`}>Scenario pathways and their median</h3>
            <button type="button" className={btnSecondary} aria-expanded={pathways} onClick={() => setPathways(!pathways)}>{pathways ? 'Hide the pathways' : 'Show the pathways'}</button>
          </div>
          {pathways && (
            <>
              <p className={`mb-4 mt-1 max-w-4xl ${muted}`}>Choose a sector to see its pathways and the median of the set. You can turn the median or a pathway into a benchmark.</p>
              <ScenarioSource targetUnit={one?.unit} onUse={usePicked} useLabel="Use as a benchmark" />
            </>
          )}
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState title="No benchmark matches" body={one && !one.benchmarks.length ? 'This indicator has no benchmark yet.' : 'Change the category, the system or the search.'} primaryAction={{ label: 'Show all benchmarks', onClick: () => pick({ cat: 'all', sys: 'all', q: '', only: '' }) }} />
      ) : (
        <>
          <h3 className={`text-[15px] font-bold ${ink}`} aria-live="polite">
            {cat === 'all' ? 'Benchmarks' : CATEGORY_LABEL[cat]} in the database <span className={`font-normal ${muted}`}>{count(cat)} for {rows.length} indicator{rows.length === 1 ? '' : 's'}</span>
          </h3>
          <ul className="space-y-3">{rows.slice(0, n).map((x) => <IndicatorCard key={x.d.id} ind={x.d} list={x.list} open={open} change={change} add={add} />)}</ul>
          {rows.length > n && <button type="button" className={btnSecondary} onClick={() => setN(n + PAGE)}>Show more indicators ({rows.length - n} left)</button>}
        </>
      )}
    </section>
  );
}
