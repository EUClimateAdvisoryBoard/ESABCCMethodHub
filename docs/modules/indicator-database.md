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
| Add or update data | The team adds indicators, yearly values and benchmarks in the browser by pasting from Excel into a table — no code (below). |

## Adding data from the page (team submissions)

The **Add or update data** view lets any signed-in team member change the
database without code. The **+ Add an indicator** button at the top of the
module opens it directly. There are four tasks:

| Task | How it works |
|---|---|
| Add a new indicator | Five steps, data first: paste your data → describe it → benchmarks (optional) → source → check and submit. Similar existing names are flagged. The last step lists what is still missing, and each line leads to its step. |
| Add or update yearly values | Pick the indicator and paste into the same table. Each row shows the stored value and what the row does: a new year, a replacement, or the same as stored and therefore left out. Give the source, submit. |
| Add a benchmark | A 2030/2040/2050 value with its kind, a short label and description, and its source. |
| Submissions and review | Everything submitted, filterable by status. Reviewers (admin role) publish or reject with a note; authors withdraw their own pending changes. |

A slide deck for teaching colleagues, made of screenshots of the page with a
worked example, is linked from the view ("Step-by-step guide with
screenshots (PDF)"): `public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`.
It is rebuilt from the page itself by
`scripts/indicator-database/guide/build-guide.mjs`. PDF files are served
without the site login, so the guide contains no embargoed data: only the
add-data screens and a worked example from public Eurostat figures.

### The paste table

Values are entered in a spreadsheet-style table
(`src/components/indicator-database/DataGrid.tsx`). Copy the cells in Excel,
click the table and press Ctrl+V, or use the **Paste from Excel** button. The
clipboard is read by `src/lib/indicator-database/paste.ts`:

- **Layouts.** Years down with values beside them, years across with values
  below (as in most Eurostat tables), the values alone (the page then asks
  for the first year), or a whole table with several series (the page asks
  which series is meant; one indicator holds one series). A heading row is
  recognised and reported, not stored.
- **Numbers.** Decimal commas, thousands separators, % and currency signs
  and Eurostat status flags are understood. Where a block can be read both
  ways (is "1,234" a thousand or a decimal?), the page says which reading it
  chose and offers the other one with one click.
- **Nothing is guessed or dropped.** A cell that cannot be read stays in the
  table, marked red with its text, and blocks the submission until it is
  corrected or removed. Empty cells and ":" are skipped and counted.
- **The page says what it did** in a box under the table ("What the page did
  with your paste"), and each row carries a status in the Check column.
- Rows can also be typed (Tab and Enter move between cells). **Undo** takes
  a paste or an edit back; the table can be sorted by year and cleared.

The benchmark table of a new indicator takes a pasted block in the same way
(year, value, label, description).

Everything can be filled in without being signed in; only the last step
asks for the sign-in, and the draft is kept in the browser meanwhile. If
submissions cannot be stored (database not configured or not reachable), the
view says so before anything is typed.

The design follows patterns from data-entry platforms reviewed for this
module (Our World in Data, Wikidata, DHIS2, OpenStreetMap, Eurostat
validation, Flatfile/OneSchema importers, GOV.UK form patterns):

- **Every submission is one change set** with a one-line reason and a
  structured source: who produced the figures, title, link, where in the
  source (table, page, article, CELEX) and the date consulted.
- **Errors block, warnings explain.** Errors (not a number, duplicate year,
  missing source) must be fixed. Warnings — a change of more than 50 % from
  one year to the next, a share outside 0–100, replacing a stored value, a
  similar indicator name, a benchmark not after the latest value — can be
  accepted with an explanation, which the reviewer sees.
- **Nothing is blanked or deleted silently.** Pasted cells that cannot be
  read stay in the table, marked red; empty and “n/a” cells are counted.
  Submissions are append-only: pending → published or rejected, or
  withdrawn; replaced values stay in the history.
- **Pending changes show at once**, marked “Pending review”, and can be
  hidden with one switch. Published changes are part of every view and
  score. Each indicator page lists its team changes.
- Drafts save automatically in the browser.

Storage: table `idb_submissions` (migration
`supabase/migrations/092_indicator_database_submissions.sql`), read and
written only through `/api/indicator-database/submissions` with the service
role (no RLS read policy, because the rows sit next to embargoed pathway
data). The same validators run in the page and in the API
(`src/lib/indicator-database/submissions.ts`). The Excel workbook and
`indicators.json` hold the built data only; publishing a submission does not
change them. A later rebuild can fold published submissions into the build.

## Excel workbook — the master file

`public/data/indicator-database/Indicator_database_v1.xlsx` is a standalone
master workbook: it does not read from or write to the MethodHub. It holds
the built data only; team submissions made on the page are not in it. Sheets, in order:

| Sheet | What it is |
|---|---|
| **Dashboard** | Settings at the top: reference period, method (end points, linear regression, compound growth), chained or from latest value, benchmark set (default, policy targets and report benchmarks, pathway medians 85–90 % / 90–95 %, EC 2040 IA S2/S3/LIFE, 2040 advice), which milestone years to score, pace in % or unit per year. Below that, a summary per system with six small system-emission charts, then every indicator, grouped by system, scored live with colours and a link to its derivation. |
| **Indicator dashboard** | One indicator in detail: pick it from the list; chart, historic change, every benchmark with a Yes/No switch, required change and score. Its settings follow the Dashboard unless typed over. |
| **How to add an indicator** | Step-by-step instructions with links. |
| **Derivations**, **Sources** | Taken from the combined background workbook (July 2026): how each 2024-report indicator is calculated from its source data, as live formulas, and the source query behind every input. |
| **Derivation check** | Years where the database and the derivation differ by more than 0.5 % (kept unlinked for the fact-check). |
| Indicators, Time series, Benchmarks, Projections, Framework | The data. Grey headers are formulas; red cells flag an unknown or duplicate ID. |
| Scenario points, Scenario coverage, Scoring, About | Embargoed pathway values, scenario coverage, the categories, method and sources. |

Time-series values that agree with their derivation are linked to it
(1,053 of 1,097), so editing an input on Derivations flows through to both
dashboards. The 41 that differ keep the database value and are listed on
*Derivation check*.

An indicator typed on sheet *Indicators* appears at the end of its system's
block on the Dashboard (each block keeps ten spare rows; a red warning shows
when a block is full). Benchmarks are ranked by year with formulas, so row
order on sheet *Benchmarks* does not matter.

Both dashboards are checked against the TypeScript implementation by a
LibreOffice recalculation (`scripts/indicator-database/check_xlsx.py`).

## Rebuilding

See [`scripts/indicator-database/README.md`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/tree/main/scripts/indicator-database).
