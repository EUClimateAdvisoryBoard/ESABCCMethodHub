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

## Words the page uses

The page uses one word for one thing in every view. The code and the Excel
workbook keep their older names; this table maps them.

| On the page | Meaning | Older name (code, workbook) |
|---|---|---|
| Yearly values | The numbers of an indicator, one per year. | time series, series |
| Change so far (per year) | How fast the indicator has moved over the years chosen. | historic pace, historic rate |
| Change needed (per year) | How fast it must move from now on to reach a benchmark. | required pace, required rate |
| Ratio | Change needed ÷ change so far. | ratio required/historic |
| Score | The label that follows from the ratio (on track … wrong direction). | category |
| Benchmark | A value for a later year that the indicator is compared with. | benchmark, target |
| Type of benchmark | Policy target (law or strategy), benchmark from the 2024 report, 2040 advice scenario, industry estimate, median of a pathway set, single pathway, benchmark point (any other source). | kind |
| Category of benchmark | The three groups on the *Benchmarks* page. Benchmark points: report benchmarks, industry estimates and other single values. Policy targets. Scenario data: medians, single pathways and the 2040 advice scenarios. | `CATEGORY_OF` in `types.ts` |
| Pre-selected benchmark | A benchmark that is ticked when the indicator is opened, and used for the scores in the lists. | default |
| Pathway set | A group of modelled EU pathways that reach net zero by 2050 (the 85–90 % set and the 90–95 % set, named after their cut in 2040 against 1990). Its benchmark is the median of its pathways. | scenario set |
| Projections (WEM/WAM) | The Member States' own greenhouse gas projections: with existing measures, with additional measures. | WEM/WAM |
| Measured in % | An indicator whose values are percentages on the 0–100 scale (25 % is typed as 25). Changes are also shown in percentage points (pp). | share, `isShare` |
| In the database | Built data plus published submissions. | stored |

## What the user chooses

* **Benchmarks** — checkboxes grouped by year, with *Reset selection*,
  *Select all* and *Select none*. Single pathways sit behind a disclosure.
* **Years used for the change so far** — first and last year within the
  yearly values (standard: 2005, or the first year with a value, to the
  latest year).
* Under **More options**: how the change so far is calculated (straight line
  from the first to the last year, trend line through all years, or constant
  percentage change each year) and how the change needed is calculated (step
  by step: latest value → first benchmark → next benchmark, or always from
  the latest value). When a setting differs from the standard, the page says
  so in a banner with a one-click reset.

## Outputs

* **In short** — a box at the top of the Analyse view that says in plain
  sentences what the change so far is, what change is needed to reach the
  earliest selected benchmark, the score, and where the change so far leads
  if it continues. It is built from the same numbers as the tables below it
  and carries the same caveat (an aid to judgement, not a finding).
* Charts: values, index or change per year; shading of the years used; the
  change so far continued as a dashed line; benchmark diamonds coloured by
  score with the range of the pathway set. Projections (WEM/WAM) and single
  pathways are switched off at first and can be ticked. A line that would
  leave the chart stops at its edge with an arrow.
* Change so far per year in the unit of the indicator, in percentage points
  (indicators measured in %) and in per cent.
* Change needed per year towards each benchmark in the same three units, the
  ratio and the score.
* Scoring as in the Advisory Board's 2024 progress report (Table 1): ratio
  ≤ 1 on track, < 1.5 almost on track, < 2 somewhat off track, ≥ 2
  considerably off track, history moving away from the benchmark = wrong
  direction. A later benchmark cannot score better than the first scored one:
  its score is lowered to that of the first (marked \*). Every score chip
  carries a mark as well as a colour (✓ ≈ ! !! ✕), so that it can be read
  without colour.

Per-cent rates use the value at the start of the reference period (the fitted
value under regression) as their base, which is the convention of the deck.
Where that base is below 5 % of the latest value the per-cent rate is shown as
*n/m* (not meaningful); share indicators are read in percentage points.

## Views

| View | Purpose |
|---|---|
| Find an indicator | Searchable catalogue with system filters, trend line, latest value, change so far and scores for 2030/2040/2050. The search finds all words in any order ("transport emissions"), the table sorts by name, latest value or score, and on a phone each indicator is a card. Clicking a name opens it under *Analyse*; *Back to the list* and the browser's Back button return to the same place in the list. |
| Analyse an indicator | The *In short* box, all choices above, the chart, the tables of the change so far and the change needed, sources, framework locations and a CSV download. If no trend can be calculated (one value, years the wrong way round), the page says why instead of showing nothing. |
| See progress by system | Six small charts of the mitigation systems for the main-report progress overview. |
| Compare indicators | A compact scoreboard of the underlying indicators per system for the technical report: the change needed per year with the score, or "met" where the benchmark is already met. |
| Benchmarks | Every benchmark in the database, by category, with a chart per indicator; each can be edited or deleted. Under *Scenario data* also the pathways themselves and the median of a set, per sector (below). |
| Add or update data | The team adds indicators, yearly values and benchmarks in the browser by pasting from Excel into a table — no code (below). |

## Adding data from the page (team submissions)

The **Add or update data** view lets any signed-in team member change the
database without code. The **+ Add a new indicator** button at the top of the
module opens the first task directly; **Add values or a benchmark** opens the
view. These are the tasks:

| Task | How it works |
|---|---|
| Add a new indicator | Five steps, data first: paste the values → describe the indicator → add benchmarks (optional) → give the source → check and submit. A name that exists exactly is refused with a link to the existing indicator; similar names are flagged. Errors appear under their field once a step is left, the row of steps shows how many points are missing in each, and the last step lists them grouped by step. |
| Add or update yearly values | Pick the indicator and paste into the same table. Each row shows the value in the database now and what the row does: a new year, a replacement, or the same as in the database and therefore not submitted. Give the source, submit. |
| Add a benchmark | One or several values for 2030, 2040, 2050 or another year, each with its type, a short label and a description, and one source for all. Type them, paste rows from Excel, or take them from a scenario. |
| Edit an indicator | From the indicator's page: its name, unit, direction, description and yearly values. The form shows "now → new" before it is sent. |
| Edit a benchmark | From the *Benchmarks* page. |
| Delete an indicator or a benchmark | From the same places, with a reason. |
| Submissions and review | Everything submitted, filterable by status. Reviewers (admin role) open the source, choose *Show the data* to see the submitted numbers next to what is in the database now, and publish or reject with a note; authors withdraw their own pending submissions (the page asks first). There is no e-mail: the view's home shows a notice when a submission was rejected. |

A slide deck for teaching colleagues, made of screenshots of the page with a
worked example, is linked from the view ("Step-by-step guide with
screenshots (PDF)"): `public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`.
It is rebuilt from the page itself by
`scripts/indicator-database/guide/build-guide.mjs`. PDF files are served
without the site login, so the guide contains no embargoed data: only the
add-data screens and a worked example from public Eurostat figures.

### Edits and deletions go to review first

A new indicator, value or benchmark shows at once as "Pending review". A
request to **edit or delete** what is already there does not: the record
stays as it is, with the mark "Edit pending review" or "Deletion pending
review", until a reviewer agrees.

- A reviewer sees "now → new" for an edit, and what would go for a deletion.
- A published edit or deletion can be undone: *Withdraw* in the list of
  submissions brings the old record back. Nothing is erased from the table of
  submissions, and `indicators.json` and the Excel workbook do not change.
- An edit stores only what changes. A changed number needs a source; a new
  wording or direction and a deletion need only a reason.
- When the value or year of a median changes, its range and its number of
  pathways are dropped, because they described the old value.
- One open request per record at a time. A record that is itself still
  pending review cannot be edited: its author withdraws it instead.

The requests need no change to the database table. They are stored under the
kinds `indicator` and `benchmark` with `op` in the payload (`toStored` and
`fromStored` in `submissions.ts`).

### Benchmarks from a scenario

The *Benchmarks* page (category *Scenario data*) and both forms that add
benchmarks offer the same chooser (`ScenarioSource.tsx`):

- **From the Scenarios page (M·55).** Choose a sector, a variable and a
  scenario set. The chart shows every pathway and the median; the table gives
  the median, its 5–95 % range and each pathway for 2030, 2040 and 2050. The
  sets are the six standard settings of M·55, plus all pathways without
  screening. Screening, the rule that a pathway must report every year, and
  the calculation of the median are those of M·55;
  `scripts/indicator-database/check_submissions.ts` compares the two for every
  set and sector.
- **From Excel or a file.** Paste a table or upload `.xlsx`, `.csv` or
  `.tsv`: one scenario per row with the years across (also with the columns
  Model, Scenario, Region, Variable, Unit), or years down. The file is read in
  the browser and not stored. Rows of different variables, regions or units
  are kept apart, so that no median mixes them.

The median or one pathway then goes into the benchmark table, where every cell
can still be changed. Nothing is converted: the page warns when the unit
differs from that of the indicator. The sectors of M·55 follow the boundaries
of the EEA export, and the seven system indicators follow the new system
boundaries, so a median from one is not automatically comparable with the
other. Benchmarks taken from Scenario Compass pathways say in their
description that the data are under embargo.

### The paste table

Values are entered in a spreadsheet-style table
(`src/components/indicator-database/DataGrid.tsx`). Copy the cells in Excel,
click the table and press Ctrl+V, or use the **Paste from Excel** button. The
clipboard is read by `src/lib/indicator-database/paste.ts`:

- **Layouts.** Years down with values beside them, years across with values
  below (as in most Eurostat tables), the values alone (the page then asks
  for the first year), or a whole table with several rows of values (the page
  asks which one is meant; one indicator holds one value per year). A heading
  row is recognised and reported, not kept. Columns or rows that hold only
  status flags, as in Eurostat exports, are left out and reported. Quarterly
  or monthly data are refused with the reason.
- **Numbers.** Decimal commas, thousands separators, % and currency signs
  and Eurostat status flags are understood. Where a block can be read both
  ways (is "1,234" a thousand or a decimal?), the page says which reading it
  chose and offers the other one with one click.
- **Nothing is guessed or dropped.** A cell that cannot be read stays in the
  table, marked red with its text, and blocks the submission until it is
  corrected or removed. This holds for the year as well: a row whose year
  cannot be read ("3020", "2017/18") stays in place with the rows after it.
  Empty cells and ":" are skipped and named with their year.
- **The page says what it did** in a box under the table ("What the page did
  with your paste"), and each row carries a status in the Result column.
  The same counts appear in the message after the paste, under the table and
  on the last step.
- Rows can also be typed (Tab and Enter move between cells). **Undo** takes
  a paste or an edit back; the table can be sorted by year and cleared.

The benchmark table of a new indicator takes a pasted block in the order of
its visible columns (year, value, short label, type of benchmark,
description); the older four-column order still works.

Everything can be filled in without being signed in; only the last step
asks for the sign-in, and the draft is kept in the browser meanwhile. A
draft belongs to one indicator: opening the form for another indicator asks
whether to continue the draft or discard it, and never shows it under the
other name. If submissions cannot be saved (database not configured or not
reachable), the view says so before anything is typed. Error messages say
what to do in plain words; the technical cause is behind "Details for the
administrator".

The design follows patterns from data-entry platforms reviewed for this
module (Our World in Data, Wikidata, DHIS2, OpenStreetMap, Eurostat
validation, Flatfile/OneSchema importers, GOV.UK form patterns):

- **Every submission is one change set** with a one-line reason and a
  structured source: who produced the figures, title, link, where in the
  source (table, page, article, CELEX) and the date consulted.
- **Errors block, warnings explain.** Errors (not a number, duplicate year,
  missing source, a name that exists already) must be fixed. Warnings — a
  change of more than 50 % from one year to the next, values outside 0–100
  for an indicator measured in %, replacing a value in the database, a
  similar indicator name, a benchmark not after the latest value, a benchmark
  that the latest value already meets (often the wrong direction) — can be
  accepted with an explanation, which the reviewer sees. Each warning is
  raised once and names the years it is about, so one explanation is enough;
  the rows concerned are marked in the table.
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
(`src/lib/indicator-database/submissions.ts`). A new indicator is submitted
with one source, that of its yearly values; a benchmark from another source
names it in its own description, and the page says so rather than showing
the values' source as the benchmark's. The Excel workbook and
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
