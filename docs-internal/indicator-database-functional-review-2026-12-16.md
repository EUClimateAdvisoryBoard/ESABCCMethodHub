# Indicator Database (M·57) — functional review of the paste table and the "Add an indicator" flow (16 December 2026)

AI-compiled — pending Secretariat verification.

Scope: how adding data on the page *functions* for a colleague who has the
numbers in Excel. It covers the paste table, the data-first five-step flow for
a new indicator, the values task, the sign-in gating and the teaching deck.
It builds on the add-and-review work of pull request
EUClimateAdvisoryBoard/ESABCCMethodHub#522 (branch
`claude/indicator-team-workbook-1796907808`, open and unmerged on this date),
which this branch contains. The submission format, the API route, the
database table and the validators' rules are those of that work and were not
changed.

This pass changed code and documentation. It changed no stored indicator
value, benchmark or score.

## What was built

1. **Paste table** (`src/components/indicator-database/DataGrid.tsx`, reader
   in `src/lib/indicator-database/paste.ts`). A spreadsheet-style table that
   is pasted into directly, with keyboard movement, undo, a status per row
   and a plain-language account of what was done with the paste.
2. **Data-first flow for a new indicator** (`ContributeView.tsx`): paste your
   data → describe it → benchmarks → source → check and submit. The last step
   lists what is missing, each line leading to its step.
3. **Values task** on the same table: each row shows the stored value and
   whether the row is a new year, a replacement or the same as stored. Rows
   that equal the stored value are left out of the submission.
4. **Entry points** (`IndicatorDatabase.tsx`): a "+ Add an indicator" button
   at the top of the module, and "+ Add it as a new indicator" when a search
   finds nothing.
5. **Gating**: every form can be filled in without a sign-in; only the submit
   button asks for it. When submissions cannot be stored, the view says so
   before anything is typed.
6. **Teaching deck**: `public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`,
   17 slides, built from screenshots of the page by
   `scripts/indicator-database/guide/build-guide.mjs`.

## What was tested, and what each test proves

All browser tests ran against a local development server with a stub sign-in
and an in-memory submissions API. They prove the behaviour of the page. They
do not prove that a real database stores a submission (see "Not covered").

| Check | Result | What it proves |
|---|---|---|
| `npx tsc --noEmit` | passes | The code type-checks. |
| `npx tsx scripts/indicator-database/check_paste.ts` | 66 passed, 0 failed | The clipboard reader: four layouts, heading rows, decimal commas and points, thousands separators, ambiguous blocks, percent and currency signs, Eurostat flags, missing-value marks, unreadable cells kept as unreadable, year range 1950–2100. |
| Browser suite 1, paste table (23 checks) | 23 passed, no console or page errors | Years down, years across, values only with "fill in the years", several series with the chooser, the decimal-reading switch, an unreadable cell marked red and counted, duplicate year flagged, undo, keyboard movement, the Paste button reading the real clipboard, a real Ctrl+V. |
| Browser suite 2, whole flow (22 checks) | 22 passed, no console errors | New indicator from paste to submit; the payload has the shape the API expects; the indicator shows as pending in the Analyse view; the draft is cleared after submitting; a reviewer publishes; the values task marks same / replaces / new; signed out, the forms work, submit is replaced by "Sign in to submit" and the draft survives a reload; not configured, the view says so and offers no submit button. |
| Guide build with `VERIFY=1` | 45 figures match | The worked example's values equal what the Eurostat API returns for `sdg_11_60` (dataset updated 15 October 2026). |
| Guide build's own checks | pass | No console or page error while the example is entered; the submission equals what was entered; no slide overflows. |
| Every slide looked at | done | No numbered mark hides text that the slide refers to. |
| Phone width (390 px), new-indicator form | page no wider than the screen | The form is usable on a phone; the benchmark table scrolls inside its own frame. |
| MkDocs build of `docs/` with the versions pinned in `scripts/build-docs.sh`, into a folder outside the repository | builds; one warning that was there before (`README.md` conflicts with `index.md`) | The documentation site still builds with the changed pages. |
| Paste button with clipboard access refused (Chromium) | the page asks for Ctrl+V instead; the table is untouched | The fallback when a browser does not let the page read the clipboard. |

`npm run lint` could not be run: the repository has no ESLint configuration,
so `next lint` only asks how to set one up. No configuration was added in
this pass.

## Findings fixed in this pass

1. **Count mismatch on the last step.** The red list read "Still to fix (4)"
   while the note beside the button read "5 things to fix", because the
   missing reason is shown at its own field and not in the list. The note now
   counts the same lines as the list and names the missing reason separately.
2. **Page wider than a phone screen.** The row of six modes at the top of the
   module was about 1,090 px wide and widened the whole page on a phone, in
   every view. It now scrolls sideways inside its own strip.
3. **Duplicate React key** in the preview chart when a year was entered
   twice.
4. **Stale undo.** The toast after a paste carried an "Undo" that could
   restore an older state after a later paste. The toast no longer offers it;
   the Undo button of the table does.
5. **Help pictures showed illustrative numbers** that looked like data. They
   now show real Eurostat figures with their source.
6. **Unchanged values were submitted again** when a whole series was pasted
   over the stored one. They are now recognised and left out, and the row
   says so.

## Verified correct — no action

- The submission payloads and warning keys match what
  `/api/indicator-database/submissions` recomputes; the route and
  `submissions.ts` validators were not changed apart from moving the cell
  reader into `paste.ts`.
- Benchmark warning keys stay `code|bm.<field>` without a row index, as the
  API expects.
- Drafts of the earlier flow are not read by the new flow (new draft key), so
  an old draft cannot be mis-read.
- The Excel workbook and `indicators.json` are untouched.

## Not covered

- **A real database.** Storing, publishing and withdrawing through Supabase
  was not exercised. Production needs migration
  `092_indicator_database_submissions.sql` applied and
  `SUPABASE_SERVICE_ROLE_KEY` set; without them the view reports that
  submissions cannot be stored.
- **Lint**, for the reason above.
- **Dark mode** and **screen readers**. The table uses labelled inputs,
  `aria-invalid` and a live status line, but no assistive technology was run.
- **Browsers other than Chromium.** Reading the clipboard from the Paste
  button needs a permission that Firefox and Safari handle differently; the
  page falls back to asking for Ctrl+V. That fallback was tested only by
  denying the permission in Chromium.
- **Very large pastes** (thousands of rows). An indicator has at most one row
  per year, so this was not pursued.
- **The worked example as an assessment.** The recycling targets of
  Article 11(2) of Directive 2008/98/EC apply to each Member State and their
  attainment is calculated under Article 11a. Whether Eurostat's `sdg_11_60`
  follows the same calculation rules was not checked. The deck says so and
  uses the pairing only to show the tool.

## Observed, not changed

- **Hydration warning on phone widths** from `MobileBottomNav` ("Expected
  server HTML to contain a matching nav"). It appears on this page in
  development and comes from the site chrome, not from this module.
- **Raw-hex status badges** in the review list (`STATUS_STYLE` in
  `ContributeView.tsx`), from the earlier work. The design system asks for
  tokens.

## Decisions for the steward

1. **The deck is reachable without the site login**, like every PDF under
   `public/` (the middleware matcher leaves `.pdf` out). It contains no
   embargoed data: only the add-data screens, the module's title, caveat box
   and five counts, and a worked example from public Eurostat figures. If the
   screens of an internal tool should not be reachable without the login,
   serve the file through a gated route instead.
2. **Pull request 522.** This branch contains its commits. Either merge that
   request first, or let a request from this branch supersede it.

## Deferred backlog — good ideas deliberately not in this round

- A source for each benchmark. A new indicator has one source for its values;
  a benchmark from another document is named in the benchmark's description.
  A separate source per benchmark needs a change to the submission format.
- Pasting several series at once as several indicators.
- Fetching a Eurostat series by its dataset code instead of pasting it.
- Folding published submissions into `indicators.json` and the workbook at
  the next rebuild.
- An ESLint configuration for the repository.
- Tokens for the status badges of the review list.
