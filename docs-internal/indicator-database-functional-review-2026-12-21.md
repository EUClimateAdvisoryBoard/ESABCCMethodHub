# Indicator Database (M·57) — functional review of user-friendliness: reading views and submission flow (21 December 2026)

AI-compiled — pending Secretariat verification.

Scope: whether a colleague who has never used the module can *understand*
it. Four independent reviews were run in parallel on the state of `main`
after pull request EUClimateAdvisoryBoard/ESABCCMethodHub#528 (merge commit
`cab4cba`): (A) the reading views as a first-time analyst, (B) the submission
flow hands-on with ten scenarios, (C) every visible text read for plain
language, (D) phone widths, keyboard, dark mode and accessibility markup.
Their findings were then fixed in two work packages with disjoint write-sets
(WP1 reading views, WP2 submission flow) and checked centrally.

This pass supersedes nothing in
[the review of 16 December](indicator-database-functional-review-2026-12-16.md);
it follows it. It changed code, documentation and the teaching deck. **It
changed no stored indicator value, benchmark or score**, no category label
or colour of the scoring (`CATEGORIES` in `calc.ts`, which the Excel workbook
also uses), no rule of the scoring, the stored format of a submission, or the
shapes of the API. `public/data/indicator-database/indicators.json` and the
Excel workbook were not rebuilt.

Finding numbers below refer to the four review reports (A-1 … A-25, B1 … B7
and B-1 … B-26, C-1 … C-40, D-1 … D-30). The reports are working notes and
are not committed; each finding acted on is restated here.

## What the reviews found

About 110 findings. The ones that decided the round:

| Theme | Findings | What a user met |
|---|---|---|
| Looking something up | A-1, A-2, D-2, A-3, A-8 | A search for "transport emissions" found nothing (exact phrase only). Clicking a result left the reader at the foot of the page, and Back did not return to the list. The answer was a table row ("Ratio 20.42") with no sentence. With the years the wrong way round the results vanished without a message. |
| One thing, several names | C-4, A-22, C-1, C-5, C-8, C-27 | The change per year so far had six names across the views. "Raised to the category…" said the opposite of the cap rule, which lowers a score. "Share in %", "Kind" and "Default" were form jargon. |
| Terms not explained where used | A-5, C-6, C-12, C-13, A-23 | "85–90 % set", WEM/WAM, "n/m", "pp", "chained". |
| Method text that could be untrue | C-10, A-13 | The Overview footnote was fixed text naming one method whatever the settings. |
| Wrong behaviour in the submission flow | B1–B7 | Seven bugs, listed below. |
| The reviewer's side | B-1, B-2, B-14, C-30 | The reviewer could not see the data to check; "Withdraw" acted at once; the rule for the note sat in a placeholder. |
| Feedback while filling in | B-3 … B-6, B-15, B-16, D-8, D-9 | One explanation box per year for one warning; "Still to fix" led to a step where nothing was marked; three different counts for one paste; the first click on Continue lost when an error appeared. |
| Phone, dark mode, colour | D-3, D-5, D-6, D-7, D-10, D-12, D-14 | Analyse and the benchmark step scrolled sideways on a phone; charts and much text were close to unreadable in dark mode; in Compare the score was carried by colour alone. |

## What was changed

### Reading views (WP1)

`src/components/indicator-database/IndicatorDatabase.tsx`, `charts.tsx`;
labels only in `src/lib/indicator-database/calc.ts` and `types.ts`; an
optional, backward-compatible per-call history entry in
`src/lib/useUrlState.ts`.

1. **Search** matches every word in any order, with a count of matches in
   other systems when a filter hides them (A-1).
2. **Opening an indicator** scrolls its title into view, moves focus to it
   and adds a history entry; "← Back to the list" and the browser's Back
   button restore the list at the same scroll position (A-2, D-2).
3. **"In short"** box at the top of Analyse: change so far, change needed
   for the earliest selected benchmark, score, where the change so far leads,
   and the scores of all selected benchmarks, each in a plain sentence. It
   handles benchmark met, wrong direction, no change, no benchmark and no
   values. It repeats the caveat that the scores are not fact-checked (A-3).
4. **Scores readable without hovering or colour**: full label in every chip,
   a mark beside the colour (✓ ≈ ! !! ✕), the legend and the notes above the
   Find table, the real benchmark year in each chip (A-7, C-2, D-7).
5. **Cap rule** worded as "lowered" everywhere; the Analyse chip says
   "(lowered to the YYYY score)" (C-1, A-13).
6. **Method sentences built from the settings** in Overview, Compare and the
   banner that appears when a setting differs from the standard, with a
   one-click reset (C-10, A-10).
7. **Terms explained once per view**: pathway sets, projections (WEM/WAM),
   "n/m", "pp" (A-5, C-6, C-12, C-13).
8. **No silent vanishing**: reversed years, one value, no values and an
   unknown id each give a sentence and, where it helps, a reset (A-8).
9. **One glossary** (see the documentation page): yearly values, change so
   far, change needed, ratio, score, type of benchmark, pre-selected
   benchmark, pathway set (A-22, C-4, C-8, C-11).
10. **Layout**: shorter page head (the orange caveat box stays), the count
    tiles moved to the foot; expert settings behind "More options"; the chart
    starts with fewer overlays and its legend lists only what is drawn; lines
    that leave the plot stop at its edge with an arrow; tick and value labels
    no longer collide; sortable Find table with a sticky header and cards on
    a phone; Compare shows "met" where a benchmark is met; no sideways scroll
    at 390 px; a dark chart palette and dark variants for text (A-9 … A-12,
    A-14, A-15, A-17 … A-19, D-3, D-5, D-6, D-10, D-14).
11. **Developer text** removed from the strings in the code (file paths,
    rebuild commands, status codes) (A-16, C-15, C-16). Text of this kind
    that comes from the data is listed under "deliberately not applied".

### Submission flow (WP2)

`ContributeView.tsx`, `DataGrid.tsx`, `useSubmissions.ts`,
`src/lib/indicator-database/paste.ts`, `submissions.ts`, messages only in
`src/app/api/indicator-database/submissions/route.ts`, and
`scripts/indicator-database/check_paste.ts`.

| Bug | Was | Now |
|---|---|---|
| B1 | The confirmation after "Submit for review" appeared off-screen. | It scrolls into view, is announced, and its heading takes focus, for all three tasks. |
| B2, B3 | "+ Add or update values" (or a benchmark) on indicator B opened the unsent draft of indicator A under B's name. | A draft is never shown under another indicator: the page asks whether to continue the draft for A or discard it and start on B. |
| B4 | Rows after an unreadable year ("3020", "2017/18") were cut off without a word, against the page's own promise. | Such a row stays in place, marked red, and blocks submitting until corrected or removed. Quarterly or monthly data are refused with the reason. |
| B5 | A benchmark that came with a new indicator showed the source of the yearly values as its own. | Wording only (the stored format is unchanged): the form says to name another source in the benchmark's description, and the display says "see the description of the benchmark" instead of passing the values' source off as the benchmark's. A source per benchmark is a decision for the steward (below). |
| B6 | A Eurostat table with a flag column between two years could not be pasted. | Columns or rows that hold only flags are left out and reported. |
| B7 | The "other year" box of a benchmark was 26 px wide. | A labelled field of its own. |

Further changes: errors appear under their field once a step is left, the
row of steps shows "n missing", and "Still to fix" is grouped by step and
hides nothing (B-4, B-16, D-8, D-9). One warning per kind with the years
named, the rows concerned marked in the table, and a plain statement that an
explanation is needed (B-3, B-5, B-6, C-37). The reviewer has "Show the
data" (values in the database now → new, benchmarks, description, chart), a
visible label for the note, and one line on what Publish, Reject and
Withdraw do; Withdraw asks first (B-1, B-2, B-14, C-30). One source for
every count of a paste (B-15, D-29). An exact duplicate of an existing name
is an error in the shared validator, with a link to the existing indicator
(B-11). The home of the view shows an unfinished draft and a notice when a
submission was rejected (B-13, B-17). The benchmark table pastes in the
order of its visible columns (B-10). Messages say what to do in plain words,
with the technical cause behind "Details for the administrator"; a failed
submission stays beside the button with "Try again" (B-12, B-18, C-16,
C-17). The confirmation no longer promises withdrawal "at any time" and says
that there is no e-mail (C-29).

Two rules of the validators changed, both in the shared function so that the
page and the API reach the same verdict: the "outside 0–100" warning is
raised once for all years (key `share-range|points`) instead of once per
year, and an exact duplicate name blocks instead of warning. Submissions
already stored are not re-validated and keep the warning keys they were
accepted with.

### Teaching deck and documentation

`scripts/indicator-database/guide/build-guide.mjs` (guide v2) follows the
new names, and the deck was rebuilt from the page:
`public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`, 17
slides. The slide "After you submit" now shows the head of the indicator
page with the "In short" box instead of the chart, which had become too
small to read. `docs/modules/indicator-database.md` gained a table of the
words the page uses, mapped to the older names in the code and the workbook.

## What was tested, and what each test proves

| Check | Result | What it proves, and what it does not |
|---|---|---|
| `npx tsc --noEmit` | passes | The types agree. Nothing about behaviour. |
| `npx tsx scripts/indicator-database/check_paste.ts` | 93 of 93 (66 before, 27 new) | The paste reader returns the expected rows and notes for each layout, including unreadable years and flag columns. Hand-built blocks, not a real Excel clipboard. |
| Browser suite 1 (paste table) | 32 of 32 (23 before) | The table in Chromium: paste, red rows, counts, blocked submit, quarterly data refused. Stubbed sign-in and API. |
| Browser suite 2 (whole flow) | 34 of 34 (22 before) | New indicator, values and review end to end against an in-memory API; confirmation in view and focused; draft never under another indicator; one warning for several years; the stored submission holds each warning key once. Not the real database. |
| Replay of the route's POST logic on the two submissions the browser stored | both accepted, identical warning keys | The page and the API functions reach the same verdict on those two submissions. It does not exercise the HTTP route or Supabase. |
| Numbers before and after | 4,198 displayed values compared with a baseline taken before any edit: all 229 Find rows, 14 indicators × 5 settings in Analyse, Overview, Compare, the pathway tables. One difference, a parsing artefact of the comparison script (the page shows "–" in both versions). | The rewrite of the reading views changed how numbers are presented and not the numbers. It does not prove the numbers are right: no fact-check was part of this pass. |
| Expected relabellings | Find: "no values yet" 3, "no trend yet" 26, "benchmark year reached" 3. Compare: 44 cells show "met" instead of a rate. | These cells changed text on purpose; no value behind them changed. |
| Screens | 13 reading views and 33 submission screens, each at 1440 and 390 px, light and dark; looked at by eye in a sample of each. No sideways scroll in any; no console error at 768 px and wider. | Layout and legibility in Chromium. Dark mode was emulated, not a user's system setting. |
| Teaching deck | `VERIFY=1` build: the 45 figures of the worked example match Eurostat `sdg_11_60` (dataset updated 15 October 2026); every slide looked at. | The example's numbers are Eurostat's, and no mark hides text. The deck shows no system indicator and no pathway value. |
| MkDocs build | passes (one warning that predates this pass: `README.md` conflicts with `index.md`) | The docs site, and with it the app deploy, still builds. |
| `npm run lint` | **cannot run** | The repository has no ESLint configuration, so `next lint` opens an interactive set-up prompt. The lint gate named in `CLAUDE.md` is therefore not met by anyone at present. |

## Verified correct — no action

Later work should not re-touch these without a new reason.

- The scoring itself: categories, thresholds, cap rule, the "n/m" guard.
- The view state in the URL; the load error distinct from an empty database.
- The paste reader's handling of decimal commas, thousands separators, "%",
  status flags in a value cell, heading rows and Eurostat title rows.
- Per-row messages that say what to do; Undo; "Clear the table".
- The signed-out state: fill in first, sign in at the last step.
- The values task's three row results (new year, replacement, same as in the
  database).
- The focus ring, grid keys, cell names, reduced motion, no keyboard trap
  (report D, "Checked and fine").
- Status names Pending review / Published / Rejected / Withdrawn.

## Where findings were deliberately not applied

- **C-7, "Published" → "Approved".** A reader may take "published" for a
  public release. Renaming touches the stored status, the API and the deck;
  it is the steward's call. Not changed.
- **B5 / C-9, a source per benchmark.** Needs a change to the stored format.
  Only the wording and the display were corrected.
- **A-6, the same concept listed more than once with different numbers**
  (for example the mobility system total, 794.7 Mt CO₂e in 2024, next to T1
  transport emissions, 920.0 Mt CO₂e, on different boundaries; 48 "same
  concept" links in all). The page now shows the link by name. Which one a
  reader should prefer is a content decision. The two figures are as
  displayed and were not checked against sources in this pass.
- **A-4, per-cent rates of the first year's value.** The unit rates now lead
  in "In short" and in Overview, and the columns are labelled "of the first
  year's value". Dropping the per-cent columns is a content decision.
- **A-16 / C-15, developer text that comes from the data** (source strings
  with script paths, file names such as `sector_dump.json`, labels that
  repeat the year, the note of the pathway view). They come from
  `indicators.json` and `scripts/indicator-database/build.ts`; changing them
  needs a rebuild of the data and of the workbook, which this pass does not
  do. The pathway note was only moved behind a disclosure.
- **C-31, C-34, the meaning of "provisional", "beta", "advanced" and
  "Cross-cutting".** Not explained on the page, because what they mean for a
  reader is not written down anywhere this pass could cite. Left as they
  are.
- **A-20, the standard years span a break in a series.** Needs a break year
  in the data.
- **A-15, "EC 2040 IA S2/S3/LIFE"** are grouped under "Single pathways" but
  not explained; that needs content.
- **Shared parts of the site**: `ModeSwitcher` (`aria-controls` pointing at
  panels that do not exist, contrast of inactive tabs), `FilterPill`
  (clickable empty pills), `MobileBottomNav` / `useDevice` (seven hydration
  messages on every page below 768 px, D-30), the fixed chrome at 200 % zoom
  (D-20). Outside the module; not touched.
- **D-13, D-22**: chart text of 4–5 px on a phone (needs a responsive chart
  box) and type sizes in px. "Show the values as a table" is the fallback on
  a phone.
- **B-26**, the step of the new-indicator form in the URL; **B-9**, an
  "Other" type of benchmark (needs the stored format); **D-19, D-25**,
  roving tab order in the table and arrow keys in the radio group
  (Ctrl+Delete removes a row by keyboard, and the hint says so); **D-26**,
  the contrast of input borders, which is the house style of every form.
- **B-23**: when the saved source of an indicator is copied into the form,
  the one-line text goes into "Title" and "Who produced the figures" stays
  empty, because splitting the line would be a guess.
- **C-5 note**: no new check for "0.25 typed for 25 %". That would be a new
  judgement about values; only the wording was added.

## Not covered

- Whether any number, benchmark, source or system assignment is correct.
  This was a review of how the module functions and reads, not a fact-check.
- The real Supabase database and the HTTP route against it; real sign-in.
- A real Excel clipboard, Safari, Firefox, real phones, a real screen
  reader, Windows High Contrast, 320 px width and 200 % zoom after the fixes.
- A reviewer withdrawing a published submission, and the failure messages of
  Publish, Reject and Withdraw, were not run in the browser.
- The production build (all checks ran on a development server).
- The Excel workbook. Its tab "How to add an indicator" and its Dashboard
  still use the older names (historic, required, chained); the documentation
  page now maps them.

## Observed, not changed

- In "Show the data", "In the database now" is the built data plus published
  submissions. Values that replace those of a still-pending new indicator
  therefore show as "New year".
- Two of the validators' texts changed for submissions made from now on (see
  above); stored submissions keep the warnings they were accepted with.
- View changes and opening an indicator now add browser history entries; the
  settings panel of Analyse is no longer sticky; the Overview no longer
  forces the single-pathway dots on.
- The scheduled workflow "Daily Media Monitoring" fails daily because the
  repository variable `MEDIA_MONITORING_BASE_URL` is not set. Unrelated to
  this module; recorded again because it is still the case.

## Decisions for the steward

1. Rename the status "Published" to "Approved"? (C-7)
2. Give every benchmark of a new indicator its own source? It needs a change
   to the stored format. (B5, C-9)
3. Where the same concept is listed more than once, which indicator should a
   reader be pointed to first? (A-6)
4. What should the page say that "provisional", "beta", "advanced" and
   "Cross-cutting" mean? (C-31, C-34)
5. Clean the texts that come from the data build, and bring the workbook's
   wording in line with the page? Both need a rebuild of the data and the
   workbook, followed by their own check. (A-16, C-15)
6. Fix the shared parts of the site listed above (hydration messages on
   phones, the tab strip primitive)? They affect every module.
7. Add an ESLint configuration, so that the lint gate can be run?
8. Still open from 16 December: the teaching deck is a PDF under `public/`
   and is therefore reachable without the site login. It contains no
   embargoed data by rule and by check, but the decision whether that is
   acceptable is the steward's.

## Deferred backlog — good ideas deliberately not in this round

- "Correct and resubmit" for a rejected submission (B-1, second half).
- E-mail or in-app notification when a submission is published or rejected.
- Fetch yearly values from Eurostat by dataset code.
- Type-to-search in the indicator drop-down of Analyse.
- A responsive chart box and readable chart text on a phone (D-13).
- A break year per indicator, so that the standard years stop at it (A-20).
- A plain explanation of the EC impact-assessment pathways (A-15).
- A check for values typed as fractions where percentages are meant (C-5).
- The step of the new-indicator form in the URL, so that Back moves one step
  (B-26).

## Addendum, same day: teaching deck v3

After seeing guide v2 the steward asked for two changes to the deck, and
both were made (`build-guide.mjs`, guide v3, 17 slides):

- **The "AI-compiled — pending Secretariat verification" label was taken off
  the slides** (title slide, footer of every slide, last slide). This is the
  steward's explicit decision for this deck; the label stays in the script
  header and in the README next to it. The slide of the module's front page
  is now cropped to the menu, the title and the buttons, so the page's own
  caveat box is no longer in the picture. The page itself is unchanged and
  still carries its orange box.
- **Less text.** One short line per numbered mark and at most one tip per
  slide; the remaining text is set slightly larger.

Kept on the last slide: the source of every figure of the worked example
(Eurostat `sdg_11_60`; Directive 2008/98/EC, Article 11(2)(c) to (e),
consolidated text of 16 October 2025) and the sentence that the example is
an illustration, not an assessment. The 45 figures were verified against
Eurostat again in this build, and every slide was looked at.
