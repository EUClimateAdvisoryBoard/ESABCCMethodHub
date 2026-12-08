# Sectors on the new system boundaries: fact-check of the deck, 8 Dec 2026

> AI-compiled — pending Secretariat verification. This pass changes no stored value and edits no existing file. It
> produces decisions for the owner (Sebastian Franz, Secretariat). Corrections belong in a separate, explicit correction
> pass.

## Scope and method

**Object.** `Sectors_new_boundaries.html` (16 slides) and the files that build it:
`scripts/pathway-screening/deck/rescope/` (`build_components.py`, `fig_sectors_rescoped.py`, `build_rescope_deck.py`,
`components.json`, `values.json`, `stats.json`, `inventory_extra.json`, `raw/*.json`, `png/*.png`) and the files they
read (`../sector_dump.json`, `../new_sector.json`, `../remind_gross.json`, `../ind_detail.json`).

**Method.** The pass was independent of the build scripts. Every number was recomputed with separate code from the
stored JSON and, one level further down, from the primary sources:

| Source | How it was read | Size |
|---|---|---|
| Schreyer et al. 2025, `AllScenarioData.mif` | local file, EU27 rows of the five scenarios | 4,209 variables per scenario |
| Schreyer et al. 2024, `ScenarioData.mif` | local file, EU27 rows of the three scenarios | 821 variables per scenario |
| ESABCC 2023, REMIND 3.2 | **fresh pull** from the IIASA database `eu-climate-advisory-board` (pyam `read_iiasa`), seven runs, region EU27 | 346 variables per run |
| ECEMF, REMIND 2.1 (ID 862) | local csv (long format), EU27 | 320 variables |
| Rodrigues et al. 2026 | the 366-variable subset pickled from the published `data.rds` | 366 variables |
| EU inventory | **fresh pull** from the Eurostat dissemination API, `env_air_gge`, `geo=EU27_2020`, `unit=MIO_T`, `airpol=GHG` and `CO2`, all `src_crf`, `sinceTimePeriod=2005` (dataset updated 2 June 2026) | 20 years |
| Set membership | `scripts/pathway-screening/screen-result-2026-11-24.csv`; window bounds from sheet `Limits` of `EU_pathway_screening_three_sets.xlsx` | 2,161 rows |

Charts were checked by reading pixel positions of the dots against a y axis calibrated on the grid lines.

**Verdict bands.** CONFIRMED (deviation ≤ 2 %), REVISION (2–5 %), WRONG (> 5 %), NO SOURCE YEAR, NOT CHECKABLE. For prose
claims without a number the bands are used as follows: CONFIRMED means supported by the evidence; REVISION means right
in substance but the wording or label needs a change; WRONG means contradicted by the evidence.

**Network.** Both remote sources were reachable. The first Eurostat request timed out after 60 seconds (not a policy
denial); the repeat returned 200 with a full payload. No proxy denial occurred.

## Result in one paragraph

The arithmetic of the deck is clean: all 357 chart values, all printed ranges and all 493 backup-table cells reproduce
from the stored components, and all 396 stored component values reproduce from the primary sources with no mismatch. The
errors are one level above the arithmetic, in what the components are taken to mean. One derivation is contradicted by
its own source file (REMIND 2.1). Two pathways are shown as "not reported" for mobility and ecosystems although the
source reports them, which changes a printed range. In three places the amount added back to industry is not the amount
shown under removals. The agrifood approximation rests on an assumption that the historical record does not support.

**Count per verdict band (35 checked items: 15 findings, 20 verified items):** CONFIRMED 19 · REVISION 8 · WRONG 3 ·
NOT CHECKABLE 5 · NO SOURCE YEAR 0. The three WRONG items are F-1, F-2 and F-3. The five NOT CHECKABLE items are F-8,
F-13, F-14, F-15 and V-20.

## Findings

Ordered by severity. "Slide" refers to `Sectors_new_boundaries.html`; line numbers refer to the files in
`scripts/pathway-screening/deck/rescope/` unless a path is given.

| ID | Where | Current text or value | What was found | Verdict | Proposed fix | Source and locator |
|---|---|---|---|---|---|---|
| F-1 | Slides 6, 8, 13, 14; `values.json` → `1322`, `1325` → `mobility_*`, `eco_*` = null; `build_rescope_deck.py:88` | "– : not reported"; slide 6 "2050: 85–90% 0–55 Mt"; chart legend "85–90% cut in 2040 (7 pathways)" | The Schreyer 2024 file reports both variables for both runs. They are the same variables that reproduce the stored values of 1321 exactly. Harmonised mobility would be 491.8 / 182.7 / 56.0 Mt (1322) and 553.9 / 275.0 / 79.3 Mt (1325) in 2030 / 2040 / 2050. The 85–90 % mobility range would become 0–79 Mt in 2050 (now 0–55), 84–275 Mt in 2040 (now 84–172) and 483–554 Mt in 2030 (now 483–516). Ecosystems would equal 1321 (−350.6 / −338.7 / −329.0 Mt), so that range does not change. The gap is inherited from `sector_dump.json`; the upstream reason is `facet4.py:11` ("no transport and land-use split"). | **WRONG** (range bound +44 % in 2050, +60 % in 2040) | Add the two runs for mobility and ecosystems, or replace "not reported" by "not extracted" and say that the mobility range rests on 7 of 14 pathways. | `ScenarioData.mif`, scenarios `H2_dom_Ag280`, `Synf_imp_Ag280`, EU27: `Emi\|CO2\|Gross\|Energy\|Demand\|+\|Transport` = 924.6 / 637.618 / 236.882 / 72.656 and 924.6 / 718.138 / 356.546 / 102.749 (2020 / 2030 / 2040 / 2050); `Emi\|CO2\|+\|Land-Use Change` = −17.123 / −57.897 / −45.98 / −36.337 in all three runs |
| F-2 | Slides 4, 9, 11, 15; `../remind_gross.json` → `1321` → `add_back` 47.11 (2040), 97.47 (2050); `build_rescope_deck.py:45`, `:71` | Slide 4: "Added back: BECCS in industry, CCS on synthetic fuels and carbon stored in plastics"; slide 11: "Plastics … neither in industry nor in removals"; slide 14: removals −153.8 Mt | For 1321 the add-back to industry is 13.02 Mt larger in 2050 (7.60 Mt in 2040) than the removal terms shown, scaled with the same factor (84.45 and 39.51 Mt). The difference is **not plastics**: the 2024 file has no plastics variable. The file stores 72.5877 Mt of synthetic-fuel carbon in industry in 2050 but counts only 57.2965 Mt of it as removal (28.4885 against 19.5637 Mt in 2040). So 15.29 Mt (2050) and 8.92 Mt (2040), as reported, are added back to industry and appear in no category. That is 9.9 % of the pathway's removals in 2050 and 12.1 % of its industry value (107.7 Mt). For 1322 the same gap is 0.18 Mt and for 1325 0.30 Mt in 2050. The printed removal ranges are not affected (1321 is not an extreme). | **WRONG** (13.0 Mt of 97.5 Mt) | Decide which definition applies (D3). Then either limit the add-back to the terms counted as removals, or add a row "stored synthetic-fuel carbon not counted as removal" next to plastics on slides 11 and 15. | `ScenarioData.mif`, `Elec_imp_Ag280`, EU27: `Carbon Management\|Storage\|Industry Energy\|+\|Synfuel` 72.5877, `Emi\|CO2\|CDR\|Industry CCS\|Synthetic Fuels` −57.2965, `Carbon Management\|Storage\|Industry Energy\|+\|Biomass` 41.867 (2050); gross − net industry 114.4546 = 41.867 + 72.5877 |
| F-3 | `build_components.py:16–17` and `:38`; `components.json` → `862` → `beccs_ind`; slide 15 row "REMIND 2.1 · NetZero (ECEMF)"; slide 10 caption | Industry BECCS 3.4687 / 2.9088 / 3.4376 Mt (2030 / 2040 / 2050), slide 15 "2.9" and "3.4", basis "derived"; docstring: "total biogenic storage taken from −Carbon Removal\|Geological Storage (in REMIND 3.2 this variable equals Carbon Sequestration\|CCS\|Biomass in every run and year)" | **The derivation is contradicted by the ECEMF file.** In that file `Carbon Removal\|Geological Storage` includes DACCS: 24.3563 = 20.8876 + 2.0782 + 1.3905 (2030) and 122.646 = 119.7372 + 1.5147 + 1.3941 (2040). The file also reports gross emissions directly, so no derivation is needed: gross − net industry is 1.3905 / 1.3940 / 5.7017 Mt and gross − net supply equals `Carbon Capture\|Storage\|Biomass` exactly. The stored industry term is therefore 2.1 Mt too high in 2030, 1.5 Mt too high in 2040 and 2.3 Mt too low in 2050, and DACCS is counted twice in the removals total. Effects: removals 2030 −26.4 Mt against −24.4 Mt (8.5 %; this dot is the lower end of the 85–90 % range in the 2030 column of the chart); removals 2040 −124.2 against −122.6 (1.2 %); industry 2040 204.8 against 203.5 and 2050 151.9 against 153.8 (0.6 % and 1.2 %). The 2050 figure of 5.7017 consists of 3.3898 Mt of biogenic storage and 2.3119 Mt of a further removal term (`Carbon Removal` − `Land Use` − `Geological Storage`). | **WRONG** (components +109 % in 2040, −40 % in 2050; sector and removal totals within 2 % except removals 2030) | Take both terms for 862 from the gross variables, label the run "reported", and correct the docstring. Decide whether the 2.31 Mt counts as a removal (D1). | ECEMF csv, `WP1 NetZero [Pre-Release 2023-11-14]`, EU27: `Gross Emissions\|CO2\|Energy\|Demand\|Industry` 509.8076 / 142.035 / 91.207; `Emissions\|CO2\|Energy\|Demand\|Industry` 508.4171 / 140.641 / 85.5053; `Gross Emissions\|CO2\|Energy\|Supply` 504.644 / 100.3135 / 27.9666; `Carbon Removal\|Geological Storage` −24.3563 / −122.646 / −181.4459; `Carbon Capture\|Storage\|Direct Air Capture` 2.0782 / 1.5147 / 0.0478; `Carbon Removal` −331.3863 / −458.7488 / −509.0282; `Carbon Removal\|Land Use` −307.03 / −336.1028 / −325.2704 |
| F-4 | `build_components.py:12–15`, `:33–34`; slide 9 "2050: … 90–95% −256 to −156 Mt"; slide 15, column "CCS on synthetic fuels": "–" for the seven REMIND 3.2 runs | Removals 2050 of the REMIND 3.2 runs: 233.7 / 233.1 / 247.5 / 232.1 / 256.1 / 228.8 / 254.8 Mt (767, 771, 772, 775, 776, 779, 780) | The database total `Carbon Removal` is larger than geological storage plus DACCS in 2050 by 4.1725 / 6.4318 / 7.3718 / 5.3040 / 7.3995 / 5.0377 / 8.1764 Mt, and by less than 0.001 Mt in 2040. The deck totals are 1.8 % to 3.1 % below the database total (237.87 / 239.50 / 254.87 / 237.41 / 263.46 / 233.81 / 263.01 Mt). The lower end of the 90–95 % range would be −263 Mt instead of −256 Mt. The extra term appears together with synthetic liquids (`Carbon Capture\|Usage\|Liquids` 21.2 to 57.4 Mt in 2050, 0.0016 Mt in 2040), which suggests CCS on synthetic fuels, but the database does not name it. If the model nets this term from industry, as REMIND-EU does, the industry values of these runs are too low by up to 6.9 Mt in 2050 (3.4 % to 7.6 % of 85.0–123.8 Mt). This last point is unproven. | **REVISION** (2.2–3.1 % in six runs, 1.8 % in one) | Take the total from −`Carbon Removal` and show the difference as "other removals", or state on slides 9 and 15 that the REMIND 3.2 totals leave out 4–8 Mt in 2050. | IIASA `eu-climate-advisory-board`, REMIND 3.2, EU27, 2050: `Carbon Removal`, `Carbon Removal\|Geological Storage`, `Carbon Sequestration\|Direct Air Capture`, `Carbon Capture\|Usage\|Liquids` |
| F-5 | Slides 9 and 11; `build_rescope_deck.py:58`, `:69` | "sectors and removals do not add up exactly"; "the two do not add up exactly" | The statement is true but understates the size. The BECCS added back to supply is scaled with each run's factor (0.7335 Schreyer 2025, 0.7526 Rodrigues, 0.7795 REMIND 2.1, 0.7826 Schreyer 2024, 0.7882 REMIND 3.2), while the BECCS under removals is not. In 2050 the supply BECCS under removals exceeds the amount added back to supply by 11.9 Mt (1321) to 63.0 Mt (3162), which is 21 % to 27 %. Over all terms, removals shown minus amounts added back to supply and industry range from −7.9 Mt (1257) to +68.8 Mt (780) in 2050. | **REVISION** (wording) | State the size: "the BECCS added back to supply is 21–27 % smaller than the BECCS shown under removals (2050: 12–63 Mt per pathway)". Alternatively scale removals with the same factors (D5). | `components.json` (`supply_net` 2020, `beccs_sup`), `../sector_dump.json` → `H.2020.supply` 786.8, `../remind_gross.json`, `../ind_detail.json` |
| F-6 | `../remind_gross.json` → `3162` → `add_back` 2050 = 50.01; slide 4 caption | Industry 2050 of 3162: 137.3 Mt | The add-back exceeds the three named terms (25.1895 + 7.7239 + 13.8496 = 46.763 Mt, 45.15 Mt scaled) by 4.86 Mt. The gap is the variable `Emi\|CO2\|Accounted in Other Sectors via CCU\|Energy\|Industry` (−5.0655 Mt in 2050, −0.2065 in 2040, −0.0111 in 2030). By its name this is carbon that the model accounts for in the sector where the fuel is burnt, so adding it to industry probably counts it twice. It is not a removal and is not one of the three terms on slide 4. Separately, the file stores 11.0148 Mt of synthetic-fuel carbon in industry and counts 7.7239 Mt as removal. | **REVISION** (3.5 % of 137.3 Mt) | Build the add-back for 3162 from the three named terms, or name the fourth term on slide 4. | Rodrigues `data.rds` subset, `14_Nzero_57_bio7p5`, EU27, 2050: gross − net industry energy CO₂ 51.8285 = 25.1895 + 7.7239 + 13.8496 + 5.0655 |
| F-7 | `../sector_dump.json` → `rows[]` → `industry_2030/2040/2050`; `../README.md:68`; `/home/user/ESABCCMethodHub/facet.py:12` | README: "energy + process CO₂, scaled to the 2020 inventory" | The stored industry values do not follow that formula exactly. Stored minus (energy + process CO₂) × 607.5 / (2020 value) is −1.44 to +4.03 Mt over 16 pathways and three years; in 2050 it is +0.68 Mt (862), +2.17 to +3.06 Mt (REMIND 3.2), +3.64 to +3.69 Mt (Schreyer 2025) and +2.59 to +4.03 Mt (Schreyer 2024). That is 0.4 % to 4.5 % of the new-boundary 2050 values. No reported variable and no two-part harmonisation tested reproduces the stored values. The script that harmonised industry (`charts.py`, read by `facet.py`) is not in the repository. The other five sectors reproduce to 0.06 Mt. | **REVISION** (up to 4.5 %); cause **not identified** | Locate the upstream harmonisation and document it. No value change is proposed in this pass. | `../ind_detail.json` (`co2e_*`, `co2p_*`); sources: `Emi\|CO2\|Energy\|Demand\|+\|Industry` + `Emi\|CO2\|+\|Industrial Processes` (REMIND-EU), `Emissions\|CO2\|Energy\|Demand\|Industry` + `Emissions\|CO2\|Industrial Processes` (REMIND 3.2, 2.1) |
| F-8 | Slides 2, 7, 11; `build_rescope_deck.py:28`, `:42`, `:70`; `fig_sectors_rescoped.py:17–20` | "energy follows the pathway's buildings CO₂" | The assumption cannot be tested against any model (see V-14), but the historical record does not support it. From 2005 to 2024 CRF 1.A.4.c fell by 14.8 % (83.2 to 70.9 Mt) while buildings CO₂ fell by 38.4 % (557.4 to 343.1 Mt); from 2020 to 2024 the figures are 6.8 % and 18.0 %. In the pathways the term falls from 76.1 Mt in 2020 to 46.8–57.2 Mt in 2030, 12.5–32.5 Mt in 2040 and 0.0–11.1 Mt in 2050. If agriculture and fisheries energy stayed at its 2020 level, agrifood in 2050 would be 65.0 to 76.1 Mt higher than the 312–331 Mt shown. In support of the assumption: the models report only three demand sectors, so this energy must already sit inside one of them, and the Schreyer 2025 value for buildings in 2020 (479.65 Mt) is close to CRF 1.A.4 in total (488.8 Mt CO₂) rather than to 1.A.4.a + b (418.2 Mt). Where the models book it was not verified. | **NOT CHECKABLE** (assumption) | Keep the "approximated" status; add the historical comparison to the caption, or show the range between "follows buildings" and "constant". Owner decision (D6). | Eurostat `env_air_gge`: `CRF1A4C` GHG, `CRF1A4A` + `CRF1A4B` CO₂, `CRF1A4` CO₂, 2005–2024 |
| F-9 | Slides 2, 7, 8; `build_rescope_deck.py:28–29`, `:42–43`; `inventory_extra.json` → `CRF4B_CO2`, `CRF4C_CO2` | "agricultural soils (46 Mt, 2020 inventory level)" | The 46.4 Mt is all CO₂ that the inventory reports under cropland and grassland, including land conversion, not soils only: unconverted cropland 11.247 Mt, land converted to cropland 32.547 Mt, unconverted grassland 27.085 Mt, land converted to grassland −24.453 Mt (2020). The non-CO₂ emissions of 4.B and 4.C (7.996 Mt in 2020, 9.587 Mt in 2024) are not moved; the stored ecosystems series is CO₂ only, so they are in no sector. The series is volatile: 38.1 to 59.3 Mt in 2015–2024, 64.7 Mt in 2005, 48.5 Mt in 2024. | **REVISION** (label) | Say "net CO₂ from cropland and grassland (CRF 4.B, 4.C)". Decide whether the non-CO₂ part belongs to agrifood (D6). | Eurostat `env_air_gge`: `CRF4B`, `CRF4B1`, `CRF4B2`, `CRF4C`, `CRF4C1`, `CRF4C2`, CO₂ and GHG |
| F-10 | `fig_sectors_rescoped.py:113`; `build_rescope_deck.py:88`; charts on slides 3, 5, 6, 8; slides 13, 14 | y axis "Mt CO₂e"; "Mt CO₂e on the new boundaries" | The stored inventory series of supply, buildings, mobility and ecosystems are CO₂ only (see V-11), and so are the pathway variables. The upstream script labels them "Mt CO₂" (`/home/user/ESABCCMethodHub/facet.py`, dict `SEC`). In GHG terms the 2020 inventory would be 832.3 instead of 786.8 Mt (supply), 437.9 instead of 418.2 Mt (buildings), 722.5 instead of 713.2 Mt (mobility) and −236.8 instead of −263.4 Mt (ecosystems). | **REVISION** (label) | Label these four "Mt CO₂"; keep "Mt CO₂e" for industry and agrifood. | Eurostat `env_air_gge`, GHG against CO₂ for `CRF1A1` + `CRF1B`, `CRF1A4A` + `CRF1A4B`, `CRF1A3`, `CRF4` |
| F-11 | `../sector_dump.json` → `H.*.agri` (370.5 in 2020, 349.7 in 2024); slide 7 "PGR 1.0: 350" | Agrifood inventory on the old boundary | The stored series equals CRF 3 GHG minus CRF 3 CO₂, that is CH₄ and N₂O only. It leaves out 10.035 Mt (2020) and 9.367 Mt (2024) of CO₂ from liming, urea and other carbon-containing fertilisers, 2.6 % of CRF 3. The pathway values use CH₄ and N₂O as well, so the comparison is consistent; the level is 2.6 % below the full sector. This predates the re-scoping. | **REVISION** (2.6 %) | Owner decision (D6): add CRF 3 CO₂ or state the scope on slide 7. | Eurostat `env_air_gge`: `CRF3` GHG 380.555 / 359.086, `CRF3` CO₂ 10.035 / 9.367 (2020 / 2024) |
| F-12 | Slide 16; `build_rescope_deck.py:99` | "REMIND 3.2: CH₄ × 28 + N₂O × 265." | The same formula is used for REMIND 2.1 (862: 99.9757 Mt in 2020). | **REVISION** (wording) | "REMIND 3.2 and 2.1: …". | ECEMF csv: `Emissions\|CH4\|Waste`, `Emissions\|N2O\|Waste` |
| F-13 | `build_components.py:12–15`; slides 10, 15 (basis "derived" for the seven REMIND 3.2 runs) | Industry BECCS = `Carbon Sequestration\|CCS\|Biomass` − `Carbon Capture\|Storage\|Biomass` | **The identity is true; the interpretation is plausible but unproven.** In all seven runs and four years `Carbon Capture\|Storage\|Other` equals the biogenic plus the fossil difference (largest deviation 0.0001 Mt) and `Carbon Removal\|Geological Storage` equals −`Carbon Sequestration\|CCS\|Biomass` (deviation 0). The database has no gross variable below `Gross Emissions\|CO2` and no split of storage by sector, so it cannot show that the residual is industry BECCS or that the model nets it from industry. Three things support the reading: the same residual is industry BECCS in REMIND 2.1 once DACCS is removed (F-3) and in REMIND-EU (V-7); `Carbon Capture\|Storage\|Biomass` equals gross − net supply in REMIND 2.1; and net industry energy CO₂ is negative in 2050 in six of the seven runs (−12.1 to −30.7 Mt), which needs biogenic storage in industry. | **NOT CHECKABLE** | Keep, and say "derived, assuming the residual biogenic storage is in industry". | IIASA `eu-climate-advisory-board`, REMIND 3.2, EU27 |
| F-14 | Slide 2 row "Mobility"; `build_rescope_deck.py:27` | "Already CRF 1.A.3 only" | Confirmed for the inventory (V-11). For the pathways it depends on where the models book agriculture and fisheries energy. The files do not say; model documentation was not consulted. | **NOT CHECKABLE** (pathway side) | Check the REMIND sector mapping once; no change until then. | — |
| F-15 | Slide 2 row "Industry"; `build_rescope_deck.py:25`; `components.json` → `waste` | "Waste … included"; waste = `Emi\|GHG\|+++\|Waste` | REMIND-EU reports a second waste line, `Emi\|CO2\|Energy\|+\|Waste` (plastics incineration and feedstocks of unknown fate): 114.588 / 84.324 / 40.905 / 4.383 Mt in 2020 / 2030 / 2040 / 2050 for 1266. It is separate from `Emi\|GHG\|+++\|Waste` (104.777 / 50.957 / 42.542 / 39.697 Mt) and is in none of the six sectors. Whether the new industry boundary should include it is a boundary question, not an error. | **NOT CHECKABLE** (boundary decision) | Owner decision (D8). | `AllScenarioData.mif`, `07_NZ_CCS180_highImp`, EU27 |

## Verified correct — no action

Later work should not re-touch these. V-1 to V-19 are CONFIRMED. V-20 is NOT CHECKABLE with the sources of this pass
and rests on an earlier audit.

| ID | Item | Result |
|---|---|---|
| V-1 | `values.json`: 17 pathways × 7 categories × 2030, 2040, 2050, recomputed from `components.json`, `sector_dump.json`, `new_sector.json`, `remind_gross.json`, `ind_detail.json` and `inventory_extra.json` with the docstring formulas | 357 cells, 0 mismatches |
| V-2 | `stats.json`: ranges and counts per set, sector and year | 0 mismatches |
| V-3 | Slides 3–9, printed text: inventory 2024 values 652, 639 (528), 343, 795, 469 (350), −309 (−261); "+111" (111.375); "+119" (119.332 = 48.455 + 70.877); "−48"; all 2040 and 2050 ranges | all reproduce |
| V-4 | Constants: soils 46 Mt (43.794 + 2.632 = 46.426), agriculture and fisheries energy 76 Mt (76.077), CRF 5 116.1 Mt (116.133) | reproduce |
| V-5 | Backup tables: slides 13–14 (238 cells), slide 15 (170 cells), slide 16 (85 cells) | 0 mismatches |
| V-6 | `components.json` against the sources, 2020, 2030, 2040, 2050: Schreyer 2025 (140 values: `Emi\|CO2\|Energy\|+\|Supply`, `Emi\|CO2\|CDR\|BECCS\|Pe2Se`, `Emi\|CO2\|CDR\|BECCS\|Industry`, `Emi\|CO2\|CDR\|DACCS`, `Emi\|CO2\|CDR\|Industry CCS\|Synthetic Fuels`, `Emi\|CO2\|CDR\|Materials\|+\|Plastics`, `Emi\|GHG\|+++\|Waste`); Schreyer 2024 (72 values: `Emi\|CO2\|Gross\|Energy\|+\|Supply`, `Emi\|CO2\|Energy\|+\|Supply`, `Emi\|CO2\|CDR\|BECCS`, DACCS, synthetic fuels, waste); REMIND 3.2 (140 values from the fresh pull: `Emissions\|CO2\|Energy\|Supply`, `Carbon Capture\|Storage\|Biomass`, `Carbon Sequestration\|CCS\|Biomass`, `Carbon Sequestration\|Direct Air Capture`, `Emissions\|CH4\|Waste` × 28 + `Emissions\|N2O\|Waste` × 265 / 1000); REMIND 2.1 (the variables named in the docstring); Rodrigues (44 values, including buildings, mobility, agriculture and ecosystems) | 396 values plus the REMIND 2.1 rows, 0 mismatches. The local copy of run 779 equals the fresh pull in all 1,383 values. |
| V-7 | Derivation (a), Schreyer 2024: **supported.** Applied to the 2025 file, which reports the split, it is exact (largest deviation 1e-7 Mt; for 1266 in 2050 gross − net supply 118.0753 = `BECCS\|Pe2Se` 118.0753, and the remainder 18.2789 = `BECCS\|Industry`). Inside the 2024 file the derived values equal `Carbon Management\|Storage\|+\|Biomass\|Pe2Se` and `Carbon Management\|Storage\|Industry Energy\|+\|Biomass` to 0.0001 Mt (1321 in 2050: 54.5704 and 41.867). The split is therefore reported directly in that file and could be labelled "reported". | supported |
| V-8 | Derivation (d), Rodrigues: **supported.** BECCS − `BECCS\|Industry` equals `Carbon Management\|Storage\|Biomass\|Pe2Se` and gross − net supply (12.8024 / 126.6215 / 254.7536 Mt). The identity supply = electricity + non-electric is exact in the Schreyer 2025 file (1e-7 Mt). | supported |
| V-9 | Set membership and flags against `screen-result-2026-11-24.csv`: `in_ecl` 6, `in_ecl_plus10` 14, `in_esabcc2040` 9; flags = in `in_ecl_plus10` but not `in_ecl` | 0 mismatches |
| V-10 | Slide 11 counts: 9 of 14 (779, 862, 1257, 1266, 1275, 1321, 1322, 1325, 3162) and 8 of 9; missing 718, 1327, 2000, 2400, 2421 and 2423; 7 REMIND 3.2 + 1 REMIND 2.1 + 8 REMIND-EU + Rodrigues = 17; split reported for 5 + Rodrigues, derived for 11 (7 + 1 + 3) | correct for supply, industry, buildings, agrifood and removals; for mobility and ecosystems see F-1 |
| V-11 | Inventory series identified against Eurostat (largest difference 2005–2024 at most 0.05 Mt, rounding): supply = CO₂ 1.A.1 + 1.B (786.761 / 651.837); mobility = CO₂ 1.A.3 (713.154 / 794.748); buildings = CO₂ 1.A.4.a + 1.A.4.b (418.216 / 343.076); agrifood = CRF 3 GHG − CO₂ (370.520 / 349.719); ecosystems = CO₂ CRF 4 (−263.407 / −260.772); EU net GHG 2020 = `TOTXMEMO` 3,044.079 | identified |
| V-12 | `inventory_extra.json` against the fresh Eurostat pull, four series × 20 years (2020 / 2024: CRF 5 GHG 116.13328 / 111.37483; 1.A.4.c GHG 76.07673 / 70.87742; 4.B CO₂ 43.79442 / 44.93502; 4.C CO₂ 2.63231 / 3.52004) | largest difference 0.0005 Mt |
| V-13 | Harmonisation of supply, buildings, mobility, agrifood (ratio to 2020) and ecosystems (offset), 16 stored pathways, from the source variables | largest difference 0.06 Mt |
| V-14 | "No model reports either separately" (slide 7) and "no model splits agricultural soils out of LULUCF or reports agriculture/fisheries energy" (slide 11): no variable for cropland, grassland or soil CO₂ and none for agriculture or fisheries energy emissions in the Schreyer 2025, Schreyer 2024, REMIND 3.2 and ECEMF variable lists. `Final Energy\|Other Sector` exists in REMIND 3.2 but is 0 to 0.0165 EJ. | supported; Rodrigues only on the 366-variable subset |
| V-15 | "Fossil and process CCS stay netted" (slide 2): in the Schreyer 2025 file gross − net industry equals `BECCS\|Industry` + synthetic fuels + plastics exactly (1e-7 Mt; 62.4633 Mt for 1266 in 2050), so no fossil or process storage is added back. | supported; exceptions F-2 and F-6 |
| V-16 | Adding plastics back to industry: net industry is net of the plastics term in the Schreyer 2025 file (see V-15), so the add-back is needed to make industry gross. | supported |
| V-17 | Plastics of 3162 in 2020: 2.3129 Mt as reported (Schreyer 2025 runs 2.1701 Mt). The add-back is not applied to the 2020 anchor, an inconsistency of about 0.35 % of 607.5 Mt. | immaterial |
| V-18 | The label "85–90 %" and 2040 cuts above 90 (1275: 90.19; 1257: 90.44): the window in the workbook is 84.95 ≤ cut < 90.5, and 90.5 ≤ cut < 95.5 for the second set. | by rule |
| V-19 | Charts: mobility (45 expected dots) and industry (51) checked by pixel position, none missing, none stray, all red outlines present (resolution 1.16 and 1.42 Mt per pixel). Legend counts read from the images: 9 / 8, except mobility and ecosystems 7 / 8. The bar totals of `removals_split.png` equal the slide 14 column; the five red names are the five flagged pathways. | match |
| V-20 | Industry inventory on the old boundary (607.5 in 2020, 527.5 in 2024): not reproducible from Eurostat categories. The scope is documented and was reproduced to 0.05 Mt in `docs-internal/industry-decomposition-audit-2026-11-26.md` (finding C-1). | not re-checked; earlier audit stands |

## What each check proves and what it does not

| Check | Proves | Does not prove |
|---|---|---|
| V-1 to V-5, arithmetic | The slides show what the stored files and the stated formulas give. | That the stored inputs or the formulas are right. |
| V-6, components against sources | The extraction copied the named variables correctly, and the local copy of the REMIND 3.2 data is the current database content for run 779. | That the named variables mean what the deck takes them to mean (F-2, F-3, F-4, F-6, F-13). The Rodrigues check covers the pickled subset, not the full `data.rds`. |
| V-7, V-8, F-3, F-13, derivations | Whether an identity holds numerically in the files, and, where gross variables exist, whether the residual is what the model nets from a sector. | For REMIND 3.2, which sector the residual belongs to: the database has no variable that could show it. |
| V-9, V-10, membership | The deck uses the sets as the screening produced them. | That the screening itself is right; its rules and inputs were not re-examined. |
| V-11, V-12, inventory | The stored series are the current Eurostat release, and which CRF aggregate each one is. | That these aggregates are the boundaries intended by PGR 1.0 or by the new definition. |
| V-13, F-7, harmonisation | Five sectors follow the stated rule. Industry does not follow it exactly. | Why industry deviates. |
| V-14, absence of variables | The variable lists that were searched contain no such variable. | That the models do not compute these quantities internally. |
| V-19, charts | Dots sit where `values.json` says, within about 1.5 Mt. | Label placement and layout, which were only looked at. |

## Where a second reading is possible

Three findings depend on a definition that the deck does not state. They are recorded as findings because the deck is
not consistent with itself, not because one reading is right.

- **F-2 and F-6.** If a removal is what the model counts as CDR, the removals column is right and the add-back to
  industry is too large (13.0 Mt for 1321 and 4.9 Mt for 3162 in 2050). If a removal is all carbon stored from
  synthetic fuels, the add-back is right and the removals column is too small (15.3 Mt for 1321).
- **F-4.** If only geological storage and DACCS count, the REMIND 3.2 totals are right as shown. The database's own
  total is 4–8 Mt larger in 2050.
- **F-5.** Showing removals as reported is a legitimate choice. The finding is only that "not exactly" hides a
  difference of up to 63 Mt per pathway.

## What this pass deliberately did not cover

- The screening rules, limits and overrides themselves, and the inputs of `screen-result-2026-11-24.csv`.
- The full Rodrigues `data.rds`. Only the 366-variable subset pickled earlier in the session was read. A direct supply
  total or a `BECCS|Pe2Se` variable may exist in the full file.
- Model documentation. Where REMIND books agriculture and fisheries energy, and what the unnamed removal term in
  REMIND 3.2 is, were inferred from the data only (F-4, F-8, F-14).
- The composition of the industry inventory (V-20) and the cause of the industry harmonisation gap (F-7).
- Whether the PGR 1.0 boundaries and the new boundaries on slide 2 are the ones the Secretariat defined. Only their
  application to the data was checked.
- The harmonisation method as such: the 2020 base year, and ratio scaling of a sector whose pathway value turns
  negative.
- The pathways without components (718, 1327, 2000, 2400, 2421, 2423) and the sources slide 11 names as not yet
  included (Agora, POTEnCIA, JRC-EU-TIMES, PRIMES).
- Pixel checks of the supply, buildings, agrifood, ecosystems and removals charts. These five were viewed and their
  legends read, but dot positions were measured only for mobility and industry.
- Years other than 2020, 2030, 2040 and 2050 for the pathways, and slide layout.

## Decisions needed from the owner (Sebastian Franz, Secretariat)

- **D1 (F-3).** Replace the derived industry term of REMIND 2.1 by the directly reported gross − net difference
  (1.3905 / 1.3940 / 5.7017 Mt)? If so, does the 2.31 Mt of unnamed removal in 2050 count as a removal?
- **D2 (F-1).** Add 1322 and 1325 to mobility and ecosystems? This raises the upper end of the 85–90 % mobility range
  from 55 to 79 Mt in 2050 and from 172 to 275 Mt in 2040.
- **D3 (F-2, F-6).** Which definition of a removal applies to stored synthetic-fuel carbon: the model's CDR accounting,
  or all carbon stored? Should the CCU term of 3162 (5.07 Mt) stay in the industry add-back?
- **D4 (F-4).** Use the database total `Carbon Removal` for REMIND 3.2, which moves the lower end of the 90–95 % range
  from −256 to −263 Mt in 2050?
- **D5 (F-5).** Keep removals as reported and state the size of the mismatch, or scale them with the sector factors?
- **D6 (F-8, F-9, F-11).** Agrifood: accept "energy follows buildings" against the historical record (−14.8 % against
  −38.4 % since 2005)? Is "agricultural soils" meant as all CO₂ of CRF 4.B and 4.C, and should the non-CO₂ part
  (8.0 Mt) and the CO₂ of CRF 3 (10.0 Mt) be added?
- **D7 (F-10, F-12).** Approve the label changes ("Mt CO₂" for four sectors; footnote on slide 16).
- **D8 (F-15).** Does the new industry boundary include energy-related waste CO₂ (114.6 Mt in 2020 in the Schreyer 2025
  runs, falling to 4.4 Mt in 2050 for 1266)?
- **D9 (F-7).** Who can supply the upstream script that harmonised industry, so that the gap of up to 4.0 Mt can be
  explained?

## Reproduction

Working scripts and extracts stayed in the session scratchpad and are not committed. Each finding names the file,
scenario, region and variable, or the API query, that reproduces it. The two remote requests were:

- Eurostat: `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/env_air_gge?format=JSON&lang=EN&geo=EU27_2020&unit=MIO_T&airpol=GHG&sinceTimePeriod=2005`
  and the same with `airpol=CO2`.
- IIASA: `pyam.read_iiasa('eu-climate-advisory-board', model='REMIND 3.2', scenario=[…], region='EU27')` with the seven
  scenarios of IDs 767, 771, 772, 775, 776, 779 and 780 (`NZero_`, `def_`, `flex_` and `rigid_bioLim7p5_…_withICEPhOP`).
