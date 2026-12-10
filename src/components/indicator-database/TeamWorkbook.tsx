/**
 * Indicator Database (M · 57) — the team workbook panel.
 *
 * The database has two sources: the curated build and the team workbook, a
 * plain Excel file the Secretariat fills in by hand. The shared copy is
 * merged at build time; this panel lets anyone load their own copy straight
 * away. The file is read in the browser (exceljs, loaded on demand) and is
 * never uploaded; the rows are kept in this browser's storage so they survive
 * a reload, and every row with a problem is listed with its sheet and row.
 */
'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { PartialState } from '@/components/ui/StateView';
import type { IndicatorDatabaseFile } from '@/lib/indicator-database/types';
import {
  applyTeam, formatIssue, loadTeamWorkbook, parseTeam, readTeamWorkbook, withoutTeam,
  type TeamParse, type TeamRows,
} from '@/lib/indicator-database/team';

export const TEAM_FILE_URL = '/data/indicator-database/Indicator_database_team.xlsx';
export const TEAM_TEMPLATE_URL = '/data/indicator-database/Indicator_database_team_template.xlsx';
const STORE_KEY = 'mh-idb-team-upload-v1';

interface Stored { label: string; loadedAt: string; rows: TeamRows }

function readStore(): Stored | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}

function writeStore(s: Stored | null) {
  try {
    if (s) window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(STORE_KEY);
  } catch {
    /* Storage blocked or full: the rows still apply for this visit. */
  }
}

export interface TeamOverlay {
  file: IndicatorDatabaseFile;
  stored: Stored | null;
  parsed: TeamParse | null;
  busy: boolean;
  readError: string | null;
  load: (f: File) => Promise<void>;
  clear: () => void;
}

/** Merge a workbook loaded in this browser over the built database. */
export function useTeamOverlay(base: IndicatorDatabaseFile): TeamOverlay {
  const [stored, setStored] = useState<Stored | null>(() => (typeof window === 'undefined' ? null : readStore()));
  const [busy, setBusy] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);

  const { file, parsed } = useMemo(() => {
    if (!stored) return { file: base, parsed: null };
    const curated = withoutTeam(base);
    const p = parseTeam(stored.rows, new Map(curated.indicators.map((d) => [d.id, d])), stored.label, 'team-upload');
    return { file: applyTeam(curated, p), parsed: p };
  }, [base, stored]);

  const load = useCallback(async (f: File) => {
    setBusy(true);
    setReadError(null);
    try {
      if (!/\.xlsx$/i.test(f.name)) throw new Error('Choose an .xlsx file (Excel Workbook). Older .xls and .csv files are not read.');
      const Excel = (await import('exceljs')).default;
      const wb = await loadTeamWorkbook(Excel, await f.arrayBuffer());
      const rows = readTeamWorkbook(wb);
      if (rows.missingSheets.length === 4) throw new Error('This file has none of the sheets Indicators, Time series, Benchmarks, Projections. Start from the team workbook or the template.');
      const s: Stored = { label: f.name, loadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), rows };
      writeStore(s);
      setStored(s);
    } catch (e) {
      setReadError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  const clear = useCallback(() => {
    writeStore(null);
    setStored(null);
    setReadError(null);
  }, []);

  return { file, stored, parsed, busy, readError, load, clear };
}

export function TeamBadge({ origin, by }: { origin?: 'team' | 'team-upload'; by?: string }) {
  if (!origin) return null;
  const upload = origin === 'team-upload';
  return (
    <span
      title={upload ? 'From the Excel file loaded in this browser — not shared' : 'From the shared team workbook'}
      className={`ml-1.5 inline-block rounded-sm px-1.5 py-px align-middle text-[10px] font-semibold uppercase tracking-[0.06em] ${upload ? 'bg-accent-orange/20 text-tertiary-dark dark:text-[var(--mh-fg)]' : 'bg-secondary/15 text-secondary dark:text-[#74CBC8]'}`}
    >
      {upload ? 'Your Excel' : 'Team'}{by ? ` · ${by}` : ''}
    </span>
  );
}

export function TeamPanel({ base, overlay }: { base: IndicatorDatabaseFile; overlay: TeamOverlay }) {
  const input = useRef<HTMLInputElement>(null);
  const shared = useMemo(() => ({
    n: base.indicators.filter((d) => d.origin === 'team').length,
    b: base.indicators.reduce((a, d) => a + (d.origin ? 0 : d.benchmarks.filter((x) => x.origin === 'team').length), 0),
  }), [base]);
  const p = overlay.parsed;
  const added = p ? [...p.benchmarkAdds.values()].reduce((a, l) => a + l.length, 0) : 0;

  return (
    <section className="mt-4 rounded-lg border border-grey-200 p-4 dark:border-[var(--mh-border)]" aria-labelledby="team-wb-h">
      <h2 id="team-wb-h" className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Add indicators — team workbook (Excel)</h2>
      <p className="mt-1 max-w-4xl text-[12.5px] leading-relaxed text-tertiary dark:text-[var(--mh-muted)]">
        The database has two sources: the curated build and the team workbook, an Excel file anyone in the Secretariat can
        fill in (new indicators with their series, extra benchmarks — also for curated indicators — and WEM/WAM). The shared
        team workbook currently adds <b className="font-mono tabular-nums">{shared.n}</b> indicator{shared.n === 1 ? '' : 's'} and{' '}
        <b className="font-mono tabular-nums">{shared.b}</b> benchmark{shared.b === 1 ? '' : 's'} on curated indicators.
        To see your additions now, download it, add rows and load it here.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a href={TEAM_FILE_URL} className="mh-focus inline-flex items-center rounded-md border border-primary px-3 py-1.5 text-[12.5px] font-semibold text-primary hover:bg-primary/5 dark:text-[#74CBC8]" title="The shared team workbook as merged into this build. Add your rows to it and load it below.">
          Download the team workbook
        </a>
        <a href={TEAM_TEMPLATE_URL} className="mh-focus inline-flex items-center rounded-md border border-grey-300 px-3 py-1.5 text-[12.5px] text-tertiary-dark hover:border-primary dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]" title="Empty template with instructions, drop-down lists and one example row per sheet.">
          Empty template
        </a>
        <button
          type="button"
          disabled={overlay.busy}
          onClick={() => input.current?.click()}
          className="mh-focus inline-flex items-center rounded-md bg-secondary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {overlay.busy ? 'Reading…' : overlay.stored ? 'Load another Excel…' : 'Add indicators from Excel…'}
        </button>
        <input
          ref={input}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          aria-label="Choose a team workbook (.xlsx)"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void overlay.load(f);
            e.target.value = '';
          }}
        />
        {overlay.stored && (
          <button type="button" onClick={overlay.clear} className="mh-focus text-[12px] text-tertiary underline hover:text-primary dark:text-[var(--mh-muted)]">
            Remove loaded file
          </button>
        )}
      </div>

      {overlay.readError && (
        <p role="alert" className="mt-3 rounded-md border border-accent-red/50 bg-accent-red/5 p-2 text-[12.5px] text-tertiary-dark dark:text-[var(--mh-fg)]">
          {overlay.readError}
        </p>
      )}

      {overlay.stored && p && (
        <div className="mt-3 space-y-2">
          <p role="status" className="rounded-md border border-accent-orange/60 bg-surface-orange p-2 text-[12.5px] leading-relaxed text-tertiary-dark dark:bg-[var(--mh-card)] dark:text-[var(--mh-fg)]">
            <b>{overlay.stored.label}</b> (loaded {overlay.stored.loadedAt}) is shown <b>in this browser only</b>, in place of the
            shared team workbook: <span className="font-mono tabular-nums">{p.indicators.length}</span> indicator{p.indicators.length === 1 ? '' : 's'},{' '}
            <span className="font-mono tabular-nums">{added}</span> benchmark{added === 1 ? '' : 's'} on curated indicators
            {p.skippedExamples ? `, ${p.skippedExamples} example row${p.skippedExamples === 1 ? '' : 's'} skipped` : ''}. Nothing was uploaded.
            To share the rows with everyone, replace the shared team workbook (scripts/indicator-database/team/Indicator_database_team.xlsx) and rebuild.
          </p>
          {p.errors.length > 0 && (
            <>
              <PartialState
                title={`${p.errors.length} row${p.errors.length === 1 ? '' : 's'} could not be used`}
                body="The rows listed below are left out; all other rows are shown. Fix them in Excel and load the file again."
              />
              <ul className="max-h-48 list-disc space-y-0.5 overflow-auto rounded-md border border-grey-200 py-2 pl-7 pr-3 text-[12px] text-tertiary-dark dark:border-[var(--mh-border)] dark:text-[var(--mh-fg)]">
                {p.errors.slice(0, 100).map((e, i) => <li key={i}>{formatIssue(e)}</li>)}
                {p.errors.length > 100 && <li>… and {p.errors.length - 100} more.</li>}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
