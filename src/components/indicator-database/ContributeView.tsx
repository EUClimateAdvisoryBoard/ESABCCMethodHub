/**
 * M · 57 — "Add or update data": team submissions without Excel or code.
 *
 * Three guided tasks and a review list:
 *   1. New indicator — data first: paste the yearly values into the entry
 *      table (DataGrid.tsx), then describe the indicator, add benchmarks in a
 *      table, give the source, check and submit.
 *   2. Yearly values — pick an indicator, paste into the same table (or
 *      type), see row by row what is new and what replaces a value in the
 *      database, give the source, submit.
 *   3. Benchmark — one or several benchmarks for an indicator, typed, pasted
 *      from Excel, or taken from a scenario (ScenarioSource.tsx).
 *   Edit or delete — an indicator or a benchmark that is already there. These
 *      are requests: nothing changes until a reviewer agrees.
 *   4. Review — reviewers publish or reject pending submissions and can
 *      withdraw a published one; authors withdraw their own pending ones
 *      (the rules are those of the API route).
 *
 * Rules (see src/lib/indicator-database/submissions.ts for the reasons):
 * every submission has a reason and a structured source; errors block,
 * warnings can be accepted with an explanation that is kept with the
 * submission; nothing is ever blanked or deleted silently; drafts autosave in
 * this browser, and a draft never attaches itself to another indicator: when
 * the form is opened for indicator B while a draft for A exists, the page
 * asks which one to go on with.
 *
 * The forms can be filled in without being signed in (the draft stays in
 * the browser); only "Submit for review" needs the sign-in, and says so.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import {
  Children, cloneElement, createContext, isValidElement, useContext, useEffect, useId, useMemo, useRef, useState,
  type ClipboardEvent, type ReactElement, type ReactNode, type RefObject,
} from 'react';
import { useAuth } from '@/lib/auth-context';
import { showToast } from '@/components/ui/ToastHost';
import { FilterPill } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import { CATEGORY_LABEL, CATEGORY_OF, KIND_LABEL, SYSTEMS, SYSTEM_BY_ID, type Benchmark, type BenchmarkCategory, type BenchmarkKind, type ChangeRequest, type DbIndicator, type IndicatorDatabaseFile, type SeriesPoint } from '@/lib/indicator-database/types';
import {
  KIND_TEXT, MIN_EXPLANATION, STATUS_LABEL, UNIT_SUGGESTIONS, benchmarkInputOf, benchmarksOf, blocking, indicatorBefore, isDeletion, isRequest, metaChanges, metaOf,
  needsSource, openRequest, readCell, sameNameIndicator, similarIndicators, slugId, subjectOf, today, yearList,
  validateBenchmark, validateSubmission, warningKey,
  type AcceptedWarning, type BenchmarkInput, type IndicatorMeta, type Issue, type SourceRef, type Submission,
  type SubmissionInput, type SubmissionKind, type SubmissionStatus, type YearValue,
} from '@/lib/indicator-database/submissions';
import { canonical, splitBlock } from '@/lib/indicator-database/paste';
import DataGrid, { PasteLayouts, rowsToPoints, tallyRows, tallyText, type PasteInfo, type Row } from './DataGrid';
import ScenarioSource, { type PickedBenchmarks } from './ScenarioSource';
import { SubmitError, type useSubmissions } from './useSubmissions';
import { input, btnPrimary, btnSecondary, card, h2, h3, muted, ink, link, picked, unpicked } from './styles';

export type { Row };

export type Task = 'home' | 'new' | 'values' | 'benchmark' | 'review' | 'edit' | 'delete' | 'edit-bm' | 'delete-bm';
type Subs = ReturnType<typeof useSubmissions>;

// Chart series colours (Okabe–Ito based, distinguishable with colour-vision deficiency):
// grey for the values in the database, vermilion for what this submission adds, bluish green for benchmarks.
// Each series also has its own mark (line, dot, diamond), so colour is never the only difference.
const C = { stored: '#7A8793', added: '#D55E00', bench: '#007B6C' };

const s = (n: number) => (n === 1 ? '' : 's');
const DISCARD_QUESTION = 'Discard this draft? Everything you entered here is removed.';

/** "2026-12-11" or an ISO time stamp as "11 December 2026". */
function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso.length <= 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
const fmtNum = (v: number) => v.toLocaleString('en-GB', { maximumFractionDigits: 6 });

// ── may this visitor submit right now? ───────────────────────────────────
// The forms stay usable in every state; only the submit button is gated, and
// it always says why. A failure never looks like "nothing to do".

type Gate =
  | null
  | { kind: 'loading' }
  | { kind: 'signed-out'; signIn: () => void }
  | { kind: 'unavailable'; title: string; message: string; detail?: string; retry?: () => void };
const GateContext = createContext<Gate>(null);

/** Technical text, kept out of the way of the analyst and ready for whoever runs the server. */
function AdminDetails({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <details className="mt-2 text-[12px]">
      <summary className={`${link} cursor-pointer font-normal`}>Details for the administrator</summary>
      <p className={`mt-1 break-words font-mono text-[11.5px] ${ink}`}>{children}</p>
    </details>
  );
}

/** One group in "Still to fix": a step or a part of the form, the way to it, and everything missing there. */
interface ToFix {
  title: string;
  go?: () => void;
  items: string[];
}

// ── drafts (per-browser convenience; never the store of record) ──────────

/** The banner's title already says that the submissions could not be loaded: do not say it a second time in the text below. */
const sayOnce = (message: string) => message.replace(/^The submissions could not be loaded\.\s*/, '');

const draftKey = (key: string) => `mh-idb-draft:${key}`;

/** A draft as it lies in this browser, with the time it was last saved. */
function readDraft<T>(key: string): { v: T; at: string | null } | null {
  try {
    const raw = window.localStorage.getItem(draftKey(key));
    return raw ? { v: JSON.parse(raw) as T, at: window.localStorage.getItem(`${draftKey(key)}:at`) } : null;
  } catch {
    return null;
  }
}
const clock = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');

/**
 * A draft that saves itself in this browser. `started` says whether it holds
 * anything the user entered: an untouched form is not kept, so "Draft saved"
 * and "Continue your draft" only ever appear for real entries.
 */
function useDraft<T>(key: string, initial: T, started: (v: T) => boolean): [T, (v: T | ((p: T) => T)) => void, () => void, string | null] {
  const k = draftKey(key);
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
      if (!started(v)) {
        window.localStorage.removeItem(k);
        window.localStorage.removeItem(`${k}:at`);
        setSaved(null);
        return;
      }
      const at = new Date().toISOString();
      window.localStorage.setItem(k, JSON.stringify(v));
      window.localStorage.setItem(`${k}:at`, at);
      setSaved(clock(at));
    } catch {
      setSaved(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, v]);
  const clear = () => {
    try {
      window.localStorage.removeItem(k);
      window.localStorage.removeItem(`${k}:at`);
    } catch {
      /* storage unavailable: nothing to clear */
    }
    setV(initial);
    setSaved(null);
  };
  return [v, setV, clear, saved];
}

function DraftLine({ saved, onDiscard }: { saved: string | null; onDiscard: () => void }) {
  return (
    <p className={`flex flex-wrap items-center justify-end gap-x-3 gap-y-1 ${muted}`}>
      <span>{saved ? `Draft saved in this browser · ${saved}` : 'Your entries are saved in this browser as you type'}</span>
      <button type="button" className={`${link} font-normal text-tertiary dark:text-[var(--mh-muted)]`} onClick={() => { if (window.confirm(DISCARD_QUESTION)) onDiscard(); }}>Discard draft</button>
    </p>
  );
}

// ── small building blocks ────────────────────────────────────────────────

/** True where every open error is shown under its field, not only those of fields the user has left. */
const RevealContext = createContext(false);

/** Put the focus on the first field marked as wrong inside `root`, or else on `fallback` (a heading). */
function focusFirstError(root: HTMLElement | null, fallback?: HTMLElement | null) {
  const bad = root?.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (bad) bad.focus();
  else fallback?.focus({ preventScroll: true });
}

function Field({ label, help, error, warn, children, optional, group }: { label: string; help?: ReactNode; error?: string; warn?: string; children: ReactNode; optional?: boolean; group?: boolean }) {
  // A field with several buttons is a group, not a <label> (a label would click its first button).
  const Tag = group ? 'div' : 'label';
  // Errors show once the user has left the field, or once the step is revealed (see RevealContext); warnings always.
  const reveal = useContext(RevealContext);
  const [touched, setTouched] = useState(false);
  const id = useId();
  const showError = !!error && (touched || reveal);
  const helpId = help ? `${id}-help` : undefined;
  const msgId = showError || warn ? `${id}-msg` : undefined;
  const describedBy = [helpId, msgId].filter(Boolean).join(' ') || undefined;
  // Tie the message to its control, so that a screen reader reads it with the field.
  const wire = (node: ReactNode): ReactNode =>
    Children.map(node, (ch) => {
      if (!isValidElement(ch)) return ch;
      const el = ch as ReactElement<Record<string, unknown>>;
      if (el.type === 'input' || el.type === 'select' || el.type === 'textarea') {
        return cloneElement(el, { 'aria-invalid': showError ? true : undefined, 'aria-describedby': describedBy, 'aria-required': optional ? undefined : true });
      }
      return el.type === 'div' ? cloneElement(el, {}, wire(el.props.children as ReactNode)) : el;
    });
  return (
    <Tag className="block" onBlur={() => setTouched(true)} {...(group ? { role: 'group', 'aria-label': label, 'aria-describedby': describedBy } : {})}>
      <span className={`block text-[13px] font-semibold ${ink}`}>
        {label} {optional && <span className="font-normal text-tertiary dark:text-[var(--mh-muted)]">(optional)</span>}
      </span>
      {help && <span id={helpId} className="mb-1 block text-[12px] text-tertiary dark:text-[var(--mh-muted)]">{help}</span>}
      <div className="mt-1">{wire(children)}</div>
      {/* The line is always there (empty when all is well), so that a message does not push the buttons below it away from the mouse. */}
      {(!optional || warn) && (
        <span id={msgId} className="mt-1 block min-h-[19px] text-[12.5px]">
          {showError && <span className="font-medium text-[var(--mh-status-danger)]"><span aria-hidden="true">⚠</span> {error}</span>}
          {!showError && warn && <span className={ink}><span className="text-[var(--mh-status-warning)]" aria-hidden="true">△</span> {warn}</span>}
        </span>
      )}
    </Tag>
  );
}

const issueFor = (issues: Issue[], field: string, level: Issue['level'] = 'error') => issues.find((i) => i.field === field && i.level === level)?.message;

function Stepper({ steps, at, go, done, missing }: { steps: string[]; at: number; go: (i: number) => void; done: (i: number) => boolean; missing: (i: number) => number }) {
  return (
    <ol className="mb-5 flex flex-wrap gap-2" aria-label="Steps">
      {steps.map((name, i) => {
        const n = i === at ? 0 : missing(i);
        return (
          <li key={name}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={i === at ? 'step' : undefined}
              title={n ? `${n} thing${s(n)} still missing in this step` : undefined}
              className={`mh-focus flex min-h-8 items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold ${
                i === at ? 'border-primary bg-primary text-white' : n ? `border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] ${ink}` : `border-grey-300 bg-white dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] ${ink}`
              }`}
            >
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${
                i === at ? 'bg-white text-primary' : n ? 'bg-[var(--mh-status-warning)] font-bold text-white dark:text-[var(--mh-bg)]' : done(i) ? 'bg-secondary text-white' : 'bg-grey-200 text-tertiary-dark dark:bg-[var(--mh-border)] dark:text-[var(--mh-fg)]'
              }`}>
                {n ? '!' : done(i) && i !== at ? '✓' : i + 1}
              </span>
              {name}
              {n > 0 && <span className="font-normal">· {n} missing</span>}
              {done(i) && i !== at && !n && <span className="sr-only"> (complete)</span>}
            </button>
          </li>
        );
      })}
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
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-secondary/40 bg-secondary/5 px-3 py-2 text-[13px]" data-guide="picked">
          <b className={ink}>{cur.code ? `${cur.code} · ` : ''}{cur.name}</b>
          <span className={muted}>{SYSTEM_BY_ID[cur.system].name} · {cur.unit} · {cur.series.length} value{s(cur.series.length)}{cur.series.length ? ` (${cur.series[0].year}–${cur.series.at(-1)!.year})` : ''}</span>
          <button type="button" className={`${link} ml-auto text-[12.5px]`} onClick={() => onChange('')}>Choose another indicator</button>
        </div>
      )}
      {!cur && (
        <>
          <input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type part of the name or code, e.g. “heat pump” or “E3”" aria-label="Search for the indicator" autoFocus />
          {q && !hits.length && <p className={`mt-2 ${muted}`}>No indicator matches “{q}”. To create it, go back and choose “Add a new indicator”.</p>}
          {hits.length > 0 && (
            <ul className="mt-2 max-h-72 divide-y divide-grey-100 overflow-auto rounded-md border border-grey-200 dark:divide-[var(--mh-border)] dark:border-[var(--mh-border)]" aria-label="Indicators that match">
              {hits.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => { onChange(d.id); setQ(''); }} className="mh-focus flex w-full items-baseline gap-2 px-3 py-2 text-left text-[13px] hover:bg-grey-50 dark:hover:bg-[var(--mh-bg)]">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SYSTEM_BY_ID[d.system].colour }} aria-hidden="true" />
                    <span className={`font-medium ${ink}`}>{d.code ? `${d.code} · ` : ''}{d.name}</span>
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

type Mark = { year: number; value: number };

/**
 * A small chart of what the form holds. `existing` = values in the database
 * (grey line), `points` = values of this submission (orange dots), `benchmarks`
 * = benchmarks already there (green diamonds), `adding` = benchmarks being
 * added (orange diamonds). The legend lists only what is drawn.
 */
function PreviewChart({ existing, points, benchmarks, adding = [], unit, addingText }: { /** Replaces “the benchmark you are adding”. */ addingText?: string; existing: SeriesPoint[]; points: YearValue[]; benchmarks: Mark[]; adding?: Mark[]; unit: string }) {
  const all = [...existing, ...points, ...benchmarks, ...adding];
  if (all.length < 1) return <p className={`rounded-md border border-dashed border-grey-300 px-3 py-8 text-center dark:border-[var(--mh-border)] ${muted}`}>The chart appears as soon as there are values.</p>;
  const W = 640, H = 230, M = { l: 54, r: 18, t: 12, b: 28 };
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
  const line = (pts: Mark[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.year).toFixed(1)},${Y(p.value).toFixed(1)}`).join('');
  const ticks = Array.from({ length: Math.round((hi - lo) / tick) + 1 }, (_, i) => lo + i * tick);
  // Short ranges get a label for every year (or every second one); long ones every 5, 10, … years.
  const span = x1 - x0;
  const step = span <= 6 ? 1 : span <= 14 ? 2 : Math.ceil(span / 8 / 5) * 5;
  const years: number[] = [];
  for (let y = Math.ceil(x0 / step) * step; y <= x1; y += step) years.push(y);
  const diamond = (b: Mark) => `M${X(b.year)},${Y(b.value) - 6}l6,6l-6,6l-6,-6z`;
  const shown = [
    existing.length ? 'the values in the database' : '', points.length ? 'the values of this submission' : '',
    benchmarks.length ? 'benchmarks in the database' : '', adding.length ? (addingText ?? 'the benchmarks you are adding').toLowerCase() : '',
  ].filter(Boolean).join(', ');
  return (
    <figure>
      {/* Axis text and grid take the text colour of the page, so that they stay readable in dark mode. */}
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[680px] text-tertiary dark:text-[var(--mh-muted)]" role="img" aria-label={`Preview: ${shown}${unit ? `, in ${unit}` : ''}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={Y(t)} y2={Y(t)} stroke="currentColor" strokeOpacity={0.18} />
            <text x={M.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="10.5" fill="currentColor">{Number(t.toPrecision(10)).toLocaleString('en-GB', { maximumFractionDigits: 6 })}</text>
          </g>
        ))}
        {years.map((y) => <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="currentColor">{y}</text>)}
        {existing.length > 1 && <path d={line(existing)} fill="none" stroke={C.stored} strokeWidth={1.6} />}
        {existing.length === 1 && <circle cx={X(existing[0].year)} cy={Y(existing[0].value)} r={3} fill={C.stored} />}
        {points.length > 0 && <path d={line([...merged].map(([year, value]) => ({ year, value })).sort((a, b) => a.year - b.year))} fill="none" stroke={C.added} strokeWidth={1.4} strokeDasharray="4 3" />}
        {points.map((p, i) => <circle key={i} cx={X(p.year)} cy={Y(p.value)} r={3.6} fill={C.added} />)}
        {benchmarks.map((b, i) => <path key={i} d={diamond(b)} fill={C.bench} stroke="var(--mh-card)" />)}
        {adding.map((b, i) => <path key={i} d={diamond(b)} fill={C.added} stroke="var(--mh-card)" />)}
      </svg>
      <figcaption className={`mt-1 flex flex-wrap gap-x-4 gap-y-1 ${muted}`}>
        {existing.length > 0 && <span><span className="mr-1 inline-block h-0.5 w-4 align-middle" style={{ background: C.stored }} />Values in the database</span>}
        {points.length > 0 && <span><span className="mr-1 inline-block h-2 w-2 rounded-full align-middle" style={{ background: C.added }} />Values in this submission</span>}
        {benchmarks.length > 0 && <span><span className="mr-1 inline-block h-2 w-2 rotate-45 align-middle" style={{ background: C.bench }} />{adding.length ? 'Benchmarks in the database' : 'Benchmarks'}</span>}
        {adding.length > 0 && <span><span className="mr-1 inline-block h-2 w-2 rotate-45 align-middle" style={{ background: C.added }} />{addingText ?? (adding.length > 1 ? 'The benchmarks you are adding' : 'The benchmark you are adding')}</span>}
        {unit && <span>Unit: {unit}</span>}
      </figcaption>
    </figure>
  );
}

// ── source, reason, warnings ─────────────────────────────────────────────

const EMPTY_SOURCE: SourceRef = { producer: '', title: '', url: '', locator: '', accessed: today() };
const sourceStarted = (src: SourceRef) => !!(src.producer.trim() || src.title.trim() || src.url.trim() || src.locator.trim());

/** `of` says what the source is for: yearly values (a dataset, as a rule) or a benchmark (often a legal act or a report). */
function SourceFields({ src, set, issues, previous, of = 'values' }: { src: SourceRef; set: (s: SourceRef) => void; issues: Issue[]; previous: SourceRef[]; of?: 'values' | 'benchmark' }) {
  const f = (k: keyof SourceRef) => (e: { target: { value: string } }) => set({ ...src, [k]: e.target.value });
  const bm = of === 'benchmark';
  return (
    <div className="space-y-3">
      {previous.length > 0 && (
        <Field label="Reuse a source" optional help="Sources used in earlier submissions. Choosing one fills the fields below; change “Where in the source” if needed.">
          <select className={input} value="" onChange={(e) => { const p = previous[Number(e.target.value)]; if (p) set({ ...p, accessed: src.accessed || today() }); }}>
            <option value="">Choose a source…</option>
            {previous.map((p, i) => <option key={i} value={i}>{p.producer} — {p.title} ({p.locator})</option>)}
          </select>
        </Field>
      )}
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label={bm ? 'Who set or published it' : 'Who produced the figures'} help={bm ? 'Organisation, e.g. “European Union”, “European Commission”, “IEA”.' : 'Organisation, e.g. “Eurostat”, “EEA”, “European Commission”.'} error={issueFor(issues, 'source.producer')}>
          <input className={input} value={src.producer} onChange={f('producer')} placeholder={bm ? 'e.g. European Union' : 'e.g. Eurostat'} />
        </Field>
        <Field label="Title of the dataset, report or act" help={bm ? 'The act, report or dataset the benchmark is taken from.' : 'As the source itself names it.'} error={issueFor(issues, 'source.title')}>
          <input className={input} value={src.title} onChange={f('title')} placeholder={bm ? 'e.g. Regulation (EU) 2021/1119' : 'e.g. Greenhouse gas emissions by source sector'} />
        </Field>
        <Field label="Link" help="So that a reviewer can open the source." error={issueFor(issues, 'source.url')}>
          <input className={input} value={src.url} onChange={f('url')} placeholder="https://…" inputMode="url" />
        </Field>
        <Field label="Where in the source" help="Table code, page, article, figure or CELEX number (the EUR-Lex document number)." error={issueFor(issues, 'source.locator')}>
          <input className={input} value={src.locator} onChange={f('locator')} placeholder={bm ? 'e.g. Article 4(1)' : 'e.g. env_air_gge, sector CRF1A1'} />
        </Field>
        <Field group label="Date you consulted it" error={issueFor(issues, 'source.accessed')}>
          <div className="flex gap-2">
            <input className={input} type="date" value={src.accessed} onChange={f('accessed')} aria-label="Date you consulted it" />
            <button type="button" className={btnSecondary} onClick={() => set({ ...src, accessed: today() })}>Today</button>
          </div>
        </Field>
      </div>
    </div>
  );
}

function WarningsPanel({ issues, explain, setExplain, reason, notes }: {
  issues: Issue[]; explain: Record<string, string>; setExplain: (e: Record<string, string>) => void; reason: string;
  /** Extra advice of the page for a warning, by its code (for example where to untick "measured in %"). */
  notes?: Record<string, string>;
}) {
  const warns = issues.filter((i) => i.level === 'warning');
  if (!warns.length) return null;
  return (
    <div className="rounded-lg border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] p-4" data-guide="warnings">
      <h4 className={`text-[13.5px] font-bold ${ink}`}>{warns.length === 1 ? 'Explain this point before you submit' : `Explain these ${warns.length} points before you submit`}</h4>
      <p className={`mt-0.5 text-[12.5px] ${ink}`}>
        The page noticed something unusual. If the data are correct, say briefly why: a few words are enough. You cannot submit without an explanation. The reviewer sees it.
      </p>
      <ul className="mt-3 space-y-3">
        {warns.map((w) => {
          const k = warningKey(w);
          const text = explain[k] ?? '';
          const short = text.trim().length > 0 && text.trim().length < MIN_EXPLANATION;
          return (
            <li key={k}>
              <p className={`text-[13px] ${ink}`}><span aria-hidden="true" className="font-bold text-[var(--mh-status-warning)]">△</span> {w.message}{notes?.[w.code] ? ` ${notes[w.code]}` : ''}</p>
              <input className={`${input} mt-1`} value={text} onChange={(e) => setExplain({ ...explain, [k]: e.target.value })} aria-invalid={short || undefined}
                placeholder="Why this is correct, e.g. “Eurostat revised all years in 2026”" aria-label={`Explanation: ${w.message}`} />
              <p className={`mt-1 flex min-h-[19px] flex-wrap items-center gap-x-3 text-[12.5px] ${ink}`}>
                {short && <span className="font-medium text-[var(--mh-status-danger)]"><span aria-hidden="true">⚠</span> Please write a little more (at least {MIN_EXPLANATION} characters).</span>}
                {!text.trim() && reason.trim().length >= MIN_EXPLANATION && (
                  <button type="button" className={`${link} font-normal`} onClick={() => setExplain({ ...explain, [k]: reason.trim() })}>Use my reason from above as the explanation</button>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const accepted = (issues: Issue[], explain: Record<string, string>): AcceptedWarning[] =>
  issues.filter((i) => i.level === 'warning' && (explain[warningKey(i)] ?? '').trim()).map((i) => ({ code: i.code, field: i.field, message: i.message, explanation: explain[warningKey(i)].trim() }));

/** The question for the reason, fitted to what is submitted. */
const REASON: Record<SubmissionKind, { label: string; help: string }> = {
  indicator: { label: 'Why should this indicator be added?', help: 'One line for the reviewer and the history, e.g. “It is used in the assessment of the buildings system”.' },
  values: { label: 'Why are you making this change?', help: 'One line for the reviewer and the history, e.g. “Eurostat published the 2024 values on 3 December 2026”.' },
  benchmark: { label: 'Why should this benchmark be added?', help: 'One line for the reviewer and the history, e.g. “The target was adopted in a new directive”.' },
  'indicator-edit': { label: 'Why should the indicator be changed?', help: 'One line for the reviewer and the history, e.g. “The direction was entered the wrong way round”.' },
  'indicator-delete': { label: 'Why should the indicator be deleted?', help: 'One line for the reviewer and the history, e.g. “It was only a test”.' },
  'benchmark-edit': { label: 'Why should the benchmark be changed?', help: 'One line for the reviewer and the history, e.g. “The target was raised when the directive was revised”.' },
  'benchmark-delete': { label: 'Why should the benchmark be deleted?', help: 'One line for the reviewer and the history, e.g. “The target was repealed”.' },
};

interface Failure {
  message: string;
  detail?: string;
  /** True when the server sent the points to fix: they are then in the list, and trying again as it is would not help. */
  listed: boolean;
}

function SubmitPanel({ kind, heading, issues, explain, setExplain, reason, setReason, onSubmit, busy, summary, toFix, untouched, failure, warningNotes, headRef }: {
  kind: SubmissionKind; heading: string;
  issues: Issue[]; explain: Record<string, string>; setExplain: (e: Record<string, string>) => void;
  reason: string; setReason: (s: string) => void; onSubmit: () => void; busy: boolean; summary: ReactNode;
  /** What is left, grouped by step or part of the form, with a way to each. */
  toFix: ToFix[];
  /** Nothing has been entered yet: a calm note takes the place of the red list. */
  untouched?: { text: string; go?: () => void; label?: string };
  /** The last attempt to submit failed: stays visible beside the button until the next attempt. */
  failure: Failure | null;
  warningNotes?: Record<string, string>;
  headRef?: RefObject<HTMLHeadingElement>;
}) {
  const gate = useContext(GateContext);
  const { errors, unexplained } = blocking(issues, accepted(issues, explain));
  const left = toFix.reduce((n, g) => n + g.items.length, 0);
  const ready = errors.length === 0 && unexplained.length === 0;
  // The note beside the button counts the same lines as the red list. The missing reason is not in
  // that list (its field, directly above, says so itself), so it is named separately.
  const noReason = errors.some((e) => e.field === 'reason');
  const things = (n: number) => `${n} thing${s(n)}`;
  const note = untouched ? 'Nothing to submit yet.'
    : left ? `${things(left)} still to fix, listed above${noReason ? ', and the reason is missing' : ''}.`
    : noReason ? 'Fill in the reason, in the field above.'
    : errors.length ? `${things(errors.length)} to fix.`
    : unexplained.length ? `Explain the ${unexplained.length === 1 ? 'point' : `${unexplained.length} points`} in the yellow box above.`
    : isDeletion(kind) ? 'Ready. Nothing is deleted until a reviewer agrees.'
    : isRequest(kind) ? 'Ready. Nothing changes until a reviewer agrees.'
    : 'Ready. It shows on the page as “Pending review” until a reviewer publishes it.';
  return (
    <div className={`${card} space-y-4`}>
      <h3 ref={headRef} tabIndex={-1} className={`mh-focus w-fit rounded-sm ${h2}`}>{heading}</h3>
      <div>{summary}</div>
      <RevealContext.Provider value={!untouched}>
        <Field label={REASON[kind].label} help={REASON[kind].help} error={untouched ? undefined : issueFor(issues, 'reason')}>
          <input className={input} value={reason} onChange={(e) => setReason(e.target.value)} data-guide="reason" />
        </Field>
      </RevealContext.Provider>
      <WarningsPanel issues={issues} explain={explain} setExplain={setExplain} reason={reason} notes={warningNotes} />
      {untouched ? (
        <div className={`rounded-lg border border-grey-200 bg-grey-50 p-4 text-[13px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] ${ink}`} data-guide="to-fix-empty">
          {untouched.text}{' '}
          {untouched.go && <button type="button" className={link} onClick={untouched.go}>{untouched.label} <span aria-hidden="true">→</span></button>}
        </div>
      ) : left > 0 && (
        <div role="alert" className={`rounded-lg border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] p-4 text-[13px] ${ink}`} data-guide="to-fix">
          <b>Still to fix ({left}):</b>
          <ul className="mt-2 space-y-2">
            {toFix.filter((g) => g.items.length).map((g) => (
              <li key={g.title}>
                {g.go
                  ? <button type="button" className="mh-focus min-h-6 text-left font-semibold underline decoration-dotted underline-offset-2 hover:decoration-solid" onClick={g.go}>{g.title} <span aria-hidden="true">→</span></button>
                  : <span className="font-semibold">{g.title}</span>}
                <ul className="mt-0.5 list-disc space-y-0.5 pl-5">
                  {g.items.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
      {gate?.kind === 'signed-out' ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-primary bg-surface-blue p-4 dark:border-secondary-lighter dark:bg-[var(--mh-bg)]">
          <button type="button" className={btnPrimary} onClick={gate.signIn}>Sign in to submit</button>
          <span className={`max-w-xl text-[13px] ${ink}`}>
            Submissions are saved with your name, so the reviewer knows whom to ask. What you entered stays in this browser while you sign in.
          </span>
        </div>
      ) : gate?.kind === 'unavailable' ? (
        <div role="alert" className={`rounded-lg border-2 border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] p-4 text-[13px] ${ink}`}>
          <p><b>Nothing can be submitted right now.</b> {gate.message} What you entered stays in this browser.</p>
          {gate.retry && <button type="button" className={`${btnSecondary} mt-2`} onClick={gate.retry}>Try again</button>}
          <AdminDetails>{gate.detail}</AdminDetails>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={btnPrimary} onClick={onSubmit} disabled={busy || !ready || gate?.kind === 'loading'} data-guide="submit">
              {busy ? 'Submitting…' : isDeletion(kind) ? 'Ask for deletion' : 'Submit for review'}
            </button>
            <span className={muted} data-guide="submit-note">
              {gate?.kind === 'loading' ? 'Checking your sign-in…' : note}
            </span>
          </div>
          {failure && !busy && (
            <div role="alert" className={`rounded-lg border-2 border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] p-4 text-[13px] ${ink}`} data-guide="submit-failed">
              <p><b>It was not submitted.</b> {failure.message} Your entries are still here.</p>
              {!failure.listed && <button type="button" className={`${btnSecondary} mt-2`} onClick={onSubmit} disabled={!ready}>Try again</button>}
              <AdminDetails>{failure.detail}</AdminDetails>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[200px_minmax(0,1fr)]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className={`font-semibold ${ink}`}>{k}</dt>
          <dd className="min-w-0 break-words text-tertiary dark:text-[var(--mh-muted)]">{v || <i>Not filled in yet</i>}</dd>
        </div>
      ))}
    </dl>
  );
}

const sourceLine = (src: SourceRef) => (!src?.producer ? null : (
  <>
    {src.producer} — {src.title} ({src.locator}; consulted {fmtDate(src.accessed)}){' '}
    {src.url && <a href={src.url} target="_blank" rel="noreferrer" className={link}>Open the source ↗</a>}
  </>
));

const pointsLine = (pts: YearValue[]) =>
  pts.length ? `${pts.length} value${s(pts.length)}, ${pts.length > 1 ? `${pts[0].year}–${pts.at(-1)!.year}` : pts[0].year}` : '';

function useSubmitter(subs: Subs) {
  const [busy, setBusy] = useState(false);
  const [serverIssues, setServerIssues] = useState<Issue[]>([]);
  const [failure, setFailure] = useState<Failure | null>(null);
  const run = async (input_: SubmissionInput, onDone: (x: Submission) => void) => {
    setBusy(true);
    setServerIssues([]);
    setFailure(null);
    try {
      const x = await subs.submit(input_);
      showToast({ tone: 'success', message: 'Submitted for review', description: isRequest(x.kind) ? 'Nothing changes until a reviewer agrees.' : 'It now shows on the page as “Pending review”.' });
      onDone(x);
    } catch (e) {
      // No toast here: a toast disappears. The reason stays beside the button, with a way to try again.
      const err = e as SubmitError;
      setServerIssues(err.issues ?? []);
      setFailure({ message: err.message, detail: err.detail, listed: (err.issues ?? []).length > 0 });
    } finally {
      setBusy(false);
    }
  };
  return { busy, serverIssues, failure, run };
}

function Done({ sub, file, onAnother, openIndicator, toReview }: { sub: Submission; file: IndicatorDatabaseFile; onAnother: () => void; openIndicator: (id: string) => void; toReview: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  // The form was long and the button at its end: bring the confirmation into view and tell assistive technology.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'start' });
    head.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={box} role="status" className={`${card} scroll-mt-28 border-secondary/50`} data-guide="done">
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-secondary dark:text-secondary-lighter">Submitted</p>
      <h2 ref={head} tabIndex={-1} className={`mh-focus mt-1 w-fit rounded-sm text-[18px] font-bold ${ink}`}>Thank you — your submission is waiting for review</h2>
      <p className={`mt-2 max-w-3xl ${muted}`}>
        {isRequest(sub.kind)
          ? <>{KIND_TEXT[sub.kind]}: “{subjectOf(sub, file)}”. Nothing has changed yet: it is {isDeletion(sub.kind) ? 'deleted' : 'changed'} when a reviewer agrees.</>
          : <>{KIND_TEXT[sub.kind]} for “{subjectOf(sub, file)}”. It already shows on the page, marked “Pending review”. It becomes part of the database when a reviewer publishes it.</>}
      </p>
      <p className={`mt-1 max-w-3xl ${muted}`}>
        You get no e-mail about the result: look under “Submissions and review”. There you can also withdraw the submission, as long as it is pending review.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={() => openIndicator(sub.indicatorId)}>Open the indicator</button>
        <button type="button" className={btnSecondary} onClick={onAnother}>Add more data</button>
        <button type="button" className={btnSecondary} onClick={toReview}>See my submissions</button>
      </div>
    </div>
  );
}

const previousSources = (subs: Submission[]): SourceRef[] => {
  const m = new Map<string, SourceRef>();
  for (const x of [...subs].reverse()) {
    if (!x.source?.producer) continue; // a deletion or a new wording has no source
    const k = `${x.source.producer}|${x.source.title}|${x.source.locator}`;
    if (!m.has(k)) m.set(k, x.source);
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
  /** What the paste revealed (heading of the values, % signs); offered on "Describe the indicator". */
  hint: PasteInfo | null;
  /** Steps whose open errors are shown under their fields: those left with "Continue", and all once the last step was seen. */
  reveal: number[];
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
/** The benchmark table starts with one empty row for each of the three usual years. */
const SEED_BMS: BmDraft[] = ['2030', '2040', '2050'].map((year) => ({ ...EMPTY_BM, year }));
/** A benchmark row counts once something besides the year is filled in; empty rows are ignored. */
const bmStarted = (b: BmDraft) => !!(b.value.trim() || b.label.trim() || b.description.trim() || b.kind);
const bmOut = (b: BmDraft): BenchmarkInput => {
  const c = readCell(b.value);
  return { year: Number(b.year), value: c.ok ? c.value : NaN, label: b.label.trim(), kind: b.kind as BenchmarkKind, description: b.description.trim(), defaultOn: b.defaultOn };
};
const BM_KINDS = Object.keys(KIND_LABEL) as BenchmarkKind[];
/** The types of the list, in the three groups in which the page shows benchmarks. */
const KindOptions = () => (
  <>
    <option value="">Choose…</option>
    {(Object.keys(CATEGORY_LABEL) as BenchmarkCategory[]).map((c) => (
      <optgroup key={c} label={CATEGORY_LABEL[c]}>
        {BM_KINDS.filter((k) => CATEGORY_OF[k] === c).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
      </optgroup>
    ))}
  </>
);
const bmDraft = (b: BenchmarkInput): BmDraft => ({ ...b, year: String(b.year), value: canonical(b.value) });
/** Put benchmarks into the table: each takes the empty row of its year if there is one, else a new row. */
function addToTable(rows: BmDraft[], add: BenchmarkInput[]): BmDraft[] {
  const out = [...rows];
  for (const b of add.map(bmDraft)) {
    if (out.some((r) => r.year === b.year && r.value === b.value && r.label === b.label)) continue; // added before
    const i = out.findIndex((r) => !bmStarted(r) && r.year === b.year);
    if (i >= 0) out[i] = b;
    else out.push(b);
  }
  return out;
}
/** The type that a pasted text names: the label of the list, with or without its bracket, in any letter case. */
function kindOf(text: string): BenchmarkKind | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  return BM_KINDS.find((k) => {
    const l = KIND_LABEL[k].toLowerCase();
    return t === l || t === k || t === l.replace(/\s*\(.*\)$/, '');
  }) ?? null;
}
const rowsFilled = (rows: Row[]) => rows.filter((r) => r.year.trim() || r.value.trim()).length;
const metaStarted = (m: IndicatorMeta) => !!(m.name.trim() || m.unit.trim() || m.system || m.direction || m.description.trim() || m.code.trim());
const newStarted = (d: NewDraft) => rowsFilled(d.rows) > 0 || metaStarted(d.meta) || d.benchmarks.some(bmStarted) || sourceStarted(d.source) || !!d.reason.trim();

const PRESELECT_HELP = 'A pre-selected benchmark is ticked when someone opens the indicator. It is used for the scores in “Find an indicator” and “Compare indicators”.';
/** Headings that say nothing about the indicator, so they are not offered as its name. */
const GENERIC_HEADING = /^(values?|wert|werte|valeurs?|total|data|daten|amount|number|figures?|obs_value|obs value|%|year|time)$/i;

function MetaFields({ meta, set, issues, all, hint, addValuesTo }: { meta: IndicatorMeta; set: (m: IndicatorMeta) => void; issues: Issue[]; all: DbIndicator[]; hint: PasteInfo | null; /** Null while an existing indicator is edited. */ addValuesTo: ((id: string) => void) | null }) {
  const f = (k: keyof IndicatorMeta) => (e: { target: { value: string } }) => set({ ...meta, [k]: e.target.value });
  const same = useMemo(() => (meta.name.trim() ? sameNameIndicator(meta.name, all) : undefined), [meta.name, all]);
  const sim = useMemo(() => (meta.name.trim().length > 6 ? similarIndicators(meta.name, all).filter((d) => d.id !== same?.id) : []), [meta.name, all, same]);
  const offer = `mh-focus min-h-7 rounded-md border border-secondary bg-white px-2.5 py-1 text-[12.5px] font-semibold text-secondary hover:bg-secondary/5 dark:border-secondary-lighter dark:bg-transparent dark:text-secondary-lighter`;
  const offerName = !!hint?.label && !GENERIC_HEADING.test(hint.label.trim()) && !meta.name.trim();
  const offerShare = !!hint?.percent && !meta.isShare;
  const open = (d: DbIndicator) => (
    <a href={`?view=analyse&id=${encodeURIComponent(d.id)}`} target="_blank" rel="noreferrer" className={link}>Open “{d.name}” ↗</a>
  );
  return (
    <div className="space-y-3">
      {(offerName || offerShare) && (
        <div className={`space-y-2 rounded-lg border border-secondary/50 bg-surface-teal p-3 text-[13px] dark:bg-[var(--mh-bg)] ${ink}`}>
          <p className="font-bold">From your paste</p>
          {offerName && (
            <p className="flex flex-wrap items-center gap-2">
              The values you pasted were headed “{hint!.label}”.
              <button type="button" className={offer} onClick={() => set({ ...meta, name: hint!.label! })}>Use it as the name</button>
            </p>
          )}
          {offerShare && (
            <p className="flex flex-wrap items-center gap-2">
              The values you pasted had a % sign.
              <button type="button" className={offer} onClick={() => set({ ...meta, isShare: true, unit: meta.unit || '%' })}>Mark the indicator as measured in %</button>
            </p>
          )}
        </div>
      )}
      <Field label="Name" help="What the indicator measures, as a reader would say it." error={same ? undefined : issueFor(issues, 'meta.name')}>
        <input className={input} value={meta.name} onChange={f('name')} placeholder="e.g. Share of heat pumps in heating sales" data-guide="name" />
      </Field>
      {same && (
        <div role="alert" className={`rounded-md border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-3 py-2 text-[13px] ${ink}`} data-guide="same-name">
          <p><b>An indicator with exactly this name already exists.</b> {addValuesTo ? 'You cannot add it a second time. Add your values to it, or give your indicator a different name.' : 'Choose a different name.'}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
            {addValuesTo && <button type="button" className={offer} onClick={() => addValuesTo(same.id)}>Add values to “{same.name}” instead</button>}
            {open(same)}
          </p>
        </div>
      )}
      {addValuesTo && sim.length > 0 && (
        <div className={`rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-3 py-2 text-[12.5px] ${ink}`} data-guide="similar">
          <p className="font-semibold">Similar indicators already exist. Is yours one of them?</p>
          <ul className="mt-1 space-y-1">
            {sim.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {open(d)}
                <button type="button" className={`${link} font-normal`} onClick={() => addValuesTo(d.id)}>Add values to it instead</button>
              </li>
            ))}
          </ul>
          <p className="mt-1">If yours is different, go on. In the last step you are asked to say how it differs.</p>
        </div>
      )}
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label="System" help="The system of the assessment it belongs to, for example energy supply or industry." error={issueFor(issues, 'meta.system')}>
          <select className={input} value={meta.system} onChange={f('system')}>
            <option value="">Choose a system…</option>
            {SYSTEMS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </Field>
        <Field label="Unit" help="Pick a common one or type your own." error={issueFor(issues, 'meta.unit')} warn={issueFor(issues, 'meta.unit', 'warning')}>
          <input className={input} list="idb-units" value={meta.unit} onChange={f('unit')} placeholder="e.g. Mt CO₂e or %" />
          <datalist id="idb-units">{UNIT_SUGGESTIONS.map((u) => <option key={u} value={u} />)}</datalist>
        </Field>
        <Field group label="Which way is progress?" error={issueFor(issues, 'meta.direction')} warn={issueFor(issues, 'meta.direction', 'warning')}>
          <div className="flex gap-2" role="radiogroup" aria-label="Which way is progress?">
            {([['down', 'Lower is better'], ['up', 'Higher is better']] as const).map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={meta.direction === v} onClick={() => set({ ...meta, direction: v })}
                className={`mh-focus flex-1 rounded-md border px-3 py-2 text-[13px] font-semibold ${meta.direction === v ? picked : unpicked}`}>
                <span aria-hidden="true">{v === 'down' ? '↓' : '↑'}</span> {l}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Short code" optional help="If the indicator has one in a framework, e.g. “E7”.">
          <input className={input} value={meta.code} onChange={f('code')} placeholder="e.g. E7" />
        </Field>
      </div>
      <label className={`flex items-start gap-2 text-[13px] ${ink}`}>
        <input type="checkbox" className="mh-focus mt-1" checked={meta.isShare} onChange={(e) => set({ ...meta, isShare: e.target.checked, unit: e.target.checked && !meta.unit ? '%' : meta.unit })} />
        <span>
          <b className="font-semibold">The indicator is measured in %.</b>
          <span className="block">Type 25 % as 25, not as 0.25. Changes are then also shown in percentage points.</span>
        </span>
      </label>
      <Field label="Description" help="One or two sentences: what is measured, the geography (EU-27?) and any definition a reader needs." error={issueFor(issues, 'meta.description')}>
        <textarea className={`${input} h-24`} value={meta.description} onChange={f('description')} placeholder="e.g. Heat pumps sold as a share of all heat generators sold for space heating in the EU-27." />
      </Field>
    </div>
  );
}

const USUAL_YEARS = ['2030', '2040', '2050'];

function BenchmarkFields({ b, set, issues, unit, prefix = 'bm' }: { b: BmDraft; set: (b: BmDraft) => void; issues: Issue[]; unit: string; prefix?: string }) {
  const f = (k: keyof BmDraft) => (e: { target: { value: string } }) => set({ ...b, [k]: e.target.value });
  const e = (k: string) => issueFor(issues, `${prefix}.${k}`);
  const other = USUAL_YEARS.includes(b.year) ? '' : b.year;
  return (
    <div className="space-y-3">
      <Field group label="Year of the benchmark" error={e('year')} warn={issueFor(issues, `${prefix}.year`, 'warning')}>
        <div className="flex flex-wrap items-center gap-2">
          {USUAL_YEARS.map((y) => (
            <button key={y} type="button" onClick={() => set({ ...b, year: y })} aria-pressed={b.year === y}
              className={`mh-focus min-w-[4.25rem] rounded-md border px-3 py-2 font-mono text-[13px] font-semibold tabular-nums ${b.year === y ? picked : unpicked}`}>{y}</button>
          ))}
          <label className={`flex items-center gap-2 text-[13px] ${ink}`}>
            or another year
            {/* Its own width: inside the row of buttons the shared field class would shrink to nothing. */}
            <input inputMode="numeric" value={other} onChange={(ev) => set({ ...b, year: ev.target.value.replace(/[^0-9]/g, '').slice(0, 4) })} placeholder="e.g. 2035" data-guide="bm-other-year"
              className={`mh-focus w-24 shrink-0 rounded-md border bg-white px-3 py-2 font-mono text-[13px] tabular-nums text-tertiary-dark placeholder:font-sans placeholder:text-grey-600 dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)] dark:placeholder:text-[var(--mh-muted)] ${other ? 'border-primary dark:border-secondary-lighter' : 'border-grey-300 dark:border-[var(--mh-border)]'}`} />
          </label>
        </div>
      </Field>
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label={`Value${unit ? ` (${unit})` : ''}`} error={e('value')} warn={issueFor(issues, `${prefix}.value`, 'warning')}>
          <input className={`${input} font-mono tabular-nums`} inputMode="decimal" value={b.value} onChange={f('value')} placeholder="e.g. 42.5"
            onBlur={() => { const c = readCell(b.value); if (c.ok && canonical(c.value) !== b.value) set({ ...b, value: canonical(c.value) }); }} />
        </Field>
        <Field label="Type of benchmark" error={e('kind')}>
          <select className={input} value={b.kind} onChange={f('kind')}>
            <KindOptions />
          </select>
        </Field>
      </div>
      <Field label="Short label" help="Shown in the charts and tables." error={e('label')}>
        <input className={input} value={b.label} onChange={f('label')} placeholder="e.g. RED III target 2030" />
      </Field>
      <Field label="Description" help="What the benchmark is and how it was calculated." error={e('description')}>
        <textarea className={`${input} h-20`} value={b.description} onChange={f('description')} placeholder="e.g. Binding EU-level target for renewables in gross final energy consumption, Art. 3(1) of Directive (EU) 2023/2413." />
      </Field>
      <label className={`flex items-start gap-2 text-[13px] ${ink}`}>
        <input type="checkbox" className="mh-focus mt-1" checked={b.defaultOn} onChange={(ev) => set({ ...b, defaultOn: ev.target.checked })} />
        <span>
          <b className="font-semibold">Pre-select this benchmark.</b>
          <span className="block">It is then ticked when someone opens the indicator, and it is used for the scores in “Find an indicator” and “Compare indicators”.</span>
        </span>
      </label>
    </div>
  );
}

/** The columns of the benchmark table that take pasted text, in the order they are shown. */
const BM_COLS = ['year', 'value', 'label', 'kind', 'description'] as const;
type BmCol = (typeof BM_COLS)[number];
const BM_NEED: Record<string, string> = { year: 'the year', value: 'the value as a number', label: 'a short label', kind: 'the type of benchmark', description: 'a description' };
const bmNeeds = (b: BmDraft, errs: Issue[]) =>
  errs.map((x) => (x.field === 'bm.description' && b.description.trim() ? 'a full sentence as description (at least 15 characters)' : BM_NEED[x.field!.slice(3)] ?? x.message));

/**
 * Benchmarks as a table: one row per benchmark. Empty rows are ignored, so
 * the three seeded years cost nothing when an indicator has no benchmark.
 * A block copied from Excel can be pasted into it, in the order of the
 * columns shown (Year, Value, Short label, Type of benchmark, Description);
 * the older order without the type column still works.
 */
function BenchmarkTable({ rows, setRows, unit, isShare, lastYear }: { rows: BmDraft[]; setRows: (r: BmDraft[]) => void; unit: string; isShare: boolean; lastYear: number | null }) {
  const patch = (i: number, p: Partial<BmDraft>) => setRows(rows.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const onPaste = (e: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>, i: number, col: BmCol) => {
    let m = splitBlock(e.clipboardData.getData('text/plain'));
    if (!m.length || (m.length === 1 && m[0].length === 1)) return; // one cell: the browser pastes it into the field
    e.preventDefault();
    const c0 = BM_COLS.indexOf(col);
    // A heading row ("Year  Value  Label") holds no number at all: leave it out, and say so.
    const heading = c0 <= 1 && m.length > 1 && m[0].every((c) => !readCell(c).ok);
    if (heading) m = m.slice(1);
    const width = Math.max(...m.map((l) => l.length));
    // Where the type column would be the last one pasted and none of its cells names a type of the
    // list, the block has no type column: its last column is the description.
    const jKind = BM_COLS.indexOf('kind') - c0;
    const noKindColumn = jKind >= 0 && jKind === width - 1 && !m.some((l) => kindOf(l[jKind] ?? ''));
    const cols: (BmCol | undefined)[] = Array.from({ length: width }, (_, j) => (noKindColumn && j === jKind ? 'description' : BM_COLS[c0 + j]));
    const next = rows.map((r) => ({ ...r }));
    const unknown: string[] = [];
    m.forEach((line, k) => {
      while (next.length <= i + k) next.push({ ...EMPTY_BM, year: '' });
      line.forEach((cell, j) => {
        const key = cols[j];
        if (!key || !cell.trim()) return;
        if (key === 'value') {
          const c = readCell(cell);
          next[i + k].value = c.ok ? canonical(c.value) : cell.trim();
        } else if (key === 'kind') {
          const kind = kindOf(cell);
          if (kind) next[i + k].kind = kind;
          else unknown.push(cell.trim());
        } else next[i + k][key] = cell.trim();
      });
    });
    setRows(next);
    const unused = cols.filter((c) => !c).length;
    const noKind = next.slice(i, i + m.length).some((r) => !r.kind);
    showToast({
      tone: unused || unknown.length ? 'warning' : 'success',
      message: `${m.length} benchmark row${s(m.length)} pasted`,
      description: [
        heading ? 'The heading row was left out.' : '',
        unused ? `${unused} column${unused > 1 ? 's' : ''} on the right ${unused > 1 ? 'were' : 'was'} not used: the table takes Year, Value, Short label, Type of benchmark and Description, in that order.` : '',
        unknown.length ? `${[...new Set(unknown)].slice(0, 3).map((t) => `“${t}”`).join(', ')} ${new Set(unknown).size > 1 ? 'are' : 'is'} not in the list of types.` : '',
        noKind ? 'Now choose the type of each benchmark in the table.' : '',
      ].filter(Boolean).join(' '),
      timeoutMs: unused || unknown.length ? 14000 : undefined,
    });
  };
  const cellCls = 'mh-focus block w-full bg-transparent px-2.5 py-[7px] text-[13px] text-tertiary-dark placeholder:text-grey-600 dark:text-[var(--mh-fg)] dark:placeholder:text-[var(--mh-muted)]';
  const th = `border-b border-grey-300 bg-grey-100 px-2.5 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] ${ink}`;
  const td = 'border-b border-l border-grey-200 p-0 align-top dark:border-[var(--mh-border)]';
  const started = rows.filter(bmStarted).length;
  return (
    <div className="min-w-0 space-y-3" data-guide="bm-table">
      <p className={`lg:hidden ${muted}`}>The table is wider than this screen: scroll it sideways to reach “Description” and “Pre-selected”.</p>
      <div className="relative overflow-x-auto rounded-lg border border-grey-300 bg-white [--mh-focus-ring-offset:-3px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
        <table className="w-full min-w-[900px] border-collapse">
          <caption className="sr-only">Benchmarks of the indicator, one row per benchmark. Empty rows are ignored.</caption>
          <thead>
            <tr>
              <th scope="col" className={`${th} w-[76px]`}>Year</th>
              <th scope="col" className={`${th} w-[120px] border-l`}>Value{unit ? <span className="ml-1 font-normal normal-case tracking-normal text-tertiary dark:text-[var(--mh-muted)]"> in {unit}</span> : null}</th>
              <th scope="col" className={`${th} w-[190px] border-l`}>Short label</th>
              <th scope="col" className={`${th} w-[190px] border-l`}>Type of benchmark</th>
              <th scope="col" className={`${th} border-l`}>Description <span className="font-normal normal-case tracking-normal">(and source, if different)</span></th>
              <th scope="col" className={`${th} w-[92px] border-l text-center`}>Pre-selected</th>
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
              const msg = on && (errs.length > 0 || warns.length > 0) ? `idb-bm-${i}-msg` : undefined;
              return (
                <tr key={i} className="group">
                  <td className={`${td} border-l-0 ${mark('year')}`}>
                    <input className={`${cellCls} font-mono tabular-nums`} inputMode="numeric" value={b.year} aria-label={`Year, ${name}`} aria-invalid={bad('year')} aria-describedby={msg}
                      onChange={(e) => patch(i, { year: e.target.value.replace(/[^0-9]/g, '').slice(0, 4) })} onPaste={(e) => onPaste(e, i, 'year')} />
                  </td>
                  <td className={`${td} ${mark('value')}`}>
                    <input className={`${cellCls} font-mono tabular-nums`} inputMode="decimal" value={b.value} aria-label={`Value, ${name}`} aria-invalid={bad('value')} aria-describedby={msg} placeholder={i === 0 && !started ? 'e.g. 42.5' : undefined}
                      onChange={(e) => patch(i, { value: e.target.value })} onPaste={(e) => onPaste(e, i, 'value')}
                      onBlur={() => { const c = readCell(b.value); if (c.ok && canonical(c.value) !== b.value) patch(i, { value: canonical(c.value) }); }} />
                  </td>
                  <td className={`${td} ${mark('label')}`}>
                    <input className={cellCls} value={b.label} aria-label={`Short label, ${name}`} aria-invalid={bad('label')} aria-describedby={msg} placeholder={i === 0 && !started ? 'e.g. RED III target 2030' : undefined}
                      onChange={(e) => patch(i, { label: e.target.value })} onPaste={(e) => onPaste(e, i, 'label')} />
                  </td>
                  <td className={`${td} ${mark('kind')}`}>
                    <select className={`${cellCls} cursor-pointer`} value={b.kind} aria-label={`Type of benchmark, ${name}`} aria-invalid={bad('kind')} aria-describedby={msg} onChange={(e) => patch(i, { kind: e.target.value as BenchmarkKind | '' })}>
                      <KindOptions />
                    </select>
                  </td>
                  <td className={`${td} ${mark('description')}`}>
                    {/* The cell grows with its text (about 44 characters to a line), so that what is checked is all visible. */}
                    <textarea className={`${cellCls} resize-none leading-snug`} rows={Math.min(6, Math.max(2, Math.ceil(b.description.length / 44)))} value={b.description} aria-label={`Description, ${name}`} aria-invalid={bad('description')} aria-describedby={msg} placeholder={i === 0 && !started ? 'e.g. Binding EU target, Art. 3(1) of Directive (EU) 2023/2413' : undefined}
                      onChange={(e) => patch(i, { description: e.target.value })} onPaste={(e) => onPaste(e, i, 'description')} />
                    {msg && (
                      <p className="px-2.5 pb-1.5 text-[11.5px] leading-snug" id={msg}>
                        {errs.length > 0 && <span className="font-semibold text-[var(--mh-status-danger)]"><span aria-hidden="true">⚠</span> Still needed: {bmNeeds(b, errs).join(' · ')}. </span>}
                        {warns.map((w) => <span key={w.code} className={ink}><span className="text-[var(--mh-status-warning)]" aria-hidden="true">△</span> {w.message} </span>)}
                      </p>
                    )}
                  </td>
                  <td className={`${td} text-center`}>
                    <input type="checkbox" className="mh-focus mt-2.5" checked={b.defaultOn} aria-label={`Pre-selected, ${name}`} onChange={(e) => patch(i, { defaultOn: e.target.checked })} />
                  </td>
                  <td className={`${td} text-center`}>
                    <button type="button" className="mh-focus mt-1 min-h-6 rounded px-2 py-1 text-[12px] text-tertiary hover:text-[var(--mh-status-danger)] dark:text-[var(--mh-muted)]" aria-label={`Remove ${name}`} title="Remove this row" onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>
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
          {started ? `${started} benchmark${s(started)} entered.` : 'No benchmark entered — that is fine, the indicator is then shown without a score.'} Rows left empty are ignored.
        </span>
      </div>
      <p className={`max-w-4xl ${muted}`}><b className="font-semibold">Pre-selected:</b> {PRESELECT_HELP}</p>
    </div>
  );
}

/** The way from a scenario into the benchmark table: closed at first, since most benchmarks are typed or pasted. */
function ScenarioDrawer({ unit, onUse, startOpen = false }: { unit: string; onUse: (x: PickedBenchmarks) => void; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="rounded-lg border border-grey-200 p-3 dark:border-[var(--mh-border)]" data-guide="scenario-drawer">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" className={btnSecondary} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close the scenarios' : '+ Add from a scenario'}</button>
        <span className={muted}>Take the median or one pathway from our Scenarios page, or paste or upload your own scenarios.</span>
      </div>
      {open && (
        <div className="mt-4">
          <ScenarioSource targetUnit={unit} useLabel="Put into the table" onUse={(x) => {
            onUse(x);
            setOpen(false);
            showToast({ tone: 'success', message: `${x.rows.length} benchmark${s(x.rows.length)} put into the table`, description: 'Check them there. You can still change every cell.' });
          }} />
        </div>
      )}
    </div>
  );
}

const STEPS = ['Paste the values', 'Describe the indicator', 'Add benchmarks (optional)', 'Give the source', 'Check and submit'];
const LAST = STEPS.length - 1;

function NewIndicator({ file, subs, done, addValuesTo }: { file: IndicatorDatabaseFile; subs: Subs; done: (x: Submission) => void; addValuesTo: (id: string) => void }) {
  const [d, setD, clear, saved] = useDraft<NewDraft>('new2', { meta: EMPTY_META, rows: [], benchmarks: SEED_BMS, source: EMPTY_SOURCE, reason: '', explain: {}, step: 0, hint: null, reveal: [] }, newStarted);
  const { busy, serverIssues, failure, run } = useSubmitter(subs);
  const { points, toCorrect, noYear } = rowsToPoints(d.rows);
  const tally = tallyRows(d.rows, [], d.meta.isShare);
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
    if (points.length < 2) v.push({ code: 'few-values', level: 'error', field: 'points', message: 'Add at least two yearly values, so that the change per year can be calculated.' });
    if (toCorrect) v.push({ code: 'cells', level: 'error', field: 'points', message: `${toCorrect} row${toCorrect > 1 ? 's' : ''} in the table of values ${toCorrect > 1 ? 'need' : 'needs'} correcting (marked red).` });
    if (noYear) v.push({ code: 'no-year', level: 'error', field: 'points', message: `${noYear} value${noYear > 1 ? 's' : ''} in the table ${noYear > 1 ? 'have' : 'has'} no year yet. Type the first year in the box above the table.` });
    return [...v, ...serverIssues.filter((x) => !v.some((y) => y.code === x.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, points.length, toCorrect, noYear]);
  const stepOf = (i: Issue): number | null =>
    i.field === 'points' || /^\d{4}$/.test(i.field ?? '') ? 0 : i.field?.startsWith('meta.') ? 1 : i.field?.startsWith('bm.') ? 2 : i.field?.startsWith('source.') ? 3 : null;
  // A step shows its tick once it holds something and nothing in it is wrong; the optional benchmark step stays a number while empty.
  const stepOk = (i: number) =>
    i < LAST && !issues.some((x) => x.level === 'error' && stepOf(x) === i) && (i !== 0 || points.length >= 2) && (i !== 1 || !!d.meta.name.trim()) && (i !== 2 || bms.length > 0) && (i !== 3 || !!d.source.producer.trim());
  const stepOpen = (i: number) => issues.some((x) => x.level === 'error' && stepOf(x) === i);

  // "Still to fix", one group for each step, each leading to its step. Benchmark lines name their row.
  const toFix: ToFix[] = [];
  const messages = (step: number | null) => [...new Set(issues.filter((e) => e.level === 'error' && e.field !== 'reason' && !e.field?.startsWith('bm.') && stepOf(e) === step).map((e) => e.message))];
  const bmLines = bms.flatMap((b) => {
    const need = bmNeeds(b, validateBenchmark(bmOut(b), { isShare: d.meta.isShare, lastYear }).filter((x) => x.level === 'error'));
    return need.length ? [`Benchmark ${b.year || '(no year)'}: still needs ${need.join(', ')}.`] : [];
  });
  const started = newStarted(d);
  const reveal = new Set(d.reveal ?? []);
  const missing = (i: number) => (i === 2 ? bmLines.length : messages(i).length);

  const top = useRef<HTMLElement>(null);
  const stepHead = useRef<HTMLHeadingElement>(null);
  /** Set when the user moved to another step (not on the first load): the new step then takes the focus. */
  const moved = useRef(false);
  const go = (to: number, leftByContinue = false) => {
    setD((p) => {
      const r = new Set(p.reveal ?? []);
      if (leftByContinue) r.add(p.step);
      // Once the last step has listed what is missing, every step shows it under its fields.
      if (to === LAST && newStarted(p)) for (let i = 0; i < LAST; i++) r.add(i);
      return { ...p, step: to, reveal: [...r] };
    });
    moved.current = true;
    top.current?.scrollIntoView({ block: 'start' });
  };
  // After a change of step, keyboard and screen-reader users land on the first field to correct, or else on the heading of the step.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    if (reveal.has(d.step) && d.step < LAST) focusFirstError(top.current?.querySelector('[data-step]') ?? null, stepHead.current);
    else stepHead.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.step]);
  for (let i = 0; i < LAST; i++) toFix.push({ title: `Step ${i + 1} · ${STEPS[i]}`, go: () => go(i), items: i === 2 ? bmLines : messages(i) });
  toFix.push({ title: 'Other', items: messages(null) });

  const set = <K extends keyof NewDraft>(k: K, v: NewDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const bmChart = bms.map(bmOut).filter((b) => Number.isFinite(b.value) && Number.isInteger(b.year));
  const [count, countText] = tallyText(tally, false);
  const heading = (
    <h3 ref={d.step < LAST ? stepHead : undefined} tabIndex={-1} className={`${h3} mb-2`}>Step {d.step + 1} of {STEPS.length} · {STEPS[d.step]}</h3>
  );
  const nav = (
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-grey-100 pt-4 dark:border-[var(--mh-border)]">
      {d.step > 0 && <button type="button" className={btnSecondary} onClick={() => go(d.step - 1)}>← Back</button>}
      {d.step < LAST && <button type="button" className={btnPrimary} onClick={() => go(d.step + 1, true)} data-guide="continue">Continue: {STEPS[d.step + 1].toLowerCase()} →</button>}
      {d.step < LAST && stepOpen(d.step) && <span className={muted}>You can continue and come back; the last step lists what is missing.</span>}
      <span className="ml-auto"><DraftLine saved={saved} onDiscard={clear} /></span>
    </div>
  );
  return (
    <section ref={top} className={`${card} min-w-0 scroll-mt-28`} aria-label="Add a new indicator">
      <h2 className={`mb-1 text-[18px] font-bold ${ink}`}>Add a new indicator</h2>
      <p className={`mb-4 max-w-4xl ${muted}`}>
        Start with the yearly values: paste them from Excel. Four short steps follow. All fields are needed unless marked optional.
        After you submit, the indicator shows on the page at once, marked “Pending review”, until a reviewer publishes it.
      </p>
      <Stepper steps={STEPS} at={d.step} go={go} done={stepOk} missing={(i) => (reveal.has(i) ? missing(i) : 0)} />
      <RevealContext.Provider value={reveal.has(d.step)}>
        <div data-step={d.step}>
          {d.step === 0 && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
              <div className="min-w-0">
                {heading}
                <p className={`mb-3 text-[13.5px] ${ink}`}>
                  <b>Copy the years and values in Excel, click the table, press Ctrl+V.</b> One row per year. You can also type, or correct any cell afterwards.
                </p>
                <DataGrid
                  rows={d.rows} setRows={(r) => setD((p) => ({ ...p, rows: r }))} existing={[]} issues={issues} unit={d.meta.unit} isShare={d.meta.isShare}
                  onPasteInfo={(info) => setD((p) => ({ ...p, hint: { label: info.label ?? p.hint?.label ?? null, percent: info.percent || !!p.hint?.percent } }))}
                />
              </div>
              <div className="min-w-0">
                {points.length === 0 ? <PasteLayouts /> : (
                  <>
                    <h4 className={`mb-2 text-[13.5px] font-semibold ${ink}`}>Preview — does the line look right?</h4>
                    <PreviewChart existing={[]} points={points} benchmarks={[]} adding={bmChart} unit={d.meta.unit} />
                    <details className="mt-4 text-[12.5px]">
                      <summary className={`${link} cursor-pointer`}>Which Excel layouts can be pasted?</summary>
                      <div className="mt-3"><PasteLayouts /></div>
                    </details>
                  </>
                )}
              </div>
            </div>
          )}
          {d.step === 1 && (
            <>
              {heading}
              <MetaFields meta={d.meta} set={(m) => set('meta', m)} issues={issues} all={file.indicators} hint={d.hint} addValuesTo={addValuesTo} />
            </>
          )}
          {d.step === 2 && (
            <div className="space-y-3">
              {heading}
              <p className={`max-w-4xl text-[13.5px] ${ink}`}>
                <b>Optional.</b> A benchmark is a value for 2030, 2040 or 2050 that the indicator is compared with, for example a policy target or a value from a pathway.
                Fill in the rows you have and leave the others empty.
              </p>
              <p className={`max-w-4xl ${muted}`}>
                You can also paste rows from Excel, in the order of the columns: year, value, short label, type of benchmark, description.
                If a benchmark comes from another source than the yearly values, name that source in its description.
              </p>
              <ScenarioDrawer unit={d.meta.unit} onUse={(x) => setD((p) => ({ ...p, benchmarks: addToTable(p.benchmarks, x.rows) }))} />
              <BenchmarkTable rows={d.benchmarks} setRows={(r) => set('benchmarks', r)} unit={d.meta.unit} isShare={d.meta.isShare} lastYear={lastYear} />
              {bmChart.length > 0 && <PreviewChart existing={[]} points={points} benchmarks={[]} adding={bmChart} unit={d.meta.unit} />}
            </div>
          )}
          {d.step === 3 && (
            <>
              {heading}
              <p className={`mb-4 max-w-4xl ${muted}`}>
                Where do the yearly values come from? A reviewer uses this to check every number.
                If a benchmark comes from another source, name that source in the description of the benchmark (step 3).
              </p>
              <SourceFields src={d.source} set={(x) => set('source', x)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
            </>
          )}
        </div>
      </RevealContext.Provider>
      {d.step === LAST && (
        <SubmitPanel
          kind="indicator" heading={`Step ${LAST + 1} of ${STEPS.length} · ${STEPS[LAST]}`} headRef={stepHead}
          issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy} toFix={toFix} failure={failure}
          untouched={started ? undefined : { text: 'Nothing has been entered yet. Start with step 1 and paste the yearly values.', go: () => go(0), label: 'Go to step 1' }}
          warningNotes={{
            'share-range': 'If the indicator is not measured in %, untick “The indicator is measured in %” in step 2.',
          }}
          summary={
            <div className="space-y-4">
              <SummaryList items={[
                ['Name', d.meta.name], ['System', d.meta.system ? SYSTEM_BY_ID[d.meta.system].name : ''], ['Unit', d.meta.unit ? `${d.meta.unit}${d.meta.isShare ? ' (measured in %)' : ''}` : ''],
                ['Which way is progress?', d.meta.direction === 'down' ? 'Lower is better' : d.meta.direction === 'up' ? 'Higher is better' : ''],
                ['Description', d.meta.description],
                ['Yearly values', tally.ready || tally.toCorrect || tally.noYear
                  ? `${count}${countText}${tally.toCorrect ? ` · ${tally.toCorrect} row${s(tally.toCorrect)} to correct` : ''}${tally.noYear ? ` · ${tally.noYear} value${tally.noYear > 1 ? 's need' : ' needs'} a year` : ''}`
                  : ''],
                ['Benchmarks', bms.length ? bms.map((b) => `${b.year}: ${b.value} (${b.label || 'no label'})`).join(' · ') : 'None'],
                ['Source of the yearly values', sourceStarted(d.source) ? sourceLine(d.source) : ''],
              ]} />
              {points.length > 0 && <PreviewChart existing={[]} points={points} benchmarks={[]} adding={bmChart} unit={d.meta.unit} />}
              <div className="flex flex-wrap gap-x-4 gap-y-1">{STEPS.slice(0, LAST).map((name, i) => <button key={name} type="button" className={`${link} text-[12.5px]`} onClick={() => go(i)}>Edit: {name.toLowerCase()}</button>)}</div>
            </div>
          }
          onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
        />
      )}
      {nav}
    </section>
  );
}

// ── a draft for another indicator ────────────────────────────────────────

/**
 * Shown in place of the form when it was opened for one indicator while an
 * unsent draft for another one lies in this browser. A draft belongs to its
 * indicator: it is continued under its own name or discarded, never moved.
 */
function DraftChoice({ draftFor, holds, opened, onContinue, onDiscard }: { draftFor: string; holds: string; opened: string; onContinue: () => void; onDiscard: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div role="group" aria-label="An unsent draft for another indicator" className={`${card} border-2 border-[var(--mh-status-warning)]`} data-guide="draft-choice">
      <h3 ref={head} tabIndex={-1} className={`mh-focus w-fit rounded-sm ${h2}`}>You have an unsent draft for another indicator</h3>
      <p className={`mt-1 max-w-3xl text-[13px] ${ink}`}>
        The draft is for <b>“{draftFor}”</b> ({holds}). You opened this form for <b>“{opened}”</b>. A draft belongs to one indicator, so it is not moved to another one.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={onContinue}>Continue the draft for “{draftFor}”</button>
        <button type="button" className={btnSecondary} onClick={onDiscard}>Discard the draft and start on “{opened}”</button>
      </div>
    </div>
  );
}

const nameOf = (file: IndicatorDatabaseFile, id: string) => file.indicators.find((x) => x.id === id)?.name ?? id;

/** A draft whose indicator has left the database (its submission was rejected or withdrawn). */
function GoneNotice({ onDiscard }: { onDiscard: () => void }) {
  return (
    <div role="alert" className={`${card} border-[var(--mh-status-danger)] text-[13px] ${ink}`}>
      <p><b>The indicator of your draft is no longer in the database.</b> It may have been a submission that was withdrawn or rejected. The draft cannot be submitted for it.</p>
      <button type="button" className={`${btnSecondary} mt-2`} onClick={onDiscard}>Discard the draft and choose an indicator</button>
    </div>
  );
}

/** Scroll to a part of a one-page form and put the focus on its first field to correct, or on its heading. */
const jumpTo = (id: string) => () => {
  const el = document.getElementById(id);
  el?.scrollIntoView({ block: 'start' });
  // After the next paint, when the errors of that part are shown.
  window.setTimeout(() => focusFirstError(el, el?.querySelector<HTMLElement>('h3')), 60);
};

// ── task 2: yearly values ────────────────────────────────────────────────

interface ValDraft {
  id: string;
  rows: Row[];
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
}
const valStarted = (d: ValDraft) => rowsFilled(d.rows) > 0 || sourceStarted(d.source) || !!d.reason.trim();

function AddValues({ file, subs, done, initialId, clearCid }: { file: IndicatorDatabaseFile; subs: Subs; done: (x: Submission) => void; initialId: string; clearCid: () => void }) {
  const [d, setD, clear, saved] = useDraft<ValDraft>('values', { id: initialId, rows: [], source: EMPTY_SOURCE, reason: '', explain: {} }, valStarted);
  const { busy, serverIssues, failure, run } = useSubmitter(subs);
  const [reveal, setReveal] = useState(false);
  // Opened for an indicator (from its page) while the draft is for another one: an empty draft simply
  // follows; a draft with entries is never shown under the other indicator: the page asks first.
  const other = !!initialId && !!d.id && initialId !== d.id;
  const conflict = other && valStarted(d);
  const curId = other && !conflict ? initialId : d.id || initialId;
  useEffect(() => {
    if (initialId && initialId !== d.id && !conflict) setD((p) => ({ ...p, id: initialId, rows: [], explain: {} }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId, conflict]);
  const ind = file.indicators.find((x) => x.id === curId);
  const { points: entered, toCorrect, noYear } = rowsToPoints(d.rows);
  // A value that is already in the database is not submitted again: only new and different values go to review.
  const inDb = new Map((ind?.series ?? []).map((p) => [p.year, p.value]));
  const points = entered.filter((p) => inDb.get(p.year) !== p.value);
  const unchanged = entered.length - points.length;
  const tally = tallyRows(d.rows, ind?.series ?? [], !!ind?.isShare);
  const input_: SubmissionInput = { kind: 'values', indicatorId: curId, reason: d.reason, source: d.source, payload: { points }, warnings: [] };
  const issues = useMemo(() => {
    if (!ind) return [];
    const v = validateSubmission(input_, file.indicators).map((x) =>
      x.code === 'no-values' && unchanged > 0 ? { ...x, message: 'All the values you entered are the same as those in the database, so there is nothing to submit.' } : x);
    if (toCorrect) v.push({ code: 'cells', level: 'error', field: 'points', message: `${toCorrect} row${toCorrect > 1 ? 's' : ''} in the table of values ${toCorrect > 1 ? 'need' : 'needs'} correcting (marked red).` });
    if (noYear) v.push({ code: 'no-year', level: 'error', field: 'points', message: `${noYear} value${noYear > 1 ? 's' : ''} in the table ${noYear > 1 ? 'have' : 'has'} no year yet. Type the first year in the box above the table.` });
    return [...v, ...serverIssues.filter((x) => !v.some((y) => y.code === x.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, toCorrect, noYear, unchanged]);
  const set = <K extends keyof ValDraft>(k: K, v: ValDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const errorsOf = (test: (e: Issue) => boolean) => [...new Set(issues.filter((e) => e.level === 'error' && e.field !== 'reason' && test(e)).map((e) => e.message))];
  const isTable = (e: Issue) => e.field === 'points' || /^\d{4}$/.test(e.field ?? '');
  const isSource = (e: Issue) => !!e.field?.startsWith('source');
  const jump = (id: string) => () => { setReveal(true); jumpTo(id)(); };
  const toFix: ToFix[] = [
    { title: '2 · The values', go: jump('idb-values-table'), items: errorsOf(isTable) },
    { title: '3 · Source of these values', go: jump('idb-values-source'), items: errorsOf(isSource) },
    { title: 'Other', items: errorsOf((e) => !isTable(e) && !isSource(e)) },
  ];
  // The source text of the indicator is one undivided line: it goes into the title as it is, and the
  // other fields stay for the user to fill in. Splitting it up would be a guess.
  const copySource = () => {
    if (!ind) return;
    set('source', { ...d.source, title: ind.source, url: ind.sourceUrl ?? d.source.url, accessed: today() });
    showToast({ tone: 'info', message: 'Source copied into “Title”', description: 'Check it, then fill in who produced the figures and where in the source they are.' });
  };
  const tableHead = useRef<HTMLHeadingElement>(null);
  const pickedNow = useRef(false);
  useEffect(() => {
    if (pickedNow.current && ind) tableHead.current?.focus({ preventScroll: true });
    pickedNow.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curId]);
  const pick = (id: string) => {
    const n = rowsFilled(d.rows);
    if (id !== curId && n > 0 && !window.confirm(`Choose another indicator? The ${n} row${s(n)} in the table ${n > 1 ? 'were' : 'was'} entered for “${ind?.name ?? curId}” and will be removed.`)) return;
    pickedNow.current = !!id;
    setD((p) => ({ ...p, id, rows: id === curId ? p.rows : [], explain: {} }));
    if (initialId && id !== initialId) clearCid();
  };
  const [count, countText] = tallyText(tally, true);
  const fresh = points.filter((p) => !inDb.has(p.year)), replaced = points.filter((p) => inDb.has(p.year));
  const some = <T,>(list: T[], show: (x: T) => string, max = 12) => list.slice(0, max).map(show).join(' · ') + (list.length > max ? ` · and ${list.length - max} more, see the table above` : '');
  return (
    <section className="min-w-0 space-y-5" aria-label="Add or update yearly values">
      <div className={card}>
        <h2 className={`text-[18px] font-bold ${ink}`}>Add or update yearly values</h2>
        <p className={`mb-4 max-w-4xl ${muted}`}>
          For new years (for example the latest Eurostat release) or corrections. Values you replace are not deleted: they stay in the history.
          All fields are needed unless marked optional.
        </p>
        {!conflict && (
          <>
            <h3 className={`${h3} mb-2`}>1 · Which indicator?</h3>
            <IndicatorPicker all={file.indicators} value={ind ? curId : ''} onChange={pick} />
          </>
        )}
      </div>
      {conflict && (
        <DraftChoice
          draftFor={nameOf(file, d.id)} opened={nameOf(file, initialId)}
          holds={[rowsFilled(d.rows) ? `${rowsFilled(d.rows)} row${s(rowsFilled(d.rows))} of values` : '', sourceStarted(d.source) ? 'a source' : '', d.reason.trim() ? 'a reason' : ''].filter(Boolean).join(', ')}
          onContinue={clearCid}
          onDiscard={() => setD({ id: initialId, rows: [], source: EMPTY_SOURCE, reason: '', explain: {} })}
        />
      )}
      {!conflict && !ind && !!curId && <GoneNotice onDiscard={() => { clear(); clearCid(); }} />}
      {!conflict && ind && (
        <RevealContext.Provider value={reveal}>
          <div className={`${card} min-w-0 scroll-mt-28`} id="idb-values-table">
            <h3 ref={tableHead} tabIndex={-1} className={`${h3} mb-1`}>2 · The values <span className="font-normal text-tertiary dark:text-[var(--mh-muted)]">(in {ind.unit})</span></h3>
            <p className={`mb-3 max-w-4xl ${muted}`}>
              Copy the years and values in Excel, click the table, press Ctrl+V. You can paste all years. Values that are already in the database are recognised and not submitted again.
            </p>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
              <DataGrid rows={d.rows} setRows={(r) => setD((p) => ({ ...p, rows: r }))} existing={ind.series} issues={issues} unit={ind.unit} isShare={ind.isShare} />
              <div className="min-w-0">
                <h4 className={`mb-2 text-[13.5px] font-semibold ${ink}`}>Preview</h4>
                <PreviewChart existing={ind.series} points={points} benchmarks={ind.benchmarks.filter((b) => b.defaultOn)} unit={ind.unit} />
                <details className="mt-4 text-[12.5px]">
                  <summary className={`${link} cursor-pointer`}>Which Excel layouts can be pasted?</summary>
                  <div className="mt-3"><PasteLayouts /></div>
                </details>
              </div>
            </div>
          </div>
          <div className={`${card} scroll-mt-28`} id="idb-values-source">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 tabIndex={-1} className={h3}>3 · Source of these values</h3>
              <button type="button" className={`${link} text-[12.5px]`} onClick={copySource}>Copy the source already saved for this indicator</button>
            </div>
            <SourceFields src={d.source} set={(x) => set('source', x)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
          <SubmitPanel
            kind="values" heading="4 · Check and submit"
            issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy} failure={failure}
            toFix={toFix}
            untouched={valStarted(d) ? undefined : { text: 'Nothing has been entered yet. Paste or type the values in the table above.', go: jumpTo('idb-values-table'), label: 'Go to the table' }}
            summary={
              <SummaryList items={[
                ['Indicator', `${ind.code ? `${ind.code} · ` : ''}${ind.name}`],
                ['Yearly values', rowsFilled(d.rows) ? (
                  <span data-guide="values-summary">
                    {count}{countText}.
                    {fresh.length > 0 && <span className="block font-mono text-[12.5px] tabular-nums">New: {some(fresh, (p) => `${p.year} = ${fmtNum(p.value)}`)}</span>}
                    {replaced.length > 0 && <span className="block font-mono text-[12.5px] tabular-nums">Replaces: {some(replaced, (p) => `${p.year}: ${fmtNum(inDb.get(p.year)!)} → ${fmtNum(p.value)}`)}</span>}
                    {(tally.toCorrect > 0 || tally.noYear > 0) && <span className="block">{[tally.toCorrect ? `${tally.toCorrect} row${s(tally.toCorrect)} to correct` : '', tally.noYear ? `${tally.noYear} value${tally.noYear > 1 ? 's need' : ' needs'} a year` : ''].filter(Boolean).join(' · ')}</span>}
                  </span>
                ) : ''],
                ['Source', sourceStarted(d.source) ? sourceLine(d.source) : ''],
              ]} />
            }
            onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
          />
          <DraftLine saved={saved} onDiscard={clear} />
        </RevealContext.Provider>
      )}
    </section>
  );
}

// ── task 3: benchmarks for an indicator ──────────────────────────────────

interface BmTaskDraft {
  id: string;
  rows: BmDraft[];
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
}
const bmTaskStarted = (d: BmTaskDraft) => d.rows.some(bmStarted) || sourceStarted(d.source) || !!d.reason.trim();
/** "2 benchmarks (2030, 2040)" */
const bmCount = (rows: BmDraft[]) => {
  const k = rows.filter(bmStarted);
  return k.length ? `${k.length} benchmark${s(k.length)} (${k.map((b) => b.year || 'no year').join(', ')})` : '';
};

function AddBenchmark({ file, subs, done, initialId, clearCid, prefill, onPrefilled }: {
  file: IndicatorDatabaseFile; subs: Subs; done: (x: Submission) => void; initialId: string; clearCid: () => void; prefill: PickedBenchmarks | null; onPrefilled: () => void;
}) {
  const [d, setD, clear, saved] = useDraft<BmTaskDraft>('benchmark2', { id: initialId, rows: SEED_BMS, source: EMPTY_SOURCE, reason: '', explain: {} }, bmTaskStarted);
  const { busy, serverIssues, failure, run } = useSubmitter(subs);
  const [reveal, setReveal] = useState(false);
  /** Benchmarks from a scenario go into the table; their source fills the source fields, unless the author has already filled those. */
  const put = (x: PickedBenchmarks) => setD((p) => ({ ...p, rows: addToTable(p.rows, x.rows), source: x.source && !sourceStarted(p.source) ? x.source : p.source }));
  useEffect(() => {
    if (!prefill) return;
    put(prefill);
    onPrefilled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);
  // The same rule as for the values: a draft with entries is never shown under another indicator.
  // A draft without an indicator (benchmarks brought from the "Benchmarks" page) belongs to the one chosen next.
  const other = !!initialId && !!d.id && initialId !== d.id;
  const conflict = other && bmTaskStarted(d);
  const curId = other && !conflict ? initialId : d.id || initialId;
  useEffect(() => {
    if (initialId && initialId !== d.id && !conflict) setD((p) => ({ ...p, id: initialId, explain: {} }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId, conflict]);
  const ind = file.indicators.find((x) => x.id === curId);
  const filled = d.rows.filter(bmStarted);
  const [first, ...more] = filled.map(bmOut);
  const input_: SubmissionInput = { kind: 'benchmark', indicatorId: curId, reason: d.reason, source: d.source, payload: { benchmark: first, ...(more.length ? { more } : {}) }, warnings: [] };
  const issues = useMemo(() => {
    if (!ind) return [];
    const v = validateSubmission(input_, file.indicators);
    return [...v, ...serverIssues.filter((x) => !v.some((y) => y.code === x.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues]);
  const set = <K extends keyof BmTaskDraft>(k: K, v: BmTaskDraft[K]) => setD((p) => ({ ...p, [k]: v }));
  const lastYear = ind?.series.at(-1)?.year ?? null;
  const errorsOf = (test: (e: Issue) => boolean) => [...new Set(issues.filter((e) => e.level === 'error' && e.field !== 'reason' && test(e)).map((e) => e.message))];
  const isBm = (e: Issue) => !!e.field?.startsWith('bm');
  const isSource = (e: Issue) => !!e.field?.startsWith('source');
  const bmLines = filled.length ? filled.flatMap((b) => {
    const need = bmNeeds(b, validateBenchmark(bmOut(b), { isShare: !!ind?.isShare, lastYear }).filter((x) => x.level === 'error'));
    return need.length ? [`Benchmark ${b.year || '(no year)'}: still needs ${need.join(', ')}.`] : [];
  }) : errorsOf(isBm);
  const jump = (id: string) => () => { setReveal(true); jumpTo(id)(); };
  const toFix: ToFix[] = [
    { title: '2 · The benchmarks', go: jump('idb-bm-form'), items: bmLines },
    { title: '3 · Source of the benchmarks', go: jump('idb-bm-source'), items: errorsOf(isSource) },
    { title: 'Other', items: errorsOf((e) => !isBm(e) && !isSource(e)) },
  ];
  const formHead = useRef<HTMLHeadingElement>(null);
  const pickedNow = useRef(false);
  useEffect(() => {
    if (pickedNow.current && ind) formHead.current?.focus({ preventScroll: true });
    pickedNow.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curId]);
  const pick = (id: string) => {
    const moves = !!curId && id !== curId;
    if (moves && filled.length && !window.confirm(`Choose another indicator? The benchmarks you entered were meant for “${ind?.name ?? curId}” and will be removed.`)) return;
    pickedNow.current = !!id;
    setD((p) => ({ ...p, id, rows: moves ? SEED_BMS : p.rows, explain: {} }));
    if (initialId && id !== initialId) clearCid();
  };
  const adding = filled.map(bmOut).filter((b) => Number.isFinite(b.value) && Number.isInteger(b.year) && b.year > 0);
  return (
    <section className="min-w-0 space-y-5" aria-label="Add a benchmark">
      <div className={card}>
        <h2 className={`text-[18px] font-bold ${ink}`}>Add a benchmark</h2>
        <p className={`mb-4 max-w-4xl ${muted}`}>
          A benchmark is a value for 2030, 2040 or 2050 that the indicator is compared with, for example a policy target or the median of a set of scenarios.
        </p>
        {!conflict && (
          <>
            {!ind && filled.length > 0 && <p role="status" className={`mb-3 rounded-md border border-secondary/50 bg-surface-teal px-3 py-2 text-[13px] dark:bg-[var(--mh-bg)] ${ink}`} data-guide="bm-waiting"><b>{bmCount(d.rows)} ready to add.</b> Now choose the indicator they belong to.</p>}
            <h3 className={`${h3} mb-2`}>1 · Which indicator?</h3>
            <IndicatorPicker all={file.indicators} value={ind ? curId : ''} onChange={pick} />
          </>
        )}
      </div>
      {conflict && (
        <DraftChoice
          draftFor={nameOf(file, d.id)} opened={nameOf(file, initialId)}
          holds={[bmCount(d.rows), sourceStarted(d.source) ? 'a source' : '', d.reason.trim() ? 'a reason' : ''].filter(Boolean).join(', ')}
          onContinue={clearCid}
          onDiscard={() => setD({ id: initialId, rows: SEED_BMS, source: EMPTY_SOURCE, reason: '', explain: {} })}
        />
      )}
      {!conflict && !ind && !!curId && <GoneNotice onDiscard={() => { clear(); clearCid(); }} />}
      {!conflict && ind && (
        <RevealContext.Provider value={reveal}>
          <div className={`${card} min-w-0 scroll-mt-28 space-y-3`} id="idb-bm-form">
            <h3 ref={formHead} tabIndex={-1} className={h3}>2 · The benchmarks</h3>
            <p className={`max-w-4xl ${muted}`}>Type into the table, paste rows from Excel, or take them from a scenario. Rows left empty are ignored.</p>
            <ScenarioDrawer unit={ind.unit} onUse={put} />
            <BenchmarkTable rows={d.rows} setRows={(r) => set('rows', r)} unit={ind.unit} isShare={ind.isShare} lastYear={lastYear} />
            <PreviewChart existing={ind.series} points={[]} benchmarks={ind.benchmarks.filter((b) => b.defaultOn)} adding={adding} unit={ind.unit} />
            {ind.benchmarks.length > 0 && (
              <p className={muted}>Already in the database: {ind.benchmarks.slice(0, 8).map((b) => `${b.year} ${b.label} (${fmtNum(b.value)})`).join(' · ')}{ind.benchmarks.length > 8 ? ` · and ${ind.benchmarks.length - 8} more` : ''}</p>
            )}
          </div>
          <div className={`${card} scroll-mt-28`} id="idb-bm-source">
            <h3 tabIndex={-1} className={`${h3} mb-1`}>3 · Source of the benchmarks</h3>
            <p className={`mb-3 ${muted}`}>One source for all benchmarks in the table. Submit benchmarks from another source separately.</p>
            <SourceFields of="benchmark" src={d.source} set={(x) => set('source', x)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
          <SubmitPanel
            kind="benchmark" heading="4 · Check and submit"
            issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)} busy={busy} failure={failure}
            toFix={toFix}
            untouched={bmTaskStarted(d) ? undefined : { text: 'Nothing has been entered yet. Start with the value of the benchmark.', go: jumpTo('idb-bm-form'), label: 'Go to the benchmarks' }}
            summary={
              <SummaryList items={[
                ['Indicator', `${ind.code ? `${ind.code} · ` : ''}${ind.name}`],
                ['Benchmarks', filled.length ? <ul>{filled.map((b, i) => <li key={i}>{b.year || 'no year'}: {b.value || 'no value'} {ind.unit}{b.label ? ` — ${b.label}` : ''}{b.kind ? ` (${KIND_LABEL[b.kind]})` : ''}{b.defaultOn ? ', pre-selected' : ''}</li>)}</ul> : ''],
                ['Source', sourceStarted(d.source) ? sourceLine(d.source) : ''],
              ]} />
            }
            onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) }, (x) => { clear(); done(x); })}
          />
          <DraftLine saved={saved} onDiscard={clear} />
        </RevealContext.Provider>
      )}
    </section>
  );
}

// ── tasks 4 and 5: edit or delete what is there ──────────────────────────

const META_LABEL: Record<keyof IndicatorMeta, string> = {
  name: 'Name', code: 'Short code', unit: 'Unit', system: 'System', direction: 'Which way is progress?', isShare: 'Measured in %', description: 'Description',
};
const BM_LABEL: Record<keyof BenchmarkInput, string> = {
  year: 'Year', value: 'Value', label: 'Short label', kind: 'Type of benchmark', description: 'Description', defaultOn: 'Pre-selected',
};
const say = (k: string, v: unknown): string =>
  v == null || v === '' ? '—'
  : typeof v === 'boolean' ? (v ? 'Yes' : 'No')
  : k === 'value' ? fmtNum(v as number)
  : k === 'direction' ? (v === 'down' ? 'Lower is better' : 'Higher is better')
  : k === 'system' ? SYSTEM_BY_ID[v as keyof typeof SYSTEM_BY_ID]?.name ?? String(v)
  : k === 'kind' ? KIND_LABEL[v as BenchmarkKind] ?? String(v)
  : String(v);
type ChangeRow = [label: string, before: string, after: string];
const metaRows = (now: Partial<IndicatorMeta>, changes: Partial<IndicatorMeta>): ChangeRow[] =>
  (Object.keys(META_LABEL) as (keyof IndicatorMeta)[]).filter((k) => k in changes).map((k) => [META_LABEL[k], say(k, now[k]), say(k, changes[k])]);
const bmRows = (now: Partial<BenchmarkInput>, next: BenchmarkInput): ChangeRow[] =>
  (Object.keys(BM_LABEL) as (keyof BenchmarkInput)[]).filter((k) => now[k] !== next[k]).map((k) => [BM_LABEL[k], say(k, now[k]), say(k, next[k])]);

function ChangeTable({ rows, head = 'Now' }: { rows: ChangeRow[]; head?: string }) {
  if (!rows.length) return null;
  return (
    <div className="relative overflow-x-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
      <table className="w-full min-w-[480px] border-collapse text-[12.5px]">
        <caption className="sr-only">What changes</caption>
        <thead><tr>{['', head, 'New'].map((h, i) => <th key={i} scope="col" className={headT}>{h || <span className="sr-only">Field</span>}</th>)}</tr></thead>
        <tbody className={ink}>
          {rows.map(([label, a, b]) => (
            <tr key={label}>
              <th scope="row" className={`${cellT} font-semibold`}>{label}</th>
              <td className={`${cellT} text-tertiary dark:text-[var(--mh-muted)]`}>{a}</td>
              <td className={`${cellT} font-semibold`}>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One line for the review list: "Name, direction · 2 values new or corrected · values for 2019 taken out" */
const editLine = (p: { changes: Partial<IndicatorMeta>; points: YearValue[]; removeYears: number[] }) => [
  (Object.keys(META_LABEL) as (keyof IndicatorMeta)[]).filter((k) => k in p.changes).map((k) => META_LABEL[k]).join(', '),
  p.points.length ? `${p.points.length} value${s(p.points.length)} new or corrected (${yearList(p.points.map((x) => x.year))})` : '',
  p.removeYears.length ? `value${s(p.removeYears.length)} for ${yearList(p.removeYears)} taken out` : '',
].filter(Boolean).join(' · ');

interface EditDraft {
  meta: IndicatorMeta;
  rows: Row[];
  b: BmDraft;
  source: SourceRef;
  reason: string;
  explain: Record<string, string>;
}

/** A short key of the record as it is now, so that a draft made for an older version is not laid over a newer one. */
function version(x: unknown): string {
  let h = 0;
  for (const c of JSON.stringify(x)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}

/** Edit or delete an indicator or a benchmark. Finds the record and says why when it cannot be changed right now. */
function ChangeRecord({ task, file, subs, done, id, benchmarkId, toReview, toBenchmarks }: {
  task: 'edit' | 'delete' | 'edit-bm' | 'delete-bm'; file: IndicatorDatabaseFile; subs: Subs; done: (x: Submission) => void; id: string; benchmarkId: string; toReview: () => void; toBenchmarks: () => void;
}) {
  const ind = file.indicators.find((d) => d.id === id);
  const forBm = task.endsWith('-bm');
  const bm = forBm ? ind?.benchmarks.find((b) => b.id === benchmarkId) : undefined;
  if (subs.st.state === 'loading') return <LoadingState label="Loading…" />;
  if (!ind || (forBm && !bm)) {
    return <EmptyState title={`This ${forBm ? 'benchmark' : 'indicator'} is not in the database`} body="The link may be old, or it has been deleted, withdrawn or rejected." primaryAction={{ label: 'See all benchmarks', onClick: toBenchmarks }} />;
  }
  const team = subs.st.state === 'ready' ? subs.st.subs : [];
  const open = openRequest(team, id, forBm ? benchmarkId : undefined);
  const mark = forBm ? bm!.team : ind.team;
  const what = forBm ? `“${bm!.label}” (${bm!.year})` : `“${ind.name}”`;
  const stop = open
    ? { title: `There is already a request to ${isDeletion(open.kind) ? 'delete' : 'change'} this`, body: `${open.submittedByName || 'A colleague'} asked for it on ${fmtDate(open.createdAt)}. A reviewer has to decide on it first. The author can also withdraw it.` }
    : mark?.status === 'pending'
      ? { title: `This ${forBm ? 'benchmark' : 'indicator'} has not been reviewed yet`, body: `It is still a submission, by ${mark.by || 'a colleague'}. The author can withdraw it and submit it again, and a reviewer can reject it.` }
      : null;
  if (stop) {
    return (
      <div className={`${card} border-2 border-[var(--mh-status-warning)]`} data-guide="change-blocked">
        <h2 className={`text-[16px] font-bold ${ink}`}>{stop.title}</h2>
        <p className={`mt-1 max-w-3xl text-[13px] ${ink}`}>{what}. {stop.body}</p>
        <button type="button" className={`${btnPrimary} mt-3`} onClick={toReview}>See the submissions</button>
      </div>
    );
  }
  return <ChangeForm task={task} file={file} subs={subs} done={done} ind={ind} bm={bm} />;
}

function ChangeForm({ task, file, subs, done, ind, bm }: { task: 'edit' | 'delete' | 'edit-bm' | 'delete-bm'; file: IndicatorDatabaseFile; subs: Subs; done: (x: Submission) => void; ind: DbIndicator; bm?: Benchmark }) {
  const base = useMemo((): EditDraft => ({
    meta: metaOf(ind),
    rows: ind.series.map((p) => ({ year: String(p.year), value: canonical(p.value) })),
    b: bm ? bmDraft(benchmarkInputOf(bm)) : EMPTY_BM,
    source: EMPTY_SOURCE, reason: '', explain: {},
  }), [ind, bm]);
  const key = `${task}:${bm?.id ?? ind.id}:${version([base.meta, base.rows, base.b])}`;
  const same = (d: EditDraft) => JSON.stringify([d.meta, d.rows, d.b]) === JSON.stringify([base.meta, base.rows, base.b]);
  const started = (d: EditDraft) => !same(d) || sourceStarted(d.source) || !!d.reason.trim();
  const [d, setD, clear, saved] = useDraft<EditDraft>(key, base, started);
  const { busy, serverIssues, failure, run } = useSubmitter(subs);
  const [reveal, setReveal] = useState(false);
  const set = <K extends keyof EditDraft>(k: K, v: EditDraft[K]) => setD((p) => ({ ...p, [k]: v }));

  const common = { indicatorId: ind.id, reason: d.reason, source: d.source, warnings: [] };
  const { points: entered, toCorrect, noYear } = rowsToPoints(d.rows);
  const now = new Map(ind.series.map((p) => [p.year, p.value]));
  const inRows = new Set(d.rows.map((r) => Number(r.year.trim())));
  const input_: SubmissionInput =
    task === 'edit' ? {
      ...common, kind: 'indicator-edit',
      payload: { changes: metaChanges(ind, d.meta), points: entered.filter((p) => now.get(p.year) !== p.value), removeYears: ind.series.map((p) => p.year).filter((y) => !inRows.has(y)) },
    }
    : task === 'delete' ? { ...common, kind: 'indicator-delete', payload: { name: ind.name } }
    : task === 'edit-bm' ? { ...common, kind: 'benchmark-edit', payload: { benchmarkId: bm!.id, benchmark: bmOut(d.b) } }
    : { ...common, kind: 'benchmark-delete', payload: { benchmarkId: bm!.id, name: `${bm!.year}: ${bm!.label}` } };
  const issues = useMemo(() => {
    const v = validateSubmission(input_, file.indicators);
    if (task === 'edit' && toCorrect) v.push({ code: 'cells', level: 'error', field: 'points', message: `${toCorrect} row${s(toCorrect)} in the table of values ${toCorrect > 1 ? 'need' : 'needs'} correcting (marked red).` });
    if (task === 'edit' && noYear) v.push({ code: 'no-year', level: 'error', field: 'points', message: `${noYear} value${s(noYear)} in the table ${noYear > 1 ? 'have' : 'has'} no year yet.` });
    return [...v, ...serverIssues.filter((x) => !v.some((y) => y.code === x.code))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(input_), file, serverIssues, toCorrect, noYear]);
  const withSource = needsSource(input_, file.indicators);
  const changed = task === 'edit' || task === 'edit-bm' ? !same(d) : true;
  const errors = (test: (f: string) => boolean) => [...new Set(issues.filter((e) => e.level === 'error' && e.field !== 'reason' && test(e.field ?? '')).map((e) => e.message))];
  const isSource = (f: string) => f.startsWith('source');
  const isPoints = (f: string) => f === 'points' || /^\d{4}$/.test(f);
  const jump = (id: string) => () => { setReveal(true); jumpTo(id)(); };
  const toFix: ToFix[] = [
    { title: bm ? 'The benchmark' : 'The description', go: jump('idb-change-form'), items: errors((f) => !isSource(f) && !isPoints(f)) },
    { title: 'The yearly values', go: jump('idb-change-values'), items: errors(isPoints) },
    { title: 'Source of the new numbers', go: jump('idb-change-source'), items: errors(isSource) },
  ];
  const kind = input_.kind;
  const deletion = isDeletion(kind);
  const title = `${deletion ? 'Delete' : 'Edit'} ${bm ? 'a benchmark' : 'an indicator'}`;
  const about: [string, ReactNode][] = bm
    ? [['Indicator', ind.name], ['Benchmark', `${bm.year}: ${fmtNum(bm.value)} ${ind.unit} — ${bm.label}`], ['Type of benchmark', KIND_LABEL[bm.kind]], ['Description', bm.description]]
    : [['Indicator', `${ind.code ? `${ind.code} · ` : ''}${ind.name}`], ['Yearly values', pointsLine(ind.series) || 'none'], ['Benchmarks', String(ind.benchmarks.length || 'none')]];
  const rows = input_.kind === 'indicator-edit' ? metaRows(base.meta, input_.payload.changes) : input_.kind === 'benchmark-edit' ? bmRows(benchmarkInputOf(bm!), input_.payload.benchmark) : [];
  const edit = input_.kind === 'indicator-edit' ? input_.payload : null;
  return (
    <RevealContext.Provider value={reveal}>
      <section className="min-w-0 space-y-5" aria-label={title} data-guide="change-form">
        <div className={card}>
          <h2 className={`text-[18px] font-bold ${ink}`}>{title}</h2>
          <p className={`mt-1 max-w-4xl text-[13px] ${ink}`}>
            {deletion
              ? <>You are asking for <b>{bm ? `“${bm.label}” (${bm.year})` : `“${ind.name}”`}</b> to be deleted. It stays on the page until a reviewer agrees. A deletion can be undone.</>
              : <>Change what is wrong in <b>{bm ? `“${bm.label}” (${bm.year})` : `“${ind.name}”`}</b>. The page keeps showing the old version until a reviewer agrees.</>}
          </p>
          {task === 'delete' && file.indicators.some((x) => x.duplicateOf === ind.id) && <p className={`mt-2 ${muted}`}>Another indicator is marked as a duplicate of this one. It stays.</p>}
        </div>
        {task === 'edit' && (
          <>
            <div className={`${card} scroll-mt-28`} id="idb-change-form">
              <h3 tabIndex={-1} className={`${h3} mb-3`}>1 · Description</h3>
              <MetaFields meta={d.meta} set={(m) => set('meta', m)} issues={issues} all={file.indicators.filter((x) => x.id !== ind.id)} hint={null} addValuesTo={null} />
            </div>
            <div className={`${card} min-w-0 scroll-mt-28`} id="idb-change-values">
              <h3 tabIndex={-1} className={`${h3} mb-1`}>2 · Yearly values <span className="font-normal text-tertiary dark:text-[var(--mh-muted)]">(in {d.meta.unit})</span></h3>
              <p className={`mb-3 max-w-4xl ${muted}`}>Correct a value in its cell, add rows, or remove a row to take its year out.</p>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <DataGrid rows={d.rows} setRows={(r) => setD((p) => ({ ...p, rows: r }))} existing={ind.series} issues={issues} unit={d.meta.unit} isShare={d.meta.isShare} />
                <PreviewChart existing={ind.series.filter((p) => inRows.has(p.year))} points={edit!.points} benchmarks={ind.benchmarks.filter((b) => b.defaultOn)} unit={d.meta.unit} />
              </div>
              <p className={`mt-3 ${muted}`}>The benchmarks of this indicator are edited one by one on the “Benchmarks” page.</p>
            </div>
          </>
        )}
        {task === 'edit-bm' && (
          <div className={`${card} min-w-0 scroll-mt-28`} id="idb-change-form">
            <h3 tabIndex={-1} className={`${h3} mb-3`}>The benchmark</h3>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <BenchmarkFields b={d.b} set={(b) => set('b', b)} issues={issues} unit={ind.unit} />
              <PreviewChart existing={ind.series} points={[]} benchmarks={[bm!]} adding={bmOut(d.b).year > 0 && Number.isFinite(bmOut(d.b).value) && !same(d) ? [bmOut(d.b)] : []} addingText="New version" unit={ind.unit} />
            </div>
          </div>
        )}
        {withSource && changed && (
          <div className={`${card} scroll-mt-28`} id="idb-change-source">
            <h3 tabIndex={-1} className={`${h3} mb-1`}>Source of the new numbers</h3>
            <p className={`mb-3 ${muted}`}>A changed number needs a source, so that the reviewer can check it.{bm ? <> The source until now: {bm.source}</> : ''}</p>
            <SourceFields of={bm ? 'benchmark' : 'values'} src={d.source} set={(x) => set('source', x)} issues={issues} previous={subs.st.state === 'ready' ? previousSources(subs.st.subs) : []} />
          </div>
        )}
        <SubmitPanel
          kind={kind} heading="Check and submit" issues={issues} explain={d.explain} setExplain={(e) => set('explain', e)} reason={d.reason} setReason={(r) => set('reason', r)}
          busy={busy} failure={failure} toFix={toFix}
          untouched={changed ? undefined : { text: 'Nothing has been changed yet.', go: jumpTo('idb-change-form'), label: 'Go to the form' }}
          summary={deletion ? <SummaryList items={about} /> : (
            <div className={`space-y-2 text-[13px] ${ink}`}>
              <ChangeTable rows={rows} />
              {edit && (edit.points.length > 0 || edit.removeYears.length > 0) && <p>{editLine({ ...edit, changes: {} })}</p>}
            </div>
          )}
          onSubmit={() => run({ ...input_, warnings: accepted(issues, d.explain) } as SubmissionInput, (x) => { clear(); done(x); })}
        />
        {!deletion && <DraftLine saved={saved} onDiscard={clear} />}
      </section>
    </RevealContext.Provider>
  );
}

/** The mark on a record while a request to edit or delete it waits for a reviewer. */
export function RequestBadge({ r }: { r: ChangeRequest }) {
  return (
    <span title={`Asked by ${r.by || 'a colleague'} on ${fmtDate(r.at)}`} className={`inline-block rounded-full border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] px-2 py-0.5 align-middle text-[11px] font-bold ${ink}`}>
      {r.op === 'delete' ? 'Deletion' : 'Edit'} pending review
    </span>
  );
}


// ── review list and history ──────────────────────────────────────────────

// Status colours come from the status tokens; the label carries the meaning, the tint only supports it.
const STATUS_STYLE: Record<SubmissionStatus, string> = {
  pending: 'border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)]',
  published: 'border-[var(--mh-status-success)] bg-[var(--mh-status-success-bg)]',
  rejected: 'border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)]',
  withdrawn: 'border-grey-300 bg-grey-100 dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)]',
};

export function StatusBadge({ s: status }: { s: SubmissionStatus }) {
  return <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${ink} ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

const REJECTED_SEEN = 'mh-idb-rejected-seen';
/** The rejected submissions an author has already looked at in the list, so that the home view tells them only once. */
function seenRejected(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(REJECTED_SEEN) ?? '[]') as string[];
  } catch {
    return [];
  }
}

const cellT = 'border-b border-grey-200 px-2.5 py-1 text-left align-top dark:border-[var(--mh-border)]';
const headT = `${cellT} bg-grey-100 text-[11px] font-bold uppercase tracking-[0.06em] dark:bg-[var(--mh-bg)] ${ink}`;
const numT = 'font-mono tabular-nums';

/** Everything a submission contains, for the reviewer to compare with the source. */
function SubmissionData({ sub, file, list }: { sub: Submission; file: IndicatorDatabaseFile; list: Submission[] }) {
  // What the database holds without this submission: the built data plus what was published before it.
  const old = indicatorBefore(file, list, sub) ?? file.indicators.find((d) => d.id === sub.indicatorId);
  const unit = sub.kind === 'indicator' ? sub.payload.meta.unit : old?.unit ?? '';
  const before = sub.kind === 'indicator' ? [] : old?.series ?? [];
  const was = new Map(before.map((p) => [p.year, p.value]));
  const wasHead = sub.status === 'pending' ? 'In the database now' : 'In the database before';
  const bmTable = (bms: BenchmarkInput[]) => (
    <div className="relative overflow-x-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
      <table className="w-full min-w-[640px] border-collapse text-[12.5px]">
        <caption className="sr-only">Benchmarks in this submission</caption>
        <thead>
          <tr>
            <th scope="col" className={headT}>Year</th><th scope="col" className={headT}>Value{unit ? ` in ${unit}` : ''}</th><th scope="col" className={headT}>Short label</th>
            <th scope="col" className={headT}>Type of benchmark</th><th scope="col" className={headT}>Pre-selected</th><th scope="col" className={headT}>Description</th>
          </tr>
        </thead>
        <tbody className={ink}>
          {bms.map((b, i) => (
            <tr key={i}>
              <td className={`${cellT} ${numT}`}>{b.year}</td><td className={`${cellT} ${numT}`}>{fmtNum(b.value)}</td><td className={cellT}>{b.label}</td>
              <td className={cellT}>{KIND_LABEL[b.kind] ?? b.kind}</td><td className={cellT}>{b.defaultOn ? 'Yes' : 'No'}</td><td className={cellT}>{b.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const valueTable = (pts: YearValue[], compare: boolean) => (
    <div className="relative max-h-72 self-start overflow-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
      <table className="w-full border-collapse text-[12.5px]">
        <caption className="sr-only">Yearly values in this submission</caption>
        <thead className="sticky top-0">
          <tr>
            <th scope="col" className={headT}>Year</th>
            {compare && <th scope="col" className={headT}>{wasHead}</th>}
            <th scope="col" className={headT}>{compare ? 'New value' : 'Value'}{unit ? ` in ${unit}` : ''}</th>
            {compare && <th scope="col" className={headT}>What changes</th>}
          </tr>
        </thead>
        <tbody className={ink}>
          {pts.map((p) => (
            <tr key={p.year}>
              <td className={`${cellT} ${numT}`}>{p.year}</td>
              {compare && <td className={`${cellT} ${numT}`}>{was.has(p.year) ? fmtNum(was.get(p.year)!) : '—'}</td>}
              <td className={`${cellT} ${numT} font-semibold`}>{fmtNum(p.value)}</td>
              {compare && <td className={cellT}>{!was.has(p.year) ? 'New year' : was.get(p.year) === p.value ? 'Same value' : 'Replaces the value'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const facts = (items: [string, ReactNode][]) => (
    <dl className="grid gap-x-4 gap-y-1 text-[12.5px] sm:grid-cols-[170px_minmax(0,1fr)]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className={`font-semibold ${ink}`}>{k}</dt>
          <dd className="min-w-0 break-words text-tertiary dark:text-[var(--mh-muted)]">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  );
  if (sub.kind === 'indicator') {
    const m = sub.payload.meta;
    return (
      <div className="space-y-3">
        {facts([
          ['Name', m.name], ['Short code', m.code], ['System', SYSTEM_BY_ID[m.system as keyof typeof SYSTEM_BY_ID]?.name ?? m.system],
          ['Unit', `${m.unit}${m.isShare ? ' (measured in %)' : ''}`], ['Which way is progress?', m.direction === 'down' ? 'Lower is better' : 'Higher is better'], ['Description', m.description],
        ])}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
          {valueTable(sub.payload.points, false)}
          <PreviewChart existing={[]} points={sub.payload.points} benchmarks={[]} adding={sub.payload.benchmarks} unit={m.unit} />
        </div>
        {sub.payload.benchmarks.length > 0 ? bmTable(sub.payload.benchmarks) : <p className={muted}>No benchmark in this submission.</p>}
      </div>
    );
  }
  if (sub.kind === 'values') {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {valueTable(sub.payload.points, true)}
        <PreviewChart existing={before} points={sub.payload.points} benchmarks={[]} unit={unit} />
      </div>
    );
  }
  if (sub.kind === 'benchmark') {
    return (
      <div className="space-y-3">
        {bmTable(benchmarksOf(sub.payload))}
        <PreviewChart existing={before} points={[]} benchmarks={[]} adding={benchmarksOf(sub.payload)} unit={unit} />
      </div>
    );
  }
  if (sub.kind === 'indicator-edit') {
    const { changes, points, removeYears } = sub.payload;
    return (
      <div className="space-y-3">
        {Object.keys(changes).length > 0 && <ChangeTable rows={metaRows(old ? metaOf(old) : {}, changes)} head={wasHead} />}
        {removeYears.length > 0 && <p className={`text-[12.5px] ${ink}`}><b>Values taken out:</b> {removeYears.map((y) => `${y}${was.has(y) ? ` (${fmtNum(was.get(y)!)})` : ''}`).join(', ')}</p>}
        {points.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {valueTable(points, true)}
            <PreviewChart existing={before.filter((p) => !removeYears.includes(p.year))} points={points} benchmarks={[]} unit={unit} />
          </div>
        )}
      </div>
    );
  }
  if (sub.kind === 'indicator-delete') {
    return (
      <div className="space-y-3">
        <p className={`text-[12.5px] ${ink}`}>What would go: {old ? `${old.series.length} yearly value${s(old.series.length)} and ${old.benchmarks.length} benchmark${s(old.benchmarks.length)}` : 'the indicator, which is not in the database now'}.</p>
        {old && <PreviewChart existing={old.series} points={[]} benchmarks={old.benchmarks.filter((b) => b.defaultOn)} unit={unit} />}
      </div>
    );
  }
  const bm = old?.benchmarks.find((b) => b.id === sub.payload.benchmarkId);
  if (sub.kind === 'benchmark-delete') return bm ? bmTable([benchmarkInputOf(bm)]) : <p className={muted}>This benchmark is not in the database now.</p>;
  return (
    <div className="space-y-3">
      <ChangeTable rows={bmRows(bm ? benchmarkInputOf(bm) : {}, sub.payload.benchmark)} head={wasHead} />
      <PreviewChart existing={before} points={[]} benchmarks={bm ? [bm] : []} adding={[sub.payload.benchmark]} addingText="New version" unit={unit} />
    </div>
  );
}

function SubmissionCard({ sub, file, list, me, act, openIndicator }: { sub: Submission; file: IndicatorDatabaseFile; list: Submission[]; me: { id: string; isAdmin: boolean }; act: Subs['act']; openIndicator: (id: string) => void }) {
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const noteBox = useRef<HTMLInputElement>(null);
  const noteId = useId();
  const ind = file.indicators.find((d) => d.id === sub.indicatorId);
  const mine = sub.submittedBy === me.id;
  const name = subjectOf(sub, file, list);
  const request = isRequest(sub.kind), deletion = isDeletion(sub.kind);
  // Who may do what follows the API route: a reviewer publishes or rejects a pending submission
  // (rejecting needs a note) and withdraws a published one (with a note); the author withdraws their
  // own while it is pending. A reviewer does not need "Withdraw" for someone else's pending
  // submission: that is what "Reject" is for.
  const pending = sub.status === 'pending', published = sub.status === 'published';
  const canDecide = me.isAdmin && pending;
  const canWithdraw = (pending && mine) || (published && me.isAdmin);
  const doAct = async (a: 'publish' | 'reject' | 'withdraw') => {
    const needsNote = a === 'reject' || (a === 'withdraw' && published);
    if (needsNote && !note.trim()) {
      setNoteError(a === 'reject' ? 'Write why you reject it, so that the author can correct it.' : 'Write why the published submission is withdrawn.');
      noteBox.current?.focus();
      return;
    }
    if (a === 'withdraw' && !window.confirm(published
      ? request
        ? `Undo this ${deletion ? 'deletion? The record comes back' : 'edit? The record goes back to what it was before'}. The request stays in the list as “Withdrawn”, with your note.`
        : 'Withdraw this published submission? Its data are taken out of the database again. The submission stays in the list as “Withdrawn”, with your note.'
      : 'Withdraw this submission? It is taken off the page and will not be reviewed. It stays in the list as “Withdrawn”. You cannot take this back: to send the data again, you have to enter them again.')) return;
    setNoteError('');
    setBusy(true);
    try {
      await act(sub.id, a, note);
      if (request) showToast({ tone: 'success', message: a === 'publish' ? (deletion ? 'Deleted' : 'Changed') : a === 'reject' ? 'Request rejected' : 'Withdrawn', description: a === 'publish' ? 'You can undo this in the list of submissions, with “Withdraw”.' : a === 'reject' ? 'Nothing was changed. The author sees your note.' : published ? 'The record is as it was before.' : 'Nothing was changed.' });
      else showToast({ tone: 'success', message: a === 'publish' ? 'Published' : a === 'reject' ? 'Rejected' : 'Withdrawn', description: a === 'publish' ? 'The data are now part of the database.' : a === 'reject' ? 'Nothing was added. The author sees your note.' : 'The submission is no longer shown on the page.' });
    } catch (e) {
      const err = e as SubmitError;
      showToast({ tone: 'danger', message: 'The submission was not changed', description: `${err.message}${err.detail ? ` (${err.detail})` : ''}`, timeoutMs: 14000 });
    } finally {
      setBusy(false);
    }
  };
  const detail = (() => {
    if (sub.kind === 'values') return pointsLine(sub.payload.points);
    if (sub.kind === 'benchmark') return benchmarksOf(sub.payload).map((b) => `${b.year}: ${fmtNum(b.value)} — ${b.label} (${KIND_LABEL[b.kind] ?? b.kind})`).join(' · ');
    if (sub.kind === 'benchmark-edit') return `New version: ${sub.payload.benchmark.year}: ${fmtNum(sub.payload.benchmark.value)} — ${sub.payload.benchmark.label}`;
    if (sub.kind === 'benchmark-delete') return `Delete the benchmark “${sub.payload.name}”`;
    if (sub.kind === 'indicator-delete') return 'Delete the whole indicator, with its values and benchmarks';
    if (sub.kind === 'indicator-edit') return editLine(sub.payload);
    const m = sub.payload.meta;
    const nb = sub.payload.benchmarks.length;
    return `${SYSTEM_BY_ID[m.system as keyof typeof SYSTEM_BY_ID]?.name ?? m.system} · ${m.unit} · ${pointsLine(sub.payload.points)} · ${nb ? `${nb} benchmark${s(nb)}` : 'no benchmark'}`;
  })();
  return (
    <li className={card} data-guide="submission">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <StatusBadge s={sub.status} />
        <span className="text-[12px] font-semibold uppercase tracking-wide text-tertiary dark:text-[var(--mh-muted)]">{KIND_TEXT[sub.kind]}</span>
        <b className={`text-[13.5px] ${ink}`}>{name}</b>
        <span className={`ml-auto ${muted}`}>{sub.submittedByName}{mine ? ' (you)' : ''} · {fmtDate(sub.createdAt)}</span>
      </div>
      <p className={`mt-2 text-[13px] ${ink}`}>{detail}</p>
      <p className={`mt-1 ${muted}`}><b>Reason:</b> {sub.reason}</p>
      {sub.source?.producer && <p className={`mt-1 ${muted}`}><b>Source:</b> {sourceLine(sub.source)}</p>}
      {sub.warnings.length > 0 && (
        <ul className={`mt-2 space-y-1 rounded-md border border-[var(--mh-status-warning)] bg-[var(--mh-status-warning-bg)] p-2 text-[12.5px] ${ink}`}>
          {sub.warnings.map((w, i) => <li key={i}><span aria-hidden="true" className="font-bold text-[var(--mh-status-warning)]">△</span> {w.message} <b>Explanation of the author:</b> “{w.explanation}”</li>)}
        </ul>
      )}
      {sub.reviewedAt && <p className={`mt-2 ${muted}`}><b>{STATUS_LABEL[sub.status]}</b> by {sub.reviewedByName} on {fmtDate(sub.reviewedAt)}{sub.reviewNote ? <> — note: <span className={ink}>“{sub.reviewNote}”</span></> : ''}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
        <details className="min-w-0 flex-1 basis-full" onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)} data-guide="show-data">
          <summary className={`${link} cursor-pointer`}>{open ? 'Hide the data' : 'Show the data'}</summary>
          {open && <div className="mt-3"><SubmissionData sub={sub} file={file} list={list} /></div>}
        </details>
        {ind && <button type="button" className={`${link} font-normal`} onClick={() => openIndicator(sub.indicatorId)}>Open the indicator page</button>}
      </div>
      {(canDecide || canWithdraw) && (
        <div className="mt-3 border-t border-grey-100 pt-3 dark:border-[var(--mh-border)]">
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-[220px] max-w-md flex-1">
              <span className={`block text-[12.5px] font-semibold ${ink}`}>
                {me.isAdmin ? 'Note for the author' : 'Note'} {!(canDecide || published) && <span className="font-normal text-tertiary dark:text-[var(--mh-muted)]">(optional)</span>}
              </span>
              <span className="block text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
                {canDecide ? 'Needed if you reject: say what has to be corrected.' : published ? 'Needed to withdraw: say why.' : 'For example why you withdraw it.'}
              </span>
              <input ref={noteBox} className={`${input} mt-1`} value={note} onChange={(e) => { setNote(e.target.value); if (e.target.value.trim()) setNoteError(''); }} aria-invalid={noteError ? true : undefined} aria-describedby={noteError ? noteId : undefined} />
            </label>
            {canDecide && <button type="button" className={btnPrimary} disabled={busy} onClick={() => doAct('publish')}>{deletion ? 'Agree and delete' : request ? 'Agree and change' : 'Publish'}</button>}
            {canDecide && <button type="button" className={btnSecondary} disabled={busy} onClick={() => doAct('reject')}>Reject</button>}
            {canWithdraw && <button type="button" className={btnSecondary} disabled={busy} onClick={() => doAct('withdraw')}>Withdraw</button>}
          </div>
          <p id={noteId} className="mt-1 min-h-[19px] text-[12.5px] font-medium text-[var(--mh-status-danger)]" role={noteError ? 'alert' : undefined}>{noteError && <><span aria-hidden="true">⚠</span> {noteError}</>}</p>
          <p className={muted}>
            {canDecide && !request && <><b>Publish:</b> the data become part of the database and lose the “Pending review” mark. <b>Reject:</b> nothing is added, and the author sees your note. </>}
            {canDecide && request && <><b>{deletion ? 'Agree and delete' : 'Agree and change'}:</b> it takes effect at once and can be undone here. <b>Reject:</b> everything stays as it is, and the author sees your note. </>}
            {canWithdraw && pending && <><b>Withdraw:</b> your submission is taken off the page and is not reviewed. This is possible while it is pending review. </>}
            {canWithdraw && published && <><b>Withdraw:</b> {request ? 'the record goes back to what it was before this request. ' : 'the data of this published submission are taken out of the database again. '}</>}
            {canDecide && mine && <>This is your own submission — ideally a colleague reviews it.</>}
          </p>
        </div>
      )}
    </li>
  );
}

type ListFilter = SubmissionStatus | 'all' | 'mine';

function ReviewList({ file, list, me, act, openIndicator }: { file: IndicatorDatabaseFile; list: Submission[]; me: { id: string; isAdmin: boolean }; act: Subs['act']; openIndicator: (id: string) => void }) {
  const own = list.filter((x) => x.submittedBy === me.id);
  // A reviewer comes to review; an author comes to see what became of their own submissions.
  const [status, setStatus] = useState<ListFilter>(() => (!me.isAdmin && own.length ? 'mine' : 'pending'));
  const counts = (st: SubmissionStatus) => list.filter((x) => x.status === st).length;
  const rows = [...list]
    .filter((x) => (status === 'all' ? true : status === 'mine' ? x.submittedBy === me.id : x.status === status))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Once an author has had their rejected submissions on screen, the home view stops pointing at them.
  const shownRejected = rows.filter((x) => x.status === 'rejected' && x.submittedBy === me.id).map((x) => x.id).join(',');
  useEffect(() => {
    if (!shownRejected) return;
    try {
      window.localStorage.setItem(REJECTED_SEEN, JSON.stringify([...new Set([...seenRejected(), ...shownRejected.split(',')])]));
    } catch {
      /* storage unavailable: the home view keeps the notice */
    }
  }, [shownRejected]);
  return (
    <section aria-label="Review submissions" className="min-w-0 space-y-4">
      <div className={card}>
        <h2 className={`text-[18px] font-bold ${ink}`}>Submissions and review</h2>
        <p className={`mb-3 max-w-4xl ${muted}`}>
          {me.isAdmin
            ? 'You are a reviewer. For each submission pending review: open the source, choose “Show the data” and compare the numbers. Then publish it, or reject it with a note. Requests to edit or delete take effect only when you agree. Everything you publish can be withdrawn later, with a note.'
            : 'Everything the team has submitted. A reviewer checks each submission against its source and publishes or rejects it. You can withdraw your own submissions while they are pending review.'}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which submissions to show">
          <FilterPill label="My submissions" active={status === 'mine'} count={own.length} onClick={() => setStatus('mine')} />
          {(['pending', 'published', 'rejected', 'withdrawn'] as SubmissionStatus[]).map((st) => <FilterPill key={st} label={STATUS_LABEL[st]} active={status === st} count={counts(st)} onClick={() => setStatus(st)} />)}
          <FilterPill label="All" active={status === 'all'} count={list.length} onClick={() => setStatus('all')} />
        </div>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          title={status === 'pending' ? 'Nothing is pending review' : status === 'mine' ? 'You have not submitted anything yet' : 'No submissions here'}
          body={status === 'pending' ? 'All submissions have been published, rejected or withdrawn.' : status === 'mine' ? 'What you submit appears here, with what the reviewer decided.' : 'Choose another filter above.'}
        />
      ) : (
        <ul className="space-y-3">{rows.map((x) => <SubmissionCard key={x.id} sub={x} file={file} list={list} me={me} act={act} openIndicator={openIndicator} />)}</ul>
      )}
    </section>
  );
}

/** History of submissions for one indicator (shown on the "Analyse an indicator" view). */
export function TeamHistory({ list, id }: { list: Submission[]; id: string }) {
  const rows = list.filter((x) => x.indicatorId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!rows.length) return null;
  return (
    <section className={`${card} mt-5`} aria-label="Team changes to this indicator">
      <h3 className={h2}>Submissions for this indicator</h3>
      <ul className="mt-3 space-y-2 text-[13px]">
        {rows.map((x) => (
          <li key={x.id} className="flex flex-wrap items-baseline gap-2">
            <StatusBadge s={x.status} />
            <span className={`font-semibold ${ink}`}>{KIND_TEXT[x.kind]}</span>
            <span className={muted}>{x.kind === 'values' ? pointsLine(x.payload.points)
              : x.kind === 'benchmark' ? benchmarksOf(x.payload).map((b) => `${b.year}: ${b.label}`).join(', ')
              : x.kind === 'benchmark-edit' ? `${x.payload.benchmark.year}: ${x.payload.benchmark.label}`
              : x.kind === 'benchmark-delete' ? x.payload.name
              : x.kind === 'indicator-edit' ? editLine(x.payload)
              : x.kind === 'indicator-delete' ? 'the whole indicator' : 'added to the database'} · {x.submittedByName}, {fmtDate(x.createdAt)} · “{x.reason}”</span>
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
    <a href={GUIDE_URL} target="_blank" rel="noreferrer" className={`${link} ${className}`}>
      Step-by-step guide with screenshots (PDF) ↗
    </a>
  );
}

/** The unfinished drafts in this browser, for the home view: what they are for and how far they got. */
function useDraftNotes(file: IndicatorDatabaseFile, task: Task) {
  const [notes, setNotes] = useState<{ new?: string; values?: string; benchmark?: string }>({});
  useEffect(() => {
    if (task !== 'home') return;
    const out: typeof notes = {};
    const at = (iso: string | null) => (iso ? `Saved in this browser at ${clock(iso)}` : 'Saved in this browser');
    const n = readDraft<NewDraft>('new2');
    if (n && n.v.rows && n.v.meta && newStarted({ ...n.v, benchmarks: n.v.benchmarks ?? [], source: n.v.source ?? EMPTY_SOURCE, reason: n.v.reason ?? '' })) {
      const k = rowsToPoints(n.v.rows).points.length;
      out.new = `${at(n.at)} · step ${Math.min(LAST, n.v.step ?? 0) + 1} of ${STEPS.length} · ${k} value${s(k)}${n.v.meta.name.trim() ? ` · “${n.v.meta.name.trim()}”` : ''}`;
    }
    const v = readDraft<ValDraft>('values');
    if (v && v.v.rows && valStarted({ ...v.v, source: v.v.source ?? EMPTY_SOURCE, reason: v.v.reason ?? '' })) {
      const k = rowsFilled(v.v.rows);
      out.values = `Unsent draft for “${nameOf(file, v.v.id)}”: ${k} row${s(k)} of values.`;
    }
    const b = readDraft<BmTaskDraft>('benchmark2');
    if (b && b.v.rows && bmTaskStarted({ ...b.v, source: b.v.source ?? EMPTY_SOURCE, reason: b.v.reason ?? '' })) out.benchmark = `Unsent draft for “${nameOf(file, b.v.id)}”.`;
    setNotes(out);
  }, [file, task]);
  return notes;
}

export default function ContributeView({ file, subs, task, setTask, focusId, benchmarkId, prefill, onPrefilled, openIndicator, toBenchmarks }: {
  file: IndicatorDatabaseFile; subs: Subs; task: Task; setTask: (t: Task) => void; focusId: string;
  /** The benchmark to edit or delete, within the indicator `focusId`. */
  benchmarkId: string;
  /** Benchmarks chosen on the "Benchmarks" page, on their way into the form. */
  prefill: PickedBenchmarks | null; onPrefilled: () => void;
  openIndicator: (id: string) => void; toBenchmarks: () => void;
}) {
  const { requireAuth } = useAuth();
  const [done, setDone] = useState<Submission | null>(null);
  // The indicator handed from "Add a new indicator" to "Add or update yearly values" ("Add values to it instead").
  const [handoff, setHandoff] = useState('');
  const st = subs.st;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setDone(null);
    if (task !== 'values') setHandoff('');
    // Arriving on a task (from the button above the tabs, or from an indicator page): bring the form into view.
    if (task !== 'home') top.current?.scrollIntoView({ block: 'start' });
  }, [task]);
  const drafts = useDraftNotes(file, done ? 'new' : task);

  const signIn = () => void requireAuth('Sign in to submit your data to the Indicator Database.');
  const gate: Gate =
    st.state === 'ready' ? null
    : st.state === 'loading' ? { kind: 'loading' }
    : st.state === 'signed-out' ? { kind: 'signed-out', signIn }
    : st.state === 'not-configured'
      ? { kind: 'unavailable', title: 'Submitting is switched off on this copy of MethodHub', message: 'Please tell the MethodHub administrator.', detail: /092/.test(st.detail ?? '') ? st.detail : `${st.detail ?? st.message} To switch it on: apply migration 092 and set SUPABASE_SERVICE_ROLE_KEY.` }
      : { kind: 'unavailable', title: 'The submissions could not be loaded', message: sayOnce(st.message), detail: st.detail, retry: subs.reload };

  const ready = st.state === 'ready' ? st : null;
  const pending = ready ? ready.subs.filter((x) => x.status === 'pending').length : 0;
  const own = ready ? ready.subs.filter((x) => x.submittedBy === ready.me.id) : [];
  const [seen, setSeen] = useState<string[]>([]);
  useEffect(() => setSeen(seenRejected()), [task]);
  const rejected = own.filter((x) => x.status === 'rejected' && !seen.includes(x.id));

  // The banner says, before anything is typed, whether a submission will be possible.
  const banner =
    gate?.kind === 'signed-out' ? (
      <div className={`mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-primary/40 bg-surface-blue px-4 py-3 text-[13px] dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] ${ink}`}>
        <span><b>You are not signed in.</b> You can fill everything in now — it is kept in this browser — and sign in when you submit.</span>
        <button type="button" className={`${btnSecondary} ml-auto`} onClick={signIn}>Sign in</button>
      </div>
    ) : gate?.kind === 'unavailable' ? (
      <div role="alert" className={`mb-4 rounded-lg border-2 border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-4 py-3 text-[13px] ${ink}`} data-guide="gate">
        <p><b>{gate.title}.</b> You can try the forms, and your entries stay in this browser, but nothing can be sent. {gate.message}</p>
        {gate.retry && <button type="button" className={`${btnSecondary} mt-2`} onClick={gate.retry}>Try again</button>}
        <AdminDetails>{gate.detail}</AdminDetails>
      </div>
    ) : null;

  const back = task !== 'home' && (
    <button type="button" className={`${link} mb-3 text-[13px]`} onClick={() => setTask('home')}>← Back to “Add or update data”</button>
  );
  const backToRecord = (
    <button type="button" className={`${link} mb-3 text-[13px]`} onClick={() => (task.endsWith('-bm') ? toBenchmarks() : openIndicator(focusId))}>← Back to {task.endsWith('-bm') ? 'the benchmarks' : 'the indicator'}</button>
  );
  /** Take the indicator out of the address, so that the address never names another indicator than the form. */
  const clearCid = () => { setHandoff(''); setTask(task); };
  const addValuesTo = (id: string) => { setHandoff(id); setTask('values'); };

  let body: ReactNode;
  if (done) {
    body = <Done sub={done} file={file} onAnother={() => { setDone(null); setTask('home'); }} openIndicator={openIndicator} toReview={() => { setDone(null); setTask('review'); }} />;
  } else if (task === 'new') {
    body = <>{back}{banner}<NewIndicator file={file} subs={subs} done={setDone} addValuesTo={addValuesTo} /></>;
  } else if (task === 'values') {
    body = <>{back}{banner}<AddValues file={file} subs={subs} done={setDone} initialId={focusId || handoff} clearCid={clearCid} /></>;
  } else if (task === 'benchmark') {
    body = <>{back}{banner}<AddBenchmark file={file} subs={subs} done={setDone} initialId={focusId} clearCid={clearCid} prefill={prefill} onPrefilled={onPrefilled} /></>;
  } else if (task === 'edit' || task === 'delete' || task === 'edit-bm' || task === 'delete-bm') {
    body = <>{backToRecord}{banner}<ChangeRecord key={`${task}|${focusId}|${benchmarkId}`} task={task} file={file} subs={subs} done={setDone} id={focusId} benchmarkId={benchmarkId} toReview={() => setTask('review')} toBenchmarks={toBenchmarks} /></>;
  } else if (task === 'review') {
    // The review list is the submissions themselves: without them there is nothing to show, and the reason is stated.
    body = (
      <>
        {back}
        {st.state === 'loading' && <LoadingState label="Checking your sign-in and loading the submissions…" />}
        {st.state === 'signed-out' && (
          <EmptyState title="Sign in to see the submissions" body="The list shows who submitted what, so it is only shown to signed-in members of the team." primaryAction={{ label: 'Sign in', onClick: signIn }} />
        )}
        {st.state === 'not-configured' && (
          <>
            <ErrorState title="Submissions are switched off on this copy of MethodHub" body="Nothing can be sent or shown here. Please tell the MethodHub administrator. You can still read and analyse all indicators." />
            <AdminDetails>{gate?.kind === 'unavailable' ? gate.detail : st.message}</AdminDetails>
          </>
        )}
        {st.state === 'error' && (
          <>
            <ErrorState title="The submissions could not be loaded" body={sayOnce(st.message)} primaryAction={{ label: 'Try again', onClick: subs.reload }} />
            <AdminDetails>{st.detail}</AdminDetails>
          </>
        )}
        {ready && <ReviewList file={file} list={ready.subs} me={ready.me} act={subs.act} openIndicator={openIndicator} />}
      </>
    );
  } else {
    const waiting = own.filter((x) => x.status === 'pending').length;
    const tiles: { t: Task; icon: string; title: string; body: string; draft?: string }[] = [
      { t: 'values', icon: '📈', title: 'Add or update yearly values', body: 'New years or corrections for an indicator that is already in the database. Paste from Excel or type.', draft: drafts.values },
      { t: 'benchmark', icon: '🎯', title: 'Add a benchmark', body: 'Values for 2030, 2040 or 2050 that an existing indicator is compared with. Type or paste them, or take them from a scenario.', draft: drafts.benchmark },
      {
        t: 'review', icon: '✅', title: `Submissions and review${pending ? ` (${pending} pending review)` : ''}`,
        body: !ready ? 'See what is pending review and what has been published.'
          : ready.me.isAdmin ? 'Check what the team submitted against its source, then publish or reject it.'
          : own.length ? `See what became of your submissions. You have submitted ${own.length}${waiting ? `; ${waiting} ${waiting === 1 ? 'is' : 'are'} pending review` : ''}.`
          : 'See what is pending review and what has been published. You have not submitted anything yet.',
      },
    ];
    body = (
      <section aria-label="Add or update data" className="space-y-4">
        <h2 className="sr-only">Add or update data</h2>
        {banner}
        {rejected.length > 0 && (
          <div className={`flex flex-wrap items-center gap-3 rounded-lg border border-[var(--mh-status-danger)] bg-[var(--mh-status-danger-bg)] px-4 py-3 text-[13px] ${ink}`} data-guide="rejected-notice">
            <span>
              <b>{rejected.length === 1 ? 'One of your submissions was rejected' : `${rejected.length} of your submissions were rejected`}:</b>{' '}
              {rejected.slice(0, 3).map((x) => `“${nameOf(file, x.indicatorId) === x.indicatorId && x.kind === 'indicator' ? x.payload.meta.name : nameOf(file, x.indicatorId)}”`).join(', ')}{rejected.length > 3 ? ' and others' : ''}.
              The reviewer wrote why.
            </span>
            <button type="button" className={`${btnSecondary} ml-auto`} onClick={() => setTask('review')}>See why</button>
          </div>
        )}
        <button type="button" onClick={() => setTask('new')} data-guide="tile-new"
          className="mh-focus group flex w-full flex-wrap items-center gap-4 rounded-lg border-2 border-primary bg-surface-blue p-5 text-left transition hover:shadow-md motion-reduce:transition-none dark:border-secondary-lighter dark:bg-[var(--mh-card)]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-[26px] font-bold leading-none text-white" aria-hidden="true">+</span>
          <span className="min-w-[240px] flex-1">
            <span className={`block text-[18px] font-bold ${ink}`}>Add a new indicator</span>
            <span className={`mt-1 block text-[13.5px] ${ink}`}>
              Copy the years and values in Excel and paste them into a table on this page. Then name the indicator, add its benchmarks and say where the numbers come from. About five minutes.
            </span>
            {drafts.new && <span className={`mt-1.5 block text-[12.5px] font-semibold ${ink}`} data-guide="draft-note">You have an unfinished draft. {drafts.new}</span>}
          </span>
          <span className={`${btnPrimary} shrink-0`}>{drafts.new ? 'Continue your draft →' : 'Start with your numbers →'}</span>
        </button>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiles.map((x) => (
            <button key={x.t} type="button" onClick={() => setTask(x.t)}
              className="mh-focus group flex items-start gap-3 rounded-lg border border-grey-200 bg-white p-4 text-left transition hover:border-primary hover:shadow-sm motion-reduce:transition-none dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)] dark:hover:border-secondary-lighter">
              <span className="text-[24px] leading-none" aria-hidden="true">{x.icon}</span>
              <span>
                <span className={`block text-[14.5px] font-bold group-hover:text-primary dark:group-hover:text-secondary-lighter ${ink}`}>{x.title}</span>
                <span className={`mt-1 block ${muted}`}>{x.body}</span>
                {x.draft && <span className={`mt-1 block text-[12.5px] font-semibold ${ink}`}>{x.draft} Continue it here.</span>}
              </span>
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className={`text-[13px] font-bold uppercase tracking-[0.08em] ${ink}`}>How it works</h3>
            <GuideLink className="text-[12.5px]" />
          </div>
          <ol className={`mt-2 grid gap-2 sm:grid-cols-4 ${muted}`}>
            <li><b>1. Paste.</b> Copy from Excel and paste into the table. The page checks every number and shows what it understood.</li>
            <li><b>2. Source.</b> Say who produced the figures and where in the source they are.</li>
            <li><b>3. Submit.</b> It shows at once on the page, marked “Pending review”.</li>
            <li><b>4. Review.</b> A reviewer publishes or rejects it. Edits and deletions wait for this step too.</li>
          </ol>
        </div>
      </section>
    );
  }

  return (
    <GateContext.Provider value={gate}>
      <div ref={top} className="min-w-0 scroll-mt-28">{body}</div>
    </GateContext.Provider>
  );
}
