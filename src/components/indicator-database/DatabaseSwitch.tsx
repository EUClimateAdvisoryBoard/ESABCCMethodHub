/**
 * M · 57 — which database is open: the general one, or a project database.
 * A project database starts empty and can be renamed here.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useState } from 'react';
import { showToast } from '@/components/ui/ToastHost';
import type { IndicatorDatabaseFile } from '@/lib/indicator-database/types';
import { GENERAL, NO_SOURCE, PROJECTS, projectOf, scopeTo } from '@/lib/indicator-database/submissions';
import type { SubmitError, useSubmissions } from './useSubmissions';
import { btnSecondary, ink, input } from './styles';

export default function DatabaseSwitch({ file, db, onChange, subs }: { file: IndicatorDatabaseFile; db: string; onChange: (db: string) => void; subs: ReturnType<typeof useSubmissions> }) {
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const project = projectOf(file, db);
  const ready = subs.st.state === 'ready';
  const save = async () => {
    if (!project || name == null) return;
    if (name.trim() === project.name) { setName(null); return; }
    setBusy(true);
    try {
      await subs.submit({ kind: 'project-name', indicatorId: project.id, payload: { name: name.trim() }, reason: '', source: NO_SOURCE, warnings: [] });
      setName(null);
    } catch (e) {
      const err = e as SubmitError;
      showToast({ tone: 'danger', message: 'The name was not saved', description: `${err.message}${err.detail ? ` (${err.detail})` : ''}`, timeoutMs: 14000 });
    } finally {
      setBusy(false);
    }
  };
  const item = (id: string, label: string, n: number | null) => (
    <button key={id} type="button" role="radio" aria-checked={db === id} onClick={() => { setName(null); if (db !== id) onChange(id); }} data-guide={`db-${id}`}
      className={`mh-focus min-h-9 rounded-md px-3 py-1.5 text-[13.5px] font-semibold ${db === id ? 'bg-primary text-white' : `${ink} hover:bg-grey-100 dark:hover:bg-[var(--mh-bg)]`}`}>
      {label}{n != null && <span className="ml-1.5 font-mono text-[12px] font-normal tabular-nums">{n}</span>}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="radiogroup" aria-label="Database" className="inline-flex flex-wrap gap-1 rounded-lg border border-grey-300 p-1 dark:border-[var(--mh-border)]">
        {item(GENERAL, 'General database', scopeTo(file, GENERAL).indicators.length)}
        {PROJECTS.map((p) => item(p.id, projectOf(file, p.id)!.name, ready ? scopeTo(file, p.id).indicators.length : null))}
      </div>
      {project && ready && (name == null ? (
        <button type="button" className="mh-focus min-h-8 rounded-md px-2 text-[12.5px] font-semibold text-primary underline-offset-2 hover:underline dark:text-secondary-lighter" onClick={() => setName(project.name)} data-guide="rename">Rename</button>
      ) : (
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <input autoFocus className={`${input} !w-56 !py-1.5`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setName(null); }} aria-label="Name of the project database" />
          <button type="submit" className={`${btnSecondary} !px-3 !py-1.5`} disabled={busy || !name.trim()}>Save</button>
        </form>
      ))}
    </div>
  );
}
