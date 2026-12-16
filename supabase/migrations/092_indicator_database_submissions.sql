-- ─────────────────────────────────────────────────────────────────────────────
-- M·57 Indicator Database: team submissions (append-only change sets).
--
-- Analysts add indicators, yearly values and benchmarks from the web page.
-- Each submission is one change set with a plain-language reason and a
-- structured source (producer, title, URL, locator, date accessed). Nothing is
-- ever deleted: a submission is pending until a reviewer publishes or rejects
-- it, and its author can withdraw it. The page overlays published (and, on
-- request, pending) submissions on the built dataset
-- (public/data/indicator-database/indicators.json).
--
-- Access model: NO read policy for anon/authenticated. The rows can carry
-- values compared against embargoed pathway data, and the anon key is public,
-- so all reads and writes go through /api/indicator-database/submissions with
-- the service role after the route has checked the signed-in user.
-- Idempotent.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.idb_submissions (
  id                uuid primary key default gen_random_uuid(),
  kind              text not null check (kind in ('indicator', 'values', 'benchmark')),
  indicator_id      text not null,
  payload           jsonb not null,
  reason            text not null,
  source            jsonb not null,           -- {producer,title,url,locator,accessed}
  warnings          jsonb not null default '[]',  -- [{code,message,explanation}]
  status            text not null default 'pending'
                    check (status in ('pending', 'published', 'rejected', 'withdrawn')),
  submitted_by      uuid,
  submitted_by_name text not null default '',
  created_at        timestamptz not null default now(),
  reviewed_by       uuid,
  reviewed_by_name  text,
  reviewed_at       timestamptz,
  review_note       text
);

create index if not exists idx_idb_submissions_indicator on public.idb_submissions (indicator_id, created_at);
create index if not exists idx_idb_submissions_status on public.idb_submissions (status, created_at desc);

alter table public.idb_submissions enable row level security;
-- Deliberately no policies: service role only (see header).
