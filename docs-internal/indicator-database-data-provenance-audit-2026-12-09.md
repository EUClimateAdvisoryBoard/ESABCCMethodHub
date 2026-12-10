# Indicator database (M·57) — data-provenance audit, 2026-12-09

AI-compiled — pending Secretariat verification. This note records where every
number in `public/data/indicator-database/` comes from and what was checked.
It is not a fact-check; a separate fact-check pass must follow before the
benchmarks or scores are cited.

## Sources

1. Policy Gap seed indicators (`POLICY_GAP_SEED_INDICATORS`): 222 indicators,
   descriptions, units, sources and series taken over unchanged.
2. Framework boards (default, beta, advanced v1): 121 indicators placed by
   board node; the remainder assigned a system from their category and marked
   `systemBasis: 'category'`.
3. `scripts/pathway-screening/deck/rescope/systems_export.json`, written by
   `fig_sectors_rescoped.py` (re-run left the deck PNGs and statistics
   unchanged): seven system series, scenario points for the 85–90 % and
   90–95 % sets, EC IA S2/S3/LIFE, WEM/WAM (March 2025 MS projections).
4. `scripts/esabcc-indicators/extract.json` (figure data of the Advisory Board
   progress report) through the explicit mapping `report-benchmarks.json`.
5. Raw sheet of `EU_pathway_screening_three_sets.xlsx` for scenario coverage.

## Checks run

| Check | Result |
|---|---|
| Default system scores vs the deck's `_score` | Identical for all seven systems; the build throws on any difference. |
| Report benchmark scale factor (stored series ÷ extracted figure values, ≥ 3 points, spread ≤ 0.5 %) | Consistent for all 37 mapped indicators (×1 or ×100 for shares). |
| Excel calculator vs TypeScript (`check_xlsx.py`, LibreOffice recalculation) | 36 of 36 cases match (12 indicators × 3 settings), including per-cent rates. |
| Duplicate targets within 1 % of a report benchmark | Dropped from the stored list. |

## Decisions recorded

* Per-cent rates use the start of the reference period as base (deck
  convention); shown as n/m where the base is below 5 % of the latest value.
* The 2040 advice values (−90 %, −95 %; 1990 level derived as the 2030 line /
  0.45) are opt-in except for O1, so the default chain does not mix sources.

## Excluded, with reasons (see `notUsed` in `report-benchmarks.json`)

Fig 10 (2050 value above 2030 — flagged for the fact-check), Fig 11 (2040
zeros), Fig 19 (kt unit mismatch), Fig 40 (2050 artefact 329.8), Fig 44 (copy
artefacts), Fig 48 (sub-sector only), and the further entries listed there.

## Not covered by this pass

* No benchmark value was re-read against the report PDF; the check is internal
  consistency between the figure extract and the stored series only.
* Progress scores for the 222 seed indicators are not fact-checked.
* Framework placements were not reviewed by the sector leads.
* Scenario coverage counts only the screening variables already pulled; finer
  disaggregation needs new pulls from the Scenario Compass data.
