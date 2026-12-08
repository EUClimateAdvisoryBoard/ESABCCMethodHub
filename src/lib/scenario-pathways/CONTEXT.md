# Scenario pathways for the industry report (Chapter I): working context

> AI-compiled — pending Secretariat verification. Written on 8 December 2026 at the end of a long working session
> (branch `claude/admiring-volta-i4979t`, 121 commits since 24 November 2026), so that the work can be picked up
> again without the conversation. It points to the files that hold the evidence; it adds no new numbers.

This file sits next to the code of the **Scenarios** module (M·55, route `/scenario-pathways`,
[`model.ts`](model.ts), docs page [`docs/modules/scenario-pathways.md`](../../../docs/modules/scenario-pathways.md)).
The module itself is not changed by this work. The work lives in the offline pipeline
[`scripts/pathway-screening/`](../../../scripts/pathway-screening/), which feeds the decks and the chapter workbook.

## 1. What the work is for

The Secretariat needs a defensible set of published EU27 pathways for Chapter I (industry) of the industry
report, used in two ways: to show what the sectors look like in pathways compatible with the 2040 advice, and to
compare those pathways with the inventory, the Member States' projections and the historical trend. The work
went through four stages:

1. **Screening** (24–26 Nov): the three-set screening of the 2023 advice re-implemented and extended to 2,161
   pathways from every source found.
2. **Industry analysis** (26 Nov – 2 Dec): decomposition, chapter-1 indicators, Table 3 (needs per clean
   technology), the industry figure (v2) and its variants.
3. **Meeting and Board decks** (2–8 Dec): the decisions on which set to use (85–90 % / 90–95 %, the 10 %
   tolerance, model diversity, depth of use).
4. **Sectors on the new system boundaries** (8 Dec): the six policy-gap sectors re-scoped relative to PGR 1.0,
   removals as a separate category, two fact-check passes and two correction passes.

## 2. Where everything is

| What | File |
|---|---|
| Screening (re-implementation of the workbook rules) | [`screen_three_sets.py`](../../../scripts/pathway-screening/screen_three_sets.py), result [`screen-result-2026-11-24.csv`](../../../scripts/pathway-screening/screen-result-2026-11-24.csv), exceptions [`pathway-screening-overrides.json`](../../../scripts/pathway-screening/pathway-screening-overrides.json), added sources [`additions/`](../../../scripts/pathway-screening/additions/); how-to in [`README.md`](../../../scripts/pathway-screening/README.md) |
| Chapter-1 industry indicators and Table 3 | [`chapter1-industry/`](../../../scripts/pathway-screening/chapter1-industry/) (README, workbook, Word outputs in `table3/`) |
| Industry figure, decomposition, meeting and Board decks | [`deck/`](../../../scripts/pathway-screening/deck/) (README; `fig_industry_v2.py`, `build_meeting_deck.py`, `build_board_slides.py`) |
| Sector deck on the new boundaries | [`deck/rescope/`](../../../scripts/pathway-screening/deck/rescope/) → `Sectors_new_boundaries.html` / `.pdf` at the repository root |
| QA ledger for this work | `docs-internal/pathway-screening-source-refresh-2026-11-24.md`, `…-11-25.md`, `industry-decomposition-*-2026-11-2*.md`, `chapter1-table3-needs-factcheck-2026-11-30.md`, `sectors-new-boundaries-factcheck-2026-12-08.md`, `sectors-new-boundaries-nonremind-factcheck-2026-12-08.md` |
| Decks at the repository root | `Meeting_scenario_basis.html/.pdf` (meeting, 56 slides), `Board_two_sets.html/.pdf`, `Three_pathway_sets_EU_2040_2050.pdf`, `settings3.html` (shared slide template), `Sectors_new_boundaries.html/.pdf` |

## 3. The pathway sets (as of 8 December 2026)

From `screen-result-2026-11-24.csv` (key column `ID`; flags `in_ecl`, `in_ecl_plus10`, `in_esabcc2040`):

- **85–90 % cut in 2040, 10 % tolerance included: 14 pathways.** Flagged (pass only with the tolerance):
  718, 862, 1257, 1321, 1322, 1325, 1327, 2421 (EC IA S2). Not flagged: 779, 1266, 1275, 2000 (Agora), 2400
  (CETO 2024), 3162 (Rodrigues reference run).
- **90–95 %: 9 pathways** (767, 771, 772, 775, 776, 780, 1260, 1268, 2423 EC IA LIFE). EC IA S3 (2422) passes
  only with the tolerance (capture 452 Mt against 425 Mt) and is shown flagged in this group, making 10.
- REMIND family: 17 of the 24; non-REMIND: EC IA S2/S3/LIFE (PRIMES), POTEnCIA CETO 2024 and 4.2 CETO 2025,
  JRC-EU-TIMES POLIZERO CLI, Agora.
- Rodrigues et al. 2026: only the reference run is screened (override `source_representative`); deleting the
  override screens all 337 runs.

**Search for further pathways (8 Dec, research pass, not fact-checked beyond the screening file):** of 1,016
non-REMIND, non-AIM pathways only six pass, all already in the sets. Nearest with EU27 sector data: POLES 2.4
GECO-2025 NDC-LTS (ID 397), POLES 2.4 ELEVATE-SSP2-1150F (1156), UBA EUTarget (2011), POLES-JRC GECO-2022 (4082).
No AIM pathway passes (302 screened; best 2040 cut 82.5 %); no AIM model reports the EU27 as a region. Three
further single-limit failures not checked for sector data: IDs 294, 2012, 2050. TYNDP 2026 draft, Boitier et al.
2023, CIRCOMOD and the ECEMF final runs are CO₂ only or lack sectors.

## 4. Sector deck on the new system boundaries: method

Rebuild (from `scripts/pathway-screening/deck/rescope/`; `raw/` extract scripts need the downloaded sources in the
session scratchpad and are only needed to change raw values):

```bash
python3 -I build_components.py && python3 -I build_nonremind.py && python3 -I fig_sectors_rescoped.py && python3 -I build_rescope_deck.py
```

The module docstrings of `fig_sectors_rescoped.py` and `build_nonremind.py` state every recipe. In short:

- **Boundaries relative to PGR 1.0:** supply gross of BECCS; industry gross of the carbon stored in industry, plus
  waste (CRF 5); buildings and mobility unchanged; agrifood + net CO₂ of cropland and grassland (CRF 4.B, 4.C) +
  agriculture/fisheries energy (CRF 1.A.4.c); ecosystems − CRF 4.B/4.C CO₂; **removals a separate category**
  (BECCS, DACCS, CCS on synthetic fuels, as reported, not harmonised).
- **Harmonisation:** ratio to the inventory in the pathway's base year (2020; EC IA 2015; Agora 2018);
  ecosystems by offset (EC IA anchored in 2020).
- **Approximations:** for REMIND, cropland/grassland held at the 2020 level (46 Mt) and agriculture energy follows
  the pathway's buildings CO₂. The EC IA reports both terms and uses its own series.
- **Charts:** dots per pathway in a band per year (2030, 2040, 2050 only), median per set, the inventory trend
  (linear regression 2005–2024 on the new boundary, as in `fig_industry_v2.py`) and WEM/WAM (Member States'
  projections harmonised to the 2024 inventory). WEM/WAM appear only for supply, buildings and mobility, because
  the projection series held have no CRF 5, 1.A.4.c or 4.B/4.C detail.
- Outputs: `values.json` (per pathway and year), `stats.json` (ranges, medians, constants quoted on slides),
  `components.json`, `nonremind.json`; every non-REMIND value with its cell locator in `raw/sectors_nonremind.csv`.

## 5. Open decisions for the Secretariat

From the two fact-checks (full text and numbers there):

- First pass (`sectors-new-boundaries-factcheck-2026-12-08.md`): **D3** which stored carbon counts as a removal
  (incl. CCU in 3162); **D4** use REMIND 3.2's own removal total (4–8 Mt more in 2050); **D5** scale removals with
  sector factors; **D6** agrifood assumptions (CRF 3 CO₂ about 10 Mt, non-CO₂ of 4.B/4.C about 8 Mt); **D8**
  energy-related waste CO₂ in REMIND-EU; **D9** upstream industry harmonisation gap (up to 4 Mt; `charts.py` of
  the original export is not in the repository).
- Second pass (`sectors-new-boundaries-nonremind-factcheck-2026-12-08.md`): **D1** reported cropland/grassland for
  the EC IA — *applied in the correction pass; reversible with `SOILS_REPORTED = False`*; **D2** EC ecosystems
  anchor (Fig 95 vs Fig 5 differ by 14–37 Mt); **D3** carbon in materials/products; **D4** EC industry non-CO₂
  (about 3 Mt in 2050) and fugitive CO₂ (19–20 Mt other non-energy CO₂ in no sector); **D5** whether POTEnCIA 4.2
  (offset −70 Mt) and Agora (assumed sink) set the lower end of the ecosystems range; **D6** keep POLIZERO with
  unverified boundaries; **D7** wording.
- Also open: show POLES GECO-2025 as a labelled near-pass in the charts, or keep it in the backup only.

## 6. Known loose ends

- `settings3.html` still contains "Board's own REMIND runs" wording; its PDF was not regenerated after the asterisk fix.
- `deck/Sector_values_by_scenario.xlsx` is not updated to the new boundaries; the Board deck minis are the older version.
- Annual WEM/WAM by CRF category (needed to put WEM/WAM on the new industry, agrifood and ecosystems boundaries)
  could not be fetched (EEA projections download answered 503); the EEA GHG projections dataset is the place to
  get them.
- ACER 2025 and SteelOrbis 2026 links in the chapter text are unverified.

## 7. Lessons that save time next round

- **Fact-checks find meaning errors, not arithmetic errors.** Both passes reproduced every number; every WRONG
  finding was about what a row contains (a double subtraction of stored carbon; cropland reported in a figure we
  already used). Ask "what is in this row?" before "is the sum right?".
- **Read every figure of a source, not only the total.** EC IA Fig 95 printed the land categories next to the
  LULUCF total that was extracted.
- **Network:** Eurostat API and EEA are reachable; IIASA databases via `pyam` (needs plain `python3`, not `-I`);
  EUR-Lex via Cellar (see the root `CLAUDE.md`). Downloaded files go to their own directory in the scratchpad.
- **Agents and cost:** sub-agents hit the 5-hour usage limit once; resume them with a message instead of starting
  new ones. Give a fact-check agent a write-set of one dated `docs-internal/` file and no commit rights.
- **Deck tooling:** decks are self-contained HTML built in Python on the head/tail of `settings3.html`; check
  overflow with [`deck/shoot.js`](../../../scripts/pathway-screening/deck/shoot.js) (`DSF=1 node shoot.js <html> <outdir>`; it prints
  `overflow: [...]`) and print
  PDFs with [`deck/print_deck_pdf.js`](../../../scripts/pathway-screening/deck/print_deck_pdf.js), then merge with
  pypdf. Charts use the Selawik font via `deck/segoe.py`.
