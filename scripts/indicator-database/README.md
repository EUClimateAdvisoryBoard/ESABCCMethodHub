# Indicator database build (M·57)

AI-compiled — pending Secretariat verification.

Builds `public/data/indicator-database/indicators.json` (read by the
`/indicator-database` module) and `Indicator_database_v1.xlsx` from:

* `src/lib/policy-gap` seed indicators and the three framework boards;
* `scripts/pathway-screening/deck/rescope/systems_export.json` (written by
  `fig_sectors_rescoped.py`; system series, scenario points, WEM/WAM);
* `scripts/esabcc-indicators/extract.json` via the explicit mapping in
  `report-benchmarks.json` (every exclusion has a reason under `notUsed`);
* the Raw sheet of `EU_pathway_screening_three_sets.xlsx` for scenario coverage.

The workbook is written by `xlsx.ts` (data sheets, Indicator dashboard) and
`dashboard.ts` (Dashboard), then finished by `finish_xlsx.py` (openpyxl),
which copies Derivations and Sources from
`inputs/ESABCC_IndicatorCombined_202607.xlsx`, links agreeing time-series
values to them, writes sheet *Derivation check* and adds the charts.

Excel rules the workbook keeps (LibreOffice is more lenient, so `check_xlsx.py`
alone does not catch breaches):

- No formula feeds a function-returned row (`INDEX(range,r,0)`) into array
  maths; Excel reduces it to one cell. Row statistics live on the hidden sheet
  *Series calc* (one row per Time series row) as plain functions over plain
  ranges, and the dashboards look them up.
- `finish_xlsx.py` ends with `clean_for_excel()`, which removes what triggers
  Excel's "We found a problem with some content" prompt: frozen panes without a
  split, overlapping data validations, internal links written as external
  `#…` targets, stale hyperlink refs after a row insert, and printer DPI
  4294967295.
- The system charts show the inventory, the selected benchmarks and, where
  sheet Projections has them, the WEM and WAM projections (dashed).

```bash
npx tsx scripts/indicator-database/build.ts
python3 scripts/indicator-database/check_xlsx.py   # needs LibreOffice (soffice)
```

The build fails if the default system scores differ from the deck's, or if a
report benchmark's scale factor against the stored series is inconsistent.
`check_xlsx.py` recalculates the Excel calculator for the cases in
`parity_cases.json` and compares it with the TypeScript results.

Scenario medians derive from embargoed Scenario Compass data: keep the outputs
under `public/data/` (behind site auth) and nowhere else.

## The page's paste table

The table that team members paste into on the page reads the clipboard with
`src/lib/indicator-database/paste.ts` (layouts, decimal separators, heading
rows, several series). Its cases are checked by:

```bash
npx tsx scripts/indicator-database/check_paste.ts
```

Run it after any change to `paste.ts`. A cell that cannot be read must come
back as unreadable with its text, never as a number and never dropped.

It also covers `readScenarioTable`, which reads tables of scenarios for benchmarks.

## Changes by the team, formulas and medians

```bash
npx tsx scripts/indicator-database/check_submissions.ts
```

checks that edits and deletions take effect and can be undone, that a
validation mark lapses when the data change, that a project database starts
empty and shares its indicators with the general one, that values calculated
from raw data are right and never pass over a missing value, that every kind of
change fits the table of migration 092, and that the medians offered as
benchmarks are those of the Scenarios module (M·55).

## Teaching guide

[`guide/`](guide/README.md) builds the slide deck "Adding an indicator — step
by step" (`public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`)
from screenshots of the page. PDF files under `public/` are served without the
site login, so the guide must not show embargoed data; the rules are in its
README.
