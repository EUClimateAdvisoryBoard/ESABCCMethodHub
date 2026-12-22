# Indicator Database (M·57) — formulas, project database, validation mark (22 December 2026)

AI-compiled — pending Secretariat verification.

Scope: four requests of the steward, made after the pass recorded in
[the functional review of the same day](indicator-database-functional-review-2026-12-22.md),
and a check of the result. It supersedes that pass on one point: edits and
deletions no longer wait for a reviewer. **It changed no stored indicator
value, benchmark or score and no rule of the scoring.** `indicators.json` and
the Excel workbook were not rebuilt. No database migration is needed.

## What was changed, and why

1. **Raw data and a formula.** Up to eight pasted columns and a formula with
   + − × ÷ ^ and brackets, a few functions and ready-made formulas. The final
   values are calculated in the page and again on the server, which refuses
   values that differ. Raw data and formula are stored and shown with the
   indicator.
2. **Less text and data on the page.** One line of title, five short tabs, no
   introductions; explanations, methods, sources and history are folded. The
   page of an indicator starts with four figures. The line on embargoed data
   and unchecked scores stays visible on every view.
3. **A project database** that starts empty and takes indicators from the
   general one. Taken-over indicators stay one record. An indicator created in
   the project is shown only there.
4. **"Validated" / "Not validated" instead of the review.** Every change is in
   effect at once and can be undone by any signed-in member of the team. The
   mark names who set it and lapses when the data change.

## Consequences for the steward to know

- **Requests that were still waiting for a reviewer now take effect**, also
  edits and deletions. Rejected and withdrawn ones stay out. They are listed
  under *Add data → Recent changes*, where they can be undone.
- All 229 built indicators start as not validated.
- Nothing prevents someone from validating their own entry; the name shows it.
- Any signed-in member of the team can undo the change of another. The list
  names who undid it, and when.

## Verified

- `check_submissions.ts`: 57 of 57. `check_paste.ts`: 99 of 99.
  `tsc --noEmit`: no error. `next build` and the strict MkDocs build pass.
- In a browser, against the real API route with an in-memory table that keeps
  the constraints of migration 092: formulas 14 of 14; validation, project
  database, undo and deletion 19 of 19; paste table 32 of 32; benchmarks and
  scenario medians 3 of 3; signed out and not configured 4 of 4; phone width
  7 of 7.
- The worked example of the teaching deck: 45 figures against Eurostat
  `sdg_11_60` and 14 against `env_wasmun`, no difference. Recycled ÷ generated
  × 100 gives the published rate for each year from 2018 to 2024.

## Found and corrected during the check

- A digit typed directly after an operator button could land before the
  previous one ("001" for "100").
- A series pasted onto a column that already held another one mixed the two for
  years that only one of them had. It now goes into the next free column.

## Not covered

- Saving to the live Supabase database was not tested.
- `npm run lint` cannot run: the repository has no ESLint configuration.
- The content of the 229 indicators was not fact-checked. The mark
  "Not validated" says so on each of them.

## Deferred

- More than one project database, created on the page: at present a second one
  is one line of code.
