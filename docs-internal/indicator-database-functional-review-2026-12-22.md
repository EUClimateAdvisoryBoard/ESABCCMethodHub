# Indicator Database (M·57) — benchmarks page, edits and deletions with review (22 December 2026)

AI-compiled — pending Secretariat verification.

Scope: requests of the steward after using the module, and a check of the
result. This pass follows
[the review of 21 December](indicator-database-functional-review-2026-12-21.md)
and supersedes nothing in it, except that the view "Check pathway data" is
gone. **It changed no stored indicator value, benchmark or score and no rule
of the scoring.** `indicators.json` and the Excel workbook were not rebuilt.
No database migration is needed.

## What was changed, and why

1. **Benchmarks page** in place of "Check pathway data". All 250 benchmarks of
   81 indicators, in three categories: benchmark points 69, policy targets 44,
   scenario data 137. The coverage table of the old view remains in the Excel
   workbook (sheet *Scenario coverage*).
2. **Pathways and medians per sector** on that page, taken from the Scenarios
   module (M·55), and usable as benchmarks.
3. **Benchmarks from a pasted or uploaded table of scenarios**, in the form for
   a new indicator, the form for a benchmark and the Benchmarks page.
4. **Edit and delete** for indicators and benchmarks. Both are requests that
   change nothing until a reviewer agrees, and both can be undone.
5. **A warning for the wrong direction.** A test indicator falling from 100 to
   about 79 with a benchmark of 23 in 2030 scored "On track". By the rule of
   the 2024 report, a benchmark that is already met scores "On track"; with
   "Higher is better", 79 already exceeds 23. The stored record was not
   seen, so this is inferred from the code. The rule is unchanged. The forms
   now ask for an explanation when the latest value already meets every
   benchmark, and the "In short" box names the direction it used.
6. **Section bar of M·02**: "Eurostat data", "Scenarios", "Indicator data". The
   first page shows only its Eurostat mode; the other two modes are switched
   off, not deleted.
   The links to the submission page for modellers and its review page moved to
   the Scenarios page. Scenarios submitted there are not in the M·55 data, so
   they are not offered as benchmarks.
7. **"Pathway sets" removed**: page, component, data file and export script.
   The three decks it served are identical to those at the repository root
   (compared by git object id). The old address leads to the Scenarios page.
8. **The orange box at the top of the page is gone**, at the steward's request.
   Its text is now the first item of "Caveats & sources".

## What was checked

| Check | Result |
|---|---|
| `check_submissions.ts` (edits, deletions, storage, medians) | 28 of 28 |
| Medians and 5–95 % ranges against `bandStats` of M·55, six sets × six sectors × four years | equal |
| `check_paste.ts` (99 cases, 6 new for scenario tables) | 99 of 99 |
| Browser, with a stubbed login and an in-memory API: benchmarks, scenarios, paste, `.xlsx`, edit, delete, undo, phone width | 21 of 21 |
| Browser, existing suites for adding and reviewing | 32 of 32 and 34 of 34 |
| Colours of the three categories (colour-vision deficiency, contrast, light and dark) | pass |

## What was deliberately not covered

- **The live database.** The API route was type-checked and its storage format
  tested, but no request was sent to the real Supabase table.
- **Boundaries.** The sectors of M·55 follow the EEA export; the seven system
  indicators follow the new system boundaries. The page does not judge whether
  a median and an indicator are comparable. The reviewer has to.
- **The benchmarks themselves.** No value was fact-checked in this pass.
- **Units** are compared as text and never converted.
