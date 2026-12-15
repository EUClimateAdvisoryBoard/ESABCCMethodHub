'use client';

/**
 * Pathway sets — section of M · 02 Data & Scenarios (`/scenarios/pathway-sets`)
 * ---------------------------------------------------------------------------
 * Epistemic status: AI-compiled — pending Secretariat verification.
 *
 * Shows the result of the extended three-set EU pathway screening that was
 * built for Chapter I of the industry report between 24 November and
 * 8 December 2026 (pipeline: `scripts/pathway-screening/`). Until this page
 * existed, that work was reachable only as files in the repository.
 *
 * Data: `public/data/pathway-screening/screening.json`, written by
 * `scripts/pathway-screening/export_module_json.py` from
 * `scripts/pathway-screening/screen-result-2026-11-24.csv`. The page computes
 * nothing: it lists rows and row counts of that file. The JSON and the three
 * HTML decks next to it are fetched at runtime and are gated by the site-auth
 * middleware (embargoed Scenario Compass data). The PDF versions of the decks
 * are deliberately not served, because the middleware does not gate `.pdf`.
 *
 * The interactive screening with movable criteria is the Scenarios module
 * (M · 55, `/scenario-pathways`); it runs on the EEA export of 20 November
 * (1,328 pathways) and is not changed by this page.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateView';
import Skeleton from '@/components/ui/Skeleton';
import { FilterPill } from '@/components/ui/FilterPill';
import { codecs, useUrlState } from '@/lib/useUrlState';

const DATA_DIR = '/data/pathway-screening';
const DATA_URL = `${DATA_DIR}/screening.json`;

type SetKey = 'in_ecl' | 'in_ecl_plus10' | 'in_esabcc2040';
type StopKey = 'stop_ecl' | 'stop_ecl_plus10' | 'stop_esabcc2040';

interface Row {
  id: number;
  src: string;
  model: string;
  scenario: string;
  overrides: string | null;
  cut2030: number | null;
  cut2040: number | null;
  net2050: number | null;
  capture: number | null;
  bioenergy: number | null;
  land_sink: number | null;
  industry_reported: boolean;
  in_ecl: boolean;
  in_ecl_plus10: boolean;
  esabcc2040_passes: boolean;
  in_esabcc2040: boolean;
  stop_ecl: string;
  stop_ecl_plus10: string;
  stop_esabcc2040: string;
}

interface Dataset {
  meta: {
    n: number;
    source_file: string;
    n_sources: number;
    counts: Record<SetKey | 'esabcc2040_passes' | 'industry_reported', number>;
    stops: Record<StopKey, [string, number][]>;
    decks: string[];
  };
  rows: Row[];
}

// The rules are quoted from the screening workbook's own description
// (PATHWAY-SETS-EXPORT.md, "The three sets"); they are not re-derived here.
const SETS: { key: SetKey; stop: StopKey; name: string; window: string; net: string; limits: string }[] = [
  {
    key: 'in_ecl',
    stop: 'stop_ecl',
    name: 'ECL-compatible, within ESABCC limits (ECL)',
    window: '85–90 %',
    net: '≤ 0 Mt (coded as ≤ 1 Mt)',
    limits: 'All filters and risk levels',
  },
  {
    key: 'in_ecl_plus10',
    stop: 'stop_ecl_plus10',
    name: 'ECL range, 10 % tolerance margin (ECL +10 %)',
    window: '85–90 %',
    net: '≤ 50 Mt',
    limits: 'EU CO₂ capture, EU primary bioenergy and world CO₂ storage × 1.1; others as published',
  },
  {
    key: 'in_esabcc2040',
    stop: 'stop_esabcc2040',
    name: 'ESABCC 2040-compatible',
    window: '90–95 %',
    net: '≤ 0 Mt (coded as ≤ 1 Mt)',
    limits: 'All filters and risk levels; main runs only',
  },
];

const DECKS: { file: string; title: string; note: string }[] = [
  {
    file: 'Meeting_scenario_basis.html',
    title: 'Meeting deck — a scenario basis for Chapter I of the industry report',
    note: 'Which set to use (85–90 % / 90–95 %), the 10 % tolerance, model diversity and depth of use; full data inventory in the backup.',
  },
  {
    file: 'Board_two_sets.html',
    title: 'Board slides — the 85–90 % set against the 90–95 % set',
    note: 'Two slides on whether to show both sets.',
  },
  {
    file: 'Sectors_new_boundaries.html',
    title: 'Sector deck — the six policy-gap sectors on the new system boundaries',
    note: 'Removals as a separate category; two fact-check passes and two correction passes on 8 December 2026.',
  },
];

const SOURCES: { label: string; url: string }[] = [
  { label: 'ESABCC (2023) — Scientific advice for the determination of an EU-wide 2040 climate target (Tables 5 and 6: filters and risk levels)', url: 'https://climate-advisory-board.europa.eu/reports-and-publications/scientific-advice-for-the-determination-of-an-eu-wide-2040' },
  { label: 'IIASA Scenario Explorer — scenario databases (Scenario Compass and others; embargoed data)', url: 'https://data.ece.iiasa.ac.at/' },
  { label: 'European Commission — SWD(2024) 63, impact assessment for the 2040 target (S1–S3, LIFE)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52024SC0063' },
  { label: 'Agora Energiewende (2023) — Breaking free from fossil gas (EU Gas Exit Pathway)', url: 'https://www.agora-energiewende.org/publications/breaking-free-from-fossil-gas' },
  { label: 'Rodrigues et al. (2026) — REMIND-EU ensemble, Zenodo 10.5281/zenodo.18661988', url: 'https://doi.org/10.5281/zenodo.18661988' },
  { label: 'JRC Open Data — POTEnCIA CETO 2024 and GECO 2024', url: 'https://jeodpp.jrc.ec.europa.eu/ftp/public/JRC-OpenData/' },
];

const SCHEMA = {
  show: codecs.enum(['members', 'ecl', 'ecl10', 'esabcc', 'all'] as const, 'members'),
  q: codecs.string(''),
};
type Show = 'members' | 'ecl' | 'ecl10' | 'esabcc' | 'all';

const num = 'font-mono tabular-nums';

function fmt(v: number | null, digits = 1): string {
  return v == null ? '—' : v.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

type Load =
  | { state: 'loading' }
  | { state: 'error'; message: string; hint?: string }
  | { state: 'ready'; ds: Dataset };

function useScreening(): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setLoad({ state: 'loading' });
    (async () => {
      try {
        const res = await fetch(DATA_URL, { cache: 'no-store' });
        const type = res.headers.get('content-type') ?? '';
        if (!res.ok) throw new Error(`The server answered ${res.status} for ${DATA_URL}.`);
        if (!type.includes('json')) {
          // A redirect to the login page answers 200 with HTML.
          throw Object.assign(new Error('The server returned a page instead of the dataset.'), {
            hint: 'Your site session has probably expired. Sign in again and retry.',
          });
        }
        const raw = (await res.json()) as Dataset;
        if (!raw?.rows?.length || raw.rows.length !== raw.meta?.n) {
          throw new Error(`The dataset is incomplete: ${raw?.rows?.length ?? 0} rows where the header announces ${raw?.meta?.n ?? '?'}.`);
        }
        if (!cancelled) setLoad({ state: 'ready', ds: raw });
      } catch (e) {
        if (!cancelled) setLoad({ state: 'error', message: (e as Error).message, hint: (e as { hint?: string }).hint });
      }
    })();
    return () => { cancelled = true; };
  }, [nonce]);
  return [load, useCallback(() => setNonce((n) => n + 1), [])];
}

export default function PathwaySets() {
  const [load, retry] = useScreening();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        <section className="mb-5">
          <div className="mb-2 text-[11px] uppercase tracking-[0.12em] text-tertiary dark:text-[var(--mh-muted)]">
            M · 02 · Data &amp; Scenarios · Pathway sets · screening for the industry report
          </div>
          <h1 className="text-2xl font-bold text-tertiary-dark dark:text-[var(--mh-fg)] sm:text-3xl">
            Pathway sets — the extended three-set screening
          </h1>
          <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-tertiary dark:text-[var(--mh-muted)]">
            The three-set screening of published EU pathways, re-implemented from the screening workbook and extended
            with every further source found between 24 and 26 November 2026. This page lists the result as stored: which
            pathways are in each set, where every other pathway stops, and the decks built on the sets. To move the
            criteria yourself, use{' '}
            <Link href="/scenario-pathways" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]">Screen EU pathways</Link>
            {' '}(M · 55), which runs on the EEA export of 20 November.
          </p>
          <div className="mt-3 max-w-3xl rounded-md border border-accent-orange/60 bg-surface-orange px-3 py-2 text-[12.5px] text-tertiary-dark">
            <strong>AI-compiled — pending Secretariat verification.</strong> Internal use only: the rows from Scenario
            Compass are embargoed and must not be copied to external services. Set membership follows the stored
            screening result; the decks record later presentation choices (see the caveats below).
          </div>
        </section>

        {load.state === 'loading' && (
          <div className="mt-6 space-y-4">
            <LoadingState label="Loading the screening result…" />
            <Skeleton.Block height={160} />
          </div>
        )}
        {load.state === 'error' && (
          <div className="mt-6">
            <ErrorState
              title="The screening result could not be loaded"
              body={load.message}
              hint={load.hint}
              primaryAction={{ label: 'Retry', onClick: retry }}
            />
          </div>
        )}
        {load.state === 'ready' && <Result ds={load.ds} />}

        <Decks />
        <SourcesPanel />
      </main>
      <SiteFooter />
    </>
  );
}

function Result({ ds }: { ds: Dataset }) {
  const [u, setU] = useUrlState(SCHEMA);
  const show = u.show as Show;
  const c = ds.meta.counts;

  const rows = useMemo(() => {
    const q = u.q.trim().toLowerCase();
    return ds.rows
      .filter((r) => {
        if (show === 'members') return r.in_ecl || r.in_ecl_plus10 || r.in_esabcc2040;
        if (show === 'ecl') return r.in_ecl;
        if (show === 'ecl10') return r.in_ecl_plus10;
        if (show === 'esabcc') return r.in_esabcc2040;
        return true;
      })
      .filter((r) => !q || `${r.id} ${r.src} ${r.model} ${r.scenario}`.toLowerCase().includes(q))
      .sort((a, b) => (b.cut2040 ?? -Infinity) - (a.cut2040 ?? -Infinity));
  }, [ds.rows, show, u.q]);

  const nMembers = useMemo(() => ds.rows.filter((r) => r.in_ecl || r.in_ecl_plus10 || r.in_esabcc2040).length, [ds.rows]);
  const CAP = 300;

  return (
    <>
      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { k: 'Pathways screened', v: ds.meta.n },
          { k: 'Source groups', v: ds.meta.n_sources },
          { k: 'With industry data', v: c.industry_reported },
          { k: 'ECL', v: c.in_ecl },
          { k: 'ECL +10 %', v: c.in_ecl_plus10 },
          { k: 'ESABCC 2040', v: c.in_esabcc2040 },
        ].map((t) => (
          <div key={t.k} className="rounded-md border border-grey-200 bg-grey-50 px-3 py-2 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
            <div className="text-[10.5px] uppercase tracking-[0.1em] text-tertiary dark:text-[var(--mh-muted)]">{t.k}</div>
            <div className={`${num} text-xl font-bold text-tertiary-dark dark:text-[var(--mh-fg)]`}>{t.v.toLocaleString('en-GB')}</div>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-[15px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">The three sets and where pathways stop</h2>
        <p className="mt-1 max-w-3xl text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]">
          All sets also require reported industry data and a 2030 cut of at least 55 %. Each pathway is counted once, at
          the first rule it fails. For ESABCC 2040, {c.esabcc2040_passes} pathways pass the rules and {c.in_esabcc2040}{' '}
          are main runs.
        </p>
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {SETS.map((s) => (
            <div key={s.key} className="rounded-md border border-grey-200 bg-white p-3 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[13px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">{s.name}</h3>
                <span className={`${num} text-lg font-bold text-secondary`}>{c[s.key]}</span>
              </div>
              <dl className="mt-2 space-y-0.5 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
                <div><dt className="inline font-semibold">2040 cut vs 1990: </dt><dd className="inline">{s.window}</dd></div>
                <div><dt className="inline font-semibold">EU net GHG 2050: </dt><dd className="inline">{s.net}</dd></div>
                <div><dt className="inline font-semibold">ESABCC limits: </dt><dd className="inline">{s.limits}</dd></div>
              </dl>
              <table className="mt-3 w-full text-[11.5px]">
                <caption className="sr-only">Where pathways stop for {s.name}</caption>
                <tbody>
                  {ds.meta.stops[s.stop].slice(0, 6).map(([reason, n]) => (
                    <tr key={reason} className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                      <td className="py-1 pr-2 text-tertiary dark:text-[var(--mh-muted)]">{reason}</td>
                      <td className={`${num} py-1 text-right text-tertiary-dark dark:text-[var(--mh-fg)]`}>{n.toLocaleString('en-GB')}</td>
                    </tr>
                  ))}
                  {ds.meta.stops[s.stop].length > 6 && (
                    <tr className="border-t border-grey-200 dark:border-[var(--mh-border)]">
                      <td className="py-1 pr-2 text-tertiary dark:text-[var(--mh-muted)]">
                        Other combinations of limits ({ds.meta.stops[s.stop].length - 6})
                      </td>
                      <td className={`${num} py-1 text-right text-tertiary-dark dark:text-[var(--mh-fg)]`}>
                        {ds.meta.stops[s.stop].slice(6).reduce((a, [, n]) => a + n, 0).toLocaleString('en-GB')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[15px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Pathways</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <FilterPill label="Set members" count={nMembers} active={show === 'members'} onClick={() => setU({ show: 'members' })} />
          <FilterPill label="ECL" count={c.in_ecl} active={show === 'ecl'} onClick={() => setU({ show: 'ecl' })} />
          <FilterPill label="ECL +10 %" count={c.in_ecl_plus10} active={show === 'ecl10'} onClick={() => setU({ show: 'ecl10' })} />
          <FilterPill label="ESABCC 2040" count={c.in_esabcc2040} active={show === 'esabcc'} onClick={() => setU({ show: 'esabcc' })} />
          <FilterPill label="All screened" count={ds.meta.n} active={show === 'all'} onClick={() => setU({ show: 'all' })} />
          <label className="ml-auto flex items-center gap-2 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
            <span>Search</span>
            <input
              type="search"
              value={u.q}
              onChange={(e) => setU({ q: e.target.value })}
              placeholder="Model, scenario, source or ID"
              className="mh-focus w-56 rounded border border-grey-300 bg-white px-2 py-1 text-[12.5px] text-tertiary-dark dark:border-[var(--mh-border)] dark:bg-[var(--mh-bg)] dark:text-[var(--mh-fg)]"
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No pathway matches"
              body="No screened pathway matches this set and search text."
              primaryAction={{ label: 'Clear the search', onClick: () => setU({ q: '' }) }}
            />
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-md border border-grey-200 dark:border-[var(--mh-border)]">
            <table className="w-full min-w-[980px] text-[12px]">
              <caption className="sr-only">Screened pathways, sorted by 2040 cut</caption>
              <thead className="bg-grey-50 text-left text-[10.5px] uppercase tracking-[0.08em] text-tertiary dark:bg-[var(--mh-card)] dark:text-[var(--mh-muted)]">
                <tr>
                  <th scope="col" className="px-2 py-2">ID</th>
                  <th scope="col" className="px-2 py-2">Model · scenario</th>
                  <th scope="col" className="px-2 py-2">Source group</th>
                  <th scope="col" className="px-2 py-2 text-right">2030 cut, %</th>
                  <th scope="col" className="px-2 py-2 text-right">2040 cut, %</th>
                  <th scope="col" className="px-2 py-2 text-right">Net GHG 2050, Mt</th>
                  <th scope="col" className="px-2 py-2 text-right">CO₂ capture, Mt</th>
                  <th scope="col" className="px-2 py-2 text-right">Bioenergy, EJ</th>
                  <th scope="col" className="px-2 py-2 text-right">Land sink, Mt</th>
                  <th scope="col" className="px-2 py-2">Sets / where it stops</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, CAP).map((r) => {
                  const sets = [r.in_ecl && 'ECL', r.in_ecl_plus10 && 'ECL +10 %', r.in_esabcc2040 && 'ESABCC 2040'].filter(Boolean) as string[];
                  return (
                    <tr key={r.id} className="border-t border-grey-200 align-top dark:border-[var(--mh-border)]">
                      <td className={`${num} px-2 py-1.5 text-tertiary dark:text-[var(--mh-muted)]`}>{r.id}</td>
                      <td className="px-2 py-1.5 text-tertiary-dark dark:text-[var(--mh-fg)]">
                        <span className="font-semibold">{r.model}</span>
                        <br />
                        <span className="text-tertiary dark:text-[var(--mh-muted)]">{r.scenario}</span>
                        {r.overrides && (
                          <span
                            className="ml-1 rounded-sm bg-surface-yellow px-1 text-[10px] text-tertiary-dark"
                            title={`Override applied: ${r.overrides}. Reasons are in scripts/pathway-screening/pathway-screening-overrides.json.`}
                          >
                            override
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 text-tertiary dark:text-[var(--mh-muted)]">{r.src}</td>
                      <td className={`${num} px-2 py-1.5 text-right`}>{fmt(r.cut2030)}</td>
                      <td className={`${num} px-2 py-1.5 text-right font-semibold`}>{fmt(r.cut2040)}</td>
                      <td className={`${num} px-2 py-1.5 text-right`}>{fmt(r.net2050)}</td>
                      <td className={`${num} px-2 py-1.5 text-right`}>{fmt(r.capture, 0)}</td>
                      <td className={`${num} px-2 py-1.5 text-right`}>{fmt(r.bioenergy)}</td>
                      <td className={`${num} px-2 py-1.5 text-right`}>{fmt(r.land_sink, 0)}</td>
                      <td className="px-2 py-1.5">
                        {sets.length > 0 ? (
                          <span className="flex flex-wrap gap-1">
                            {sets.map((s) => (
                              <span key={s} className="rounded-sm bg-surface-green px-1.5 py-px text-[10.5px] font-semibold text-secondary-dark">{s}</span>
                            ))}
                          </span>
                        ) : (
                          <span className="text-tertiary dark:text-[var(--mh-muted)]" title={`ECL: ${r.stop_ecl}\nECL +10 %: ${r.stop_ecl_plus10}\nESABCC 2040: ${r.stop_esabcc2040}`}>
                            {r.stop_ecl_plus10}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > CAP && (
          <p className="mt-2 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
            Showing the first {CAP} of {rows.length.toLocaleString('en-GB')} pathways, sorted by 2040 cut. Narrow the list with the search field.
          </p>
        )}
        <p className="mt-2 text-[11.5px] text-tertiary dark:text-[var(--mh-muted)]">
          — means the pathway does not report the value; a limit only removes a pathway that reports the variable. For
          pathways outside every set the last column gives the stop under the ECL +10 % rules; hover for all three.
        </p>
      </section>
    </>
  );
}

function Decks() {
  return (
    <section className="mt-8">
      <h2 className="text-[15px] font-bold text-tertiary-dark dark:text-[var(--mh-fg)]">Decks built on the sets</h2>
      <p className="mt-1 max-w-3xl text-[12.5px] text-tertiary dark:text-[var(--mh-muted)]">
        Self-contained HTML decks, served behind the site login. They open in a new tab; use the arrow keys to move
        between slides.
      </p>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {DECKS.map((d) => (
          <li key={d.file} className="rounded-md border border-grey-200 bg-white p-3 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
            <a
              href={`${DATA_DIR}/${d.file}`}
              target="_blank"
              rel="noreferrer"
              className="mh-focus text-[13px] font-semibold text-primary hover:underline dark:text-[#74CBC8]"
            >
              {d.title} ↗
            </a>
            <p className="mt-1 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">{d.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SourcesPanel() {
  return (
    <section className="mt-10 rounded-lg border border-grey-200 bg-grey-50 p-4 dark:border-[var(--mh-border)] dark:bg-[var(--mh-card)]">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-tertiary-dark dark:text-[var(--mh-fg)]">Caveats &amp; sources</h2>
      <ul className="mt-2 space-y-1 text-[12px] text-tertiary dark:text-[var(--mh-muted)]">
        <li>The table shows the stored screening result (<code className="font-mono">scripts/pathway-screening/screen-result-2026-11-24.csv</code>, last run 26 November 2026). Nothing is recomputed in the browser.</li>
        <li>The decks of 2–8 December present the 85–90 % set with the 10 % tolerance folded in and flagged, and show the Commission&apos;s S3 scenario as a flagged tenth pathway in the 90–95 % group. Those are presentation choices recorded in the decks; the set flags here are the screening file&apos;s.</li>
        <li>Of the Rodrigues et al. (2026) ensemble only the reference run is screened (override <code className="font-mono">source_representative</code>); the other 336 runs are kept in <code className="font-mono">scripts/pathway-screening/additions/</code>.</li>
        <li>Open decisions for the Secretariat from the two fact-checks of the sector deck are listed in <code className="font-mono">src/lib/scenario-pathways/CONTEXT.md</code>, section 5.</li>
        <li>Rebuild this page&apos;s data with <code className="font-mono">python3 -I scripts/pathway-screening/export_module_json.py</code>.</li>
      </ul>
      <ul className="mt-3 space-y-1 text-[12px]">
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className="mh-focus text-primary hover:underline dark:text-[#74CBC8]">{s.label} ↗</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
