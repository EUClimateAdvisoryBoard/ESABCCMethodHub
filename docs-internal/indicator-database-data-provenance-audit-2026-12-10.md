# Indicator database (M·57) — master workbook: derivation link audit, 2026-12-10

AI-compiled — pending Secretariat verification. This pass links the master
workbook (`public/data/indicator-database/Indicator_database_v1.xlsx`) to
the derivations of "ESABCC Indicators — the combined background workbook"
(July 2026 version supplied by the Secretariat, committed as
`scripts/indicator-database/inputs/ESABCC_IndicatorCombined_202607.xlsx`).
**It changes no stored values.** It records where the two sources disagree, for the
next fact-check pass to decide.

## Method

`scripts/indicator-database/finish_xlsx.py` reads every Derivations block
(65 blocks, codes matched one to one to indicator codes, none unmatched)
and compares each year's derivation value (Excel's cached result) with the
database value on sheet Time series:

* within 0.5 % → the Time series cell becomes `=Derivations!B<row>`
  (1,053 of 1,097 values);
* above 0.5 % → the database value is kept, shaded orange, and listed on sheet
  *Derivation check* (41 values);
* year only in the derivation → listed, not added (3 values).

This is a consistency check between two internal sources. It does not
show which of the two is right: no primary source was re-read in this pass.

## Differences recorded (database value kept)

| Code | Indicator id | Years |
|---|---|---|
| O1 | `esabcc-o1-ghg-total` | 2023: database 3118, derivation 3074 (-1.4 %); 2024: database 3043, derivation 2997 (-1.5 %) |
| E2 (RES) | `esabcc-e2-res-noBio-power-share` | 2023: database 40.4, derivation 38.83 (-3.9 %); 2024: database 43.21, derivation 41.53 (-3.9 %) |
| E2 (fossil) | `esabcc-e2-fossil-power-share` | 2023: database 31.42, derivation 30.15 (-4.0 %); 2024: database 28.11, derivation 26.98 (-4.0 %) |
| E4a | `esabcc-e4a-solar-pv-add` | 2023: database 51.63, derivation 56 (+8.5 %); 2024: database 60.96, derivation 65.5 (+7.4 %); 2025: only in the derivation (65.1) |
| E4b/c | `esabcc-e4b-wind-add` | 2023: database 12.12, derivation 16.2 (+33.7 %); 2024: database 15.32, derivation 12.9 (-15.8 %); 2025: only in the derivation (15.1) |
| I2 (chemicals, production) | `esabcc-i2-chemicals-production` | 2005: only in the derivation (33.52); 2006: database 33.52, derivation 36.25 (+8.1 %); 2007: database 36.25, derivation 31.12 (-14.2 %); 2008: database 31.12, derivation 28.08 (-9.8 %); 2009: database 28.08, derivation 30.66 (+9.2 %); 2010: database 30.66, derivation 32.08 (+4.6 %); 2011: database 32.08, derivation 31.2 (-2.7 %); 2012: database 31.2, derivation 29.59 (-5.2 %); 2013: database 29.59, derivation 30.58 (+3.3 %); 2014: database 30.58, derivation 30.13 (-1.5 %); 2016: database 30.14, derivation 31.96 (+6.0 %); 2017: database 31.96, derivation 29.64 (-7.3 %); 2018: database 29.64, derivation 28.35 (-4.4 %); 2019: database 28.35, derivation 28.01 (-1.2 %); 2020: database 28.01, derivation 28.72 (+2.5 %); 2021: database 28.72, derivation 26.84 (-6.5 %); 2022: database 26.84, derivation 25.36 (-5.5 %); 2023: database 23.07, derivation 21.45 (-7.0 %); 2024: database 24.75, derivation 19.89 (-19.6 %); 2025: database 21.59, derivation 18.55 (-14.1 %) |
| I2 (steel, production) | `esabcc-i2-steel-production` | 2025: database 128.8, derivation 126.2 (-2.0 %) |
| I6 | `esabcc-i6-industry-electrification` | 2022: database 33.62, derivation 32.92 (-2.1 %); 2023: database 33.59, derivation 32.9 (-2.1 %) |
| T1 | `esabcc-t1-transport-ghg` | 2023: database 901.9, derivation 918.4 (+1.8 %); 2024: database 920, derivation 934.7 (+1.6 %) |
| B1 | `esabcc-b1-buildings-ghg` | 2022: database 481.8, derivation 468.5 (-2.8 %) |
| B2 | `esabcc-b2-buildings-fec` | 2022: database 4512, derivation 4214 (-6.6 %); 2023: database 4306, derivation 4038 (-6.2 %) |
| B5b | `esabcc-b5b-tertiary-fossil-share` | 2023: database 33.33, derivation 32.2 (-3.4 %) |
| L8 | `esabcc-l8-bioenergy-use` | 2022: database 1812, derivation 1698 (-6.3 %); 2023: database 1766, derivation 1665 (-5.7 %); 2024: database 1761, derivation 1664 (-5.5 %) |
## Observations for the fact-check

1. Most differences are the 2023–2024 points: the database and the July 2026
   derivation refresh used different vintages or definitions. Typical
   cases are O1, E2, T1 and L8.
2. **I2 (chemicals, production)** differs in almost every year, and the
   database series looks like the derivation shifted by one year (database 2006 =
   derivation 2005, database 2007 = derivation 2006, …). One of the two has a
   year offset. This is flagged as the highest-priority item.
3. E4a/E4b/c 2023–2024 differ by 8–34 %. The derivation also carries 2025
   values that the database lacks.

## Not covered by this pass

* No value was checked against Eurostat, the EEA or another primary source.
* The 32 database indicators without a derivation block (e.g. I2 use/trade,
  B3, B4 except population, A2 GHG/intensity, A4 consumption, A5, L2, F2, F4)
  keep their stored series, unlinked.
* Benchmarks, scores and framework placements are unchanged from
  `indicator-database-data-provenance-audit-2026-12-09.md`.
