/**
 * M · 57 — browser side of the team submissions (see
 * src/lib/indicator-database/submissions.ts and
 * src/app/api/indicator-database/submissions/route.ts).
 *
 * States are kept distinct so a failure never looks like "no submissions":
 * signed-out, not-configured (no database on this server), error, ready.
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
  | { state: 'not-configured'; message: string }
  | { state: 'error'; message: string }
  | { state: 'ready'; subs: Submission[]; me: Me };

export class SubmitError extends Error {
  constructor(message: string, public issues: Issue[] = []) {
    super(message);
  }
}

async function authHeader(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  return t ? { authorization: `Bearer ${t}` } : {};
}

async function call<T>(method: 'GET' | 'POST' | 'PATCH', body?: unknown): Promise<T> {
  const res = await fetch(URL_, {
    method,
    cache: 'no-store',
    headers: { 'content-type': 'application/json', ...(await authHeader()) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (json && (json.error as string)) || `The server answered ${res.status}.`;
    const err = new SubmitError(msg, (json?.issues as Issue[]) ?? []);
    (err as SubmitError & { status?: number; code?: string }).status = res.status;
    (err as SubmitError & { status?: number; code?: string }).code = json?.code;
    throw err;
  }
  if (json == null) throw new Error('The server answered with an empty body.');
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
        if (!Array.isArray(r.submissions)) throw new Error('The server answer holds no submissions list.');
        if (!cancelled) setSt({ state: 'ready', subs: r.submissions, me: r.me });
      } catch (e) {
        const x = e as SubmitError & { status?: number; code?: string };
        if (cancelled) return;
        if (x.code === 'not-configured') setSt({ state: 'not-configured', message: x.message });
        else if (x.status === 401) setSt({ state: 'signed-out' });
        else setSt({ state: 'error', message: x.message });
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
