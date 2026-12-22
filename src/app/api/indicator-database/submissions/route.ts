/**
 * /api/indicator-database/submissions — team submissions for M·57.
 *
 *   GET    → { submissions, me: { id, name, isAdmin } }   (signed-in users)
 *   POST   SubmissionInput → { submission }               (signed-in users)
 *   PATCH  { id, action: 'publish'|'reject'|'withdraw', note? } → { submission }
 *
 * Reads and writes use the service role (table idb_submissions has no RLS
 * policies: the data sit next to embargoed pathway values and the anon key
 * is public). The route checks the user itself. Failures are loud: a missing
 * database answers 503 with code "not-configured", never an empty list.
 *
 * Error messages are written for the analyst, in plain words that say what to
 * do. Where a technical cause exists (a database message), it follows the
 * sentence as "(Detail: …)"; the page shows that part only under "Details for
 * the administrator" (see useSubmissions.ts).
 *
 * The same validators as the page (src/lib/indicator-database/submissions.ts)
 * run here against the built dataset plus the submissions already stored.
 * AI-compiled — pending Secretariat verification.
 */
import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { createServerClient, getServerSupabase, hasServiceRole } from '@/lib/supabase-server';
import { safeDisplayName } from '@/lib/display-name';
import type { IndicatorDatabaseFile } from '@/lib/indicator-database/types';
import {
  SUBMISSION_KINDS, applySubmissions, blocking, fromStored, isDeletion, isRequest, needsSource, openRequest, toStored, validateSubmission, warningKey,
  type Submission, type SubmissionInput, type SubmissionStatus,
} from '@/lib/indicator-database/submissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TABLE = 'idb_submissions';

type Me = { id: string; name: string; isAdmin: boolean };

function fail(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status });
}

/** A plain sentence for the analyst, followed by the technical cause for the administrator. */
const withDetail = (plain: string, detail: string) => `${plain} (Detail: ${detail})`;
const NOT_CONFIGURED = withDetail(
  'Submissions are not switched on for this server yet.',
  'the Supabase service role is missing; apply migration 092 and set SUPABASE_SERVICE_ROLE_KEY',
);
/**
 * The service role is there but the table is not: the migration was never run on this database.
 * This is a set-up fault and not a passing one, so it is answered like a missing service role
 * (503, "not-configured") with the one step that puts it right, and not as "try again in a minute".
 */
const NO_TABLE = withDetail(
  'Submissions are not switched on for this server yet.',
  `the table ${TABLE} does not exist in the database; run supabase/migrations/092_indicator_database_submissions.sql once (for example in the Supabase SQL Editor), then reload the page`,
);
class MissingTable extends Error {}
/** PostgREST answers PGRST205 when a table is not in its schema cache; Postgres itself answers 42P01. */
const tableMissing = (e: { code?: string; message?: string } | null | undefined) =>
  !!e && (e.code === 'PGRST205' || e.code === '42P01' || (/could not find the table|does not exist/i.test(e.message ?? '') && (e.message ?? '').includes(TABLE)));
const TRY_LATER = 'Try again in a minute. If it fails again, tell the MethodHub administrator.';
const DONE: Record<SubmissionStatus, string> = { pending: 'pending review', published: 'published', rejected: 'rejected', withdrawn: 'withdrawn' };

function db() {
  const sb = getServerSupabase();
  if (!sb || !hasServiceRole()) return null;
  return sb;
}

async function who(req: NextRequest): Promise<Me | null> {
  const h = req.headers.get('authorization');
  const token = h?.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  const { data } = await createServerClient(token).auth.getUser();
  if (!data?.user) return null;
  const sb = db();
  const { data: prof } = sb ? await sb.from('profiles').select('role, display_name').eq('id', data.user.id).maybeSingle() : { data: null };
  return { id: data.user.id, name: safeDisplayName(prof?.display_name as string | undefined, 'Team member'), isAdmin: prof?.role === 'admin' };
}

interface Row {
  id: string; kind: string; indicator_id: string; payload: unknown; reason: string; source: unknown;
  warnings: unknown; status: SubmissionStatus; submitted_by: string | null; submitted_by_name: string; created_at: string;
  reviewed_by_name: string | null; reviewed_at: string | null; review_note: string | null;
}

const toSub = (r: Row): Submission => ({
  id: r.id, ...fromStored(r.kind, r.payload), indicatorId: r.indicator_id, reason: r.reason, source: r.source,
  warnings: r.warnings ?? [], status: r.status, submittedBy: r.submitted_by, submittedByName: r.submitted_by_name, createdAt: r.created_at,
  reviewedByName: r.reviewed_by_name, reviewedAt: r.reviewed_at, reviewNote: r.review_note,
}) as Submission;

/** The built dataset: from disk (self-hosted), else over HTTP with the caller's site cookie. */
async function builtFile(req: NextRequest): Promise<IndicatorDatabaseFile> {
  const rel = 'data/indicator-database/indicators.json';
  try {
    return JSON.parse(await fs.readFile(path.join(process.cwd(), 'public', rel), 'utf8'));
  } catch {
    const res = await fetch(new URL(`/${rel}`, req.url), { headers: { cookie: req.headers.get('cookie') ?? '' }, cache: 'no-store' });
    if (!res.ok) throw new Error(`The server could not read ${rel} (HTTP ${res.status}).`);
    const f = (await res.json()) as IndicatorDatabaseFile;
    if (!f?.indicators?.length) throw new Error(`${rel} holds no indicators.`);
    return f;
  }
}

async function allRows(sb: NonNullable<ReturnType<typeof db>>) {
  const { data, error } = await sb.from(TABLE).select('*').order('created_at', { ascending: true });
  if (tableMissing(error)) throw new MissingTable(error!.message);
  if (error) throw new Error(`reading ${TABLE} failed: ${error.message}`);
  return (data as Row[]).map(toSub);
}

export async function GET(req: NextRequest) {
  const sb = db();
  if (!sb) return fail(503, NOT_CONFIGURED, { code: 'not-configured' });
  const me = await who(req);
  if (!me) return fail(401, 'Sign in to see and make submissions.', { code: 'unauthorised' });
  try {
    return NextResponse.json({ submissions: await allRows(sb), me });
  } catch (e) {
    if (e instanceof MissingTable) return fail(503, NO_TABLE, { code: 'not-configured' });
    return fail(500, withDetail(`The submissions could not be loaded. ${TRY_LATER}`, (e as Error).message));
  }
}

export async function POST(req: NextRequest) {
  const sb = db();
  if (!sb) return fail(503, NOT_CONFIGURED, { code: 'not-configured' });
  const me = await who(req);
  if (!me) return fail(401, 'Sign in to submit.', { code: 'unauthorised' });
  const body = (await req.json().catch(() => null)) as SubmissionInput | null;
  if (!body || !SUBMISSION_KINDS.includes(body.kind) || typeof body.indicatorId !== 'string') return fail(400, 'The submission could not be read. Reload the page and try again.');
  try {
    const subs = await allRows(sb);
    // Validate against what the page shows: built data plus every non-rejected, non-withdrawn submission.
    const view = applySubmissions(await builtFile(req), subs, true).indicators;
    if (isRequest(body.kind)) {
      const bmId = body.kind === 'benchmark-edit' || body.kind === 'benchmark-delete' ? body.payload?.benchmarkId : undefined;
      const open = openRequest(subs, body.indicatorId, bmId);
      if (open) return fail(409, `${open.submittedByName || 'Someone'} has already asked to ${isDeletion(open.kind) ? 'delete' : 'change'} this. A reviewer has to decide on that request first.`);
    }
    const issues = validateSubmission(body, view);
    const accepted = Array.isArray(body.warnings) ? body.warnings : [];
    const { errors, unexplained } = blocking(issues, accepted);
    if (errors.length || unexplained.length) return fail(422, 'Some points still need fixing. They are listed above the “Submit for review” button.', { issues: [...errors, ...unexplained] });
    const live = new Set(issues.filter((i) => i.level === 'warning').map(warningKey));
    const row = {
      ...toStored(body.kind, body.payload), indicator_id: body.indicatorId, reason: body.reason.trim(), source: needsSource(body, view) ? body.source : {},
      warnings: accepted.filter((a) => live.has(warningKey(a))).map((a) => ({ code: a.code, field: a.field, message: a.message, explanation: a.explanation.trim() })),
      submitted_by: me.id, submitted_by_name: me.name,
    };
    const { data, error } = await sb.from(TABLE).insert(row).select('*').single();
    if (error) return fail(500, withDetail(`The submission could not be saved. ${TRY_LATER}`, error.message));
    return NextResponse.json({ submission: toSub(data as Row) }, { status: 201 });
  } catch (e) {
    if (e instanceof MissingTable) return fail(503, NO_TABLE, { code: 'not-configured' });
    return fail(500, withDetail(`The submission could not be checked and saved. ${TRY_LATER}`, (e as Error).message));
  }
}

export async function PATCH(req: NextRequest) {
  const sb = db();
  if (!sb) return fail(503, NOT_CONFIGURED, { code: 'not-configured' });
  const me = await who(req);
  if (!me) return fail(401, 'Sign in to review or withdraw a submission.', { code: 'unauthorised' });
  const { id, action, note } = ((await req.json().catch(() => ({}))) ?? {}) as { id?: string; action?: string; note?: string };
  if (!id || !['publish', 'reject', 'withdraw'].includes(action ?? '')) return fail(400, 'The request could not be read. Reload the page and try again.');
  const { data: cur, error: e1 } = await sb.from(TABLE).select('*').eq('id', id).maybeSingle();
  if (tableMissing(e1)) return fail(503, NO_TABLE, { code: 'not-configured' });
  if (e1) return fail(500, withDetail(`The submission could not be opened. ${TRY_LATER}`, e1.message));
  if (!cur) return fail(404, 'This submission no longer exists. Reload the page.');
  const r = cur as Row;
  const mine = r.submitted_by === me.id;
  let next: SubmissionStatus;
  const already = `This submission has already been ${DONE[r.status] ?? r.status}. Reload the page to see it.`;
  if (action === 'publish' || action === 'reject') {
    if (!me.isAdmin) return fail(403, 'Only reviewers can publish or reject a submission.');
    if (r.status !== 'pending') return fail(409, already);
    if (action === 'reject' && !(note ?? '').trim()) return fail(422, 'Write a note that says why the submission is rejected.');
    next = action === 'publish' ? 'published' : 'rejected';
  } else {
    if (r.status === 'pending' && !(mine || me.isAdmin)) return fail(403, 'Only the author or a reviewer can withdraw a submission that is pending review.');
    if (r.status === 'published' && !me.isAdmin) return fail(403, 'Only a reviewer can withdraw a published submission.');
    if (r.status === 'published' && !(note ?? '').trim()) return fail(422, 'Write a note that says why the published submission is withdrawn.');
    if (r.status !== 'pending' && r.status !== 'published') return fail(409, already);
    next = 'withdrawn';
  }
  const { data, error } = await sb
    .from(TABLE)
    .update({ status: next, reviewed_by: me.id, reviewed_by_name: me.name, reviewed_at: new Date().toISOString(), review_note: (note ?? '').trim() || null })
    .eq('id', id)
    .eq('status', r.status) // no lost update if two reviewers act at once
    .select('*')
    .maybeSingle();
  if (error) return fail(500, withDetail(`The submission could not be changed. ${TRY_LATER}`, error.message));
  if (!data) return fail(409, 'Someone else changed this submission in the meantime. Reload the page and try again.');
  return NextResponse.json({ submission: toSub(data as Row) });
}
