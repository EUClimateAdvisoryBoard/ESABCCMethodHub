/**
 * M · 57 — browser side of the team submissions (see
 * src/lib/indicator-database/submissions.ts and
 * src/app/api/indicator-database/submissions/route.ts).
 *
 * States are kept distinct so a failure never looks like "no submissions":
 * signed-out, not-configured (no database on this server), error, ready.
 *
 * Every failure carries two texts: `message`, in plain words for the analyst
 * (what happened and what to do), and `detail`, the technical cause for the
 * administrator. The page shows the detail only behind a disclosure.
 * AI-compiled — pending Secretariat verification.
 */
'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import type { Submission, SubmissionInput, Issue } from '@/lib/indicator-database/submissions';

const URL_ = '/api/indicator-database/submissions';

export interface Me {
  id: string;
  name: string;
  isAdmin: boolean;
}

export type SubsState =
  | { state: 'loading' }
  | { state: 'signed-out' }
  | { state: 'not-configured'; message: string; detail?: string }
  | { state: 'error'; message: string; detail?: string }
  | { state: 'ready'; subs: Submission[]; me: Me };

export class SubmitError extends Error {
  status?: number;
  code?: string;
  /** The technical cause, for the administrator. */
  detail?: string;
  constructor(message: string, public issues: Issue[] = [], extra: { status?: number; code?: string; detail?: string } = {}) {
    super(message);
    this.status = extra.status;
    this.code = extra.code;
    this.detail = extra.detail;
  }
}

const TELL_ADMIN = 'Try again in a minute. If it fails again, tell the MethodHub administrator.';

async function authHeader(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  return t ? { authorization: `Bearer ${t}` } : {};
}

async function call<T>(method: 'GET' | 'POST' | 'PATCH', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(URL_, {
      method,
      cache: 'no-store',
      headers: { 'content-type': 'application/json', ...(await authHeader()) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new SubmitError('The server could not be reached. Check your connection and try again.', [], { detail: String((e as Error)?.message ?? e) });
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    // The server writes "Plain sentence. (Detail: technical cause)"; anything else from a 5xx answer is technical throughout.
    const raw = json && typeof json.error === 'string' ? (json.error as string) : '';
    const parts = raw.match(/^([\s\S]*?)\s*\(Detail: ([\s\S]*)\)\s*$/);
    const code = json?.code as string | undefined;
    const status = `code ${res.status}`;
    let message: string, detail: string;
    if (code === 'not-configured') {
      message = 'Submitting is switched off on this copy of MethodHub.';
      detail = `${parts ? parts[2] : raw || 'The submissions database is not configured.'} (${status})`;
    } else if (res.status >= 500) {
      message = parts ? parts[1] : `The server could not do this. ${TELL_ADMIN}`;
      detail = `${parts ? parts[2] : raw || 'The server gave no message.'} (${status})`;
    } else {
      message = (parts ? parts[1] : raw) || `The server did not respond as expected. ${TELL_ADMIN}`;
      detail = parts ? `${parts[2]} (${status})` : status;
    }
    throw new SubmitError(message, (json?.issues as Issue[]) ?? [], { status: res.status, code, detail });
  }
  if (json == null) throw new SubmitError(`The server did not respond as expected. ${TELL_ADMIN}`, [], { status: res.status, detail: 'The answer had an empty body.' });
  return json as T;
}

export function useSubmissions() {
  const { user, loading } = useAuth();
  const [st, setSt] = useState<SubsState>({ state: 'loading' });
  const [nonce, setNonce] = useState(0);
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setSt({ state: 'signed-out' });
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const r = await call<{ submissions: Submission[]; me: Me }>('GET');
        if (!Array.isArray(r.submissions)) throw new SubmitError(`The submissions could not be loaded. ${TELL_ADMIN}`, [], { detail: 'The answer holds no list of submissions.' });
        if (!cancelled) setSt({ state: 'ready', subs: r.submissions, me: r.me });
      } catch (e) {
        const x = e as SubmitError;
        if (cancelled) return;
        if (x.code === 'not-configured') setSt({ state: 'not-configured', message: x.message, detail: x.detail });
        else if (x.status === 401) setSt({ state: 'signed-out' });
        else setSt({ state: 'error', message: x.message, detail: x.detail });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loading, nonce]);

  const submit = useCallback(async (s: SubmissionInput) => {
    const r = await call<{ submission: Submission }>('POST', s);
    setSt((cur) => (cur.state === 'ready' ? { ...cur, subs: [...cur.subs, r.submission] } : cur));
    return r.submission;
  }, []);

  const act = useCallback(async (id: string, action: 'publish' | 'reject' | 'withdraw', note?: string) => {
    const r = await call<{ submission: Submission }>('PATCH', { id, action, note });
    setSt((cur) => (cur.state === 'ready' ? { ...cur, subs: cur.subs.map((s) => (s.id === id ? r.submission : s)) } : cur));
    return r.submission;
  }, []);

  return { st, reload, submit, act };
}
