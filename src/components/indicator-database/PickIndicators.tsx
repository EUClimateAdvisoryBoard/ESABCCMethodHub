/**
 * M · 57 — choose indicators of the general database for a project database.
 *
 * A chosen indicator is a link to the same record, not a copy: a correction
 * shows in both databases. Nothing is chosen in advance.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useMemo, useState } from 'react';
import { showToast } from '@/components/ui/ToastHost';
import { SYSTEMS, SYSTEM_BY_ID, type IndicatorDatabaseFile, type ProjectDatabase, type SystemId } from '@/lib/indicator-database/types';
import { NO_SOURCE } from '@/lib/indicator-database/submissions';
import type { SubmitError, useSubmissions } from './useSubmissions';
import { ValidatedIcon } from './Validation';
import { btnPrimary, card, ink, input, link, muted } from './styles';

type Subs = ReturnType<typeof useSubmissions>;
const s = (n: number) => (n === 1 ? '' : 's');

/** Store which indicators a project shows. Returns false, with the reason on screen, when that failed. */
export async function savePick(subs: Subs, project: string, add: string[], remove: string[]): Promise<boolean> {
  try {
    await subs.submit({ kind: 'project-pick', indicatorId: project, payload: { add, remove }, reason: '', source: NO_SOURCE, warnings: [] });
    return true;
  } catch (e) {
    const err = e as SubmitError;
    showToast({ tone: 'danger', message: 'The project database was not changed', description: `${err.message}${err.detail ? ` (${err.detail})` : ''}`, timeoutMs: 14000 });
    return false;
  }
}

export default function PickIndicators({ file, project, subs, signIn, onDone }: { file: IndicatorDatabaseFile; project: ProjectDatabase; subs: Subs; signIn: () => void; onDone: () => void }) {
  const [q, setQ] = useState('');
  const [sys, setSys] = useState<SystemId | ''>('');
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const has = new Set(project.linked);
  const general = useMemo(() => file.indicators.filter((d) => !d.home), [file]);
  const t = q.trim().toLowerCase();
  const rows = general.filter((d) => (!sys || d.system === sys) && (!t || `${d.code ?? ''} ${d.name}`.toLowerCase().includes(t)));
  const free = rows.filter((d) => !has.has(d.id));
  const allOn = free.length > 0 && free.every((d) => chosen.has(d.id));
  const toggle = (ids: string[], on: boolean) => setChosen((p) => { const n = new Set(p); ids.forEach((id) => (on ? n.add(id) : n.delete(id))); return n; });
  const add = async () => {
    if (subs.st.state === 'signed-out') { signIn(); return; }
    setBusy(true);
    const ok = await savePick(subs, project.id, [...chosen], []);
    setBusy(false);
    if (!ok) return;
    showToast({ tone: 'success', message: `${chosen.size} indicator${s(chosen.size)} added to “${project.name}”` });
    onDone();
  };
  return (
    <section className={card} aria-label="Add from the general database" data-guide="pick">
      <h2 className={`text-[18px] font-bold ${ink}`}>Add from the general database</h2>
      <p className={muted}>The indicator stays one record: a correction shows in both databases.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_240px]">
        <input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or code" aria-label="Search by name or code" />
        <select className={input} value={sys} onChange={(e) => setSys(e.target.value as SystemId | '')} aria-label="System">
          <option value="">All systems</option>
          {SYSTEMS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <label className={`mt-3 flex min-h-6 w-fit items-center gap-2 text-[13px] font-semibold ${ink}`}>
        <input type="checkbox" className="mh-focus" checked={allOn} disabled={!free.length} onChange={(e) => toggle(free.map((d) => d.id), e.target.checked)} />
        Select all {free.length} shown
      </label>
      <ul className="mt-1 max-h-[460px] divide-y divide-grey-100 overflow-auto rounded-md border border-grey-200 dark:divide-[var(--mh-border)] dark:border-[var(--mh-border)]">
        {rows.map((d) => {
          const there = has.has(d.id);
          return (
            <li key={d.id}>
              <label className={`flex min-h-9 items-center gap-2.5 px-3 py-1.5 text-[13px] ${ink} ${there ? 'opacity-60' : 'cursor-pointer hover:bg-grey-50 dark:hover:bg-[var(--mh-bg)]'}`}>
                <input type="checkbox" className="mh-focus" checked={there || chosen.has(d.id)} disabled={there} onChange={(e) => toggle([d.id], e.target.checked)} />
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SYSTEM_BY_ID[d.system].colour }} title={SYSTEM_BY_ID[d.system].name} aria-hidden="true" />
                <span className="min-w-0 flex-1">{d.code ? <span className="font-mono text-[11.5px]">{d.code} </span> : null}{d.name}{there && <i> (already in the project)</i>}</span>
                <span className={`hidden shrink-0 sm:inline ${muted}`}>{d.unit}</span>
                <ValidatedIcon ind={d} size={16} />
              </label>
            </li>
          );
        })}
        {!rows.length && <li className={`px-3 py-6 text-center ${muted}`}>No indicator matches.</li>}
      </ul>
      <div className="sticky bottom-0 mt-3 flex flex-wrap items-center gap-3 bg-white py-2 dark:bg-[var(--mh-card)]">
        <button type="button" className={btnPrimary} disabled={!chosen.size || busy || subs.st.state === 'loading'} onClick={add} data-guide="pick-add">
          {busy ? 'Adding…' : subs.st.state === 'signed-out' ? 'Sign in to add' : `Add ${chosen.size || ''} indicator${s(chosen.size)}`.replace('  ', ' ')}
        </button>
        {chosen.size > 0 && <button type="button" className={`${link} text-[12.5px] font-normal`} onClick={() => setChosen(new Set())}>Clear the selection</button>}
      </div>
    </section>
  );
}
