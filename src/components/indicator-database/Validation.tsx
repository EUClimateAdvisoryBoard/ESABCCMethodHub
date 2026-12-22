/**
 * M · 57 — the mark "Validated" / "Not validated".
 *
 * It takes the place of a review step: data show at once, and the mark says
 * whether someone has compared them with their source. Any signed-in member of
 * the team can set or remove it. It belongs to one version of the data
 * (`versionOf` in submissions.ts) and lapses when anything changes.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { showToast } from '@/components/ui/ToastHost';
import type { DbIndicator } from '@/lib/indicator-database/types';
import { NO_SOURCE, versionOf } from '@/lib/indicator-database/submissions';
import type { SubmitError, useSubmissions } from './useSubmissions';
import { ink, link, muted } from './styles';

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const title = (d: DbIndicator) => (d.validation ? `Validated by ${d.validation.by || 'the team'} on ${date(d.validation.at)}` : 'Not validated yet: nobody has compared these data with their source.');

/** The tick (filled) or the empty ring. Shape and fill differ, not only the colour. */
export function ValidatedIcon({ ind, size = 20 }: { ind: DbIndicator; size?: number }) {
  const on = !!ind.validation;
  return (
    <span title={title(ind)} data-validated={on} className={`inline-block align-middle ${on ? 'text-[var(--mh-status-success)]' : 'text-grey-500 dark:text-[var(--mh-muted)]'}`}>
      <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
        {on ? <><circle cx="10" cy="10" r="9" fill="currentColor" /><path d="M5.8 10.4l2.9 2.9 5.6-6" fill="none" stroke="var(--mh-card)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></>
          : <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2.6" />}
      </svg>
      <span className="sr-only">{on ? 'Validated' : 'Not validated'}</span>
    </span>
  );
}

/** Icon and word, for headings and cards. */
export function ValidatedBadge({ ind }: { ind: DbIndicator }) {
  const on = !!ind.validation;
  return (
    <span title={title(ind)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 align-middle text-[12.5px] font-bold ${ink} ${on ? 'border-[var(--mh-status-success)] bg-[var(--mh-status-success-bg)]' : 'border-dashed border-grey-500 dark:border-[var(--mh-muted)]'}`}>
      <span aria-hidden="true" className="contents"><ValidatedIcon ind={ind} size={16} /></span>{on ? 'Validated' : 'Not validated'}
    </span>
  );
}

/** The mark with its button, on the page of the indicator. */
export function ValidationControl({ ind, subs }: { ind: DbIndicator; subs: ReturnType<typeof useSubmissions> }) {
  const { requireAuth } = useAuth();
  const [busy, setBusy] = useState(false);
  const on = !!ind.validation;
  const st = subs.st.state;
  const set = async (valid: boolean) => {
    if (st === 'signed-out') { void requireAuth('Sign in to mark an indicator as validated.'); return; }
    setBusy(true);
    try {
      await subs.submit({ kind: 'indicator-validate', indicatorId: ind.id, payload: { valid, version: versionOf(ind) }, reason: '', source: NO_SOURCE, warnings: [] });
      showToast({ tone: 'success', message: valid ? 'Marked as validated' : 'Marked as not validated' });
    } catch (e) {
      const err = e as SubmitError;
      showToast({ tone: 'danger', message: 'The mark was not saved', description: `${err.message}${err.detail ? ` (${err.detail})` : ''}`, timeoutMs: 14000 });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-guide="validation" className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border-2 px-3 py-2 ${on ? 'border-[var(--mh-status-success)] bg-[var(--mh-status-success-bg)]' : 'border-dashed border-grey-400 dark:border-[var(--mh-border)]'}`}>
      <ValidatedIcon ind={ind} size={28} />
      <div>
        <p className={`text-[14.5px] font-bold leading-tight ${ink}`}>{on ? 'Validated' : 'Not validated'}</p>
        {on && <p className={`text-[12px] ${ink}`}>by {ind.validation!.by || 'the team'}, {date(ind.validation!.at)}</p>}
      </div>
      {st === 'ready' || st === 'signed-out' ? (on
        ? <button type="button" className={`${link} text-[12.5px] font-normal`} disabled={busy} onClick={() => set(false)}>Remove</button>
        : <button type="button" disabled={busy} onClick={() => set(true)} title="I have compared the values and benchmarks with their source."
            className="mh-focus min-h-8 rounded-md bg-secondary px-3 py-1.5 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-50">{busy ? 'Saving…' : '✓ Mark as validated'}</button>)
        : st === 'loading' ? null : <span className={muted}>Cannot be changed right now.</span>}
    </div>
  );
}
