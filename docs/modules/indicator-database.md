# M·57 Indicator Database — indicators, benchmarks and progress scores

Listed on the `/beta` "Other modules" page next to the
[Scenarios](scenario-pathways.md) module (not in the header, which shows
only M·01–M·08). Route: `/indicator-database`. The same content ships as an Excel
workbook, `Indicator database v1`, downloadable from the module header.

!!! warning "Internal · AI-compiled — pending Secretariat verification"
    The catalogue, the benchmark mapping and the scores are AI-compiled. With
    the default settings the seven system scores reproduce the progress slides
    of the industry-report deck exactly (the build fails otherwise), but no
    separate fact-check pass has yet been run on the benchmarks or the scores.
    The scenario medians and ranges derive from Scenario Compass v2.0 results
    under embargo: they are served only behind the site login and must not be
    copied to external services.

## What each indicator carries

| Field | Where it comes from |
|---|---|
| Description, unit, source, time series | The Policy Gap seed indicator set (`POLICY_GAP_SEED_INDICATORS`, 222 indicators) plus seven system-emission series built from the deck export. |
| Location in the assessment frameworks | The three framework boards (default, beta, advanced v1): system, layer (outcome, lever, enabler…), node and chip. Indicators not placed on a board are assigned a system from their category and marked as such. |
| Benchmarks for 2030, 2040, 2050 | Report benchmarks and policy targets from the Advisory Board progress report figures, the 2040 advice (−90 % / −95 %, opt-in), scenario medians with ranges for the 85–90 % and 90–95 % sets, and the EC impact-assessment scenarios S2, S3 and LIFE. Each benchmark has a kind, a description and a source. |
| WEM/WAM projections | Member States' GHG projections (March 2025, EU-27 sum) for the system series where available; WAM for O1 from the report figure. |

## What the user chooses

* **Benchmarks** — checkboxes grouped by year, with *Defaults*, *All* and *None*.
* **Reference period** — start and end year within the historic series.
* **Extrapolation method** — end points, linear regression or compound growth.
* **Required-change mode** — *chained* (latest value → first benchmark → next)
  or *from the latest value* for every benchmark.

## Outputs

* Charts: levels, index or annual change; reference-period shading; pace line;
  WEM/WAM lines; scenario points; benchmark diamonds coloured by score with
  their ranges.
* Annual historic change in absolute units, percentage points (share
  indicators) and per cent.
* Required annual change towards each benchmark in the same three units, the
  ratio required/historic and the score.
* Scoring as in the Advisory Board's 2024 progress report (Table 1): ratio
  ≤ 1 on track, < 1.5 almost on track, < 2 somewhat off track, ≥ 2
  considerably off track, history moving away from the benchmark = wrong
  direction. A later benchmark cannot score better than the first scored one
  (marked \*).

Per-cent rates use the value at the start of the reference period (the fitted
value under regression) as their base, which is the convention of the deck.
Where that base is below 5 % of the latest value the per-cent rate is shown as
*n/m* (not meaningful); share indicators are read in percentage points.

## Views

| View | Purpose |
|---|---|
| Find an indicator | Searchable catalogue with system filters, sparkline, latest value, historic pace and scores for 2030/2040/2050. |
| Analyse an indicator | All choices above, the chart, the historic and required-change tables, sources, framework locations and a CSV download. |
| See progress by system | Six small charts of the mitigation systems for the main-report progress overview. |
| Compare indicators | A compact scoreboard of the underlying indicators per system for the technical report. |
| Check scenario coverage | Which scenario variables are available for how many pathways in each set — the answer to the disaggregation question. |

## Excel workbook

`public/data/indicator-database/Indicator_database_v1.xlsx` has a *Calculator*
sheet with the same choices (indicator pick list, period, method, mode, a
*Use?* column per benchmark) and live formulas, a static *Scoreboard*, and the
data tabs *Indicators*, *Time series*, *Benchmarks*, *Projections*,
*Framework*, *Scenario points*, *Scenario coverage* and *Scoring*. The
calculator is checked against the TypeScript implementation by a LibreOffice
recalculation (`scripts/indicator-database/check_xlsx.py`, 36 of 36 cases).

## Rebuilding

See [`scripts/indicator-database/README.md`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/tree/main/scripts/indicator-database).
