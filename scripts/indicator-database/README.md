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
