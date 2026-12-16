/**
 * M · 57 — "Add or update data": team submissions without Excel or code.
 *
 * Three guided tasks and a review queue:
 *   1. New indicator — data first: paste the yearly values into the entry
 *      table (DataGrid.tsx), then describe it, add benchmarks in a table,
 *      give the source, check and submit.
 *   2. Yearly values — pick an indicator, paste into the same table (or
 *      type), see row by row what is new and what replaces a stored value,
 *      give the source, submit.
 *   3. Benchmark — one form for a 2030/2040/2050 value with its source.
 *   4. Review — pending changes; reviewers publish or reject, authors withdraw.
 *
 * Rules (see src/lib/indicator-database/submissions.ts for the reasons):
 * every submission has a reason and a structured source; errors block,
 * warnings can be accepted with an explanation that is stored; nothing is
 * ever blanked or deleted silently; drafts autosave in this browser.
 *
 * The forms can be filled in without being signed in (the draft stays in
 * the browser); only "Submit for review" needs the sign-in, and says so.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { useAuth } from '@/lib/auth-context';
import { showToast } from '@/components/ui/ToastHost';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import { KIND_LABEL, SYSTEMS, SYSTEM_BY_ID, type BenchmarkKind, type DbIndicator, type IndicatorDatabaseFile, type SeriesPoint } from '@/lib/indicator-database/types';
import {
  KIND_TEXT, STATUS_LABEL, UNIT_SUGGESTIONS, blocking, readCell, similarIndicators, slugId, today,
  validateBenchmark, validateSubmission, warningKey,
  type AcceptedWarning, type BenchmarkInput, type IndicatorMeta, type Issue, type SourceRef, type Submission,
  type SubmissionInput, type SubmissionStatus, type YearValue,
} from '@/lib/indicator-database/submissions';
import { canonical, splitBlock } from '@/lib/indicator-database/paste';
import DataGrid, { PasteLayouts, rowsToPoints, type PasteInfo, type Row } from './DataGrid';
import { SubmitError, type useSubmissions } from './useSubmissions';

export type { Row };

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

// ── may this visitor submit right now? ───────────────────────────────────
// The forms stay usable in every state; only the submit button is gated, and
// it always says why. A failure never looks like "nothing to do".

type Gate =
  | null
  | { kind: 'loading' }
  | { kind: 'signed-out'; signIn: () => void }
  | { kind: 'unavailable'; title: string; message: string; hint?: string; retry?: () => void };
const GateContext = createContext<Gate>(null);

/** One line in "Still to fix": the message and, where known, the way to the field. */
interface ToFix {
  message: string;
  go?: () => void;
}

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
      {showError && <span role="alert" className="mt-1 block text-[12.5px] font-medium text-[var(--mh-status-danger)]">⚠ {error}</span>}
      {!showError && warn && <span className="mt-1 block text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]"><span className="text-[var(--mh-status-warning)]" aria-hidden="true">△</span> {warn}</span>}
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

// ── preview of the values being entered ─────────────────────────────────

function PreviewChart({ existing, points, benchmarks, unit }: { existing: SeriesPoint[]; points: YearValue[]; benchmarks: { year: number; value: number }[]; unit: string }) {
  const all = [...existing, ...points, ...benchmarks];
  if (all.length < 1) return <p className={`rounded-md border border-dashed border-grey-300 px-3 py-8 text-center ${muted}`}>The chart appears as soon as there are values.</p>;
  const W = 640, H = 230, M = { l: 54, r: 12, t: 12, b: 28 };
  const xs = all.map((p) => p.year), vs = all.map((p) => p.value);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo > 0 && lo < hi * 0.5) lo = 0;
  // Round axis: the step is 1, 2, 2.5 or 5 times a power of ten, and the axis runs between multiples of it.
  const raw = (hi - lo || Math.abs(hi) || 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const tick = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((t) => t >= raw)!;
  lo = Math.floor(lo / tick) * tick;
  hi = Math.ceil(hi / tick) * tick;
  if (hi === lo) hi = lo + tick;
  const X = (y: number) => M.l + ((y - x0) / (x1 - x0)) * (W - M.l - M.r);
  const Y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const merged = new Map(existing.map((p) => [p.year, p.value]));
  for (const p of points) merged.set(p.year, p.value);
  const line = (pts: { year: number; value: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.value).toFixed(1)}`).join('');
  const ticks = Array.from({ length: Math.round((hi - lo) / tick) + 1 }, (_, i) => lo + i * tick);
  // Short series get a label for every year (or every second one); long ones every 5, 10, … years.
  const span = x1 - x0;
  const step = span <= 6 ? 1 : span <= 14 ? 2 : Math.ceil(span / 8 / 5) * 5;
  const years: number[] = [];
  for (let y = Math.ceil(x0 / step) * step; y <= x1; y += step) years.push(y);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[680px]" role="img" aria-label={`Preview: stored values, the values of this submission and benchmarks, in ${unit}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={Y(t)} y2={Y(t)} stroke={C.grid} />
            <text x={M.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="10.5" fill="#5F6F7E">{Number(t.toPrecision(10)).toLocaleString('en-GB', { maximumFractionDigits: 6 })}</text>
          </g>
        ))}
        {years.map((y) => <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#5F6F7E">{y}</text>)}
        {existing.length > 1 && <path d={line(existing)} fill="none" stroke={C.stored} strokeWidth={1.6} />}
        {points.length > 0 && <path d={line([...merged].map(([year, value]) => ({ year, value })).sort((a, b) => a.year - b.year))} fill="none" stroke={C.added} strokeWidth={1.4} strokeDasharray="4 3" />}
        {points.map((p, i) => <circle key={i} cx={X(p.year)} cy={Y(p.value)} r={3.6} fill={C.added} />)}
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
    <div className="rounded-lg border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] p-4" data-guide="warnings">
      <h3 className="text-[13.5px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Please check {warns.length === 1 ? 'this' : `these ${warns.length} points`}</h3>
      <p className="mt-0.5 text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">If it is correct, say briefly why. The reviewer sees your explanation.</p>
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

function SubmitPanel({ issues, explain, setExplain, reason, setReason, onSubmit, busy, summary, toFix }: {
  issues: Issue[]; explain: Record<string, string>; setExplain: (e: Record<string, string>) => void;
  reason: string; setReason: (s: string) => void; onSubmit: () => void; busy: boolean; summary: ReactNode;
  /** What is left, with a way to each field. Without it the list is built from the errors. */
  toFix?: ToFix[];
}) {
  const gate = useContext(GateContext);
  const { errors, unexplained } = blocking(issues, accepted(issues, explain));
  const left: ToFix[] = toFix ?? [...new Set(errors.filter((e) => e.field !== 'reason').map((e) => e.message))].map((message) => ({ message }));
  const ready = errors.length === 0 && unexplained.length === 0;
  // The note beside the button counts the same lines as the red list. The missing reason is not in
  // that list (its field, directly above, says so itself), so it is named separately.
  const noReason = errors.some((e) => e.field === 'reason');
  const things = (n: number) => `${n} thing${n > 1 ? 's' : ''}`;
  const note = left.length ? `${things(left.length)} still to fix, listed above${noReason ? ', and the reason is missing' : ''}.`
    : noReason ? 'Say why you are making this change, in the field above.'
    : errors.length ? `${things(errors.length)} to fix.`
    : unexplained.length ? `Explain ${unexplained.length} point${unexplained.length > 1 ? 's' : ''} above.`
    : 'Ready. A reviewer publishes it; until then it shows as “Pending review”.';
  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className={h2}>Check your submission</h3>
        <div className="mt-3">{summary}</div>
      </div>
      <Field label="Why are you making this change?" help="One line for the reviewer and the history, e.g. “Eurostat published the 2024 values on 3 December 2026”." error={issueFor(issues, 'reason')}>
        <input className={input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for the change" data-guide="reason" />
      </Field>
      <WarningsPanel issues={issues} explain={explain} setExplain={setExplain} />
      {left.length > 0 && (
        <div role="alert" className="rounded-lg border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] p-4 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]" data-guide="to-fix">
          <b>Still to fix ({left.length}):</b>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {left.slice(0, 10).map((e, i) => (
              <li key={i}>
                {e.go ? <button type="button" className="mh-focus text-left underline decoration-dotted underline-offset-2 hover:decoration-solid" onClick={e.go}>{e.message} <span aria-hidden="true">→</span></button> : e.message}
              </li>
            ))}
            {left.length > 10 && <li>… and {left.length - 10} more.</li>}
          </ul>
        </div>
      )}
      {gate?.kind === 'signed-out' ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-primary bg-surface-blue p-4 dark:bg-[var(--mh-card)]">
          <button type="button" className={btnPrimary} onClick={gate.signIn}>Sign in to submit</button>
          <span className="max-w-xl text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">
            Submissions are saved with your name, so the reviewer knows whom to ask. What you entered stays in this browser while you sign in.
          </span>
        </div>
      ) : gate?.kind === 'unavailable' ? (
        <div role="alert" className="rounded-lg border-2 border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] p-4 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">
          <b>Nothing can be submitted right now.</b> {gate.title}: {gate.message} What you entered stays in this browser.
          {gate.retry && <button type="button" className="mh-focus ml-2 font-semibold text-primary underline" onClick={gate.retry}>Try again</button>}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={btnPrimary} onClick={onSubmit} disabled={busy || !ready || gate?.kind === 'loading'} data-guide="submit">
            {busy ? 'Submitting…' : 'Submit for review'}
          </button>
          <span className={muted}>
            {gate?.kind === 'loading' ? 'Checking your sign-in…' : note}
          </span>
        </div>
      )}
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
    <div className={`${card} border-secondary/50`} data-guide="done">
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
  /** What the paste revealed (heading of the series, % signs); offered on "Describe it". */
  hint: PasteInfo | null;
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
/** The benchmark table starts with one empty row for each of the three target years. */
const SEED_BMS: BmDraft[] = ['2030', '2040', '2050'].map((year) => ({ ...EMPTY_BM, year }));
/** A benchmark row counts once something besides the year is filled in; empty rows are ignored. */
const bmStarted = (b: BmDraft) => !!(b.value.trim() || b.label.trim() || b.description.trim() || b.kind);
const bmOut = (b: BmDraft): BenchmarkInput => {
  const c = readCell(b.value);
  return { year: Number(b.year), value: c.ok ? c.value : NaN, label: b.label.trim(), kind: b.kind as BenchmarkKind, description: b.description.trim(), defaultOn: b.defaultOn };
};
const BM_KINDS = (Object.keys(KIND_LABEL) as BenchmarkKind[]).filter((k) => k !== 'scenario-pathway');

function MetaFields({ meta, set, issues, all, hint }: { meta: IndicatorMeta; set: (m: IndicatorMeta) => void; issues: Issue[]; all: DbIndicator[]; hint: PasteInfo | null }) {
  const f = (k: keyof IndicatorMeta) => (e: { target: { value: string } }) => set({ ...meta, [k]: e.target.value });
  const sim = useMemo(() => (meta.name.trim().length > 6 ? similarIndicators(meta.name, all) : []), [meta.name, all]);
  const offer = 'mh-focus rounded-md border border-secondary bg-white px-2.5 py-1 text-[12.5px] font-semibold text-secondary hover:bg-secondary/5 dark:bg-transparent';
  const offerName = hint?.label && !meta.name.trim();
  const offerShare = hint?.percent && !meta.isShare;
  return (
    <div className="space-y-4">
      {(offerName || offerShare) && (
        <div className="space-y-2 rounded-lg border border-secondary/50 bg-surface-teal p-3 text-[13px] text-tertiary-dark dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]">
          <p className="font-bold">From your paste</p>
          {offerName && (
            <p className="flex flex-wrap items-center gap-2">
              The series was headed “{hint!.label}”.
              <button type="button" className={offer} onClick={() => set({ ...meta, name: hint!.label! })}>Use it as the name</button>
            </p>
          )}
          {offerShare && (
            <p className="flex flex-wrap items-center gap-2">
              The cells carried a % sign.
              <button type="button" className={offer} onClick={() => set({ ...meta, isShare: true, unit: meta.unit || '%' })}>It is a share in %</button>
            </p>
          )}
        </div>
      )}
      <Field label="Name" help="What the indicator measures, as a reader would say it." error={issueFor(issues, 'meta.name')}>
        <input className={input} value={meta.name} onChange={f('name')} placeholder="e.g. Share of heat pumps in heating sales" data-guide="name" />
      </Field>
      {sim.length > 0 && (
        <div className="rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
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
        <input type="checkbox" className="mh-focus mt-1" checked={meta.isShare} onChange={(e) => set({ ...meta, isShare: e.target.checked, unit: e.target.checked && !meta.unit ? '%' : meta.unit })} />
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
            {BM_KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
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
        <input type="checkbox" className="mh-focus" checked={b.defaultOn} onChange={(e) => set({ ...b, defaultOn: e.target.checked })} />
        Selected by default when the indicator is opened (and used for the default score)
      </label>
    </div>
  );
}

// The description cell grows with its text (about 48 characters to a line), so that what is checked is all visible.
/** The columns of the benchmark table that take pasted text, left to right. */
const BM_COLS = ['year', 'value', 'label', 'description'] as const;
type BmCol = (typeof BM_COLS)[number];
const BM_NEED: Record<string, string> = { year: 'the target year', value: 'the value as a number', label: 'a short label', kind: 'the kind', description: 'a sentence on what it is and where it comes from' };

/**
 * Benchmarks as a table: one row per target value. Empty rows are ignored, so
 * the three seeded years cost nothing when an indicator has no benchmark.
 * A block copied from Excel can be pasted into it (Year, Value, Label, What it is).
 */
function BenchmarkTable({ rows, setRows, unit, isShare, lastYear }: { rows: BmDraft[]; setRows: (r: BmDraft[]) => void; unit: string; isShare: boolean; lastYear: number | null }) {
  const patch = (i: number, p: Partial<BmDraft>) => setRows(rows.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const onPaste = (e: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>, i: number, col: BmCol) => {
    let m = splitBlock(e.clipboardData.getData('text/plain'));
    if (!m.length || (m.length === 1 && m[0].length === 1)) return; // one cell: the browser pastes it into the field
    e.preventDefault();
    const c0 = BM_COLS.indexOf(col);
    // A heading row ("Year  Value  Label") holds no number at all: leave it out, and say so.
    const heading = m.length > 1 && m[0].every((c) => !readCell(c).ok);
    if (heading) m = m.slice(1);
    const width = Math.max(...m.map((l) => l.length));
    const next = rows.map((r) => ({ ...r }));
    m.forEach((line, k) => {
      while (next.length <= i + k) next.push({ ...EMPTY_BM, year: '' });
      line.forEach((cell, j) => {
        const key = BM_COLS[c0 + j];
        if (!key || !cell.trim()) return;
        if (key === 'value') {
          const c = readCell(cell);
          next[i + k].value = c.ok ? canonical(c.value) : cell.trim();
        } else next[i + k][key] = cell.trim();
      });
    });
    setRows(next);
    const unused = Math.max(0, c0 + width - BM_COLS.length);
    showToast({
      tone: unused ? 'warning' : 'success',
      message: `${m.length} benchmark row${m.length === 1 ? '' : 's'} pasted`,
      description: [
        heading ? 'The heading row was left out.' : '',
        unused ? `${unused} column${unused > 1 ? 's' : ''} on the right ${unused > 1 ? 'were' : 'was'} not used: the table takes Year, Value, Short label and What it is, in that order.` : '',
        'Choose the kind of each benchmark in the table.',
      ].filter(Boolean).join(' '),
      timeoutMs: unused ? 14000 : undefined,
    });
  };
  const cellCls = 'mh-focus block w-full bg-transparent px-2.5 py-[7px] text-[13px] text-tertiary-dark placeholder:text-grey-400 dark:text-[var(--mh-fg)]';
  const th = 'border-b border-grey-300 bg-grey-100 px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-tertiary-dark dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)]';
  const td = 'border-b border-l border-grey-200 p-0 align-top dark:border-[var(--mh-border)]';
  const started = rows.filter(bmStarted).length;
  return (
    <div className="space-y-3" data-guide="bm-table">
      <div className="overflow-x-auto rounded-lg border border-grey-300 bg-white [--mh-focus-ring-offset:-3px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
        <table className="w-full min-w-[860px] border-collapse">
          <caption className="sr-only">Benchmarks of the indicator, one row per target value. Empty rows are ignored.</caption>
          <thead>
            <tr>
              <th scope="col" className={`${th} w-[76px]`}>Year</th>
              <th scope="col" className={`${th} w-[120px] border-l`}>Value{unit ? <span className="ml-1 font-normal normal-case tracking-normal text-tertiary"> in {unit}</span> : null}</th>
              <th scope="col" className={`${th} w-[210px] border-l`}>Short label</th>
              <th scope="col" className={`${th} w-[170px] border-l`}>Kind</th>
              <th scope="col" className={`${th} border-l`}>What it is and where it comes from</th>
              <th scope="col" className={`${th} w-[70px] border-l text-center`} title="Selected when the indicator is opened, and used for the default score">Default</th>
              <th scope="col" className={`${th} w-9 border-l`}><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b, i) => {
              const on = bmStarted(b);
              const v = on ? validateBenchmark(bmOut(b), { isShare, lastYear }) : [];
              const errs = v.filter((x) => x.level === 'error');
              const warns = v.filter((x) => x.level === 'warning');
              const bad = (k: string) => errs.some((x) => x.field === `bm.${k}`);
              const mark = (k: string) => (bad(k) ? 'bg-[var(--mh-status-danger-bg)]' : '');
              const name = `benchmark ${b.year || `row ${i + 1}`}`;
              return (
                <tr key={i} className="group">
                  <td className={`${td} border-l-0 ${mark('year')}`}>
                    <input className={`${cellCls} font-mono tabular-nums`} inputMode="numeric" value={b.year} aria-label={`Year, ${name}`} aria-invalid={bad('year')}
                      onChange={(e) => patch(i, { year: e.target.value.replace(/[^0-9]/g, '').slice(0, 4) })} onPaste={(e) => onPaste(e, i, 'year')} />
                  </td>
                  <td className={`${td} ${mark('value')}`}>
                    <input className={`${cellCls} font-mono tabular-nums`} inputMode="decimal" value={b.value} aria-label={`Value, ${name}`} aria-invalid={bad('value')} placeholder={i === 0 && !started ? 'e.g. 42.5' : undefined}
                      onChange={(e) => patch(i, { value: e.target.value })} onPaste={(e) => onPaste(e, i, 'value')}
                      onBlur={() => { const c = readCell(b.value); if (c.ok && canonical(c.value) !== b.value) patch(i, { value: canonical(c.value) }); }} />
                  </td>
                  <td className={`${td} ${mark('label')}`}>
                    <input className={cellCls} value={b.label} aria-label={`Short label, ${name}`} aria-invalid={bad('label')} placeholder={i === 0 && !started ? 'e.g. RED III target 2030' : undefined}
                      onChange={(e) => patch(i, { label: e.target.value })} onPaste={(e) => onPaste(e, i, 'label')} />
                  </td>
                  <td className={`${td} ${mark('kind')}`}>
                    <select className={`${cellCls} cursor-pointer`} value={b.kind} aria-label={`Kind, ${name}`} aria-invalid={bad('kind')} onChange={(e) => patch(i, { kind: e.target.value as BenchmarkKind | '' })}>
                      <option value="">Choose…</option>
                      {BM_KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
                    </select>
                  </td>
                  <td className={`${td} ${mark('description')}`}>
                    <textarea className={`${cellCls} resize-none leading-snug`} rows={Math.min(6, Math.max(2, Math.ceil(b.description.length / 48)))} value={b.description} aria-label={`What it is, ${name}`} aria-invalid={bad('description')} placeholder={i === 0 && !started ? 'e.g. Binding EU target, Art. 3(1) of Directive (EU) 2023/2413' : undefined}
                      onChange={(e) => patch(i, { description: e.target.value })} onPaste={(e) => onPaste(e, i, 'description')} />
                    {on && (errs.length > 0 || warns.length > 0) && (
                      <p className="px-2.5 pb-1.5 text-[11.5px] leading-snug">
                        {errs.length > 0 && <span className="font-semibold text-[var(--mh-status-danger)]">⚠ Still needed: {errs.map((x) => BM_NEED[x.field!.slice(3)] ?? x.message).join(' · ')}. </span>}
                        {warns.map((w) => <span key={w.code} className="text-tertiary-dark dark:text-[var(--mh-fg)]"><span className="text-[var(--mh-status-warning)]" aria-hidden="true">△</span> {w.message} </span>)}
                      </p>
                    )}
                  </td>
                  <td className={`${td} text-center`}>
                    <input type="checkbox" className="mh-focus mt-2.5" checked={b.defaultOn} aria-label={`Selected by default, ${name}`} onChange={(e) => patch(i, { defaultOn: e.target.checked })} />
                  </td>
                  <td className={`${td} text-center`}>
                    <button type="button" tabIndex={-1} className="mh-focus mt-1 rounded px-2 py-1 text-[12px] text-tertiary hover:text-[var(--mh-status-danger)]" aria-label={`Remove ${name}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={btnSecondary} onClick={() => setRows([...rows, { ...EMPTY_BM, year: '' }])}>+ Add a row</button>
        <span className={muted}>
          {started ? `${started} benchmark${started === 1 ? '' : 's'} entered.` : 'No benchmark entered — that is fine, the indicator is then shown without a score.'} Rows left empty are ignored.
        </span>
      </div>
    </div>
  );
}

function NewIndicator({ file, subs, done }: { file: IndicatorDatabaseFile; subs: Subs; done: (s: Submission) => void }) {
  const [d, setD, clear, saved] = useDraft<NewDraft>('new2', { meta: EMPTY_META, rows: [], benchmarks: SEED_BMS, source: EMPTY_SOURCE, reason: '', explain: {}, step: 0, hint: null });
  const { busy, serverIssues, run } = useSubmitter(subs);
  const { points, cell } = rowsToPoints(d.rows);
  const id = slugId(d.meta.name);
  const bms = d.benchmarks.filter(bmStarted);
  const lastYear = points.length ? Math.max(...points.map((p) => p.year)) : null;
  const input_: SubmissionInput = {
    kind: 'indicator', indicatorId: id, reason: d.reason, source: d.source,
    payload: { meta: d.meta, points, benchmarks: bms.map(bmOut) },
    warnings: [],
  };
  const issues = useMemo(() => {
    const v = validateSubmission(input_, file.indicators);
    if (points.length < 2) v.push({ code: 'few-values', level: 'error', field: 'points', message: 'Add at least two yearly values, so a historic pace can be computed.' });
    if (cell.size) v.push({ code: 'cells', level: 'error', field: 'points', message: `${cell.size} row${cell.size > 1 ? 's' : ''} in the values table cannot be read (marked red).` });
    return [...v, ...serverIssues.filter((s) => !v.some((x) => x.code === s.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, points.length, cell.size]);
  const steps = ['Paste your data', 'Describe it', 'Benchmarks', 'Source', 'Check and submit'];
  const stepOf = (i: Issue): number | null =>
    i.field === 'points' || /^\d{4}$/.test(i.field ?? '') ? 0 : i.field?.startsWith('meta.') ? 1 : i.field?.startsWith('bm.') ? 2 : i.field?.startsWith('source.') ? 3 : null;
  // A step shows its tick once it holds something and nothing in it is wrong; the optional benchmark step stays a number while empty.
  const stepOk = (i: number) =>
    i < 4 && !issues.some((x) => x.level === 'error' && stepOf(x) === i) && (i !== 0 || points.length >= 2) && (i !== 1 || !!d.meta.name.trim()) && (i !== 2 || bms.length > 0) && (i !== 3 || !!d.source.producer.trim());
  const stepOpen = (i: number) => issues.some((x) => x.level === 'error' && stepOf(x) === i);
  const top = useRef<HTMLElement>(null);
  const go = (s: number) => {
    setD((p) => ({ ...p, step: s }));
    top.current?.scrollIntoView({ block: 'start' });
  };
  const set = <K extends keyof NewDraft>(k: K, v: NewDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  // "Still to fix", each line leading to its step. Benchmark lines name their row.
  const toFix: ToFix[] = [];
  const seen = new Set<string>();
  const addStep = (step: number | null) => {
    for (const e of issues) {
      if (e.level !== 'error' || e.field === 'reason' || e.field?.startsWith('bm.') || stepOf(e) !== step || seen.has(e.message)) continue;
      seen.add(e.message);
      toFix.push({ message: e.message, go: step == null ? undefined : () => go(step) });
    }
  };
  addStep(0);
  addStep(1);
  for (const b of bms) {
    const need = validateBenchmark(bmOut(b), { isShare: d.meta.isShare, lastYear }).filter((x) => x.level === 'error').map((x) => BM_NEED[x.field!.slice(3)] ?? x.message);
    if (need.length) toFix.push({ message: `Benchmark ${b.year || '(no year)'}: still needs ${need.join(', ')}.`, go: () => go(2) });
  }
  addStep(3);
  addStep(null);
  const bmChart = bms.map(bmOut).filter((b) => Number.isFinite(b.value) && Number.isInteger(b.year));
  const nav = (
    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-grey-100 pt-4 dark:border-[var(--mh-border)]">
      {d.step > 0 && <button type="button" className={btnSecondary} onClick={() => go(d.step - 1)}>← Back</button>}
      {d.step < 4 && <button type="button" className={btnPrimary} onClick={() => go(d.step + 1)} data-guide="continue">Continue: {steps[d.step + 1].toLowerCase()} →</button>}
      {d.step < 4 && stepOpen(d.step) && <span className={muted}>You can continue and come back; the last step lists what is missing.</span>}
      <span className={`ml-auto ${muted}`}>{saved ? `Draft saved in this browser · ${saved}` : 'Drafts save automatically in this browser'}</span>
      <button type="button" className="mh-focus text-[12.5px] text-tertiary underline" onClick={() => { if (window.confirm('Discard this draft? Everything you entered for this new indicator is removed.')) clear(); }}>Discard draft</button>
    </div>
  );
  return (
    <section ref={top} className={`${card} scroll-mt-28`} aria-label="Add a new indicator">
      <h2 className="mb-1 text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add a new indicator</h2>
      <p className={`mb-4 ${muted}`}>Start with the numbers: paste them from Excel. Then four short steps. Nothing is published until a reviewer has checked it.</p>
      <Stepper steps={steps} at={d.step} go={go} done={stepOk} />
      {d.step === 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <p className="mb-3 text-[13.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
              <b>Copy the years and values in Excel, click the table, press Ctrl+V.</b> One row per year. You can also type, or correct any cell afterwards.
            </p>
            <DataGrid
              rows={d.rows} setRows={(r) => setD((p) => ({ ...p, rows: r }))} existing={[]} issues={issues} unit={d.meta.unit}
              onPasteInfo={(info) => setD((p) => ({ ...p, hint: { label: info.label ?? p.hint?.label ?? null, percent: info.percent || !!p.hint?.percent } }))}
            />
          </div>
          <div>
            {points.length === 0 ? <PasteLayouts /> : (
              <>
                <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Preview — does the line look right?</h3>
                <PreviewChart existing={[]} points={points} benchmarks={bmChart} unit={d.meta.unit} />
                <details className="mt-4 text-[12.5px]">
                  <summary className="mh-focus cursor-pointer font-semibold text-primary dark:text-[#74CBC8]">Which Excel layouts can be pasted?</summary>
                  <div className="mt-3"><PasteLayouts /></div>
                </details>
              </>
            )}
          </div>
        </div>
      )}
      {d.step === 1 && <MetaFields meta={d.meta} set={(m) => set('meta', m)} issues={issues} all={file.indicators} hint={d.hint} />}
      {d.step === 2 && (
        <div className="space-y-4">
          <p className="text-[13.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
            <b>Optional.</b> The 2030, 2040 or 2050 values the indicator is scored against: a policy target, a report benchmark or a scenario value. Fill in the rows you have and leave the others empty.
          </p>
          <BenchmarkTable rows={d.benchmarks} setRows={(r) => set('benchmarks', r)} unit={d.meta.unit} isShare={d.meta.isShare} lastYear={lastYear} />
          {bmChart.length > 0 && <PreviewChart existing={[]} points={points} benchmarks={bmChart} unit={d.meta.unit} />}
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
          issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy} toFix={toFix}
          summary={
            <div className="space-y-4">
              <SummaryList items={[
                ['Name', d.meta.name], ['System', d.meta.system ? SYSTEM_BY_ID[d.meta.system].name : ''], ['Unit', d.meta.unit],
                ['Progress', d.meta.direction === 'down' ? 'Lower is better' : d.meta.direction === 'up' ? 'Higher is better' : ''],
                ['Description', d.meta.description], ['Yearly values', pointsLine(points)],
                ['Benchmarks', bms.length ? bms.map((b) => `${b.year}: ${b.value} (${b.label || 'no label'})`).join(' · ') : 'None'],
                ['Source', d.source.producer ? sourceLine(d.source) : ''],
              ]} />
              <PreviewChart existing={[]} points={points} benchmarks={bmChart} unit={d.meta.unit} />
              <div className="flex flex-wrap gap-x-4 gap-y-1">{steps.slice(0, 4).map((s, i) => <button key={s} type="button" className="mh-focus text-[12.5px] font-semibold text-primary underline dark:text-[#74CBC8]" onClick={() => go(i)}>Change: {s.toLowerCase()}</button>)}</div>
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
  const { points: entered, cell } = rowsToPoints(d.rows);
  // A value that is already stored is not submitted again: only new and different values go to review.
  // (With a year entered twice everything is passed on, so that the validator reports the duplicate.)
  const storedNow = new Map((ind?.series ?? []).map((p) => [p.year, p.value]));
  const twice = entered.some((p, i) => entered.findIndex((q) => q.year === p.year) !== i);
  const points = twice ? entered : entered.filter((p) => storedNow.get(p.year) !== p.value);
  const unchanged = entered.length - points.length;
  const input_: SubmissionInput = { kind: 'values', indicatorId: d.id, reason: d.reason, source: d.source, payload: { points }, warnings: [] };
  const issues = useMemo(() => {
    if (!ind) return [];
    const v = validateSubmission(input_, file.indicators).map((x) =>
      x.code === 'no-values' && unchanged > 0 ? { ...x, message: 'All the values you entered are the same as the stored ones, so there is nothing to submit.' } : x);
    if (cell.size) v.push({ code: 'cells', level: 'error', field: 'points', message: `${cell.size} row${cell.size > 1 ? 's' : ''} in the values table cannot be read (marked red).` });
    return [...v, ...serverIssues.filter((s) => !v.some((x) => x.code === s.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, cell.size, unchanged]);
  const set = <K extends keyof ValDraft>(k: K, v: ValDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const jump = (id: string) => () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
  const toFix: ToFix[] = [...new Set(issues.filter((e) => e.level === 'error' && e.field !== 'reason').map((e) => e.message))].map((message) => {
    const e = issues.find((x) => x.message === message)!;
    return { message, go: e.field?.startsWith('source.') ? jump('idb-values-source') : e.field === 'points' || /^\d{4}$/.test(e.field ?? '') ? jump('idb-values-table') : undefined };
  });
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
          <div className={`${card} scroll-mt-28`} id="idb-values-table">
            <h3 className="mb-1 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">2 · The values <span className="font-normal text-tertiary">(in {ind.unit})</span></h3>
            <p className={`mb-3 ${muted}`}>
              Copy the years and values in Excel, click the table, press Ctrl+V. You can paste the whole series: years that are unchanged are recognised and not submitted again as changes.
            </p>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <DataGrid rows={d.rows} setRows={(r) => setD((p) => ({ ...p, rows: r }))} existing={ind.series} issues={issues} unit={ind.unit} />
              <div>
                <h3 className="mb-2 text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">Preview</h3>
                <PreviewChart existing={ind.series} points={points} benchmarks={ind.benchmarks.filter((b) => b.defaultOn)} unit={ind.unit} />
                <details className="mt-4 text-[12.5px]">
                  <summary className="mh-focus cursor-pointer font-semibold text-primary dark:text-[#74CBC8]">Which Excel layouts can be pasted?</summary>
                  <div className="mt-3"><PasteLayouts /></div>
                </details>
              </div>
            </div>
          </div>
          <div className={`${card} scroll-mt-28`} id="idb-values-source">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[13.5px] font-semibold text-tertiary-dark dark:text-[var(--mh-fg)]">3 · Source of these values</h3>
              <button type="button" className="mh-focus text-[12.5px] font-semibold text-primary underline" onClick={useStoredSource}>Start from the indicator&apos;s stored source</button>
            </div>
            <SourceFields src={d.source} set={(s) => set('source', s)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
          <SubmitPanel
            issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy}
            toFix={toFix}
            summary={<SummaryList items={[['Indicator', `${ind.code ? `${ind.code} · ` : ''}${ind.name}`], ['Values', `${pointsLine(points) || 'None'}${unchanged ? ` — ${unchanged} value${unchanged > 1 ? 's' : ''} already stored ${unchanged > 1 ? 'are' : 'is'} left out` : ''}`], ['Source', d.source.producer ? sourceLine(d.source) : '']]} />}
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

/** Where the step-by-step guide is served from (built by scripts/indicator-database/guide/). */
export const GUIDE_URL = '/data/indicator-database/Adding_an_indicator_step_by_step.pdf';

function GuideLink({ className = '' }: { className?: string }) {
  return (
    <a href={GUIDE_URL} target="_blank" rel="noreferrer" className={`mh-focus font-semibold text-primary underline dark:text-[#74CBC8] ${className}`}>
      Step-by-step guide with screenshots (PDF) ↗
    </a>
  );
}

export default function ContributeView({ file, subs, task, setTask, focusId, openIndicator }: {
  file: IndicatorDatabaseFile; subs: Subs; task: Task; setTask: (t: Task) => void; focusId: string; openIndicator: (id: string) => void;
}) {
  const { requireAuth } = useAuth();
  const [done, setDone] = useState<Submission | null>(null);
  const st = subs.st;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setDone(null);
    // Arriving on a task (from the button above the tabs, or from an indicator page): bring the form into view.
    if (task !== 'home') top.current?.scrollIntoView({ block: 'start' });
  }, [task]);

  const signIn = () => void requireAuth('Sign in to submit your data to the Indicator Database.');
  const gate: Gate =
    st.state === 'ready' ? null
    : st.state === 'loading' ? { kind: 'loading' }
    : st.state === 'signed-out' ? { kind: 'signed-out', signIn }
    : st.state === 'not-configured'
      ? { kind: 'unavailable', title: 'This server cannot store team submissions yet', message: st.message, hint: 'An administrator has to apply migration 092 and set SUPABASE_SERVICE_ROLE_KEY. The database itself still works read-only.' }
      : { kind: 'unavailable', title: 'The team submissions could not be loaded', message: st.message, retry: subs.reload };

  const ready = st.state === 'ready' ? st : null;
  const pending = ready ? ready.subs.filter((s) => s.status === 'pending').length : 0;
  const mine = ready ? ready.subs.filter((s) => s.submittedBy === ready.me.id).length : 0;

  // The banner says, before anything is typed, whether a submission will be possible.
  const banner =
    gate?.kind === 'signed-out' ? (
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-primary/40 bg-surface-blue px-4 py-3 text-[13px] text-tertiary-dark dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]">
        <span><b>You are not signed in.</b> You can fill everything in now — it is kept in this browser — and sign in when you submit.</span>
        <button type="button" className={`${btnSecondary} ml-auto`} onClick={signIn}>Sign in</button>
      </div>
    ) : gate?.kind === 'unavailable' ? (
      <div role="alert" className="mb-4 rounded-lg border-2 border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-4 py-3 text-[13px] text-tertiary-dark dark:text-[var(--mh-fg)]">
        <b>{gate.title}.</b> {gate.message}
        {gate.hint && <span className="mt-1 block">{gate.hint}</span>}
        <span className="mt-1 block">You can try the forms, but nothing can be submitted until this is solved.</span>
        {gate.retry && <button type="button" className={`${btnSecondary} mt-2`} onClick={gate.retry}>Try again</button>}
      </div>
    ) : null;

  const back = task !== 'home' && (
    <button type="button" className="mh-focus mb-3 text-[13px] font-semibold text-primary underline dark:text-[#74CBC8]" onClick={() => setTask('home')}>← All tasks</button>
  );

  let body: ReactNode;
  if (done) {
    body = <Done sub={done} file={file} onAnother={() => { setDone(null); setTask('home'); }} openIndicator={openIndicator} toReview={() => { setDone(null); setTask('review'); }} />;
  } else if (task === 'new') {
    body = <>{back}{banner}<NewIndicator file={file} subs={subs} done={setDone} /></>;
  } else if (task === 'values') {
    body = <>{back}{banner}<AddValues file={file} subs={subs} done={setDone} initialId={focusId} /></>;
  } else if (task === 'benchmark') {
    body = <>{back}{banner}<AddBenchmark file={file} subs={subs} done={setDone} initialId={focusId} /></>;
  } else if (task === 'review') {
    // The review list is the stored submissions themselves: without them there is nothing to show, and the reason is stated.
    body = (
      <>
        {back}
        {st.state === 'loading' && <LoadingState label="Checking your sign-in and loading the team submissions…" />}
        {st.state === 'signed-out' && (
          <EmptyState title="Sign in to see the submissions" body="The review list shows who submitted what, so it is only shown to signed-in members of the team." primaryAction={{ label: 'Sign in', onClick: signIn }} />
        )}
        {st.state === 'not-configured' && <ErrorState title="Team submissions are not available on this server" body={st.message} hint="An administrator has to apply migration 092 and set SUPABASE_SERVICE_ROLE_KEY. The database itself still works read-only." />}
        {st.state === 'error' && <ErrorState title="The team submissions could not be loaded" body={st.message} primaryAction={{ label: 'Retry', onClick: subs.reload }} />}
        {ready && <ReviewList file={file} list={ready.subs} me={ready.me} act={subs.act} openIndicator={openIndicator} />}
      </>
    );
  } else {
    const tiles: { t: Task; icon: string; title: string; body: string }[] = [
      { t: 'values', icon: '📈', title: 'Add or update yearly values', body: 'New years or corrections for an indicator that is already in the database. Paste from Excel or type.' },
      { t: 'benchmark', icon: '🎯', title: 'Add a benchmark', body: 'A 2030, 2040 or 2050 value to compare an existing indicator with, with its source.' },
      {
        t: 'review', icon: '✅', title: `Submissions and review${pending ? ` (${pending} pending)` : ''}`,
        body: !ready ? 'See what is pending and what has been published.' : ready.me.isAdmin ? 'Check and publish what the team submitted.' : `See what is pending and published. You have made ${mine}.`,
      },
    ];
    body = (
      <section aria-label="Add or update data" className="space-y-4">
        {banner}
        <button type="button" onClick={() => setTask('new')} data-guide="tile-new"
          className="mh-focus group flex w-full flex-wrap items-center gap-4 rounded-lg border-2 border-primary bg-surface-blue p-5 text-left transition hover:shadow-md motion-reduce:transition-none dark:bg-[var(--mh-card)]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-[26px] font-bold leading-none text-white" aria-hidden="true">+</span>
          <span className="min-w-[240px] flex-1">
            <span className="block text-[18px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add a new indicator</span>
            <span className="mt-1 block text-[13.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
              Copy the years and values in Excel and paste them into a table on this page. Then name it, add its benchmarks and say where the numbers come from. About five minutes.
            </span>
          </span>
          <span className={`${btnPrimary} shrink-0`}>Start with your numbers →</span>
        </button>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiles.map((x) => (
            <button key={x.t} type="button" onClick={() => setTask(x.t)}
              className="mh-focus group flex items-start gap-3 rounded-lg border border-grey-200 bg-white p-4 text-left transition hover:border-primary hover:shadow-sm motion-reduce:transition-none dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
              <span className="text-[24px] leading-none" aria-hidden="true">{x.icon}</span>
              <span>
                <span className="block text-[14.5px] font-bold text-tertiary-dark group-hover:text-primary dark:text-[var(--mh-fg)]">{x.title}</span>
                <span className={`mt-1 block ${muted}`}>{x.body}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-tertiary-dark dark:text-[var(--mh-fg)]">How it works</h3>
            <GuideLink className="text-[12.5px]" />
          </div>
          <ol className={`mt-2 grid gap-2 sm:grid-cols-4 ${muted}`}>
            <li><b>1. Paste.</b> Copy from Excel and paste into the table; the page checks every number and shows what it understood.</li>
            <li><b>2. Source.</b> Say who produced the figures and where in the source they are.</li>
            <li><b>3. Submit.</b> It shows at once on the page, marked “Pending review”.</li>
            <li><b>4. Review.</b> A reviewer publishes or rejects it. Nothing is ever deleted.</li>
          </ol>
        </div>
      </section>
    );
  }

  return (
    <GateContext.Provider value={gate}>
      <div ref={top} className="scroll-mt-28">{body}</div>
    </GateContext.Provider>
  );
}
