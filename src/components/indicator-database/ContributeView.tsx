/**
 * M · 57 — "Add or update data": team submissions without Excel or code.
 *
 * Three guided tasks and a review queue:
 *   1. New indicator — a wizard (Describe → Values → Benchmarks → Source → Check and submit).
 *   2. Yearly values — pick an indicator, paste a row or column from Excel
 *      (or type), preview what changes, give the source, submit.
 *   3. Benchmark — one form for a 2030/2040/2050 value with its source.
 *   4. Review — pending changes; reviewers publish or reject, authors withdraw.
 *
 * Rules (see src/lib/indicator-database/submissions.ts for the reasons):
 * every submission has a reason and a structured source; errors block,
 * warnings can be accepted with an explanation that is stored; nothing is
 * ever blanked or deleted silently; drafts autosave in this browser.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '@/lib/auth-context';
import { showToast } from '@/components/ui/ToastHost';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import { KIND_LABEL, SYSTEMS, SYSTEM_BY_ID, type BenchmarkKind, type DbIndicator, type IndicatorDatabaseFile, type SeriesPoint } from '@/lib/indicator-database/types';
import {
  KIND_TEXT, STATUS_LABEL, UNIT_SUGGESTIONS, blocking, parsePaste, readCell, similarIndicators, slugId, today,
  validateSubmission, warningKey,
  type AcceptedWarning, type BenchmarkInput, type IndicatorMeta, type Issue, type SourceRef, type Submission,
  type SubmissionInput, type SubmissionStatus, type YearValue,
} from '@/lib/indicator-database/submissions';
import { SubmitError, type useSubmissions } from './useSubmissions';

export type Task = 'home' | 'new' | 'values' | 'benchmark' | 'review';
type Subs = ReturnType<typeof useSubmissions>;

// Chart series colours (Okabe–Ito based, distinguishable with colour-vision deficiency).
const C = { stored: '#7A8793', added: '#D55E00', bench: '#007B6C', grid: '#E3E7EB' };

const input =
  'mh-focus w-full rounded-md border border-grey-300 bg-white px-3 py-2 text-[13.5px] text-tertiary-dark placeholder:text-grey-400 dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)]';
const btn = 'mh-focus inline-flex items-center gap-2 rounded-md px-4 py-2 text-[13.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = `${btn} bg-primary text-white hover:opacity-90`;
const btnSecondary = `${btn} border border-grey-300 bg-white text-tertiary-dark hover:bg-grey-50 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]`;
const card = 'rounded-lg border border-grey-200 bg-white p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] sm:p-5';
const h2 = 'text-[15px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]';
const muted = 'text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]';

// ── drafts (per-browser convenience; never the store of record) ──────────

function useDraft<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, () => void, string | null] {
  const k = `mh-idb-draft:${key}`;
  const [v, setV] = useState<T>(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(k) : null;
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });
  const [saved, setSaved] = useState<string | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      window.localStorage.setItem(k, JSON.stringify(v));
      setSaved(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setSaved(null);
    }
  }, [k, v]);
  const clear = () => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      /* storage unavailable: nothing to clear */
    }
    setV(initial);
    setSaved(null);
  };
  return [v, setV, clear, saved];
}

// ── small building blocks ────────────────────────────────────────────────

function Field({ label, help, error, warn, children, optional, group }: { label: string; help?: ReactNode; error?: string; warn?: string; children: ReactNode; optional?: boolean; group?: boolean }) {
  // A field with several buttons is a group, not a <label> (a label would click its first button).
  const Tag = group ? 'div' : 'label';
  // Errors show once the user has left the field (never on untouched fields); warnings always.
  const [touched, setTouched] = useState(false);
  const showError = error && touched;
  return (
    <Tag className="block" onBlur={() => setTouched(true)} {...(group ? { role: 'group', 'aria-label': label } : {})}>
      <span className="block text-[13px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">
        {label} {optional && <span className="font-normal text-tertiary">(optional)</span>}
      </span>
      {help && <span className="mb-1 block text-[12px] text-tertiary dark:text-[var(--mh-muted)]">{help}</span>}
      <div className="mt-1">{children}</div>
      {showError && <span role="alert" className="mt-1 block text-[12.5px] font-medium text-[#B3261E]">⚠ {error}</span>}
      {!showError && warn && <span className="mt-1 block text-[12.5px] text-[#8A5A00]">△ {warn}</span>}
    </Tag>
  );
}

const issueFor = (issues: Issue[], field: string, level: Issue['level'] = 'error') => issues.find((i) => i.field === field && i.level === level)?.message;

function Stepper({ steps, at, go, done }: { steps: string[]; at: number; go: (i: number) => void; done: (i: number) => boolean }) {
  return (
    <ol className="mb-5 flex flex-wrap gap-2" aria-label="Steps">
      {steps.map((s, i) => (
        <li key={s}>
          <button
            type="button"
            onClick={() => go(i)}
            aria-current={i === at ? 'step' : undefined}
            className={`mh-focus flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold ${
              i === at ? 'border-primary bg-primary text-white' : 'border-grey-300 bg-white text-tertiary-dark dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]'
            }`}
          >
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${i === at ? 'bg-white text-primary' : done(i) ? 'bg-secondary text-white' : 'bg-grey-200 text-tertiary-dark'}`}>
              {done(i) && i !== at ? '✓' : i + 1}
            </span>
            {s}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Pick an indicator by typing part of its name or code. */
function IndicatorPicker({ all, value, onChange }: { all: DbIndicator[]; value: string; onChange: (id: string) => void }) {
  const [q, setQ] = useState('');
  const cur = all.find((d) => d.id === value);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return all.filter((d) => `${d.code ?? ''} ${d.name} ${d.id}`.toLowerCase().includes(t)).slice(0, 12);
  }, [q, all]);
  return (
    <div>
      {cur && (
        <div className="mb-2 flex flex-wrap items-center gap-2 rounded-md border border-secondary/40 bg-secondary/5 px-3 py-2 text-[13px]">
          <b className="text-tertiary-dark dark:text-[var(--mh-fg)]">{cur.code ? `${cur.code} · ` : ''}{cur.name}</b>
          <span className={muted}>{SYSTEM_BY_ID[cur.system].name} · {cur.unit} · {cur.series.length} values{cur.series.length ? ` (${cur.series[0].year}–${cur.series.at(-1)!.year})` : ''}</span>
          <button type="button" className="mh-focus ml-auto text-[12.5px] font-semibold text-primary underline" onClick={() => onChange('')}>Change</button>
        </div>
      )}
      {!cur && (
        <>
          <input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type part of the name or code, e.g. “heat pump” or “E3”" aria-label="Search indicators" autoFocus />
          {q && !hits.length && <p className={`mt-2 ${muted}`}>No indicator matches “{q}”. To create it, choose “Add a new indicator”.</p>}
          {hits.length > 0 && (
            <ul className="mt-2 max-h-72 divide-y divide-grey-100 overflow-auto rounded-md border border-grey-200 dark:divide-[var(--mh-border)] dark:border-[var(--mh-border)]" role="listbox">
              {hits.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => { onChange(d.id); setQ(''); }} className="mh-focus flex w-full items-baseline gap-2 px-3 py-2 text-left text-[13px] hover:bg-grey-50 dark:hover:bg-[var(--mh-bg)]">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SYSTEM_BY_ID[d.system].colour }} aria-hidden="true" />
                    <span className="font-medium text-tertiary-dark dark:text-[var(--mh-fg)]">{d.code ? `${d.code} · ` : ''}{d.name}</span>
                    <span className={`ml-auto shrink-0 ${muted}`}>{d.unit}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// ── values: paste, preview, edit ─────────────────────────────────────────

export interface Row {
  year: string;
  value: string;
}

function rowsToPoints(rows: Row[]): { points: YearValue[]; cell: Map<number, string> } {
  const points: YearValue[] = [];
  const cell = new Map<number, string>();
  rows.forEach((r, i) => {
    if (!r.year.trim() && !r.value.trim()) return;
    const y = Number(r.year.trim());
    if (!Number.isInteger(y)) {
      cell.set(i, `“${r.year}” is not a year.`);
      return;
    }
    const c = readCell(r.value);
    if (c.ok) points.push({ year: y, value: c.value });
    else if (c.missing) cell.set(i, 'No value: type a number or remove the row.');
    else cell.set(i, `“${c.text}” is not a number. Type a number or remove the row.`);
  });
  return { points, cell };
}

function PasteBox({ onApply, existing }: { onApply: (pts: YearValue[]) => void; existing: SeriesPoint[] }) {
  const [text, setText] = useState('');
  const [first, setFirst] = useState('');
  const res = useMemo(() => (text.trim() ? parsePaste(text, Number(first) || undefined) : null), [text, first]);
  const stored = new Map(existing.map((p) => [p.year, p.value]));
  const changed = res?.points.filter((p) => stored.has(p.year) && stored.get(p.year) !== p.value).length ?? 0;
  const added = res?.points.filter((p) => !stored.has(p.year)).length ?? 0;
  return (
    <div className="rounded-lg border-2 border-dashed border-primary/40 bg-primary/[0.03] p-4">
      <Field
        label="Paste from Excel"
        help={<>Copy a row or a column in Excel and paste it here. Two rows (years above values) or two columns (year, value) work best. Decimal commas, thousand separators, % and € are handled.</>}
      >
        <textarea
          className={`${input} h-24 font-mono text-[12.5px]`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'2019\t2020\t2021\t2022\t2023\n412,5\t398,1\t405,0\t371,2\t352,9'}
          aria-label="Paste values"
        />
      </Field>
      {res?.needsFirstYear && (
        <div className="mt-3 max-w-xs">
          <Field label="Which year is the first value?" help="The pasted block has no years, so the values are taken as consecutive years.">
            <input className={input} inputMode="numeric" value={first} onChange={(e) => setFirst(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 2015" />
          </Field>
        </div>
      )}
      {res && !res.needsFirstYear && (
        <div className="mt-3 space-y-1 text-[12.5px]" aria-live="polite">
          <p className="font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">
            Read {res.points.length} value{res.points.length === 1 ? '' : 's'}
            {res.points.length > 0 && ` (${res.points[0].year}–${res.points.at(-1)!.year})`}: {added} new year{added === 1 ? '' : 's'}, {changed} change{changed === 1 ? '' : 's'} to stored values
            {res.problems.length > 0 && <span className="text-[#B3261E]">, {res.problems.length} problem{res.problems.length > 1 ? 's' : ''}</span>}.
          </p>
          {res.notes.map((n) => <p key={n} className={muted}>• {n}</p>)}
          {res.problems.map((p, i) => <p key={i} className="text-[#B3261E]">⚠ {p.year ? `${p.year}: ` : ''}{p.message}</p>)}
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" className={btnPrimary} disabled={!res.points.length} onClick={() => { onApply(res.points); setText(''); setFirst(''); }}>
              Use these {res.points.length} values
            </button>
            <button type="button" className={btnSecondary} onClick={() => { setText(''); setFirst(''); }}>Clear</button>
          </div>
          {res.problems.length > 0 && <p className={muted}>Cells with problems are not used. Fix them in Excel and paste again, or type them in the table below.</p>}
        </div>
      )}
    </div>
  );
}

function ValuesEditor({ rows, setRows, existing, issues }: { rows: Row[]; setRows: (r: Row[]) => void; existing: SeriesPoint[]; issues: Issue[] }) {
  const stored = new Map(existing.map((p) => [p.year, p.value]));
  const { cell } = rowsToPoints(rows);
  const apply = (pts: YearValue[]) => {
    const m = new Map(rows.filter((r) => r.year.trim()).map((r) => [r.year.trim(), r]));
    for (const p of pts) m.set(String(p.year), { year: String(p.year), value: String(p.value) });
    setRows([...m.values()].sort((a, b) => Number(a.year) - Number(b.year)));
    showToast({ tone: 'success', message: `${pts.length} values added to the list`, description: 'Check them in the table, then continue.' });
  };
  const nextYear = () => {
    const ys = [...rows.map((r) => Number(r.year)).filter(Number.isFinite), ...existing.map((p) => p.year)];
    return String(ys.length ? Math.max(...ys) + 1 : new Date().getFullYear() - 1);
  };
  return (
    <div className="space-y-4">
      <PasteBox onApply={apply} existing={existing} />
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Values in this submission ({rows.filter((r) => r.year.trim()).length})</h3>
          <button type="button" className="mh-focus text-[12.5px] font-semibold text-primary underline" onClick={() => setRows([...rows, { year: nextYear(), value: '' }])}>+ Add a year</button>
        </div>
        {rows.length === 0 ? (
          <p className={`rounded-md border border-dashed border-grey-300 px-3 py-4 text-center ${muted}`}>No values yet. Paste them above, or add a year and type the value.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-[13px]">
              <thead>
                <tr className="text-left text-[11.5px] uppercase tracking-wide text-tertiary">
                  <th className="py-1 pr-2 font-semibold">Year</th>
                  <th className="py-1 pr-2 font-semibold">Stored now</th>
                  <th className="py-1 pr-2 font-semibold">New value</th>
                  <th className="py-1 font-semibold"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const y = Number(r.year);
                  const old = stored.get(y);
                  const c = readCell(r.value);
                  const isChange = old != null && c.ok && c.value !== old;
                  const err = cell.get(i) ?? issues.find((x) => x.field === r.year && x.level === 'error')?.message;
                  const warn = issues.find((x) => x.field === r.year && x.level === 'warning')?.message;
                  return (
                    <tr key={i} className={`border-t border-grey-100 dark:border-[var(--mh-border)] ${isChange ? 'bg-[#FFF4E5] dark:bg-transparent' : ''}`}>
                      <td className="py-1 pr-2 align-top">
                        <input className={`${input} w-24 font-mono tabular-nums`} inputMode="numeric" value={r.year} aria-label={`Year, row ${i + 1}`}
                          onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, year: e.target.value } : x)))} />
                      </td>
                      <td className="py-1 pr-2 align-top font-mono tabular-nums text-tertiary">{old != null ? old.toLocaleString('en-GB') : <span className="text-grey-400">—</span>}</td>
                      <td className="py-1 pr-2 align-top">
                        <input className={`${input} w-36 font-mono tabular-nums ${err ? 'border-[#B3261E]' : ''}`} inputMode="decimal" value={r.value} aria-label={`Value for ${r.year}`}
                          aria-invalid={!!err} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                        {isChange && <span className="mt-0.5 block text-[11.5px] text-[#8A5A00]">replaces {old!.toLocaleString('en-GB')}</span>}
                        {err && <span role="alert" className="mt-0.5 block text-[11.5px] font-medium text-[#B3261E]">⚠ {err}</span>}
                        {!err && warn && <span className="mt-0.5 block text-[11.5px] text-[#8A5A00]">△ {warn}</span>}
                      </td>
                      <td className="py-1 align-top">
                        <button type="button" className="mh-focus rounded px-2 py-2 text-tertiary hover:text-[#B3261E]" aria-label={`Remove ${r.year}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function PreviewChart({ existing, points, benchmarks, unit }: { existing: SeriesPoint[]; points: YearValue[]; benchmarks: { year: number; value: number }[]; unit: string }) {
  const all = [...existing, ...points, ...benchmarks];
  if (all.length < 1) return <p className={`rounded-md border border-dashed border-grey-300 px-3 py-8 text-center ${muted}`}>The chart appears as soon as there are values.</p>;
  const W = 640, H = 230, M = { l: 54, r: 12, t: 12, b: 28 };
  const xs = all.map((p) => p.year), vs = all.map((p) => p.value);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo > 0 && lo < hi * 0.5) lo = 0;
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.08;
  lo -= pad;
  hi += pad;
  const X = (y: number) => M.l + ((y - x0) / (x1 - x0)) * (W - M.l - M.r);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const merged = new Map(existing.map((p) => [p.year, p.value]));
  for (const p of points) merged.set(p.year, p.value);
  const line = (pts: { year: number; value: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.value).toFixed(1)}`).join('');
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const step = Math.max(1, Math.ceil((x1 - x0) / 8 / 5) * 5);
  const years: number[] = [];
  for (let y = Math.ceil(x0 / step) * step; y <= x1; y += step) years.push(y);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[680px]" role="img" aria-label={`Preview: stored values, the values of this submission and benchmarks, in ${unit}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={Y(t)} y2={Y(t)} stroke={C.grid} />
            <text x={M.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="10.5" fill="#5F6F7E">{Math.abs(hi - lo) < 10 ? t.toFixed(1) : Math.round(t).toLocaleString('en-GB')}</text>
          </g>
        ))}
        {years.map((y) => <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#5F6F7E">{y}</text>)}
        {existing.length > 1 && <path d={line(existing)} fill="none" stroke={C.stored} strokeWidth={1.6} />}
        {points.length > 0 && <path d={line([...merged].map(([year, value]) => ({ year, value })).sort((a, b) => a.year - b.year))} fill="none" stroke={C.added} strokeWidth={1.4} strokeDasharray="4 3" />}
        {points.map((p) => <circle key={p.year} cx={X(p.year)} cy={Y(p.value)} r={3.6} fill={C.added} />)}
        {benchmarks.map((b, i) => <path key={i} d={`M${X(b.year)},${Y(b.value) - 6}l6,6l-6,6l-6,-6z`} fill={C.bench} stroke="#fff" />)}
      </svg>
      <figcaption className={`mt-1 flex flex-wrap gap-x-4 gap-y-1 ${muted}`}>
        <span><span className="mr-1 inline-block h-0.5 w-4 align-middle" style={{ background: C.stored }} />Stored values</span>
        <span><span className="mr-1 inline-block h-2 w-2 rounded-full align-middle" style={{ background: C.added }} />Values in this submission</span>
        {benchmarks.length > 0 && <span><span className="mr-1 inline-block h-2 w-2 rotate-45 align-middle" style={{ background: C.bench }} />Benchmarks</span>}
        <span>Unit: {unit || '—'}</span>
      </figcaption>
    </figure>
  );
}

// ── source, reason, warnings ─────────────────────────────────────────────

const EMPTY_SOURCE: SourceRef = { producer: '', title: '', url: '', locator: '', accessed: today() };

function SourceFields({ src, set, issues, previous }: { src: SourceRef; set: (s: SourceRef) => void; issues: Issue[]; previous: SourceRef[] }) {
  const f = (k: keyof SourceRef) => (e: { target: { value: string } }) => set({ ...src, [k]: e.target.value });
  return (
    <div className="space-y-4">
      {previous.length > 0 && (
        <Field label="Reuse a source" optional help="Sources used in earlier submissions. Choosing one fills the fields below; change the locator if needed.">
          <select className={input} value="" onChange={(e) => { const p = previous[Number(e.target.value)]; if (p) set({ ...p, accessed: src.accessed || today() }); }}>
            <option value="">Choose a source…</option>
            {previous.map((p, i) => <option key={i} value={i}>{p.producer} — {p.title} ({p.locator})</option>)}
          </select>
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Who produced the figures" help="Organisation, e.g. “Eurostat”, “EEA”, “European Commission”." error={issueFor(issues, 'source.producer')}>
          <input className={input} value={src.producer} onChange={f('producer')} placeholder="e.g. Eurostat" />
        </Field>
        <Field label="Title of the dataset, report or act" error={issueFor(issues, 'source.title')}>
          <input className={input} value={src.title} onChange={f('title')} placeholder="e.g. Greenhouse gas emissions by source sector" />
        </Field>
        <Field label="Link" help="So a reviewer can open the source." error={issueFor(issues, 'source.url')}>
          <input className={input} value={src.url} onChange={f('url')} placeholder="https://…" inputMode="url" />
        </Field>
        <Field label="Where in the source" help="Table code, page, article, figure or CELEX number." error={issueFor(issues, 'source.locator')}>
          <input className={input} value={src.locator} onChange={f('locator')} placeholder="e.g. env_air_gge, sector CRF1A1" />
        </Field>
        <Field group label="Date you consulted it" error={issueFor(issues, 'source.accessed')}>
          <div className="flex gap-2">
            <input className={input} type="date" value={src.accessed} onChange={f('accessed')} />
            <button type="button" className={btnSecondary} onClick={() => set({ ...src, accessed: today() })}>Today</button>
          </div>
        </Field>
      </div>
    </div>
  );
}

function WarningsPanel({ issues, explain, setExplain }: { issues: Issue[]; explain: Record<string, string>; setExplain: (e: Record<string, string>) => void }) {
  const warns = issues.filter((i) => i.level === 'warning');
  if (!warns.length) return null;
  return (
    <div className="rounded-lg border border-[#E5B567] bg-[#FFF8EC] p-4 dark:bg-transparent">
      <h3 className="text-[13.5px] font-bold text-[#6B4500] dark:text-[#F0C27A]">Please check {warns.length === 1 ? 'this' : `these ${warns.length} points`}</h3>
      <p className="mt-0.5 text-[12.5px] text-[#6B4500] dark:text-[#F0C27A]">If it is correct, say briefly why. The reviewer sees your explanation.</p>
      <ul className="mt-3 space-y-3">
        {warns.map((w) => {
          const k = warningKey(w);
          return (
            <li key={k}>
              <p className="text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">△ {w.message}</p>
              <input className={`${input} mt-1`} value={explain[k] ?? ''} onChange={(e) => setExplain({ ...explain, [k]: e.target.value })}
                placeholder="Why this is fine, e.g. “Eurostat revised the whole series in 2026”" aria-label={`Explanation: ${w.message}`} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const accepted = (issues: Issue[], explain: Record<string, string>): AcceptedWarning[] =>
  issues.filter((i) => i.level === 'warning' && (explain[warningKey(i)] ?? '').trim()).map((i) => ({ code: i.code, field: i.field, message: i.message, explanation: explain[warningKey(i)].trim() }));

function SubmitPanel({ issues, explain, setExplain, reason, setReason, onSubmit, busy, summary }: {
  issues: Issue[]; explain: Record<string, string>; setExplain: (e: Record<string, string>) => void;
  reason: string; setReason: (s: string) => void; onSubmit: () => void; busy: boolean; summary: ReactNode;
}) {
  const { errors, unexplained } = blocking(issues, accepted(issues, explain));
  const left = errors.filter((e) => e.field !== 'reason');
  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className={h2}>Check your submission</h3>
        <div className="mt-3">{summary}</div>
      </div>
      <Field label="Why are you making this change?" help="One line for the reviewer and the history, e.g. “Eurostat published the 2024 values on 3 December 2026”." error={issueFor(issues, 'reason')}>
        <input className={input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for the change" />
      </Field>
      <WarningsPanel issues={issues} explain={explain} setExplain={setExplain} />
      {left.length > 0 && (
        <div role="alert" className="rounded-lg border border-[#E8A39E] bg-[#FDECEA] p-4 text-[13px] text-[#7A1C16] dark:bg-transparent dark:text-[#F2B8B5]">
          <b>Still to fix ({left.length}):</b>
          <ul className="mt-1 list-disc pl-5">{left.slice(0, 8).map((e, i) => <li key={i}>{e.message}</li>)}</ul>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={btnPrimary} onClick={onSubmit} disabled={busy || errors.length > 0 || unexplained.length > 0}>
          {busy ? 'Submitting…' : 'Submit for review'}
        </button>
        <span className={muted}>
          {errors.length ? `${errors.length} thing${errors.length > 1 ? 's' : ''} to fix` : unexplained.length ? `Explain ${unexplained.length} point${unexplained.length > 1 ? 's' : ''} above` : 'Ready. A reviewer publishes it; until then it shows as “Pending review”.'}
        </span>
      </div>
    </div>
  );
}

function SummaryList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[200px_1fr]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">{k}</dt>
          <dd className="text-tertiary dark:text-[var(--mh-muted)]">{v || <i>Not provided</i>}</dd>
        </div>
      ))}
    </dl>
  );
}

const sourceLine = (s: SourceRef) => (
  <>
    {s.producer} — {s.title} ({s.locator}; consulted {s.accessed}){' '}
    {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="mh-focus text-primary underline">open ↗</a>}
  </>
);

const pointsLine = (pts: YearValue[]) =>
  pts.length ? `${pts.length} value${pts.length > 1 ? 's' : ''}, ${pts[0].year}–${pts.at(-1)!.year}` : '';

function useSubmitter(subs: Subs) {
  const [busy, setBusy] = useState(false);
  const [serverIssues, setServerIssues] = useState<Issue[]>([]);
  const run = async (s: SubmissionInput, onDone: (x: Submission) => void) => {
    setBusy(true);
    setServerIssues([]);
    try {
      const x = await subs.submit(s);
      showToast({ tone: 'success', message: 'Submitted for review', description: 'It now shows on the page as “Pending review”.' });
      onDone(x);
    } catch (e) {
      const err = e as SubmitError;
      setServerIssues(err.issues ?? []);
      showToast({ tone: 'danger', message: 'Not submitted', description: err.message, timeoutMs: 12000 });
    } finally {
      setBusy(false);
    }
  };
  return { busy, serverIssues, run };
}

function Done({ sub, file, onAnother, openIndicator, toReview }: { sub: Submission; file: IndicatorDatabaseFile; onAnother: () => void; openIndicator: (id: string) => void; toReview: () => void }) {
  const ind = file.indicators.find((d) => d.id === sub.indicatorId);
  return (
    <div className={`${card} border-secondary/50`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-secondary">Submitted</p>
      <h2 className="mt-1 text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Thank you — your change is waiting for review</h2>
      <p className={`mt-2 ${muted}`}>
        {KIND_TEXT[sub.kind]} for “{ind?.name ?? sub.indicatorId}”. It already shows on the page, marked “Pending review”, and becomes part of the database when a
        reviewer publishes it. You can withdraw it from the review list at any time.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={() => openIndicator(sub.indicatorId)}>Open the indicator</button>
        <button type="button" className={btnSecondary} onClick={onAnother}>Add more data</button>
        <button type="button" className={btnSecondary} onClick={toReview}>See all submissions</button>
      </div>
    </div>
  );
}

const previousSources = (subs: Submission[]): SourceRef[] => {
  const m = new Map<string, SourceRef>();
  for (const s of [...subs].reverse()) {
    const k = `${s.source.producer}|${s.source.title}|${s.source.locator}`;
    if (!m.has(k)) m.set(k, s.source);
  }
  return [...m.values()].slice(0, 20);
};

// ── task 1: new indicator ────────────────────────────────────────────────

interface NewDraft {
  meta: IndicatorMeta;
  rows: Row[];
  benchmarks: BmDraft[];
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
  step: number;
}
interface BmDraft {
  year: string;
  value: string;
  label: string;
  kind: BenchmarkKind | '';
  description: string;
  defaultOn: boolean;
}
const EMPTY_META: IndicatorMeta = { name: '', code: '', unit: '', system: '', direction: '', isShare: false, description: '' };
const EMPTY_BM: BmDraft = { year: '2030', value: '', label: '', kind: '', description: '', defaultOn: true };
const bmOut = (b: BmDraft): BenchmarkInput => {
  const c = readCell(b.value);
  return { year: Number(b.year), value: c.ok ? c.value : NaN, label: b.label.trim(), kind: b.kind as BenchmarkKind, description: b.description.trim(), defaultOn: b.defaultOn };
};

function MetaFields({ meta, set, issues, all }: { meta: IndicatorMeta; set: (m: IndicatorMeta) => void; issues: Issue[]; all: DbIndicator[] }) {
  const f = (k: keyof IndicatorMeta) => (e: { target: { value: string } }) => set({ ...meta, [k]: e.target.value });
  const sim = useMemo(() => (meta.name.trim().length > 6 ? similarIndicators(meta.name, all) : []), [meta.name, all]);
  return (
    <div className="space-y-4">
      <Field label="Name" help="What the indicator measures, as a reader would say it." error={issueFor(issues, 'meta.name')}>
        <input className={input} value={meta.name} onChange={f('name')} placeholder="e.g. Share of heat pumps in heating sales" />
      </Field>
      {sim.length > 0 && (
        <div className="rounded-md border border-[#E5B567] bg-[#FFF8EC] px-3 py-2 text-[12.5px] text-[#6B4500] dark:bg-transparent dark:text-[#F0C27A]">
          Similar indicators already exist: {sim.map((d) => <b key={d.id} className="mr-2">“{d.name}”</b>)}— if one of them is the same, add values to it instead.
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="System" help="Where the indicator belongs in the assessment." error={issueFor(issues, 'meta.system')}>
          <select className={input} value={meta.system} onChange={f('system')}>
            <option value="">Choose a system…</option>
            {SYSTEMS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Unit" help="Pick a common one or type your own." error={issueFor(issues, 'meta.unit')} warn={issueFor(issues, 'meta.unit', 'warning')}>
          <input className={input} list="idb-units" value={meta.unit} onChange={f('unit')} placeholder="e.g. Mt CO₂e or %" />
          <datalist id="idb-units">{UNIT_SUGGESTIONS.map((u) => <option key={u} value={u} />)}</datalist>
        </Field>
        <Field group label="Which way is progress?" error={issueFor(issues, 'meta.direction')}>
          <div className="flex gap-2" role="radiogroup">
            {([['down', 'Lower is better'], ['up', 'Higher is better']] as const).map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={meta.direction === v} onClick={() => set({ ...meta, direction: v })}
                className={`mh-focus flex-1 rounded-md border px-3 py-2 text-[13px] font-semibold ${meta.direction === v ? 'border-primary bg-primary/10 text-primary' : 'border-grey-300 text-tertiary-dark dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]'}`}>
                {v === 'down' ? '↓' : '↑'} {l}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Short code" optional help="If the indicator has one in a framework, e.g. “E7”.">
          <input className={input} value={meta.code} onChange={f('code')} placeholder="e.g. B8" />
        </Field>
      </div>
      <label className="flex items-start gap-2 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">
        <input type="checkbox" className="mt-1" checked={meta.isShare} onChange={(e) => set({ ...meta, isShare: e.target.checked, unit: e.target.checked && !meta.unit ? '%' : meta.unit })} />
        <span>It is a share in % <span className={muted}>(changes are then also shown in percentage points; store 25 % as 25)</span></span>
      </label>
      <Field label="Description" help="One or two sentences: what is measured, the geography (EU-27?) and any definition a reader needs." error={issueFor(issues, 'meta.description')}>
        <textarea className={`${input} h-24`} value={meta.description} onChange={f('description')} placeholder="e.g. Heat pumps sold as a share of all heat generators sold for space heating in the EU-27." />
      </Field>
    </div>
  );
}

function BenchmarkFields({ b, set, issues, unit, prefix = 'bm' }: { b: BmDraft; set: (b: BmDraft) => void; issues: Issue[]; unit: string; prefix?: string }) {
  const f = (k: keyof BmDraft) => (e: { target: { value: string } }) => set({ ...b, [k]: e.target.value });
  const e = (k: string) => issueFor(issues, `${prefix}.${k}`);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field group label="Target year" error={e('year')} warn={issueFor(issues, `${prefix}.year`, 'warning')}>
          <div className="flex gap-1">
            {['2030', '2040', '2050'].map((y) => (
              <button key={y} type="button" onClick={() => set({ ...b, year: y })} aria-pressed={b.year === y}
                className={`mh-focus flex-1 rounded-md border px-2 py-2 text-[13px] font-semibold ${b.year === y ? 'border-primary bg-primary/10 text-primary' : 'border-grey-300 text-tertiary-dark dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]'}`}>{y}</button>
            ))}
            <input className={`${input} w-20`} inputMode="numeric" value={['2030', '2040', '2050'].includes(b.year) ? '' : b.year} onChange={f('year')} placeholder="other" aria-label="Other year" />
          </div>
        </Field>
        <Field label={`Value${unit ? ` (${unit})` : ''}`} error={e('value')} warn={issueFor(issues, `${prefix}.value`, 'warning')}>
          <input className={`${input} font-mono tabular-nums`} inputMode="decimal" value={b.value} onChange={f('value')} placeholder="e.g. 42.5" />
        </Field>
        <Field label="Kind" error={e('kind')}>
          <select className={input} value={b.kind} onChange={f('kind')}>
            <option value="">Choose…</option>
            {(Object.keys(KIND_LABEL) as BenchmarkKind[]).filter((k) => k !== 'scenario-pathway').map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Short label" help="Shown on chips and in tables." error={e('label')}>
        <input className={input} value={b.label} onChange={f('label')} placeholder="e.g. RED III target 2030" />
      </Field>
      <Field label="What it is and how it was derived" error={e('description')}>
        <textarea className={`${input} h-20`} value={b.description} onChange={f('description')} placeholder="e.g. Binding EU-level target for renewables in gross final energy consumption, Art. 3(1) of Directive (EU) 2023/2413." />
      </Field>
      <label className="flex items-center gap-2 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">
        <input type="checkbox" checked={b.defaultOn} onChange={(e) => set({ ...b, defaultOn: e.target.checked })} />
        Selected by default when the indicator is opened (and used for the default score)
      </label>
    </div>
  );
}

function NewIndicator({ file, subs, done }: { file: IndicatorDatabaseFile; subs: Subs; done: (s: Submission) => void }) {
  const [d, setD, clear, saved] = useDraft<NewDraft>('new', { meta: EMPTY_META, rows: [], benchmarks: [], source: EMPTY_SOURCE, reason: '', explain: {}, step: 0 });
  const { busy, serverIssues, run } = useSubmitter(subs);
  const { points, cell } = rowsToPoints(d.rows);
  const id = slugId(d.meta.name);
  const input_: SubmissionInput = {
    kind: 'indicator', indicatorId: id, reason: d.reason, source: d.source,
    payload: { meta: d.meta, points, benchmarks: d.benchmarks.map(bmOut) },
    warnings: [],
  };
  const issues = useMemo(() => {
    const v = validateSubmission(input_, file.indicators);
    if (points.length < 2) v.push({ code: 'few-values', level: 'error', field: 'points', message: 'Add at least two yearly values, so a historic pace can be computed.' });
    if (cell.size) v.push({ code: 'cells', level: 'error', field: 'points', message: `${cell.size} row${cell.size > 1 ? 's' : ''} in the values table cannot be read.` });
    return [...v, ...serverIssues.filter((s) => !v.some((x) => x.code === s.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, points.length, cell.size]);
  const steps = ['Describe', 'Yearly values', 'Benchmarks', 'Source', 'Check and submit'];
  const stepIssues = [
    issues.filter((i) => i.field?.startsWith('meta.')),
    issues.filter((i) => i.field === 'points' || /^\d{4}$/.test(i.field ?? '')),
    issues.filter((i) => i.field?.startsWith('bm.')),
    issues.filter((i) => i.field?.startsWith('source.')),
  ];
  const stepOk = (i: number) => i < 4 && !stepIssues[i].some((x) => x.level === 'error') && (i !== 1 || points.length >= 2) && (i !== 0 || !!d.meta.name);
  const go = (s: number) => setD({ ...d, step: s });
  const set = <K extends keyof NewDraft>(k: K, v: NewDraft[K]) => setD({ ...d, [k]: v });
  const nav = (
    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-grey-100 pt-4 dark:border-[var(--mh-border)]">
      {d.step > 0 && <button type="button" className={btnSecondary} onClick={() => go(d.step - 1)}>← Back</button>}
      {d.step < 4 && <button type="button" className={btnPrimary} onClick={() => go(d.step + 1)}>Continue →</button>}
      {d.step < 4 && !stepOk(d.step) && <span className={muted}>You can continue and come back; the last step lists what is missing.</span>}
      <span className={`ml-auto ${muted}`}>{saved ? `Draft saved in this browser · ${saved}` : 'Drafts save automatically in this browser'}</span>
      <button type="button" className="mh-focus text-[12.5px] text-tertiary underline" onClick={() => { if (window.confirm('Discard this draft?')) clear(); }}>Discard draft</button>
    </div>
  );
  const bmCards = d.benchmarks.map((b, i) => {
    const v = validateSubmission({ ...input_, payload: { ...input_.payload, benchmarks: [bmOut(b)] } }, file.indicators).filter((x) => x.field?.startsWith('bm.'));
    return (
      <div key={i} className={card}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Benchmark {i + 1}</h3>
          <button type="button" className="mh-focus text-[12.5px] text-tertiary underline hover:text-[#B3261E]" onClick={() => set('benchmarks', d.benchmarks.filter((_, j) => j !== i))}>Remove</button>
        </div>
        <BenchmarkFields b={b} set={(nb) => set('benchmarks', d.benchmarks.map((x, j) => (j === i ? nb : x)))} issues={v} unit={d.meta.unit} />
      </div>
    );
  });
  return (
    <section className={card} aria-label="Add a new indicator">
      <h2 className="mb-1 text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add a new indicator</h2>
      <p className={`mb-4 ${muted}`}>Five short steps. Nothing is published until a reviewer checks it.</p>
      <Stepper steps={steps} at={d.step} go={go} done={stepOk} />
      {d.step === 0 && <MetaFields meta={d.meta} set={(m) => set('meta', m)} issues={issues} all={file.indicators} />}
      {d.step === 1 && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <ValuesEditor rows={d.rows} setRows={(r) => set('rows', r)} existing={[]} issues={issues} />
          <div><h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Preview</h3><PreviewChart existing={[]} points={points} benchmarks={d.benchmarks.map(bmOut).filter((b) => Number.isFinite(b.value))} unit={d.meta.unit} /></div>
        </div>
      )}
      {d.step === 2 && (
        <div className="space-y-4">
          <p className={muted}>Optional. Add the 2030, 2040 or 2050 values the indicator is scored against. Each needs a source (next step) and a short explanation.</p>
          {bmCards}
          <button type="button" className={btnSecondary} onClick={() => set('benchmarks', [...d.benchmarks, { ...EMPTY_BM, year: ['2030', '2040', '2050'][Math.min(d.benchmarks.length, 2)] }])}>+ Add a benchmark</button>
        </div>
      )}
      {d.step === 3 && (
        <>
          <p className={`mb-4 ${muted}`}>Where do the values and benchmarks come from? A reviewer uses this to check every number.</p>
          <SourceFields src={d.source} set={(s) => set('source', s)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
        </>
      )}
      {d.step === 4 && (
        <SubmitPanel
          issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy}
          summary={
            <div className="space-y-4">
              <SummaryList items={[
                ['Name', d.meta.name], ['System', d.meta.system ? SYSTEM_BY_ID[d.meta.system].name : ''], ['Unit', d.meta.unit],
                ['Progress', d.meta.direction === 'down' ? 'Lower is better' : d.meta.direction === 'up' ? 'Higher is better' : ''],
                ['Description', d.meta.description], ['Yearly values', pointsLine(points)],
                ['Benchmarks', d.benchmarks.map((b) => `${b.year}: ${b.value} (${b.label || 'no label'})`).join(' · ')],
                ['Source', d.source.producer ? sourceLine(d.source) : ''],
              ]} />
              <PreviewChart existing={[]} points={points} benchmarks={d.benchmarks.map(bmOut).filter((b) => Number.isFinite(b.value))} unit={d.meta.unit} />
              <div className="flex flex-wrap gap-2">{steps.slice(0, 4).map((s, i) => <button key={s} type="button" className="mh-focus text-[12.5px] font-semibold text-primary underline" onClick={() => go(i)}>Change {s.toLowerCase()}</button>)}</div>
            </div>
          }
          onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
        />
      )}
      {nav}
    </section>
  );
}

// ── task 2: yearly values ────────────────────────────────────────────────

interface ValDraft {
  id: string;
  rows: Row[];
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
}

function AddValues({ file, subs, done, initialId }: { file: IndicatorDatabaseFile; subs: Subs; done: (s: Submission) => void; initialId: string }) {
  const [d, setD, clear, saved] = useDraft<ValDraft>('values', { id: initialId, rows: [], source: EMPTY_SOURCE, reason: '', explain: {} });
  const { busy, serverIssues, run } = useSubmitter(subs);
  // Opened from an indicator page: switch to it unless the draft already holds values for another one.
  useEffect(() => {
    if (initialId && initialId !== d.id && !d.rows.length) setD((p) => ({ ...p, id: initialId, explain: {} }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);
  const ind = file.indicators.find((x) => x.id === d.id);
  const { points, cell } = rowsToPoints(d.rows);
  const input_: SubmissionInput = { kind: 'values', indicatorId: d.id, reason: d.reason, source: d.source, payload: { points }, warnings: [] };
  const issues = useMemo(() => {
    if (!ind) return [];
    const v = validateSubmission(input_, file.indicators);
    if (cell.size) v.push({ code: 'cells', level: 'error', field: 'points', message: `${cell.size} row${cell.size > 1 ? 's' : ''} in the values table cannot be read.` });
    return [...v, ...serverIssues.filter((s) => !v.some((x) => x.code === s.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, cell.size]);
  const set = <K extends keyof ValDraft>(k: K, v: ValDraft[K]) => setD({ ...d, [k]: v });
  const useStoredSource = () => ind && set('source', { producer: ind.source.split(/[—–-]/)[0].trim(), title: ind.source, url: ind.sourceUrl ?? '', locator: '', accessed: today() });
  return (
    <section className="space-y-5" aria-label="Add or update yearly values">
      <div className={card}>
        <h2 className="text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add or update yearly values</h2>
        <p className={`mb-4 ${muted}`}>For new years (e.g. the latest Eurostat release) or corrections. Stored values you replace stay in the history.</p>
        <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">1 · Which indicator?</h3>
        <IndicatorPicker all={file.indicators} value={d.id} onChange={(id) => setD({ ...d, id, rows: [], explain: {} })} />
      </div>
      {ind && (
        <>
          <div className={card}>
            <h3 className="mb-3 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">2 · The values <span className="font-normal text-tertiary">(in {ind.unit})</span></h3>
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <ValuesEditor rows={d.rows} setRows={(r) => set('rows', r)} existing={ind.series} issues={issues} />
              <div>
                <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Preview</h3>
                <PreviewChart existing={ind.series} points={points} benchmarks={ind.benchmarks.filter((b) => b.defaultOn)} unit={ind.unit} />
              </div>
            </div>
          </div>
          <div className={card}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">3 · Source of these values</h3>
              <button type="button" className="mh-focus text-[12.5px] font-semibold text-primary underline" onClick={useStoredSource}>Start from the indicator&apos;s stored source</button>
            </div>
            <SourceFields src={d.source} set={(s) => set('source', s)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
          <SubmitPanel
            issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy}
            summary={<SummaryList items={[['Indicator', `${ind.code ? `${ind.code} · ` : ''}${ind.name}`], ['Values', pointsLine(points)], ['Source', d.source.producer ? sourceLine(d.source) : '']]} />}
            onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
          />
          <p className={`text-right ${muted}`}>{saved ? `Draft saved in this browser · ${saved}` : 'Drafts save automatically in this browser'} · <button type="button" className="mh-focus underline" onClick={() => { if (window.confirm('Discard this draft?')) clear(); }}>Discard draft</button></p>
        </>
      )}
    </section>
  );
}

// ── task 3: benchmark ────────────────────────────────────────────────────

interface BmTaskDraft {
  id: string;
  b: BmDraft;
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
}

function AddBenchmark({ file, subs, done, initialId }: { file: IndicatorDatabaseFile; subs: Subs; done: (s: Submission) => void; initialId: string }) {
  const [d, setD, clear, saved] = useDraft<BmTaskDraft>('benchmark', { id: initialId, b: EMPTY_BM, source: EMPTY_SOURCE, reason: '', explain: {} });
  const { busy, serverIssues, run } = useSubmitter(subs);
  useEffect(() => {
    if (initialId && initialId !== d.id) setD((p) => ({ ...p, id: initialId, explain: {} }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);
  const ind = file.indicators.find((x) => x.id === d.id);
  const input_: SubmissionInput = { kind: 'benchmark', indicatorId: d.id, reason: d.reason, source: d.source, payload: { benchmark: bmOut(d.b) }, warnings: [] };
  const issues = useMemo(() => {
    if (!ind) return [];
    const v = validateSubmission(input_, file.indicators);
    return [...v, ...serverIssues.filter((s) => !v.some((x) => x.code === s.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues]);
  const set = <K extends keyof BmTaskDraft>(k: K, v: BmTaskDraft[K]) => setD({ ...d, [k]: v });
  const bo = bmOut(d.b);
  return (
    <section className="space-y-5" aria-label="Add a benchmark">
      <div className={card}>
        <h2 className="text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add a benchmark</h2>
        <p className={`mb-4 ${muted}`}>A value for 2030, 2040 or 2050 the indicator is compared with: a policy target, a report benchmark or a scenario value.</p>
        <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">1 · Which indicator?</h3>
        <IndicatorPicker all={file.indicators} value={d.id} onChange={(id) => setD({ ...d, id, explain: {} })} />
      </div>
      {ind && (
        <>
          <div className={card}>
            <h3 className="mb-3 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">2 · The benchmark</h3>
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <BenchmarkFields b={d.b} set={(b) => set('b', b)} issues={issues} unit={ind.unit} />
              <div>
                <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Preview</h3>
                <PreviewChart existing={ind.series} points={[]} benchmarks={[...ind.benchmarks.filter((b) => b.defaultOn), ...(Number.isFinite(bo.value) && bo.year ? [bo] : [])]} unit={ind.unit} />
                {ind.benchmarks.length > 0 && (
                  <p className={`mt-2 ${muted}`}>Already stored: {ind.benchmarks.map((b) => `${b.year} ${b.label} (${b.value.toLocaleString('en-GB')})`).join(' · ')}</p>
                )}
              </div>
            </div>
          </div>
          <div className={card}>
            <h3 className="mb-3 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">3 · Source of the benchmark</h3>
            <SourceFields src={d.source} set={(s) => set('source', s)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
          <SubmitPanel
            issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy}
            summary={<SummaryList items={[['Indicator', ind.name], ['Benchmark', `${d.b.year}: ${d.b.value} ${ind.unit} — ${d.b.label}`], ['Kind', d.b.kind ? KIND_LABEL[d.b.kind as BenchmarkKind] : ''], ['Source', d.source.producer ? sourceLine(d.source) : '']]} />}
            onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
          />
          <p className={`text-right ${muted}`}>{saved ? `Draft saved in this browser · ${saved}` : 'Drafts save automatically in this browser'}</p>
        </>
      )}
    </section>
  );
}

// ── review queue and history ─────────────────────────────────────────────

const STATUS_STYLE: Record<SubmissionStatus, string> = {
  pending: 'bg-[#FFF1D6] text-[#6B4500]',
  published: 'bg-[#DFF3EC] text-[#0B5D45]',
  rejected: 'bg-[#FDECEA] text-[#7A1C16]',
  withdrawn: 'bg-grey-100 text-tertiary',
};

export function StatusBadge({ s }: { s: SubmissionStatus }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLE[s]}`}>{STATUS_LABEL[s]}</span>;
}

function SubmissionCard({ s, file, me, act, openIndicator }: { s: Submission; file: IndicatorDatabaseFile; me: { id: string; isAdmin: boolean }; act: Subs['act']; openIndicator: (id: string) => void }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const ind = file.indicators.find((d) => d.id === s.indicatorId);
  const mine = s.submittedBy === me.id;
  const doAct = async (a: 'publish' | 'reject' | 'withdraw') => {
    if ((a === 'reject' || (a === 'withdraw' && s.status === 'published')) && !note.trim()) {
      showToast({ tone: 'warning', message: 'Add a note first', description: 'Say why, so the author and the history know.' });
      return;
    }
    setBusy(true);
    try {
      await act(s.id, a, note);
      showToast({ tone: 'success', message: a === 'publish' ? 'Published' : a === 'reject' ? 'Rejected' : 'Withdrawn' });
    } catch (e) {
      showToast({ tone: 'danger', message: 'That did not work', description: (e as Error).message, timeoutMs: 12000 });
    } finally {
      setBusy(false);
    }
  };
  const detail = (() => {
    if (s.kind === 'values') return pointsLine(s.payload.points) + ': ' + s.payload.points.slice(0, 8).map((p) => `${p.year} = ${p.value.toLocaleString('en-GB')}`).join(', ') + (s.payload.points.length > 8 ? ', …' : '');
    if (s.kind === 'benchmark') return `${s.payload.benchmark.year}: ${s.payload.benchmark.value.toLocaleString('en-GB')} — ${s.payload.benchmark.label} (${KIND_LABEL[s.payload.benchmark.kind]})`;
    const m = s.payload.meta;
    return `${m.name} · ${SYSTEM_BY_ID[m.system as keyof typeof SYSTEM_BY_ID]?.name ?? m.system} · ${m.unit} · ${pointsLine(s.payload.points)}${s.payload.benchmarks.length ? ` · ${s.payload.benchmarks.length} benchmark(s)` : ''}`;
  })();
  return (
    <li className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge s={s.status} />
        <span className="text-[12px] font-semibold uppercase tracking-wide text-tertiary">{KIND_TEXT[s.kind]}</span>
        <button type="button" className="mh-focus text-[13.5px] font-semibold text-primary hover:underline" onClick={() => openIndicator(s.indicatorId)}>
          {ind?.name ?? (s.kind === 'indicator' ? s.payload.meta.name : s.indicatorId)}
        </button>
        <span className={`ml-auto ${muted}`}>{s.submittedByName} · {s.createdAt.slice(0, 10)}</span>
      </div>
      <p className="mt-2 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">{detail}</p>
      <p className={`mt-1 ${muted}`}><b>Reason:</b> {s.reason}</p>
      <p className={`mt-1 ${muted}`}><b>Source:</b> {sourceLine(s.source)}</p>
      {s.warnings.length > 0 && (
        <ul className="mt-2 space-y-1 rounded-md bg-[#FFF8EC] p-2 text-[12.5px] text-[#6B4500] dark:bg-transparent dark:text-[#F0C27A]">
          {s.warnings.map((w, i) => <li key={i}>△ {w.message} <b>Author:</b> “{w.explanation}”</li>)}
        </ul>
      )}
      {s.reviewedAt && <p className={`mt-1 ${muted}`}><b>{STATUS_LABEL[s.status]}</b> by {s.reviewedByName} on {s.reviewedAt.slice(0, 10)}{s.reviewNote ? ` — “${s.reviewNote}”` : ''}</p>}
      {(s.status === 'pending' && (me.isAdmin || mine)) || (s.status === 'published' && me.isAdmin) ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-grey-100 pt-3 dark:border-[var(--mh-border)]">
          <input className={`${input} max-w-sm`} value={note} onChange={(e) => setNote(e.target.value)} placeholder={me.isAdmin ? 'Note for the author (needed to reject or withdraw)' : 'Note (optional)'} aria-label="Review note" />
          {me.isAdmin && s.status === 'pending' && <button type="button" className={btnPrimary} disabled={busy} onClick={() => doAct('publish')}>Publish</button>}
          {me.isAdmin && s.status === 'pending' && <button type="button" className={btnSecondary} disabled={busy} onClick={() => doAct('reject')}>Reject</button>}
          <button type="button" className={btnSecondary} disabled={busy} onClick={() => doAct('withdraw')}>Withdraw</button>
          {me.isAdmin && mine && s.status === 'pending' && <span className={muted}>This is your own submission — ideally a colleague reviews it.</span>}
        </div>
      ) : null}
    </li>
  );
}

function ReviewList({ file, list, me, act, openIndicator }: { file: IndicatorDatabaseFile; list: Submission[]; me: { id: string; isAdmin: boolean }; act: Subs['act']; openIndicator: (id: string) => void }) {
  const [status, setStatus] = useState<SubmissionStatus | 'all' | 'mine'>('pending');
  const counts = (st: SubmissionStatus) => list.filter((s) => s.status === st).length;
  const rows = [...list]
    .filter((s) => (status === 'all' ? true : status === 'mine' ? s.submittedBy === me.id : s.status === status))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <section aria-label="Review submissions" className="space-y-4">
      <div className={card}>
        <h2 className="text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Submissions and review</h2>
        <p className={`mb-3 ${muted}`}>
          {me.isAdmin
            ? 'You are a reviewer: open the source, check the numbers, then publish or reject with a note. Nothing is ever deleted; a published change can be withdrawn later with a reason.'
            : 'Everything the team has submitted. Reviewers publish or reject; you can withdraw your own pending submissions.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {(['pending', 'published', 'rejected', 'withdrawn'] as SubmissionStatus[]).map((st) => <FilterPill key={st} label={STATUS_LABEL[st]} active={status === st} count={counts(st)} onClick={() => setStatus(st)} />)}
          <FilterPill label="Mine" active={status === 'mine'} count={list.filter((s) => s.submittedBy === me.id).length} onClick={() => setStatus('mine')} />
          <FilterPill label="All" active={status === 'all'} count={list.length} onClick={() => setStatus('all')} />
        </div>
      </div>
      {rows.length === 0 ? (
        <EmptyState title={status === 'pending' ? 'Nothing waiting for review' : 'No submissions here'} body={status === 'pending' ? 'All submissions have been handled.' : 'Choose another filter above.'} />
      ) : (
        <ul className="space-y-3">{rows.map((s) => <SubmissionCard key={s.id} s={s} file={file} me={me} act={act} openIndicator={openIndicator} />)}</ul>
      )}
    </section>
  );
}

/** History of team submissions for one indicator (shown on the Analyse view). */
export function TeamHistory({ list, id }: { list: Submission[]; id: string }) {
  const rows = list.filter((s) => s.indicatorId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!rows.length) return null;
  return (
    <section className={`${card} mt-5`} aria-label="Team changes to this indicator">
      <h3 className={h2}>Team changes to this indicator</h3>
      <ul className="mt-3 space-y-2 text-[13px]">
        {rows.map((s) => (
          <li key={s.id} className="flex flex-wrap items-baseline gap-2">
            <StatusBadge s={s.status} />
            <span className="font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">{KIND_TEXT[s.kind]}</span>
            <span className={muted}>{s.kind === 'values' ? pointsLine(s.payload.points) : s.kind === 'benchmark' ? `${s.payload.benchmark.year}: ${s.payload.benchmark.label}` : 'created'} · {s.submittedByName}, {s.createdAt.slice(0, 10)} · “{s.reason}”</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── the view ─────────────────────────────────────────────────────────────

export default function ContributeView({ file, subs, task, setTask, focusId, openIndicator }: {
  file: IndicatorDatabaseFile; subs: Subs; task: Task; setTask: (t: Task) => void; focusId: string; openIndicator: (id: string) => void;
}) {
  const { requireAuth } = useAuth();
  const [done, setDone] = useState<Submission | null>(null);
  const st = subs.st;
  useEffect(() => setDone(null), [task]);

  if (st.state === 'loading') return <LoadingState label="Checking your sign-in and loading the team submissions…" />;
  if (st.state === 'signed-out')
    return (
      <EmptyState
        title="Sign in to add or update data"
        body="Your additions are saved with your name, so a reviewer can check them and the history shows who changed what. No Excel and no code needed."
        primaryAction={{ label: 'Sign in', onClick: () => void requireAuth('Sign in to add data to the Indicator Database.') }}
      />
    );
  if (st.state === 'not-configured')
    return <ErrorState title="Team submissions are not available on this server" body={st.message} hint="An administrator has to apply migration 092 and set SUPABASE_SERVICE_ROLE_KEY. The database itself still works read-only." />;
  if (st.state === 'error') return <ErrorState title="The team submissions could not be loaded" body={st.message} primaryAction={{ label: 'Retry', onClick: subs.reload }} />;

  const pending = st.subs.filter((s) => s.status === 'pending').length;
  const mine = st.subs.filter((s) => s.submittedBy === st.me.id).length;
  if (done) return <Done sub={done} file={file} onAnother={() => { setDone(null); setTask('home'); }} openIndicator={openIndicator} toReview={() => { setDone(null); setTask('review'); }} />;

  const back = task !== 'home' && (
    <button type="button" className="mh-focus mb-3 text-[13px] font-semibold text-primary underline" onClick={() => setTask('home')}>← All tasks</button>
  );
  if (task === 'new') return <>{back}<NewIndicator file={file} subs={subs} done={setDone} /></>;
  if (task === 'values') return <>{back}<AddValues file={file} subs={subs} done={setDone} initialId={focusId} /></>;
  if (task === 'benchmark') return <>{back}<AddBenchmark file={file} subs={subs} done={setDone} initialId={focusId} /></>;
  if (task === 'review') return <>{back}<ReviewList file={file} list={st.subs} me={st.me} act={subs.act} openIndicator={openIndicator} /></>;

  const tiles: { t: Task; icon: string; title: string; body: string }[] = [
    { t: 'values', icon: '📈', title: 'Add or update yearly values', body: 'New years or corrections for an existing indicator. Paste a row from Excel or type.' },
    { t: 'benchmark', icon: '🎯', title: 'Add a benchmark', body: 'A 2030, 2040 or 2050 value to compare an indicator with, with its source.' },
    { t: 'new', icon: '➕', title: 'Add a new indicator', body: 'Describe it, add its values and benchmarks, give the source — five short steps.' },
    { t: 'review', icon: '✅', title: `Submissions and review${pending ? ` (${pending} pending)` : ''}`, body: st.me.isAdmin ? 'Check and publish what the team submitted.' : `See what is pending and published. You have made ${mine}.` },
  ];
  return (
    <section aria-label="Add or update data" className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {tiles.map((x) => (
          <button key={x.t} type="button" onClick={() => setTask(x.t)}
            className="mh-focus group flex items-start gap-3 rounded-lg border border-grey-200 bg-white p-4 text-left transition hover:border-primary hover:shadow-sm motion-reduce:transition-none dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
            <span className="text-[26px] leading-none" aria-hidden="true">{x.icon}</span>
            <span>
              <span className="block text-[15px] font-bold text-tertiary-dark group-hover:text-primary dark:text-[var(--mh-fg)]">{x.title}</span>
              <span className={`mt-1 block ${muted}`}>{x.body}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-tertiary-dark dark:text-[var(--mh-fg)]">How it works</h3>
        <ol className={`mt-2 grid gap-2 sm:grid-cols-4 ${muted}`}>
          <li><b>1. Enter.</b> Type or paste from Excel; the page checks every number as you go.</li>
          <li><b>2. Source.</b> Say who produced the figures and where in the source they are.</li>
          <li><b>3. Submit.</b> It shows at once on the page, marked “Pending review”.</li>
          <li><b>4. Review.</b> A reviewer publishes or rejects it. Nothing is ever deleted.</li>
        </ol>
      </div>
    </section>
  );
}
