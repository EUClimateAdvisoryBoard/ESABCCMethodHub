# Fact-check: chapter 1, "Needs for clean-technology supply" (text and Table 3)

AI-compiled — pending Secretariat verification. 30 Nov 2026.

## Scope

**What is checked.** Every number attributed to "our selected scenario set" in the draft text and in Table 3. Each is
checked against the current ECL set of six pathways:
- ESABCC REMIND 3.2 (779);
- Schreyer CCS180 and CCS350 (1266, 1275);
- Rodrigues (3162);
- JRC CETO 2024 (2400);
- Agora (2000).

Today's values are checked against Eurostat (nrg_bal_c, nrg_inf_epcrw) where available. Ratings in the text are checked
against the heatmap.

**Sources.** Pathway values: `scripts/pathway-screening/chapter1-industry/table3/*_tiles.csv` and `../*.csv`. Each row
carries the variable as published and a locator.

**Verdict bands.**

| Verdict | Meaning |
|---|---|
| CONFIRMED | Within 2 % |
| REVISION | 2–5 % off, or the range changes because the current set has more pathways |
| WRONG | More than 5 % off, or the wrong concept |
| NOT CHECKABLE | Outside the scenario data |

**What this pass changes.** It changes no text and no stored values. Corrections are proposed for the authors.

## Main finding

The draft's scenario numbers come from the earlier ECL set of three REMIND pathways (779, 1266, 1275). Most ranges reproduce
exactly from those three runs. With the current set of six, several ranges widen, mostly downwards, because CETO 2024,
Rodrigues and Agora are added. Several "2020" values are model values, not statistics, and some differ from Eurostat by
10–30 %.

## Checks

### Ratings (text against heatmap)

**CONFIRMED (all eight claims):**
- Demand key for direct electrification, indirect electrification and bio-based resources.
- Circular economy key for bio-based resources and recycling.
- Industrial facilities key for clean power, direct electrification, indirect electrification and recycling.
- Innovation key for indirect electrification, bio-based resources and recycling; important for direct electrification;
  limited for clean power.
- Low-carbon electricity key only for indirect electrification.
- Indirect electrification: all needs key except circular economy (important).
- Industrial facilities and raw materials key for four of five options.
- Clean power key on facilities, raw materials and infrastructure.

**Label mismatch.** Row 6 is "(6) Raw materials" in the text and in the authors' table. The earlier heatmap file used
"Alternatives to primary fossil inputs". Use one label in both.

### Numbers

| # | Claim (draft) | Current ECL set (n of 6) | Today (statistic) | Verdict |
|---|---|---|---|---|
| 1 | Electricity 49–52 % of final energy in 2040, from 20 % in 2020 | **42–52 %** (5): 779 49, CCS180 52, CCS350 52, Rodrigues 42, CETO 51 | Eurostat 23.1 % (2020), 23.4 % (2024) | REVISION. The low end falls; "20 %" is the REMIND model value. REMIND's denominator includes non-energy use. |
| 2 | Final electricity use 4,160–4,470 TWh (2020: ~2,600) | **3,460–4,465 TWh** (5) | Eurostat 2,384 TWh (2020), 2,394 TWh (2024) | REVISION. CETO is lower; "~2,600" is the REMIND 2020 value, 10 % above Eurostat. |
| 3 | Hydrogen in industry 270–350 TWh | **271–365 TWh** (5) | — | REVISION (CETO 365, incl. feedstock) |
| 4 | Bioenergy in industry 550–580 TWh | **515–584 TWh** (5) | Eurostat 277 TWh (solid + liquid + gaseous biofuels) or 389 TWh (bioenergy aggregate), 2024 | REVISION. REMIND starts 60–100 % above the narrow Eurostat figure, probably because it counts biomass in industry's own power and heat plants. Not comparable with today's statistic. |
| 5 | Steel from scrap 67–68 % in 2040 (2020: 45 %) | **46–68 %** (3): CCS180 67.5, CCS350 67.4, CETO 46.1 | EAF share 45.0 % (EUROFER, 2023) | REVISION. CETO keeps the scrap share near today's. |
| 6 | Residues ~80 % of primary biomass, two scenarios | 79 % and 78 % (2, Schreyer) | — | CONFIRMED (value). The concept is the share of residues in **domestic** biomass production (`PE|Production|Biomass`); say "domestic biomass production". |
| 7 | Solar 338 GW (end 2024) → 1,780–1,860 GW, "about five times" | **929–1,860 GW** (6): Agora 929, CETO 1,236, Rodrigues 1,730, CCS350 1,782, CCS180 1,823, 779 1,860 | Eurostat 307 GW (2024, net AC); SolarPower Europe 338 GW (DC) | REVISION. The range drops to 929 at the low end, so it is 3–6 times today's level. Use one source for today's value. |
| 8 | Wind 231 GW → 760–970 GW, three to four times | **682–969 GW** (6) | Eurostat 231 GW (2024) | REVISION (range); "three to four times" CONFIRMED |
| 9 | Electrolysers ~0.3 GW → 78–126 GW | **78–136 GW** (4; Agora 136) | ~0.3 GW (ACER 2025, not checked) | REVISION |
| 10 | Secondary steel 76 Mt (2020) → 94–95 Mt | **67–95 Mt** (3): CETO 67, Schreyer 94–95 | about 57 Mt (EUROFER 2023: 45 % of 126.2 Mt) | WRONG for 2020: 76 Mt is the REMIND model value, about a third above the statistic; CETO's 58 Mt matches. 2040 range is a REVISION. |
| 11 | H₂-based steel 39 Mt in 2040, two scenarios, ~28 % of output | 39.0 and 38.6 Mt (2, Schreyer); steel output 140.2 and 139.9 Mt → 27.8 % | ~0 | CONFIRMED |
| 12 | Electrolysis supplies 68–80 % of hydrogen in 2040 | **68–100 %** (6): 779 68, CCS350 72, Rodrigues 76, CCS180 81, Agora 90 (of demand), CETO 100 (of domestic production) | — | REVISION. Definitions differ; the REMIND-only range is 68–81 %. |
| 13 | Generation ~3,100 TWh (2020) → 5,060–5,570 TWh | **4,728–5,573 TWh** (6) | Eurostat 2,790 TWh (2020), 2,829 TWh (2024) | REVISION. "~3,100" is the REMIND model value, 11 % above Eurostat. |
| 14 | Electricity share in industry 40–45 % | **34–60 %** (6): Rodrigues 34, 779 40, CCS350 45, CCS180 45, CETO 53, Agora ~60 (slide text) | Eurostat 33.3 % (2024; 835 / 2,506 TWh) | REVISION |
| 15 | Biofuel conversion 53–67 GW (2020: 17–18) | 53–67 GW (3: 779, CCS180, CCS350) | — | CONFIRMED (REMIND 3.x only) |
| 16 | Cellulosic biomass for liquids 1.5–1.7 EJ | Not reproduced. Our REMIND extraction holds a wider variable (lignocellulosic production, 5.3–5.4 EJ); CETO 1.25 EJ (wood input to biofuels) | — | NOT CHECKABLE with the current extraction; source variable needed |
| 17 | Scrap-EAF electricity ~110 TWh | Not reproduced (no variable extracted) | — | NOT CHECKABLE. 110 TWh ÷ 95 Mt ≈ 1.2 MWh/t, about twice typical EAF use (0.4–0.6 MWh/t): likely a wider scope, so check. |
| 18 | Primary bioenergy 6.6–7.5 EJ | 6.6–7.5 EJ (5, excluding Agora 3.4 EJ incl. waste) | Eurostat 6.0 EJ (2024, gross available bioenergy) | CONFIRMED if Agora is excluded and the exclusion is stated |
| 19 | Grid investment ~EUR 105 bn/yr | 77 and 74 bn **US$2005**/yr (Schreyer); 65 bn **US$2017**/yr (Rodrigues) | — | REVISION. The euro conversion is not stated, and the runs use different price bases. |
| 20 | Charger investment ~EUR 55 bn/yr, "two scenarios" | 35.0 and 34.9 bn US$2005/yr (Schreyer); 28.0 bn US$2017/yr (Rodrigues) | — | WRONG as worded: three scenarios report it. The value is for **2040**, not an annual average to 2040. The euro conversion is not stated and is inconsistent with the grid tile (implied factors 1.57 vs 1.40). |
| 21 | H₂ transmission and distribution ~EUR 5 bn/yr "to 2040", two scenarios | 4.1 and 4.4 bn US$2005/yr **in 2040** (Schreyer) | — | REVISION. It is the 2040 value, not an average to 2040; the implied euro factor is about 1.18, inconsistent with the others. |
| 22 | Electric cars 98 % of sales | 97–98 % (4) (REMIND: battery-electric only; CETO incl. plug-in hybrids) | Eurostat: 13.5 % of new cars electric (2024; ELC 1.46 m of 10.76 m) | CONFIRMED (2040) |

### Not checked: outside the scenario data

Each of these needs a check against its own source:
- SolarPower Europe 338 GW;
- WindEurope 231 GW, which matches Eurostat 231 GW;
- ACER 0.3 GW;
- Thyssenkrupp DRI start in 2029 (SteelOrbis 2026);
- JRC 2025 advanced biofuels (1 → 4 Mtoe);
- European Hydrogen Observatory (1,640 km);
- all literature citations.

## Proposed corrections (for the authors)

**Text:**
- Replace "49–52 %, up from 20 % in 2020" with "42–52 %, up from 23 % in 2024 (Eurostat)".
- "67–68 %" → "46–68 %".
- Solar "1,780–1,860 GW … about five times" → "930–1,860 GW, three to six times".
- Wind "760–970" → "680–970".
- Electrolysers "78–126" → "78–136".
- Secondary steel: "from about 57 Mt today (EUROFER) to 67–95 Mt".
- Electrolysis "68–80 %" → "68–100 %", noting the definitions differ.
- Generation: "from about 2,800 TWh in 2024 (Eurostat) to 4,730–5,570 TWh".
- Chargers: "three scenarios", "in 2040".
- Hydrogen networks: "in 2040".
- Give investment figures in the published price base, or state one conversion factor used for all of them.
- Define "our selected scenario set" once: the six pathways of the ECL-compatible set, with n per figure.

**Table 3:** apply the same changes, and mark single-model figures (n ≤ 3).

## What this pass deliberately did not do

- It did not change the importance ratings, which are a Secretariat judgement.
- It did not convert currencies.
- It did not re-extract the two indicators that are not checkable (cellulosic biomass for liquids, scrap-EAF electricity).
