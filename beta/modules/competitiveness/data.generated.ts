/**
 * EU Competitiveness Dashboard — sourced records (beta module M · 56).
 *
 * PROVENANCE (read before citing anything)
 * ----------------------------------------
 * AI-compiled 2026-12-01 by six parallel research agents. Each one was told to
 * fetch primary sources and to report "not found" rather than fill gaps
 * from memory or by analogy:
 *   grow-asmcr          DG GROW Annual Single Market and Competitiveness
 *                       Report (latest editions) and the Competitiveness
 *                       Compass COM(2025) 30;
 *   grow-innovation     European Innovation Scoreboard, EU Industrial R&D
 *                       Investment Scoreboard, Annual Report on European SMEs,
 *                       and the EU Startup and Scaleup Strategy;
 *   grow-dependencies   strategic-dependency SWDs, CRMA benchmarks, NZIA / Clean
 *                       Industrial Deal, Chips Act;
 *   trade-enforcement   DG TRADE implementation and enforcement report, the
 *                       trade defence report, market-access barriers, and the
 *                       exports-and-jobs study;
 *   trade-position      DG TRADE Chief Economist notes and statistics, the
 *                       2025 US tariffs, and China import surveillance;
 *   eurostat            live Eurostat dissemination API (plus OECD SDMX where
 *                       Eurostat has no comparator) as the primary-data
 *                       backbone; source.url is the exact query URL.
 *
 * ROUND 2 (2026-12-02), gap-fill, two further agents under the same rules:
 *   r2-structural       Draghi report (2024) and Letta report (2024), OECD
 *                       productivity database via SDMX (same-source EU vs US),
 *                       DG GROW simplification / omnibus savings, and State of
 *                       the Digital Decade 2026;
 *   r2-energy           Energy prices and costs report COM(2025) 72, Affordable
 *                       Energy Action Plan COM(2025) 79, ACER 2026 market
 *                       monitoring, the 2025 Carbon Market Report, and Eurostat
 *                       employment in energy-intensive industries.
 * The round-2 clashes with climate policy and the common solutions live in
 * clashes.generated.ts.
 *
 * Rules applied: comparators and earlier points come from the same source and
 * definition as the EU value (no splicing); shares use the 0–100 scale; quotes
 * are verbatim extracts of at most about 60 words; and every record carries a
 * compile-time confidence flag (see model.ts). Statuses are not stored here.
 * They are computed by the deterministic rule in model.ts. Items that could
 * not be sourced are listed in NOT_FOUND, not guessed.
 *
 * Merged from the agents' JSON outputs by a session-scratchpad script that
 * validates pillars, confidence flags and reportIds. Working notes are not
 * committed. A separate fact-check pass is required before reliance.
 *
 * AI-compiled — pending Secretariat verification.
 */

import type { Finding, Indicator, Report } from './model';

export const COMPILED = '2026-12-01';

/*
 * MERGE-TIME CURATION (the orchestrator's review of the agents' outputs; each
 * change is reversible by deleting its line in the merge script and re-merging)
 *   - Comparators that are partner breakdowns, other vintages or sub-components,
 *     not benchmark economies, were moved to `breakdown`, so they are shown but
 *     never scored: new-trade-barriers-registered, stock-of-market-access-
 *     barriers, exports-affected-by-tbt, third-country-tdi-against-eu (all per-
 *     partner splits); crm-imports-from-preferential-partners (growth rates in
 *     a different unit); eu-goods-balance-china / -us (a 2022 peak and another
 *     data vintage); eu-tdi-new-investigations (a historical average);
 *     rd-automotive-share-of-rd (a direction-neutral specialisation measure, per
 *     the agent's own note); and the 2015 / 2010 comparator points of
 *     eu-share-world-exports-gs and eu-share-world-goods-exports-baci.
 *   - Duplicates dropped where two agents captured the same figure from the
 *     same document: exvi-cid-scope (= asmcr-exvi-external-vulnerability),
 *     nzia-components-meeting-benchmark (= asmcr-nzia-manufacturing-benchmark),
 *     eu-preferential-trade-share (= preferential-share-external-trade), and
 *     asmcr-rd-intensity (= eu-gerd-pc-gdp, the live Eurostat pull with
 *     comparators; the ASMCR printed 2.24 against Eurostat's current 2.26).
 *   - Target removed from asmcr-ai-adoption: the Digital Decade 75 % target
 *     covers cloud, data analytics or AI take-up combined, not AI alone (the
 *     agent's own note says so), so scoring AI alone against it would overstate
 *     the gap.
 *   - Round 2: EU/US price ratios (aeap-industrial-electricity-price-ratio,
 *     iea-eii-electricity-eu-vs-us-china, eu-us-gas-price-multiple) are scored
 *     against US parity (ratio = 1 by definition, so no new number is
 *     introduced), and their EU/China and EU/Japan ratios are moved to
 *     breakdown. The 2015 US point of acer-industrial-electricity-eu-vs-us is
 *     moved to breakdown. The "target" on aeap-projected-import-bill-savings
 *     was removed, because it is the Commission's 2040 projection path, not a
 *     target.
 *   - Where both DG GROW agents listed asmcr-2026 under different URLs (COM
 *     copy against Council copy), the first was kept. Locators of the
 *     dependencies agent's items refer to the PDF linked on each item.
 */

export const REPORTS: Report[] = [
  {
    "id": "eurostat-api",
    "title": "Eurostat dissemination API (statistics 1.0), live queries",
    "dg": "other",
    "year": 2026,
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
  },
  {
    "id": "oecd-sdmx",
    "title": "OECD Data Explorer SDMX API, Venture capital investments (market statistics)",
    "dg": "other",
    "year": 2026,
    "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_VC@DF_VC_INV,1.0/all?startPeriod=2022&format=csvfilewithlabels"
  },
  {
    "id": "digital-decade-decision",
    "title": "Decision (EU) 2022/2481 establishing the Digital Decade Policy Programme 2030",
    "dg": "other",
    "year": 2022,
    "url": "https://publications.europa.eu/resource/celex/32022D2481",
    "docRef": "CELEX 32022D2481"
  },
  {
    "id": "pact-ri-recommendation",
    "title": "Council Recommendation (EU) 2021/2122 on a Pact for Research and Innovation in Europe",
    "dg": "other",
    "year": 2021,
    "url": "https://publications.europa.eu/resource/celex/32021H2122",
    "docRef": "CELEX 32021H2122"
  },
  {
    "id": "asmcr-2026",
    "title": "The 2026 Annual Single Market and Competitiveness Report (COM(2026) 46) with SWD(2026) 30 (Annex 1 KPIs, Annex 2 implementation trackers, Annex 3 resilience measures)",
    "dg": "GROW",
    "year": 2026,
    "url": "https://single-market-economy.ec.europa.eu/publications/2026-annual-single-market-and-competitiveness-report_en",
    "docRef": "COM(2026) 46 final; SWD(2026) 30 final; Council ST 5898/26"
  },
  {
    "id": "asmcr-2025",
    "title": "The 2025 Annual Single Market and Competitiveness Report (COM(2025) 26) and KPI annex",
    "dg": "GROW",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-5721-2025-ADD-1/en/pdf",
    "docRef": "COM(2025) 26 final; Council ST 5721/25 + ADD 1"
  },
  {
    "id": "asmcr-2024",
    "title": "The 2024 Annual Single Market and Competitiveness Report (COM(2024) 77)",
    "dg": "GROW",
    "year": 2024,
    "url": "https://data.consilium.europa.eu/doc/document/ST-6622-2024-INIT/en/pdf",
    "docRef": "COM(2024) 77 final; Council ST 6622/24"
  },
  {
    "id": "compass-2025",
    "title": "A Competitiveness Compass for the EU",
    "dg": "other",
    "year": 2025,
    "url": "https://publications.europa.eu/resource/celex/52025DC0030",
    "docRef": "COM(2025) 30 final"
  },
  {
    "id": "swd-2021-352",
    "title": "Strategic dependencies and capacities (Commission staff working document accompanying the 2021 Industrial Strategy update)",
    "dg": "GROW",
    "year": 2021,
    "url": "https://www.parlament.gv.at/dokument/XXVII/EU/60419/imfname_11064800.pdf",
    "docRef": "SWD(2021) 352 final (Council doc 8553/21 ADD 2)"
  },
  {
    "id": "swd-2022-41",
    "title": "EU strategic dependencies and capacities: second stage of in-depth reviews",
    "dg": "GROW",
    "year": 2022,
    "url": "https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf",
    "docRef": "SWD(2022) 41 final (Council doc 6506/22)"
  },
  {
    "id": "crm-study-2023",
    "title": "Study on the Critical Raw Materials for the EU 2023 – Final Report",
    "dg": "GROW",
    "year": 2023,
    "url": "https://ec.europa.eu/docsroom/documents/54114/attachments/1/translations/en/renditions/native",
    "docRef": "ET-07-23-116-EN-N; doi:10.2873/725585"
  },
  {
    "id": "crma-2024",
    "title": "Regulation (EU) 2024/1252 (Critical Raw Materials Act)",
    "dg": "other",
    "year": 2024,
    "url": "https://publications.europa.eu/resource/celex/32024R1252",
    "docRef": "CELEX 32024R1252"
  },
  {
    "id": "nzia-2024",
    "title": "Regulation (EU) 2024/1735 (Net-Zero Industry Act)",
    "dg": "other",
    "year": 2024,
    "url": "https://publications.europa.eu/resource/celex/32024R1735",
    "docRef": "CELEX 32024R1735"
  },
  {
    "id": "cid-2025",
    "title": "The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation",
    "dg": "GROW",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-6515-2025-INIT/en/pdf",
    "docRef": "COM(2025) 85 final (Council doc 6515/25)"
  },
  {
    "id": "eca-sr-04-2026",
    "title": "ECA Special Report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
    "dg": "other",
    "year": 2026,
    "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
    "docRef": "ECA SR 04/2026"
  },
  {
    "id": "eca-sr-04-2026-replies",
    "title": "Replies of the European Commission to ECA Special Report 04/2026",
    "dg": "GROW",
    "year": 2026,
    "url": "https://www.eca.europa.eu/Lists/ECAReplies/COM-Replies-SR-2026-04/COM-Replies-SR-2026-04_EN.pdf"
  },
  {
    "id": "jrc-ceto-pv-2025",
    "title": "Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report",
    "dg": "other",
    "year": 2025,
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
    "docRef": "JRC144141; doi:10.2760/8421832"
  },
  {
    "id": "sdd-2026",
    "title": "2026 State of the Digital Decade report (Communication and Annex 1), DG CNECT",
    "dg": "other",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-INIT/en/pdf",
    "docRef": "COM(2026) 288 final and annex (Council doc 10476/26 and ADD 1)"
  },
  {
    "id": "eca-sr-12-2025",
    "title": "ECA Special Report 12/2025 on the EU's strategy for microchips",
    "dg": "other",
    "year": 2025,
    "url": "https://eca.europa.eu/ECAPublications/SR-2025-12/SR-2025-12_EN.pdf",
    "docRef": "ECA SR 12/2025"
  },
  {
    "id": "eis-2026",
    "title": "European Innovation Scoreboard 2026 (DG RTD with DG GROW Chief Economist unit)",
    "dg": "GROW",
    "year": 2026,
    "url": "https://research-and-innovation.ec.europa.eu/knowledge-publications-tools-and-data/publications/all-publications/european-innovation-scoreboard-2026_en",
    "docRef": "ISBN 978-92-68-40930-5, doi:10.2777/4615399"
  },
  {
    "id": "eis-2025",
    "title": "European Innovation Scoreboard 2025 (DG RTD with DG GROW Chief Economist unit)",
    "dg": "GROW",
    "year": 2025,
    "url": "https://research-and-innovation.ec.europa.eu/knowledge-publications-tools-and-data/publications/all-publications/european-innovation-scoreboard-2025_en",
    "docRef": "ISBN 978-92-68-28502-2, doi:10.2777/3239776"
  },
  {
    "id": "rd-scoreboard-2025",
    "title": "The 2025 EU Industrial R&D Investment Scoreboard (JRC / DG RTD)",
    "dg": "other",
    "year": 2025,
    "url": "https://publications.jrc.ec.europa.eu/repository/handle/JRC144638",
    "docRef": "JRC144638, ISBN 978-92-68-34801-7, doi:10.2760/7802619"
  },
  {
    "id": "sme-annual-2026",
    "title": "Annual Report on European SMEs 2025/2026 – SME Performance Review (JRC / DG GROW)",
    "dg": "GROW",
    "year": 2026,
    "url": "https://publications.jrc.ec.europa.eu/repository/handle/JRC147223",
    "docRef": "JRC147223, ISBN 978-92-68-40927-5, doi:10.2760/7582667"
  },
  {
    "id": "sme-annual-2025",
    "title": "Annual Report on European SMEs 2024/2025 – SME Performance Review (JRC / DG GROW)",
    "dg": "GROW",
    "year": 2025,
    "url": "https://webgate.ec.europa.eu/circabc-ewpp/d/d/workspace/SpacesStore/cc93d53c-13f1-41b7-b188-81f2b0e208cf/download",
    "docRef": "JRC142263, ISBN 978-92-68-27527-6, doi:10.2760/7714438"
  },
  {
    "id": "startup-scaleup-strategy-2025",
    "title": "The EU Startup and Scaleup Strategy – Choose Europe to start and scale",
    "dg": "other",
    "year": 2025,
    "url": "https://publications.europa.eu/resource/celex/52025DC0270",
    "docRef": "COM(2025) 270 final, 28.5.2025 (CELEX 52025DC0270)"
  },
  {
    "id": "ie-2026",
    "title": "Report on the Implementation and Enforcement of EU Trade and Economic Security Policy (sixth report, covering 2025)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "docRef": "COM(2026) 506 final (Council ST 13704/26)"
  },
  {
    "id": "ie-2025",
    "title": "Report on the Implementation and Enforcement of EU Trade Policy (fifth report, covering 2024 and the first seven months of 2025)",
    "dg": "TRADE",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-15024-2025-INIT/en/pdf",
    "docRef": "COM(2025) 920 final (Council ST 15024/25)"
  },
  {
    "id": "ie-2026-pur",
    "title": "Preference utilisation and duty savings on EU exports 2023-2025 (data annex to the 2026 implementation and enforcement report; 'experimental data', last update 22/09/2026)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://circabc.europa.eu/rest/download/51db8ef5-c4dc-461c-9a9e-ce2d9d7c3628",
    "docRef": "none (CIRCABC file linked from https://policy.trade.ec.europa.eu/enforcement-and-protection/implementing-and-enforcing-eu-trade-agreements_en)"
  },
  {
    "id": "ie-2026-newbar",
    "title": "New barriers registered in 2025 (list annexed to the 2026 implementation and enforcement report)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://circabc.europa.eu/rest/download/ea3f6216-f88f-4d2d-acaf-cfc26ba65c07",
    "docRef": "none (CIRCABC file)"
  },
  {
    "id": "tdi-2026",
    "title": "44th Annual Report on the EU's Anti-Dumping, Anti-Subsidy and Safeguard activities and the Use of Trade Defence Instruments by Third Countries targeting the EU in 2025",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "docRef": "COM(2026) 475 final (Council ST 13332/26)"
  },
  {
    "id": "tdi-2026-swd",
    "title": "Staff Working Document accompanying the 44th Annual Report on trade defence activities",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-ADD-1/en/pdf",
    "docRef": "SWD(2026) 277 final (Council ST 13332/26 ADD 1)"
  },
  {
    "id": "jrc-exports-jobs-2021",
    "title": "More crucial than ever: employment content of Extra-EU exports (JRC/DG TRADE brief accompanying 'EU exports to the world: effects on employment')",
    "dg": "TRADE",
    "year": 2021,
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC126043/jrc126043.pdf",
    "docRef": "JRC126043"
  },
  {
    "id": "estat-figaro-2026",
    "title": "Eurostat news: 32 million jobs linked to non-EU final demand in 2024 (FIGARO)",
    "dg": "other",
    "year": 2026,
    "url": "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260720-1",
    "docRef": "none (datasets naio_10_fgdfi, naio_10_fgdfef)"
  },
  {
    "id": "dgtrade-statguide-2026",
    "title": "DG Trade statistical pocket guide, August 2026 (Trade statistical guide 2026)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
    "docRef": "Publications Office cellar e08c5489-9dcf-11f1-b25c-01aa75ed71a1; data extracted 30-07-2026"
  },
  {
    "id": "dgtrade-ce-marketshares-2026",
    "title": "An analysis of the evolution of EU market shares in exports of goods between 2010 and 2024 (Chief Economist Note, Issue 3)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://circabc.europa.eu/rest/download/6b07786f-5377-4d17-9dc9-9d1a3a38256c",
    "docRef": "ISSN 2034-9815, April 2026"
  },
  {
    "id": "dgtrade-ce-dependencies-2026",
    "title": "EU foreign dependencies: assessment of trade and geopolitical vulnerabilities (Chief Economist Note, Issue 2)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://circabc.europa.eu/rest/download/a2e01f42-cfac-4669-bb18-fe287788bd1d",
    "docRef": "ISSN 2034-9815, March 2026"
  },
  {
    "id": "tdi-annual-report-2026",
    "title": "44th Annual Report on the EU's anti-dumping, anti-subsidy and safeguard activities (2025), incl. import surveillance task force",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "docRef": "COM(2026) 475 final; SWD(2026) 277; Council doc 13332/26"
  },
  {
    "id": "implementation-report-2026",
    "title": "Report on the Implementation and Enforcement of EU Trade and Economic Security Policy",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "docRef": "COM(2026) 506 final; Council doc 13704/26"
  },
  {
    "id": "dgtrade-factsheet-china-2026",
    "title": "European Union, trade in goods with China (DG TRADE country factsheet)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_china_en.pdf",
    "docRef": "none (factsheet dated 20-05-2026, Units R4/A2)"
  },
  {
    "id": "dgtrade-factsheet-usa-2026",
    "title": "European Union, trade in goods with USA (DG TRADE country factsheet)",
    "dg": "TRADE",
    "year": 2026,
    "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_usa_en.pdf",
    "docRef": "none (factsheet dated 20-05-2026, Units R4/A2)"
  },
  {
    "id": "ecfin-af2026",
    "title": "European Economic Forecast, Autumn 2026 (incl. box on China's export and import performance)",
    "dg": "other",
    "year": 2026,
    "url": "https://economy-finance.ec.europa.eu/document/download/e6bb4d2e-5c46-44e6-a716-6624a57494f3_en?filename=ip348_en.pdf",
    "docRef": "Institutional Paper 348 (DG ECFIN), 17 November 2026"
  },
  {
    "id": "eurostat-ext-st-eu27-2020sitc",
    "title": "Eurostat, EU27 (from 2020) trade by SITC product group, monthly (ext_st_eu27_2020sitc)",
    "dg": "other",
    "year": 2026,
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ext_st_eu27_2020sitc?format=JSON&lang=EN&sinceTimePeriod=2024-01&partner=US&sitc06=TOTAL&stk_flow=EXP&indic_et=TRD_VAL&geo=EU27_2020",
    "docRef": "dataset updated 2026-11-13"
  },
  {
    "id": "draghi-2024",
    "title": "The future of European competitiveness (Draghi report), Part A: A competitiveness strategy for Europe; Part B: In-depth analysis and recommendations",
    "dg": "other",
    "year": 2024,
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "docRef": "Part A doi:10.2872/9356120; Part B at https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf"
  },
  {
    "id": "letta-2024",
    "title": "Much more than a market: Speed, Security, Solidarity (Letta report on the future of the Single Market)",
    "dg": "other",
    "year": 2024,
    "url": "https://institutdelors.eu/content/uploads/2025/04/Much-more-than-a-market.pdf",
    "docRef": "Presented to the European Council, 18 April 2024. The Council-hosted copy (consilium.europa.eu/media/ny3j24sm/...) returned a 403 bot check; text read from the Institut Jacques Delors copy."
  },
  {
    "id": "oecd-pdb",
    "title": "OECD Productivity Database (DSD_PDB@DF_PDB v2.0), SDMX API, GDP per hour worked",
    "dg": "other",
    "year": 2026,
    "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_PDB@DF_PDB,2.0/EU27_2020+USA.A.GDPHRS.......?startPeriod=2014&format=csvfilewithlabels"
  },
  {
    "id": "oecd-naag",
    "title": "OECD National Accounts at a Glance (DSD_NAAG@DF_NAAG_I and DF_NAAG_III_GFCF), SDMX API",
    "dg": "other",
    "year": 2026,
    "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAAG@DF_NAAG_III_GFCF,1.0/A.EU+USA+CHN+JPN..........?startPeriod=2015&format=csvfilewithlabels"
  },
  {
    "id": "commission-simplification",
    "title": "European Commission, Simplification topic page (omnibus proposals, savings tracker)",
    "dg": "other",
    "year": 2026,
    "url": "https://commission.europa.eu/topics/competitiveness/simplification_en",
    "docRef": "Web page carrying a 31 July 2026 status line; retrieved 2026-12-02"
  },
  {
    "id": "omnibus-i-ii-press-release",
    "title": "Commission simplifies rules on sustainability and EU investments, delivering over EUR 6 billion in administrative relief (press release IP/25/614)",
    "dg": "other",
    "year": 2025,
    "url": "https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_25_614/IP",
    "docRef": "IP/25/614, 26 February 2025"
  },
  {
    "id": "epc-2025",
    "title": "Report on energy prices and costs in Europe (6th report, self-described 2024 edition)",
    "dg": "other",
    "year": 2025,
    "url": "https://energy.ec.europa.eu/data-and-analysis/energy-prices-and-costs-europe_en",
    "docRef": "COM(2025) 72 final (DG ENER); underlying study Trinomics et al. (2024)"
  },
  {
    "id": "aeap-2025",
    "title": "Action Plan for Affordable Energy",
    "dg": "other",
    "year": 2025,
    "url": "https://publications.europa.eu/resource/celex/52025DC0079",
    "docRef": "COM(2025) 79 final (DG ENER)"
  },
  {
    "id": "acer-key-developments-2026",
    "title": "Key developments in EU electricity and gas markets, 2026 Monitoring Report",
    "dg": "other",
    "year": 2026,
    "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
    "docRef": "ACER, 16 March 2026"
  },
  {
    "id": "carbon-market-report-2025",
    "title": "Report on the functioning of the European carbon market in 2025",
    "dg": "other",
    "year": 2026,
    "url": "https://ec.europa.eu/transparency/documents-register/api/files/COM(2026)596_0/090166e53689632f",
    "docRef": "COM(2026) 596 final; SWD(2026) 329 final; Council ST 15651/26 (DG CLIMA)"
  },
  {
    "id": "ecb-eb-2026-1-electricity-box",
    "title": "Drivers of electricity prices across households and energy-intensive industries and their importance for the EU's decarbonisation objectives",
    "dg": "other",
    "year": 2026,
    "url": "https://www.ecb.europa.eu/press/economic-bulletin/focus/2026/html/ecb.ebbox202601_02~a552b71378.en.html",
    "docRef": "ECB Economic Bulletin, Issue 1/2026, Box 2"
  },
  {
    "id": "cefic-closures-radar-2026",
    "title": "European Chemical Closures & Investments Radar 2022-2025",
    "dg": "other",
    "year": 2026,
    "url": "https://cefic.org/app/uploads/2026/01/European-Chemical-Closures-and-Investments-Radar-2022-2025.pdf",
    "docRef": "Industry association report (Cefic, prepared by Roland Berger)"
  },
  {
    "id": "iea-electricity-2026",
    "title": "IEA Electricity 2026, Prices chapter",
    "dg": "other",
    "year": 2026,
    "url": "https://www.iea.org/reports/electricity-2026/prices",
    "docRef": "none (page blocked by bot challenge; snippet only)"
  }
];

export const INDICATORS: Indicator[] = [
  {
    "id": "eu-industrial-electricity-price-band-id",
    "pillar": "energy",
    "name": "Electricity price for non-household consumers, band ID (2–20 GWh/yr), excl. VAT and recoverable taxes",
    "unit": "€/kWh",
    "higherIsBetter": false,
    "eu": {
      "value": 0.1559,
      "year": "2026-S1"
    },
    "euEarlier": {
      "value": 0.1045,
      "year": "2019-S1"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat nrg_pc_205 (dataset updated 2026-10-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_pc_205?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&nrg_cons=MWH2000-19999&tax=X_VAT&currency=EUR&unit=KWH",
      "date": "2026-10-19",
      "locator": "EU27_2020, time 2026-S1 vs 2019-S1"
    },
    "confidence": "verified",
    "note": "Dataset nrg_pc_205; filters siec=E7000, nrg_cons=MWH2000-19999 (band ID), tax=X_VAT (excluding VAT and other recoverable taxes and levies), currency=EUR, unit=KWH, geo=EU27_2020. Latest half-year is +49 % on 2019-S1 but down from the 2022-S2 peak of 0.2016; nominal euros, no US/China comparator in this Eurostat table. Excluding all taxes (X_TAX) the same band is 0.1306 (2026-S1) vs 0.0747 (2019-S1)."
  },
  {
    "id": "eu-industrial-gas-price-band-i3",
    "pillar": "energy",
    "name": "Gas price for non-household consumers, band I3 (10 000–100 000 GJ/yr), excl. VAT and recoverable taxes",
    "unit": "€/kWh",
    "higherIsBetter": false,
    "eu": {
      "value": 0.0616,
      "year": "2026-S1"
    },
    "euEarlier": {
      "value": 0.0335,
      "year": "2019-S1"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat nrg_pc_203 (dataset updated 2026-10-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_pc_203?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&nrg_cons=GJ10000-99999&tax=X_VAT&currency=EUR&unit=KWH",
      "date": "2026-10-19",
      "locator": "EU27_2020, time 2026-S1 vs 2019-S1"
    },
    "confidence": "verified",
    "note": "Dataset nrg_pc_203; filters nrg_cons=GJ10000-99999 (band I3), tax=X_VAT, currency=EUR, unit=KWH (gross calorific value), geo=EU27_2020. Latest half-year is about 84 % above 2019-S1, well below the 2022-S2 peak of 0.0867; nominal euros."
  },
  {
    "id": "eu-gerd-pc-gdp",
    "pillar": "innovation",
    "name": "Gross domestic expenditure on R&D (GERD), all sectors",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 2.26,
      "year": "2024"
    },
    "euEarlier": {
      "value": 2.1,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US",
        "value": 3.44,
        "year": "2024"
      },
      {
        "label": "China (excl. Hong Kong)",
        "value": 2.69,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 3.48,
        "year": "2024"
      },
      {
        "label": "South Korea",
        "value": 5.13,
        "year": "2024"
      }
    ],
    "target": {
      "value": 3.0,
      "year": "None",
      "label": "Union-level target of investing 3 % of Union GDP in R&D (Council Recommendation (EU) 2021/2122, point 4; no end date)"
    },
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat rd_e_gerdtot (dataset updated 2026-11-03)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/rd_e_gerdtot?geo=EU27_2020&geo=US&geo=CN_X_HK&geo=JP&geo=KR&format=JSON&lang=EN&sinceTimePeriod=2015&sectperf=TOTAL&unit=PC_GDP",
      "date": "2026-11-03",
      "locator": "sectperf=TOTAL, unit=PC_GDP, 2024"
    },
    "confidence": "verified",
    "note": "Dataset rd_e_gerdtot; filters sectperf=TOTAL, unit=PC_GDP, geo EU27_2020/US/CN_X_HK/JP/KR. EU values 2016-2024 carry Eurostat flag 'e' (estimated); US 2024 flagged 'de' (definition differs, estimated). Target sourced from CELEX 32021H2122 (Cellar text, section III point 4), which carries no target year."
  },
  {
    "id": "eu-berd-pc-gdp",
    "pillar": "innovation",
    "name": "Business enterprise R&D expenditure (BERD)",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 1.5,
      "year": "2024"
    },
    "euEarlier": {
      "value": 1.5,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "US",
        "value": 2.67,
        "year": "2024"
      },
      {
        "label": "China (excl. Hong Kong)",
        "value": 2.09,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 2.75,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat rd_e_gerdtot (dataset updated 2026-11-03)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/rd_e_gerdtot?geo=EU27_2020&geo=US&geo=CN_X_HK&geo=JP&format=JSON&lang=EN&sinceTimePeriod=2023&sectperf=BES&unit=PC_GDP",
      "date": "2026-11-03",
      "locator": "sectperf=BES, unit=PC_GDP, 2024"
    },
    "confidence": "verified",
    "note": "Dataset rd_e_gerdtot; filters sectperf=BES (business enterprise sector), unit=PC_GDP. EU values flagged 'e'; US 2024 flagged 'e'. The business-sector gap (about 1.2 points of GDP vs the US) accounts for most of the total GERD gap."
  },
  {
    "id": "eu-real-labour-productivity-per-hour",
    "pillar": "productivity",
    "name": "Real labour productivity per hour worked",
    "unit": "index 2015=100",
    "higherIsBetter": true,
    "eu": {
      "value": 107.415,
      "year": "2025"
    },
    "euEarlier": {
      "value": 100.0,
      "year": "2015"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat nama_10_lp_ulc (dataset updated 2026-11-30)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_lp_ulc?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015&na_item=RLPR_HW&unit=I15&unit=PCH_PRE",
      "date": "2026-11-30",
      "locator": "na_item=RLPR_HW, unit=I15, 2025"
    },
    "confidence": "verified",
    "note": "Dataset nama_10_lp_ulc; filters na_item=RLPR_HW, unit=I15 (and PCH_PRE for annual growth), geo=EU27_2020. Cumulative growth 2015-2025 of 7.4 %, roughly 0.7 % a year; annual change was -0.8 % in 2023, 0.4 % in 2024 and 1.3 % in 2025. No US comparator in this table, so it shows the EU trend only, not the level gap."
  },
  {
    "id": "eu-gfcf-pc-gdp",
    "pillar": "investment",
    "name": "Gross fixed capital formation (total economy)",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 21.5,
      "year": "2025"
    },
    "euEarlier": {
      "value": 20.0,
      "year": "2015"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat nama_10_gdp (dataset updated 2026-11-30)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_gdp?geo=EU27_2020&geo=US&format=JSON&lang=EN&sinceTimePeriod=2015&na_item=P51G&unit=PC_GDP",
      "date": "2026-11-30",
      "locator": "na_item=P51G, unit=PC_GDP, 2025"
    },
    "confidence": "verified",
    "note": "Dataset nama_10_gdp; filters na_item=P51G, unit=PC_GDP, geo=EU27_2020 (the query also requested geo=US but Eurostat returned no US series). Peaked at 22.1 % in 2022-2023 and fell to 21.3 % in 2024. Covers public and private, residential and non-residential investment, so it is not a measure of productive business investment alone."
  },
  {
    "id": "eu-industrial-production-manufacturing",
    "pillar": "productivity",
    "name": "Industrial production index, manufacturing (NACE C)",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 101.3,
      "year": "2025"
    },
    "euEarlier": {
      "value": 98.6,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inpr_a (dataset updated 2026-11-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
      "date": "2026-11-19",
      "locator": "nace_r2=C, s_adj=CA, unit=I21, 2025"
    },
    "confidence": "verified",
    "note": "Dataset sts_inpr_a; filters nace_r2=C, s_adj=CA (calendar adjusted), unit=I21, geo=EU27_2020. The aggregate is held up by pharmaceuticals (C21 at 153.2 in 2025); energy-intensive sectors are well below 2021 (see separate indicators)."
  },
  {
    "id": "eu-industrial-production-c20-chemicals",
    "pillar": "energy",
    "name": "Industrial production index, chemicals (NACE C20)",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 80.8,
      "year": "2025"
    },
    "euEarlier": {
      "value": 96.2,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inpr_a (dataset updated 2026-11-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
      "date": "2026-11-19",
      "locator": "nace_r2=C20, s_adj=CA, unit=I21, 2025"
    },
    "confidence": "verified",
    "note": "Dataset sts_inpr_a; filters nace_r2=C20, s_adj=CA, unit=I21, geo=EU27_2020. Output fell every year after 2021 (96.2, 86.1, 83.5, 80.8 for 2022-2025): a 19 % drop in volume. Production volume only; it does not separate demand, price and relocation effects."
  },
  {
    "id": "eu-industrial-production-c24-basic-metals",
    "pillar": "energy",
    "name": "Industrial production index, basic metals (NACE C24)",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 88.9,
      "year": "2025"
    },
    "euEarlier": {
      "value": 101.3,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inpr_a (dataset updated 2026-11-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
      "date": "2026-11-19",
      "locator": "nace_r2=C24, s_adj=CA, unit=I21, 2025"
    },
    "confidence": "verified",
    "note": "Dataset sts_inpr_a; filters nace_r2=C24, s_adj=CA, unit=I21, geo=EU27_2020. Roughly 11 % below 2021 and 12 % below 2019; flat between 2024 (88.8) and 2025."
  },
  {
    "id": "eu-industrial-production-c23-non-metallic-minerals",
    "pillar": "energy",
    "name": "Industrial production index, other non-metallic mineral products (NACE C23: cement, glass, ceramics)",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 85.1,
      "year": "2025"
    },
    "euEarlier": {
      "value": 95.4,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inpr_a (dataset updated 2026-11-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
      "date": "2026-11-19",
      "locator": "nace_r2=C23, s_adj=CA, unit=I21, 2025"
    },
    "confidence": "verified",
    "note": "Dataset sts_inpr_a; filters nace_r2=C23, s_adj=CA, unit=I21, geo=EU27_2020. About 15 % below 2021. C23 is also sensitive to construction demand, so not all of the decline is attributable to energy costs."
  },
  {
    "id": "eu-industrial-production-c17-paper",
    "pillar": "energy",
    "name": "Industrial production index, paper and paper products (NACE C17)",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 91.5,
      "year": "2025"
    },
    "euEarlier": {
      "value": 97.9,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inpr_a (dataset updated 2026-11-19)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
      "date": "2026-11-19",
      "locator": "nace_r2=C17, s_adj=CA, unit=I21, 2025"
    },
    "confidence": "verified",
    "note": "Dataset sts_inpr_a; filters nace_r2=C17, s_adj=CA, unit=I21, geo=EU27_2020. Low point 89.5 in 2023, partial recovery since."
  },
  {
    "id": "eu-ict-specialists-share-employment",
    "pillar": "digital",
    "name": "Employed ICT specialists",
    "unit": "% of total employment",
    "higherIsBetter": true,
    "eu": {
      "value": 5.0,
      "year": "2025"
    },
    "euEarlier": {
      "value": 3.5,
      "year": "2015"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat isoc_sks_itspt (dataset updated 2026-04-17)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_sks_itspt?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015",
      "date": "2026-04-17",
      "locator": "unit=PC_EMP and THS_PER, 2025"
    },
    "confidence": "verified",
    "note": "Dataset isoc_sks_itspt; units PC_EMP and THS_PER, geo=EU27_2020. Headcount 10 450.8 thousand in 2025 (6 555.0 thousand in 2015) against the 20 million target, i.e. about 52 % of the way. All EU values flagged 'e'; 2021 flagged 'b' (break). The Digital Decade target (Decision (EU) 2022/2481, Art. 4(1)(1)(b)) is a headcount of 20 million, not a share, so it is not attached as a target on this %-of-employment series."
  },
  {
    "id": "eu-basic-digital-skills",
    "pillar": "skills",
    "name": "Individuals aged 16-74 with at least basic overall digital skills",
    "unit": "% of individuals",
    "higherIsBetter": true,
    "eu": {
      "value": 60.4,
      "year": "2025"
    },
    "euEarlier": {
      "value": 53.92,
      "year": "2021"
    },
    "comparators": [],
    "target": {
      "value": 80.0,
      "year": "2030",
      "label": "At least 80 % of those aged 16-74 with at least basic digital skills (Decision (EU) 2022/2481, Art. 4(1)(1)(a))"
    },
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat isoc_sk_dskl_i21 (dataset updated 2026-04-17)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_sk_dskl_i21?geo=EU27_2020&format=JSON&lang=EN&ind_type=IND_TOTAL&indic_is=I_DSK2_BAB&unit=PC_IND",
      "date": "2026-04-17",
      "locator": "indic_is=I_DSK2_BAB, ind_type=IND_TOTAL, unit=PC_IND, 2025"
    },
    "confidence": "verified",
    "note": "Dataset isoc_sk_dskl_i21; filters indic_is=I_DSK2_BAB, ind_type=IND_TOTAL, unit=PC_IND, geo=EU27_2020. Survey is biennial (2021, 2023, 2025); the methodology starts in 2021, so no pre-2021 comparison is possible."
  },
  {
    "id": "eu-enterprises-using-ai",
    "pillar": "digital",
    "name": "Enterprises (10+ employees) using at least one AI technology",
    "unit": "% of enterprises",
    "higherIsBetter": true,
    "eu": {
      "value": 19.95,
      "year": "2025"
    },
    "euEarlier": {
      "value": 7.65,
      "year": "2021"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat isoc_eb_ai (dataset updated 2026-06-15)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_eb_ai?geo=EU27_2020&format=JSON&lang=EN&size_emp=GE10&nace_r2=C10-S951_X_K&unit=PC_ENT&indic_is=E_AI_TANY",
      "date": "2026-06-15",
      "locator": "indic_is=E_AI_TANY, size_emp=GE10, nace_r2=C10-S951_X_K, 2025"
    },
    "confidence": "verified",
    "note": "Dataset isoc_eb_ai; filters indic_is=E_AI_TANY, size_emp=GE10, nace_r2=C10-S951_X_K (all activities excl. financial sector), unit=PC_ENT. The Digital Decade target of 75 % adoption covers cloud, big data or AI together, so it is not directly comparable with this AI-only indicator and is not shown as a target."
  },
  {
    "id": "eu-job-vacancy-rate",
    "pillar": "skills",
    "name": "Job vacancy rate, industry, construction and services (NACE B-S)",
    "unit": "% of posts",
    "higherIsBetter": false,
    "eu": {
      "value": 2.1,
      "year": "2025"
    },
    "euEarlier": {
      "value": 1.5,
      "year": "2015"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat jvs_a_rate_r2 (dataset updated 2026-03-20)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/jvs_a_rate_r2?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015&nace_r2=B-S&sizeclas=TOTAL&unit=AVG_A",
      "date": "2026-03-20",
      "locator": "nace_r2=B-S, sizeclas=TOTAL, unit=AVG_A, 2025"
    },
    "confidence": "verified",
    "note": "Dataset jvs_a_rate_r2; filters nace_r2=B-S, sizeclas=TOTAL, unit=AVG_A, geo=EU27_2020. Proxy for labour-market tightness: peaked at 3.0 % in 2022 and has eased each year since. It does not measure skills mismatch directly."
  },
  {
    "id": "eu-employment-rate-20-64",
    "pillar": "skills",
    "name": "Employment rate, age 20-64",
    "unit": "% of population",
    "higherIsBetter": true,
    "eu": {
      "value": 76.1,
      "year": "2025"
    },
    "euEarlier": {
      "value": 68.5,
      "year": "2015"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat lfsi_emp_a (dataset updated 2026-11-06)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsi_emp_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015&age=Y20-64&sex=T&indic_em=EMP_LFS&unit=PC_POP",
      "date": "2026-11-06",
      "locator": "age=Y20-64, sex=T, indic_em=EMP_LFS, unit=PC_POP, 2025"
    },
    "confidence": "verified",
    "note": "Dataset lfsi_emp_a; filters age=Y20-64, sex=T, indic_em=EMP_LFS, unit=PC_POP, geo=EU27_2020. Rose in every year except 2020. The 78 % 2030 social target was not fetched from a primary text in this pass and is therefore not shown."
  },
  {
    "id": "eu-venture-capital-pc-gdp",
    "pillar": "investment",
    "name": "Venture capital investment (market statistics), all stages",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 0.0651,
      "year": "2025"
    },
    "euEarlier": {
      "value": 0.0786,
      "year": "2022"
    },
    "comparators": [
      {
        "label": "US",
        "value": 0.6244,
        "year": "2025"
      },
      {
        "label": "United Kingdom",
        "value": 0.1624,
        "year": "2025"
      },
      {
        "label": "South Korea",
        "value": 0.1404,
        "year": "2025"
      },
      {
        "label": "Canada",
        "value": 0.1845,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "oecd-sdmx",
    "source": {
      "label": "OECD SDMX DSD_VC@DF_VC_INV (venture capital investments, market statistics)",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_VC@DF_VC_INV,1.0/all?startPeriod=2022&format=csvfilewithlabels",
      "date": "2026-12-01",
      "locator": "BUSINESS_DEVELOPMENT_STAGE=_T, UNIT_MEASURE=PT_B1GQ and USD_EXC, 2022-2025"
    },
    "confidence": "verified",
    "note": "Eurostat has no current venture-capital table, so OECD dataflow OECD.SDD.TPS:DSD_VC@DF_VC_INV(1.0) was used. OECD publishes no EU aggregate: the EU value is DERIVED by this agent as the sum of USD_EXC investment across the 25 EU member states in the dataflow (Cyprus and Malta absent) divided by the sum of each country's implied GDP (USD_EXC / PT_B1GQ); EU-25 total was USD 13 791 million in 2025. Comparators are OECD's own country values (PT_B1GQ). Germany 0.0548 % and France 0.0781 % in 2025."
  },
  {
    "id": "asmcr-labour-productivity-vs-us",
    "pillar": "productivity",
    "name": "Labour productivity (GDP per hour worked, PPP), EU relative to US",
    "unit": "% of US level",
    "higherIsBetter": true,
    "eu": {
      "value": 78.5,
      "year": "2024"
    },
    "euEarlier": {
      "value": 78.0,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "US",
        "value": 100.0,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI table, KPI 1; SWD(2026) 30 p. 6 (Figure 1)"
    },
    "confidence": "verified",
    "note": "ASMCR KPI 1 (AMECO GDP in PPS per hour worked). SWD Annex 1 states the gap has persisted for 30 years and is 'currently 21% lower'; the 2025 edition gave 77.8% (2023) on an earlier data vintage, so editions should not be spliced."
  },
  {
    "id": "asmcr-intra-eu-goods-trade",
    "pillar": "single-market",
    "name": "Intra-EU trade in goods as share of EU GDP",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 22.0,
      "year": "2024"
    },
    "euEarlier": {
      "value": 23.5,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI table, KPI 2"
    },
    "confidence": "verified",
    "note": "Average of intra-EU imports and exports. Services stood at 7.9% (2024) vs 7.7% (2023). The report attributes much of the goods swing to energy-price fluctuations and calls integration a 'plateau'."
  },
  {
    "id": "asmcr-conformity-deficit",
    "pillar": "regulation",
    "name": "Conformity deficit: share of transposed Single Market directives with infringement proceedings for incorrect transposition",
    "unit": "% of directives",
    "higherIsBetter": false,
    "eu": {
      "value": 1.1,
      "year": "2025"
    },
    "euEarlier": {
      "value": 0.9,
      "year": "2024"
    },
    "comparators": [],
    "target": {
      "value": 0.5,
      "year": "ongoing",
      "label": "Target <= 0.5%"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI 4; p. 5"
    },
    "confidence": "verified",
    "note": "Measures Member State ownership of Single Market law (one of the 'Terrible Ten'). The 2024 edition reported 1.2% (2023) on the same concept."
  },
  {
    "id": "asmcr-ease-regulatory-compliance",
    "pillar": "regulation",
    "name": "Ease of regulatory compliance (WEF Executive Opinion Survey)",
    "unit": "index 1-7",
    "higherIsBetter": true,
    "eu": {
      "value": 3.89,
      "year": "2025"
    },
    "euEarlier": {
      "value": 3.66,
      "year": "2024"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI 5; SWD(2026) 30 p. 10"
    },
    "confidence": "verified",
    "note": "Perception survey (1 = overly complex, 7 = extremely easy). Despite the year-on-year rise in the table, the report text calls it 'broadly stable'; treat movements as noisy."
  },
  {
    "id": "asmcr-standard-setting-length",
    "pillar": "single-market",
    "name": "Average length of the drafting stage of European standards",
    "unit": "years",
    "higherIsBetter": false,
    "eu": {
      "value": 4.0,
      "year": "2024"
    },
    "euEarlier": {
      "value": 3.2,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI 7; p. 4"
    },
    "confidence": "verified",
    "note": "Slow standardisation is one of the 'Terrible Ten' barriers; relevant to new clean technologies needing harmonised standards."
  },
  {
    "id": "asmcr-pct-patents-per-million",
    "pillar": "innovation",
    "name": "PCT patent applications per million inhabitants",
    "unit": "count per million inhabitants",
    "higherIsBetter": true,
    "eu": {
      "value": 98,
      "year": "2023"
    },
    "euEarlier": {
      "value": 104,
      "year": "2022"
    },
    "comparators": [
      {
        "label": "Japan",
        "value": 358,
        "year": "2023"
      },
      {
        "label": "US",
        "value": 156,
        "year": "2023"
      },
      {
        "label": "UK",
        "value": 80,
        "year": "2023"
      },
      {
        "label": "China",
        "value": 40,
        "year": "2023"
      }
    ],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "SWD(2026) 30, Annex 1 Key Performance Indicators",
      "url": "https://publications.europa.eu/resource/celex/52026SC0030",
      "date": "2026-01-30",
      "locator": "p. 18, KPI 13 text"
    },
    "confidence": "verified",
    "note": "PCT series from the SWD annex (OECD data). The headline KPI 13 uses EPO applications (152 per million in 2024, 153 in 2023); the two systems are not comparable."
  },
  {
    "id": "asmcr-ai-adoption",
    "pillar": "digital",
    "name": "Share of enterprises using artificial intelligence",
    "unit": "% of enterprises",
    "higherIsBetter": true,
    "eu": {
      "value": 20.0,
      "year": "2025"
    },
    "euEarlier": {
      "value": 13.5,
      "year": "2024"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 6, KPI 14"
    },
    "confidence": "verified",
    "note": "Enterprises with 10+ employees, excluding finance. Same KPI: data analytics 39.9% (2025) vs 33.2% (2023); cloud 46.7% (2025) vs 38.9% (2023). The 75% target applies to the take-up of these technologies, not AI alone."
  },
  {
    "id": "asmcr-private-investment",
    "pillar": "investment",
    "name": "Private investment (gross fixed capital formation)",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 17.6,
      "year": "2024"
    },
    "euEarlier": {
      "value": 18.6,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 18; p. 9; SWD(2026) 30 p. 23"
    },
    "confidence": "verified",
    "note": "AMECO. The report says private investment fell by 3.2% in 2024 and the share is now on par with the US, after being higher in recent years. No numeric US value is printed."
  },
  {
    "id": "asmcr-venture-capital",
    "pillar": "investment",
    "name": "Venture capital investment",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 0.06,
      "year": "2024"
    },
    "euEarlier": {
      "value": 0.06,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 20; p. 9; SWD(2026) 30 p. 25"
    },
    "confidence": "verified",
    "note": "Report states EU VC is one-tenth of US levels and one-quarter of China's as a share of GDP (ratios only, no comparator values printed). Earlier editions use different data vintages (2024 edition: 0.09% for 2022); do not splice."
  },
  {
    "id": "asmcr-electricity-price-industry",
    "pillar": "energy",
    "name": "Electricity price for non-household consumers, ID band (2-20 GWh/yr), excl. recoverable taxes",
    "unit": "EUR/kWh",
    "higherIsBetter": false,
    "eu": {
      "value": 0.164,
      "year": "2025-S1"
    },
    "euEarlier": {
      "value": 0.1064,
      "year": "2020-S1"
    },
    "comparators": [
      {
        "label": "US (approx.)",
        "value": 0.07,
        "year": "2020-2025"
      }
    ],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 22; p. 10; SWD(2026) 30 p. 27"
    },
    "confidence": "verified",
    "note": "EU value matches Eurostat nrg_pc_205 (EU27_2020, MWH2000-19999, X_VAT, EUR) exactly (0.164 in 2025-S1, 0.163 in 2024-S1); euEarlier 2020-S1 from that series. The US value is the SWD's 'around EUR 0.07/KWh' over the period, not a point estimate. Eurostat now shows 0.1559 for 2026-S1 (after the report)."
  },
  {
    "id": "asmcr-electrification-rate",
    "pillar": "energy",
    "name": "Electricity as share of final energy consumption",
    "unit": "% of final energy consumption",
    "higherIsBetter": true,
    "eu": {
      "value": 22.9,
      "year": "2023"
    },
    "euEarlier": {
      "value": 22.9,
      "year": "2022"
    },
    "comparators": [],
    "target": {
      "value": 32,
      "year": "2030",
      "label": "Clean Industrial Deal electrification objective"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 23; p. 10; SWD(2026) 30 p. 28"
    },
    "confidence": "verified",
    "note": "No 2024 data at publication. SWD says the share has stayed around 23% for a decade. The 2025 edition printed 21.3% (2022), a different vintage or definition; not spliced."
  },
  {
    "id": "asmcr-renewables-share",
    "pillar": "cleantech",
    "name": "Share of energy from renewable sources in gross final energy consumption",
    "unit": "% of gross final energy consumption",
    "higherIsBetter": true,
    "eu": {
      "value": 25.2,
      "year": "2024"
    },
    "euEarlier": {
      "value": 17.8,
      "year": "2015"
    },
    "comparators": [],
    "target": {
      "value": 42.5,
      "year": "2030",
      "label": "RED III binding target"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 24; p. 10; SWD(2026) 30 p. 29"
    },
    "confidence": "verified",
    "note": "euEarlier from Eurostat nrg_ind_ren (EU27_2020, REN, PC; 17.82 in 2015), which reproduces the ASMCR 2024 value (25.24). Eurostat now also shows 26.2 for 2025. SWD: renewables in electricity rose from 37.4% (2020) to 47.5% (2024)."
  },
  {
    "id": "asmcr-renewable-capacity-additions",
    "pillar": "cleantech",
    "name": "Annual additions of renewable electricity generation capacity",
    "unit": "GW per year",
    "higherIsBetter": true,
    "eu": {
      "value": 68,
      "year": "2024"
    },
    "euEarlier": {
      "value": 67,
      "year": "2023"
    },
    "comparators": [],
    "target": {
      "value": 100,
      "year": "2026-2030 (per year)",
      "label": "Clean Industrial Deal objective of +100 GW/yr"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 8, KPI 25; p. 10; SWD(2026) 30 p. 30"
    },
    "confidence": "verified",
    "note": "Solar reported in AC (DC values divided by 1.2). More than double the 2020 additions, but below the annual objective."
  },
  {
    "id": "asmcr-nzia-manufacturing-benchmark",
    "pillar": "cleantech",
    "name": "Share of NZIA-tracked clean tech components meeting the 40% domestic manufacturing benchmark",
    "unit": "% of technology components",
    "higherIsBetter": true,
    "eu": {
      "value": 22,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 100,
      "year": "2030",
      "label": "All components at the NZIA 40% benchmark"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 11, KPI 28; p. 13; SWD(2026) 30 p. 33"
    },
    "confidence": "verified",
    "note": "6 of 27 components. Data collection began in 2024, so there is no earlier point. Wind, PV inverters and electrolyser stacks exceed the benchmark. Battery materials are weakest: no anode active material capacity, and cathode active materials meet only 4% of demand."
  },
  {
    "id": "asmcr-exvi-external-vulnerability",
    "pillar": "dependencies",
    "name": "External Vulnerability Index (EXVI), strategically important industrial products",
    "unit": "index 0-1 (higher = more vulnerable)",
    "higherIsBetter": false,
    "eu": {
      "value": 0.2,
      "year": "2023"
    },
    "euEarlier": {
      "value": 0.19,
      "year": "2022"
    },
    "comparators": [
      {
        "label": "China",
        "value": 0.12,
        "year": "2023"
      },
      {
        "label": "US",
        "value": 0.28,
        "year": "2023"
      }
    ],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 11, KPI 29; p. 13, footnote 69; SWD(2026) 30 p. 34"
    },
    "confidence": "verified",
    "note": "DG GROW Chief Economist composite of dependency concentration and weak global market position, covering CID-scope products (semiconductors, net-zero tech, raw materials, basic metals, chemicals, machinery, vehicles). Comparator year is assumed to be 2023, matching the EU value, because the report presents them together. No 2024 data."
  },
  {
    "id": "asmcr-export-market-share-goods",
    "pillar": "trade",
    "name": "EU exports of goods as share of world imports",
    "unit": "% of world imports",
    "higherIsBetter": true,
    "eu": {
      "value": 12.6,
      "year": "2024"
    },
    "euEarlier": {
      "value": 11.9,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 11, KPI 27; p. 12; SWD(2026) 30 p. 32"
    },
    "confidence": "verified",
    "note": "Services: 25.0% (2024) vs 25.4% (2023); the EU is the top global services exporter. The 2025 edition measured exports relative to 'rest of the world's imports' (goods 20% in 2023, behind China's 25%), a different denominator, so do not splice."
  },
  {
    "id": "asmcr-green-labour-shortage-occupations",
    "pillar": "skills",
    "name": "Green-transition-relevant occupations with shortages in at least five Member States",
    "unit": "count of occupations",
    "higherIsBetter": false,
    "eu": {
      "value": 25,
      "year": "2024"
    },
    "euEarlier": {
      "value": 13,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 7, KPI 16; p. 8; SWD(2026) 30 p. 21"
    },
    "confidence": "verified",
    "note": "Occupations requiring at least three green skills (ESCO). The count doubled in one year, e.g. plumbers and pipe fitters are in shortage in 20 Member States. COM footnote 33 cites 24 occupations from a related EURES analysis."
  },
  {
    "id": "asmcr-pisa-maths",
    "pillar": "skills",
    "name": "PISA mathematics score, 15-year-olds",
    "unit": "PISA score points",
    "higherIsBetter": true,
    "eu": {
      "value": 474,
      "year": "2022"
    },
    "euEarlier": {
      "value": 492,
      "year": "2018"
    },
    "comparators": [
      {
        "label": "Japan",
        "value": 536,
        "year": "2022"
      },
      {
        "label": "UK",
        "value": 489,
        "year": "2022"
      },
      {
        "label": "US",
        "value": 465,
        "year": "2022"
      }
    ],
    "target": null,
    "reportId": "asmcr-2026",
    "source": {
      "label": "SWD(2026) 30, Annex 1 Key Performance Indicators",
      "url": "https://publications.europa.eu/resource/celex/52026SC0030",
      "date": "2026-01-30",
      "locator": "p. 22, Figure 17 data labels; COM p. 7 KPI 17"
    },
    "confidence": "verified",
    "note": "EU weighted average across 27 Member States. Comparator values were read from the Figure 17 data labels in the extracted text: 2022 block, columns Reading/Mathematics/Science. China has no 2022 value. Reading: EU 475 (2022) vs 488 (2018). PISA 2025 results were due in 2026 and have not been checked here."
  },
  {
    "id": "asmcr-circular-material-use",
    "pillar": "single-market",
    "name": "Circular material use rate",
    "unit": "% of material use",
    "higherIsBetter": true,
    "eu": {
      "value": 12.2,
      "year": "2024"
    },
    "euEarlier": {
      "value": 11.2,
      "year": "2015"
    },
    "comparators": [],
    "target": {
      "value": 24,
      "year": "2030",
      "label": "EU target (Circular Economy Action Plan)"
    },
    "reportId": "asmcr-2026",
    "source": {
      "label": "COM(2026) 46, 2026 Annual Single Market and Competitiveness Report (Council ST 5898/26 copy)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
      "date": "2026-01-30",
      "locator": "p. 2, KPI 8; p. 10"
    },
    "confidence": "verified",
    "note": "euEarlier from Eurostat env_ac_cur (EU27_2020, 2015 = 11.2), same definition. Eurostat's current vintage shows 12.3 for 2024 and 11.8 for 2025, a decline published after the report. The COM is internally inconsistent on 2023 (KPI table 12.1%, p. 10 text 11.8%)."
  },
  {
    "id": "dependent-products-count-2021",
    "pillar": "dependencies",
    "name": "Products in sensitive ecosystems where the EU is highly import-dependent",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 137,
      "year": "2021 (publication; BACI data year not stated)"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "swd-2021-352",
    "source": {
      "label": "SWD(2021) 352 final",
      "url": "https://www.parlament.gv.at/dokument/XXVII/EU/60419/imfname_11064800.pdf",
      "date": "2021-05-05",
      "locator": "Council doc 8553/21 ADD 2, PDF p. 25, section 2.4 (bottom-up mapping)"
    },
    "confidence": "verified",
    "note": "Bottom-up mapping of more than 5,000 products using trade data; the 137 products represent about 6 % of extra-EU import value, and 34 of them (0.6 % of import value) are flagged as potentially more vulnerable. The trade-data year (BACI) is not stated in the text, so the publication year is shown. No later SWD with a comparable count was found."
  },
  {
    "id": "china-share-dependent-imports-2021",
    "pillar": "dependencies",
    "name": "China's share of EU import value of the 137 highly dependent products",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 52,
      "year": "2021 (publication; BACI data year not stated)"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "swd-2021-352",
    "source": {
      "label": "SWD(2021) 352 final",
      "url": "https://www.parlament.gv.at/dokument/XXVII/EU/60419/imfname_11064800.pdf",
      "date": "2021-05-05",
      "locator": "Council doc 8553/21 ADD 2, PDF p. 25, Graph 8"
    },
    "confidence": "verified",
    "note": "China is the largest source, followed by Vietnam and Brazil, and is among the top three suppliers for around 54 % of the products. The 2026 ASMCR states only that 'more than half' of single-supplier dependencies originate from China (a different definition), so the two are not spliced."
  },
  {
    "id": "crma-extraction-capacity",
    "pillar": "dependencies",
    "name": "EU extraction capacity as a share of annual consumption of strategic raw materials (ECA estimate)",
    "unit": "% of EU consumption",
    "higherIsBetter": true,
    "eu": {
      "value": 8,
      "year": "2016-2020"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 10,
      "year": "2030",
      "label": "CRMA Art. 5(1)(a)(i) extraction benchmark"
    },
    "reportId": "eca-sr-04-2026",
    "source": {
      "label": "ECA Special Report 04/2026",
      "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
      "date": "2026-02",
      "locator": "PDF p. 17-18, para. 34 and Figure 5"
    },
    "confidence": "verified",
    "note": "ECA estimate, based on Commission data for 2016-2020, of the aggregate across all strategic raw materials; the ECA notes that the aggregate is close to the 10 % benchmark although individual materials such as natural graphite and rare earths are far from it. It is a baseline when the target was set, not a 2025 reading."
  },
  {
    "id": "crma-processing-capacity",
    "pillar": "dependencies",
    "name": "EU processing capacity as a share of annual consumption of strategic raw materials (ECA estimate)",
    "unit": "% of EU consumption",
    "higherIsBetter": true,
    "eu": {
      "value": 24,
      "year": "2016-2020"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 40,
      "year": "2030",
      "label": "CRMA Art. 5(1)(a)(ii) processing benchmark"
    },
    "reportId": "eca-sr-04-2026",
    "source": {
      "label": "ECA Special Report 04/2026",
      "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
      "date": "2026-02",
      "locator": "PDF p. 18, para. 34 and Figure 5"
    },
    "confidence": "verified",
    "note": "Aggregate ECA estimate across strategic raw materials, based on Commission data for 2016-2020. Figure 5 shows 0 % processing for lithium, gallium, magnesium and natural graphite."
  },
  {
    "id": "crma-recycling-capacity",
    "pillar": "dependencies",
    "name": "EU recycling capacity as a share of annual consumption of strategic raw materials (ECA estimate)",
    "unit": "% of EU consumption",
    "higherIsBetter": true,
    "eu": {
      "value": 12,
      "year": "2016-2020"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 25,
      "year": "2030",
      "label": "CRMA Art. 5(1)(a)(iii) recycling benchmark"
    },
    "reportId": "eca-sr-04-2026",
    "source": {
      "label": "ECA Special Report 04/2026",
      "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
      "date": "2026-02",
      "locator": "PDF p. 18, para. 34 and Figure 5"
    },
    "confidence": "verified",
    "note": "ECA estimate; the ECA describes it as around halfway to the 25 % benchmark. The per-material bars in Figure 5 appear to be end-of-life recycling input rates (for example lithium 0 %, copper 55 %), which is a different metric from the CRMA capacity benchmark."
  },
  {
    "id": "magnesium-single-country-share",
    "pillar": "dependencies",
    "name": "Share of EU magnesium consumption supplied by a single third country (China), processing stage",
    "unit": "% of EU consumption",
    "higherIsBetter": false,
    "eu": {
      "value": 97,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 65,
      "year": "2030",
      "label": "CRMA Art. 5(1)(b) ceiling: no third country above 65 %"
    },
    "reportId": "eca-sr-04-2026",
    "source": {
      "label": "ECA Special Report 04/2026",
      "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
      "date": "2026-02",
      "locator": "PDF p. 22-23, para. 40 and Figure 8 (DG GROW data from January 2025)"
    },
    "confidence": "verified",
    "note": "The same figure shows gallium at 71 % (China) and lithium at 79 % (Chile), and rare earths for permanent magnets at 69-77 % (China). Boron at the extraction stage is 99 % from Türkiye. The year label '2025' is the date of the DG GROW data release; the underlying reference period is not stated in the figure."
  },
  {
    "id": "ree-magnet-neodymium-china-share",
    "pillar": "dependencies",
    "name": "Share of EU neodymium (rare earths for permanent magnets) consumption from China, processing stage",
    "unit": "% of EU consumption",
    "higherIsBetter": false,
    "eu": {
      "value": 75,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 65,
      "year": "2030",
      "label": "CRMA 65 % single-country ceiling"
    },
    "reportId": "eca-sr-04-2026",
    "source": {
      "label": "ECA Special Report 04/2026",
      "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
      "date": "2026-02",
      "locator": "PDF p. 23, Figure 8"
    },
    "confidence": "verified",
    "note": "Figure 8 shows praseodymium 74 %, neodymium 75 %, samarium 74 %, gadolinium 76 %, terbium 77 % and dysprosium 69 %. The 2023 CRM study reports 85-100 % from China for rare earths (2016-2020 sourcing); the two figures use different data and should not be read as a trend."
  },
  {
    "id": "lithium-eol-rir",
    "pillar": "dependencies",
    "name": "End-of-life recycling input rate, lithium",
    "unit": "% of demand",
    "higherIsBetter": true,
    "eu": {
      "value": 0,
      "year": "2016-2020"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "crm-study-2023",
    "source": {
      "label": "Study on the Critical Raw Materials for the EU 2023",
      "url": "https://ec.europa.eu/docsroom/documents/54114/attachments/1/translations/en/renditions/native",
      "date": "2023-04",
      "locator": "PDF p. 122, Annex 11 (EOL-RIR table)"
    },
    "confidence": "verified",
    "note": "Same table: gallium 0 %, silicon metal 0 %, HREE and LREE 1 %, natural graphite 3 %, cobalt 22 %, copper 55 %. EOL-RIR is the share of demand met by secondary material, not the CRMA recycling-capacity benchmark, so no target is attached. Processing-stage import reliance for lithium is 100 % (Annex 10, PDF p. 121)."
  },
  {
    "id": "pv-modules-nzia-benchmark",
    "pillar": "cleantech",
    "name": "EU PV module manufacturing capacity as a share of 2030 deployment needs",
    "unit": "% of 2030 deployment needs",
    "higherIsBetter": true,
    "eu": {
      "value": 15,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 40,
      "year": "2030",
      "label": "NZIA Art. 5(1)(a) 40 % manufacturing benchmark"
    },
    "reportId": "jrc-ceto-pv-2025",
    "source": {
      "label": "JRC CETO Photovoltaics in the EU 2025",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
      "date": "2025",
      "locator": "PDF p. 61-62, section 4.3.2, Table 9"
    },
    "confidence": "verified",
    "note": "12 GWDC of EU capacity against 76 GWDC of 2030 deployment needs (POTEnCIA CETO 2025 scenario). The capacity year is the report's current operational capacity (inferred as 2025). With announced projects realised, JRC puts modules at 43 %."
  },
  {
    "id": "pv-cells-nzia-benchmark",
    "pillar": "cleantech",
    "name": "EU PV cell manufacturing capacity as a share of 2030 deployment needs",
    "unit": "% of 2030 deployment needs",
    "higherIsBetter": true,
    "eu": {
      "value": 3,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 40,
      "year": "2030",
      "label": "NZIA 40 % benchmark"
    },
    "reportId": "jrc-ceto-pv-2025",
    "source": {
      "label": "JRC CETO Photovoltaics in the EU 2025",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
      "date": "2025",
      "locator": "PDF p. 61-62, Table 9"
    },
    "confidence": "verified",
    "note": "Ingots and wafers are at 0 % and polysilicon at 33 %. Inverters (187 %) and trackers (319 %) exceed the benchmark."
  },
  {
    "id": "semiconductor-global-share",
    "pillar": "dependencies",
    "name": "EU share of global semiconductor value-chain revenues",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 8.8,
      "year": "2025"
    },
    "euEarlier": {
      "value": 8.6,
      "year": "2021"
    },
    "comparators": [],
    "target": {
      "value": 20,
      "year": "2030",
      "label": "Digital Decade / Chips Act 20 % target"
    },
    "reportId": "sdd-2026",
    "source": {
      "label": "2026 State of the Digital Decade, COM(2026) 288 and Annex 1",
      "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1/en/pdf",
      "date": "2026-06-17",
      "locator": "COM(2026) 288 PDF p. 9, Figure 3 (DESI 2022 vs 2026); Annex 1 PDF p. 13-14, Figure 1"
    },
    "confidence": "verified",
    "note": "DG CNECT, based on IDC data. The share is projected to stay roughly stable. The ECA (SR 12/2025) quotes a Commission-contracted forecast of 11.7 % by 2030 on a different basis."
  },
  {
    "id": "eis-summary-innovation-index",
    "pillar": "innovation",
    "name": "EIS summary innovation index (global-competitor version), EU vs South Korea, China, US, Japan",
    "unit": "index, EU 2019 = 100",
    "higherIsBetter": true,
    "eu": {
      "value": 111.6,
      "year": "2026"
    },
    "euEarlier": {
      "value": 100.0,
      "year": "2019"
    },
    "comparators": [
      {
        "label": "South Korea",
        "value": 136.0,
        "year": "2026"
      },
      {
        "label": "China",
        "value": 119.8,
        "year": "2026"
      },
      {
        "label": "United States",
        "value": 112.6,
        "year": "2026"
      },
      {
        "label": "Japan",
        "value": 104.8,
        "year": "2026"
      }
    ],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026 – global competitors database (sheet Scores_indexed_to_eu_2019) and main report",
      "url": "https://research-and-innovation.ec.europa.eu/document/download/b494c67f-5099-4c29-aa7f-5578e1ec574f_en?filename=ec_rtd_eis-2026-global-database.xlsx",
      "date": "2026-07-09",
      "locator": "Database sheet Scores_indexed_to_eu_2019, row year 2026; main report p. 75, section 5.2"
    },
    "confidence": "verified",
    "note": "Comparator scores rounded from the official global database. Relative to the EU in 2026 (=100) the report gives South Korea 121.9, China 107.4, Canada 107.2, Australia 105.8, US 100.9 and Japan 94.0, so the EU ranks 6th of 12. The global version uses only 19 indicators, and the 2026 edition re-based the index to 2019; do not splice it with the EIS 2025 values (base 2018)."
  },
  {
    "id": "eis-business-rd-pct-gdp",
    "pillar": "innovation",
    "name": "R&D expenditure in the business sector (EIS indicator 2.2.1)",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 1.41,
      "year": "EIS 2026 edition"
    },
    "euEarlier": {
      "value": 1.33,
      "year": "EIS 2019 edition"
    },
    "comparators": [
      {
        "label": "United States",
        "value": 2.67,
        "year": "EIS 2026 edition"
      },
      {
        "label": "China",
        "value": 2.09,
        "year": "EIS 2026 edition"
      },
      {
        "label": "Japan",
        "value": 2.86,
        "year": "EIS 2026 edition"
      },
      {
        "label": "South Korea",
        "value": 4.17,
        "year": "EIS 2026 edition"
      }
    ],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026 – global competitors database, Raw_data sheet",
      "url": "https://research-and-innovation.ec.europa.eu/document/download/b494c67f-5099-4c29-aa7f-5578e1ec574f_en?filename=ec_rtd_eis-2026-global-database.xlsx",
      "date": "2026-07-09",
      "locator": "Raw_data sheet, indicator 2.2.1, rows 2019 and 2026; ranking in main report p. 78"
    },
    "confidence": "verified",
    "note": "The values are raw data rounded to two decimals. Years are EIS edition years. The underlying data year lags by one to two years and is not stated in the sheet. The EU ranks 5th among global competitors on this indicator (p. 78). This is business-sector R&D only, not total GERD against the 3 % target."
  },
  {
    "id": "eis-intellectual-assets-dimension",
    "pillar": "innovation",
    "name": "EIS Intellectual assets dimension (PCT patents, trademarks, designs), EU",
    "unit": "index, EU 2019 = 100",
    "higherIsBetter": true,
    "eu": {
      "value": 80.6,
      "year": "2026"
    },
    "euEarlier": {
      "value": 100.0,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026",
      "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
      "date": "2026-07-09",
      "locator": "p. 73, Figure 30; p. 74 text"
    },
    "confidence": "verified",
    "note": "This is the only EIS dimension besides Firm investments (99.8) that sits below its 2019 level. It is driven by Design applications (66.5), PCT patent applications (85.3) and Trademark applications (93.8)."
  },
  {
    "id": "eis-venture-capital-expenditures",
    "pillar": "investment",
    "name": "EIS Venture capital expenditures indicator, EU",
    "unit": "index, EU 2019 = 100",
    "higherIsBetter": true,
    "eu": {
      "value": 124.6,
      "year": "2026"
    },
    "euEarlier": {
      "value": 100.0,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026",
      "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
      "date": "2026-07-09",
      "locator": "p. 73, Figure 30; p. 74 (−12.6 %-points 2025→2026)"
    },
    "confidence": "verified",
    "note": "The indicator is above its 2019 level but was one of the three largest year-on-year declines (−12.6 %-points, 2025→2026). It is a three-year rolling average of VC as a share of GDP. It is not in the 19-indicator global set, so there is no like-for-like US comparator."
  },
  {
    "id": "eis-unicorns-count",
    "pillar": "investment",
    "name": "Number of unicorns (EIS structural indicator)",
    "unit": "count",
    "higherIsBetter": true,
    "eu": {
      "value": 116,
      "year": "March 2026"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "United States",
        "value": 718,
        "year": "March 2026"
      },
      {
        "label": "China",
        "value": 158,
        "year": "March 2026"
      },
      {
        "label": "India",
        "value": 65,
        "year": "March 2026"
      }
    ],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026",
      "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
      "date": "2026-07-09",
      "locator": "p. 85, Figure 37 (structural indicators); date from country-profile tables"
    },
    "confidence": "verified",
    "note": "This is a structural (context) indicator and is not part of the SII. The March 2026 reference date comes from the report's country-profile tables. The values were read from a text-extracted table, so check the column alignment against the PDF."
  },
  {
    "id": "eis-top-rd-firms-per-capita",
    "pillar": "innovation",
    "name": "Top global R&D-spending enterprises per 10 million population",
    "unit": "count per 10 million inhabitants",
    "higherIsBetter": true,
    "eu": {
      "value": 7,
      "year": "EIS 2026 edition"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "United States",
        "value": 21,
        "year": "EIS 2026 edition"
      },
      {
        "label": "Japan",
        "value": 15,
        "year": "EIS 2026 edition"
      },
      {
        "label": "South Korea",
        "value": 8.1,
        "year": "EIS 2026 edition"
      },
      {
        "label": "China",
        "value": 3.7,
        "year": "EIS 2026 edition"
      }
    ],
    "target": null,
    "reportId": "eis-2026",
    "source": {
      "label": "European Innovation Scoreboard 2026",
      "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
      "date": "2026-07-09",
      "locator": "p. 85, Figure 37; p. 84 text"
    },
    "confidence": "verified",
    "note": "The text on p. 84 confirms the US has 'roughly three times as many top global R&D spenders per 10 million inhabitants as the EU'. Some later columns in the extracted table are blank, so the Japan, Korea and China values should be checked against the PDF figure."
  },
  {
    "id": "rd-share-top2000-rd",
    "pillar": "innovation",
    "name": "Share of world top-2 000 corporate R&D investment, by headquarters region",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 16.2,
      "year": "2024"
    },
    "euEarlier": {
      "value": 16.7,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "United States",
        "value": 47.1,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 16.1,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 7.8,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 21 (Figure 8 text); Table 12 p. 62; footnote 2 p. 19"
    },
    "confidence": "verified",
    "note": "Amazon's first inclusion lifts the US share. Without Amazon the US share would be 44.5 % and the EU's 16.9 % (footnote 2). The Japan share of 7.8 % follows the p. 21 text; Table 12 prints 7.1 %, an internal inconsistency in the report."
  },
  {
    "id": "rd-number-top2000-firms",
    "pillar": "innovation",
    "name": "Number of companies in the world top-2 000 R&D investors",
    "unit": "count",
    "higherIsBetter": true,
    "eu": {
      "value": 318,
      "year": "2024"
    },
    "euEarlier": {
      "value": 308,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "United States",
        "value": 674,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 525,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 192,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 20, Table 1; p. 21"
    },
    "confidence": "verified",
    "note": "The bracketed earlier value is from the 2024 edition as reported in Table 1. Headquarters reassignments (e.g. US firms registered in Ireland) affect counts across editions."
  },
  {
    "id": "rd-automotive-share-of-rd",
    "pillar": "innovation",
    "name": "Automotive share of each region's top-2 000 corporate R&D",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 34.9,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [],
    "breakdown": [
      {
        "label": "United States",
        "value": 5.4,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 12.8,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 31.0,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 62, Table 12"
    },
    "confidence": "verified",
    "note": "This is a direction-neutral specialisation measure. EU automotive R&D was EUR 81.6 bn (Table 11) and grew only 0.8 % in 2024, against China +11.9 % and Japan +12.3 %. The executive summary cites EUR 87 bn, which is inconsistent with Table 11. This is the data behind the 'middle-technology' concern, although the Scoreboard itself does not use that term."
  },
  {
    "id": "rd-ict-software-share-of-rd",
    "pillar": "digital",
    "name": "ICT software share of each region's top-2 000 corporate R&D",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 6.8,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "United States",
        "value": 40.7,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 16.9,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 9.2,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 62, Table 12; p. 61 Table 11 (EU ICT software R&D −8.9 % in 2024)"
    },
    "confidence": "verified",
    "note": "ICT software is the fastest-growing R&D sector globally, at 24.9 % of the 2024 top-2 000 total against 13 % in 2014. EU firms' ICT software R&D fell 8.9 % in 2024."
  },
  {
    "id": "rd-intensity-companies",
    "pillar": "innovation",
    "name": "Average R&D intensity of top-2 000 companies (R&D / net sales)",
    "unit": "% of net sales",
    "higherIsBetter": true,
    "eu": {
      "value": 4.4,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "United States",
        "value": 8.4,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 4.2,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 4.0,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 9, executive summary"
    },
    "confidence": "verified",
    "note": "The report attributes the gap mainly to sectoral specialisation. US firms also invest EUR 48 700 per employee in R&D against EUR 16 800 for the EU."
  },
  {
    "id": "rd-growth-nominal",
    "pillar": "innovation",
    "name": "Nominal R&D investment growth of top-2 000 companies",
    "unit": "% change y/y",
    "higherIsBetter": true,
    "eu": {
      "value": 2.9,
      "year": "2024"
    },
    "euEarlier": {
      "value": 9.3,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "United States",
        "value": 7.8,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 3.9,
        "year": "2024"
      },
      {
        "label": "Japan",
        "value": 7.1,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "rd-scoreboard-2025",
    "source": {
      "label": "2025 EU Industrial R&D Investment Scoreboard",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
      "date": "2025-12-22",
      "locator": "p. 20 (section 2.1); p. 41 (inflation-adjusted)"
    },
    "confidence": "verified",
    "note": "Inflation-adjusted, EU Scoreboard R&D stagnated (+0.1 %) against +5.2 % for the US (p. 41). This is the EU's lowest growth since 2020."
  },
  {
    "id": "sme-real-value-added-growth",
    "pillar": "regulation",
    "name": "EU SME real value added growth (non-financial business economy)",
    "unit": "% change y/y",
    "higherIsBetter": true,
    "eu": {
      "value": 2.5,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "sme-annual-2026",
    "source": {
      "label": "Annual Report on European SMEs 2025/2026",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC147223/JRC147223_01.pdf",
      "date": "2026-06-22",
      "locator": "p. 6, executive summary"
    },
    "confidence": "verified",
    "note": "SME employment grew 1.0 % in 2025. The forecast for 2026 is +2.9 % real value added and +1.1 % employment, made before the Middle East escalation. The 2025/26 edition widened coverage from about 26 m to about 34 m SMEs (a structural break), so the 2024 figure of −0.2 % from the 2024/25 edition is not shown as an earlier value. SMEs generate 51.7 % of value added and 63.7 % of employment (Table 1, p. 5)."
  },
  {
    "id": "sme-ai-adoption-gap",
    "pillar": "digital",
    "name": "AI use by small enterprises vs large enterprises (EU)",
    "unit": "% of enterprises",
    "higherIsBetter": true,
    "eu": {
      "value": 20,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "EU large firms",
        "value": 55,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "sme-annual-2026",
    "source": {
      "label": "Annual Report on European SMEs 2025/2026",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC147223/JRC147223_01.pdf",
      "date": "2026-06-22",
      "locator": "p. 68, section 4.2.2"
    },
    "confidence": "verified",
    "note": "The report's wording is 'around 20%' for small companies. Across all EU enterprises the figure is 19.95 % in 2025. Fewer than half of SMEs use cloud services, against more than 85 % of large firms. The figures are secondary citations of Eurostat within the report."
  },
  {
    "id": "eu-share-global-scaleups",
    "pillar": "investment",
    "name": "Share of global scaleups based in Europe",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 8,
      "year": "cited 2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "startup-scaleup-strategy-2025",
    "source": {
      "label": "COM(2025) 270 final – EU Startup and Scaleup Strategy",
      "url": "https://publications.europa.eu/resource/celex/52025DC0270",
      "date": "2025-05-28",
      "locator": "p. 2, section 1"
    },
    "confidence": "verified",
    "note": "The Communication gives no underlying source or year, and the figure refers to 'Europe', not necessarily the EU27. The same passage says nearly 30 % of European unicorns relocated outside the EU between 2008 and 2021, citing JRC 2022."
  },
  {
    "id": "stock-market-size-pct-gdp",
    "pillar": "investment",
    "name": "Stock market capitalisation",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 55,
      "year": "cited 2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "United States",
        "value": 147,
        "year": "cited 2025"
      }
    ],
    "target": null,
    "reportId": "startup-scaleup-strategy-2025",
    "source": {
      "label": "COM(2025) 270 final – EU Startup and Scaleup Strategy",
      "url": "https://publications.europa.eu/resource/celex/52025DC0270",
      "date": "2025-05-28",
      "locator": "p. 8, section 3"
    },
    "confidence": "verified",
    "note": "The same paragraph states that the EU accounts for just 11 % of global IPOs. The Communication gives no reference year."
  },
  {
    "id": "trade-barriers-removed",
    "pillar": "trade",
    "name": "Third-country trade barriers fully or partially removed in the year",
    "unit": "count",
    "higherIsBetter": true,
    "eu": {
      "value": 20,
      "year": "2025"
    },
    "euEarlier": {
      "value": 44,
      "year": "2024"
    },
    "comparators": [],
    "target": null,
    "reportId": "ie-2026",
    "source": {
      "label": "COM(2026) 506, implementation and enforcement report 2026",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
      "date": "2026-09-28",
      "locator": "p. 14, section IV.1 ('Barriers partially or fully resolved'); 2024 value: COM(2025) 920 p. 25, section IV.C"
    },
    "confidence": "verified",
    "note": "20 barriers in 14 partner countries in 2025 versus 44 in 27 countries in 2024 (previous edition of the same report series, same definition). A count of cases, not of trade value; 9 of the 20 concerned South and South-East Asia, Australia and New Zealand."
  },
  {
    "id": "new-trade-barriers-registered",
    "pillar": "trade",
    "name": "New trade barriers registered in the Market Access Database",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 13,
      "year": "2025"
    },
    "euEarlier": {
      "value": 23,
      "year": "2024"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "of which US",
        "value": 4,
        "year": "2025"
      },
      {
        "label": "of which Canada",
        "value": 2,
        "year": "2025"
      },
      {
        "label": "of which Southern Mediterranean region",
        "value": 3,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "ie-2026",
    "source": {
      "label": "COM(2026) 506, implementation and enforcement report 2026",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
      "date": "2026-09-28",
      "locator": "p. 14, section IV.1 ('New barriers registered in 2025'); annex list 'New barriers registered in 2025'; 2024 value: COM(2025) 920 p. 21 and table p. 23"
    },
    "confidence": "verified",
    "note": "Lower count than 2024 but four of the 13 are US Section 232 tariffs (autos, copper, lumber, trucks) and one is Canada's steel tariffs/quotas, so trade weight is likely higher than the count suggests (not quantified in the report)."
  },
  {
    "id": "stock-of-market-access-barriers",
    "pillar": "trade",
    "name": "Stock of market access barriers recorded in Access2Markets",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 410,
      "year": "2024 (end)"
    },
    "euEarlier": {
      "value": 423,
      "year": "2023 (end)"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "Russia",
        "value": 32,
        "year": "2024"
      },
      {
        "label": "India",
        "value": 31,
        "year": "2024"
      },
      {
        "label": "China",
        "value": 30,
        "year": "2024"
      },
      {
        "label": "US",
        "value": 24,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "ie-2025",
    "source": {
      "label": "COM(2025) 920, implementation and enforcement report 2025",
      "url": "https://data.consilium.europa.eu/doc/document/ST-15024-2025-INIT/en/pdf",
      "date": "2025-11-03",
      "locator": "pp. 21-22, section IV, 'A. Inventory of registered trade and investment barriers as of 31 December 2024'"
    },
    "confidence": "verified",
    "note": "410 barriers across 67 third countries. The 2026 report does not restate the end-2025 stock, so end-2024 is the latest sourced value. Decline partly reflects internal clean-up of outdated entries, not only removals."
  },
  {
    "id": "exports-affected-by-tbt",
    "pillar": "trade",
    "name": "Value of EU exports affected by technical barriers to trade in third countries",
    "unit": "EUR billion",
    "higherIsBetter": false,
    "eu": {
      "value": 25,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [],
    "breakdown": [
      {
        "label": "China",
        "value": 14,
        "year": "2024"
      },
      {
        "label": "Morocco",
        "value": 5,
        "year": "2024"
      },
      {
        "label": "Colombia",
        "value": 2,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "ie-2025",
    "source": {
      "label": "COM(2025) 920, implementation and enforcement report 2025",
      "url": "https://data.consilium.europa.eu/doc/document/ST-15024-2025-INIT/en/pdf",
      "date": "2025-11-03",
      "locator": "p. 4, Figure 1 and preceding paragraph"
    },
    "confidence": "verified",
    "note": "Stated as 'in the order of EUR 25 billion'. Covers TBT only, not SPS, tariffs or other barrier types; not repeated in the 2026 edition."
  },
  {
    "id": "preferential-share-external-trade",
    "pillar": "trade",
    "name": "Share of EU external trade covered by preferential trade agreements in place",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 46.3,
      "year": "2025"
    },
    "euEarlier": {
      "value": 46.1,
      "year": "2024"
    },
    "comparators": [],
    "target": {
      "value": 53.3,
      "year": "once in force",
      "label": "Share once agreements concluded in 2025-Q1 2026 (Mercosur, Mexico, Indonesia, India, Australia) apply - Commission projection, not a legal target"
    },
    "reportId": "ie-2026",
    "source": {
      "label": "COM(2026) 506, implementation and enforcement report 2026",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
      "date": "2026-09-28",
      "locator": "p. 4, section II.1 and Figure 1; 2024 value: COM(2025) 920 p. 7"
    },
    "confidence": "verified",
    "note": "44 agreements with 76 partners at end-2025; EU trade with preferential partners EUR 2 390 billion (exports EUR 1 340 billion)."
  },
  {
    "id": "export-growth-preferential-partners",
    "pillar": "trade",
    "name": "Growth of EU goods exports to preferential partners",
    "unit": "% year-on-year",
    "higherIsBetter": true,
    "eu": {
      "value": 3.3,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "All partners",
        "value": 2.0,
        "year": "2025"
      },
      {
        "label": "Non-FTA partners",
        "value": 0.6,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "ie-2026",
    "source": {
      "label": "COM(2026) 506, implementation and enforcement report 2026",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
      "date": "2026-09-28",
      "locator": "p. 6, Figure 3"
    },
    "confidence": "verified",
    "note": "Nominal value growth 2024-2025 (Eurostat Comext, DG TRADE calculations). Shows relative dynamism of FTA markets, not a causal FTA effect."
  },
  {
    "id": "pur-eu-exports-uk",
    "pillar": "trade",
    "name": "Preference utilisation rate on EU exports to the United Kingdom (all products)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 88.8,
      "year": "2025"
    },
    "euEarlier": {
      "value": 89.1,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "ie-2026-pur",
    "source": {
      "label": "DG TRADE PUR/duty-savings file, EU exports 2023-2025",
      "url": "https://circabc.europa.eu/rest/download/51db8ef5-c4dc-461c-9a9e-ce2d9d7c3628",
      "date": "2026-09-22",
      "locator": "sheet 'data', rows period=2025/2023, rep=GB, par=EU27, pro=all, column 'pur'"
    },
    "confidence": "verified",
    "note": "PUR = preferential imports / preference-eligible imports, from partner customs data; DG TRADE labels the file 'experimental data'. Foregone duty savings on EU exports to the UK about EUR 527 million in 2025 (same row)."
  },
  {
    "id": "pur-eu-exports-canada",
    "pillar": "trade",
    "name": "Preference utilisation rate on EU exports to Canada (CETA, all products)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 71.3,
      "year": "2025"
    },
    "euEarlier": {
      "value": 61.8,
      "year": "2023"
    },
    "comparators": [],
    "target": null,
    "reportId": "ie-2026-pur",
    "source": {
      "label": "DG TRADE PUR/duty-savings file, EU exports 2023-2025",
      "url": "https://circabc.europa.eu/rest/download/51db8ef5-c4dc-461c-9a9e-ce2d9d7c3628",
      "date": "2026-09-22",
      "locator": "sheet 'data', rows rep=CA, par=EU27, pro=all, column 'pur'"
    },
    "confidence": "verified",
    "note": "Rising but still well below the UK level; foregone duty savings about EUR 288 million in 2025. Experimental data."
  },
  {
    "id": "pur-eu-exports-vietnam",
    "pillar": "trade",
    "name": "Preference utilisation rate on EU exports to Viet Nam (all products)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 38.3,
      "year": "2025"
    },
    "euEarlier": {
      "value": 42.7,
      "year": "2023"
    },
    "comparators": [
      {
        "label": "Japan",
        "value": 78.7,
        "year": "2025"
      },
      {
        "label": "South Korea",
        "value": 80.1,
        "year": "2025"
      },
      {
        "label": "Türkiye",
        "value": 84.9,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "ie-2026-pur",
    "source": {
      "label": "DG TRADE PUR/duty-savings file, EU exports 2023-2025",
      "url": "https://circabc.europa.eu/rest/download/51db8ef5-c4dc-461c-9a9e-ce2d9d7c3628",
      "date": "2026-09-22",
      "locator": "sheet 'data', rows par=EU27, pro=all, 2025 and 2023, column 'pur'"
    },
    "confidence": "verified",
    "note": "Lowest PUR among large partners in the file (Mauritius lower but tiny). Duty savings rate 37.2%; foregone duty savings about EUR 351 million in 2025. Partner coverage differs by year (33 partners 2023, 26 in 2025), so no EU-wide aggregate is given here."
  },
  {
    "id": "eu-tdi-measures-in-force",
    "pillar": "trade",
    "name": "EU trade defence measures in force (anti-dumping, anti-subsidy, safeguard; provisional and definitive)",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 232,
      "year": "2025 (end)"
    },
    "euEarlier": {
      "value": 199,
      "year": "2025 (start)"
    },
    "comparators": [],
    "target": null,
    "reportId": "tdi-2026",
    "source": {
      "label": "COM(2026) 475, 44th trade defence report",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
      "date": "2026-09-17",
      "locator": "p. 1 (introduction) and p. 3, section 1.1"
    },
    "confidence": "verified",
    "note": "A pressure indicator: more measures signal more unfair-trade injury findings, not better performance. The Commission states the measures protect over 637 000 direct jobs; iron and steel almost a third and chemicals almost a quarter of measures."
  },
  {
    "id": "tdi-share-targeting-china",
    "pillar": "trade",
    "name": "Share of definitive EU anti-dumping and anti-subsidy measures targeting China",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 61.9,
      "year": "2025 (end)"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "tdi-2026-swd",
    "source": {
      "label": "SWD(2026) 277, staff working document to the 44th trade defence report",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-ADD-1/en/pdf",
      "date": "2026-09-17",
      "locator": "p. 5, section 2.1 'Measures in place'"
    },
    "confidence": "verified",
    "note": "Derived by this agent: PRC 121 anti-dumping + 14 anti-subsidy measures = 135 of 218 country-attributed AD/AS measures (186 AD incl. 39 anti-circumvention extensions; 32 AS incl. 7 extensions); the 2 erga omnes safeguards excluded. The report itself does not state a percentage. Extensions to third countries (e.g. MSG from China to Malaysia) may be attributed to the transit country."
  },
  {
    "id": "third-country-tdi-against-eu",
    "pillar": "trade",
    "name": "Third-country trade defence measures in force against EU exports",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 181,
      "year": "2025 (end)"
    },
    "euEarlier": {
      "value": 167,
      "year": "2025 (start)"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "US",
        "value": 45,
        "year": "2025"
      },
      {
        "label": "Türkiye",
        "value": 25,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 19,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "tdi-2026",
    "source": {
      "label": "COM(2026) 475, 44th trade defence report",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
      "date": "2026-09-17",
      "locator": "p. 2 (introduction) and p. 13, section 5"
    },
    "confidence": "verified",
    "note": "Start-of-year value derived from '14 more than at the start of the year'. Includes 49 safeguard measures, the highest in ten years."
  },
  {
    "id": "jobs-non-eu-final-demand",
    "pillar": "trade",
    "name": "EU employment supported by non-EU final demand (share of total EU employment)",
    "unit": "% of total employment",
    "higherIsBetter": true,
    "eu": {
      "value": 14.4,
      "year": "2024"
    },
    "euEarlier": {
      "value": 11.5,
      "year": "2010"
    },
    "comparators": [],
    "target": null,
    "reportId": "estat-figaro-2026",
    "source": {
      "label": "Eurostat news item, 20 July 2026 (FIGARO)",
      "url": "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260720-1",
      "date": "2026-07-20",
      "locator": "news text, first paragraph; datasets naio_10_fgdfi, naio_10_fgdfef"
    },
    "confidence": "verified",
    "note": "31.6 million jobs in 2024 (22.6 million in 2010). Eurostat FIGARO measure, not the DG TRADE/JRC study; US final demand supports 6.0 million EU jobs, UK 3.4 million, China 3.1 million. Not comparable with the JRC 18% figure (different input-output base and definition)."
  },
  {
    "id": "jobs-extra-eu-exports-jrc",
    "pillar": "trade",
    "name": "Share of EU employment directly or indirectly linked to extra-EU exports (DG TRADE/JRC study)",
    "unit": "% of total employment",
    "higherIsBetter": true,
    "eu": {
      "value": 18,
      "year": "2019"
    },
    "euEarlier": {
      "value": 14,
      "year": "2010"
    },
    "comparators": [],
    "target": null,
    "reportId": "jrc-exports-jobs-2021",
    "source": {
      "label": "JRC126043 brief, 'More crucial than ever: employment content of Extra-EU exports'",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC126043/jrc126043.pdf",
      "date": "2021",
      "locator": "p. 1, Headlines"
    },
    "confidence": "verified",
    "note": "Almost 38 million jobs in 2019, up from 27 million in 2010; 2010 share stated as 'almost 14%'. Latest DG TRADE/JRC edition found is 2021 (2019 data); use the Eurostat FIGARO series for recent years."
  },
  {
    "id": "crm-imports-from-preferential-partners",
    "pillar": "dependencies",
    "name": "Share of EU critical raw material imports supplied by preferential partners",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 25,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "breakdown": [
      {
        "label": "CRM imports from Canada, growth 2024-25 (%)",
        "value": 62,
        "year": "2025"
      },
      {
        "label": "CRM imports from DR Congo, growth 2024-25 (%)",
        "value": 79,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "ie-2026",
    "source": {
      "label": "COM(2026) 506, implementation and enforcement report 2026",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
      "date": "2026-09-28",
      "locator": "p. 3, Introduction (bullet on critical raw materials)"
    },
    "confidence": "verified",
    "note": "Stated as 'a quarter' (approximate). CRMs as defined in the Critical Raw Materials Act; total EU CRM imports rose only 0.32% in value in 2025. Value share, not volume or processing-stage dependency."
  },
  {
    "id": "eu-share-world-exports-gs",
    "pillar": "trade",
    "name": "Share of world exports of goods and services (EU extra-EU exports)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 16.4,
      "year": "2025"
    },
    "euEarlier": {
      "value": 16.9,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "China",
        "value": 14.9,
        "year": "2025"
      },
      {
        "label": "US",
        "value": 11.9,
        "year": "2025"
      }
    ],
    "breakdown": [
      {
        "label": "China",
        "value": 14.1,
        "year": "2015"
      },
      {
        "label": "US",
        "value": 12.8,
        "year": "2015"
      }
    ],
    "target": null,
    "reportId": "dgtrade-statguide-2026",
    "source": {
      "label": "DG Trade statistical pocket guide, August 2026",
      "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
      "date": "2026-08",
      "locator": "p. 23 table 'Exports of goods and services to world (billion EUR, %)' (2025 shares); p. 26 chart 'Share in Exports of goods and services with world' (2015 end-point labels)"
    },
    "confidence": "verified",
    "note": "EU figures exclude intra-EU trade; sources IMF IMTS and WTO. The 2015 values are the chart end-point labels on p. 26 and match the p. 23 table values (EU 2 714 / world 16 031 bn EUR). The EU is still the largest exporter but has lost about half a point since 2015, while China gained."
  },
  {
    "id": "eu-share-world-goods-exports",
    "pillar": "trade",
    "name": "Share of world goods exports (EU extra-EU exports)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 14.0,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "China",
        "value": 18.1,
        "year": "2025"
      },
      {
        "label": "US",
        "value": 10.5,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "dgtrade-statguide-2026",
    "source": {
      "label": "DG Trade statistical pocket guide, August 2026",
      "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
      "date": "2026-08",
      "locator": "p. 17 table 'Exports of goods to world (billion EUR, %)', column 'World share 2025'"
    },
    "confidence": "verified",
    "note": "The EU ranks 2nd behind China for goods exports. The same table gives 2015 values (EU 1 850, world 12 210 bn EUR), which imply about 15.2 % in 2015; this is a derived figure and is not entered as euEarlier."
  },
  {
    "id": "eu-share-world-goods-exports-baci",
    "pillar": "trade",
    "name": "EU share of world goods exports (BACI, mirror data), 2010–2024",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 13.9,
      "year": "2024"
    },
    "euEarlier": {
      "value": 15.1,
      "year": "2010"
    },
    "comparators": [
      {
        "label": "China",
        "value": 18.6,
        "year": "2024"
      },
      {
        "label": "US (total, roughly flat)",
        "value": 9.7,
        "year": "2024"
      }
    ],
    "breakdown": [
      {
        "label": "China",
        "value": 15.0,
        "year": "2010"
      }
    ],
    "target": null,
    "reportId": "dgtrade-ce-marketshares-2026",
    "source": {
      "label": "DG TRADE Chief Economist Note, Issue 3, April 2026 (Duval & Nilsson)",
      "url": "https://circabc.europa.eu/rest/download/6b07786f-5377-4d17-9dc9-9d1a3a38256c",
      "date": "2026-04",
      "locator": "p. 1 abstract; p. 3, section 3, Figure 1"
    },
    "confidence": "verified",
    "note": "Based on CEPII BACI, so it is not on the same basis as the Statistical Guide (IMF/WTO). The note says the US share stayed 'around 9.7%'; excluding mineral products it fell from 8.9 % to 7.8 %."
  },
  {
    "id": "eu-share-world-services-exports",
    "pillar": "trade",
    "name": "Share of world services exports (EU extra-EU exports)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 22.9,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US",
        "value": 15.9,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 6.5,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "dgtrade-statguide-2026",
    "source": {
      "label": "DG Trade statistical pocket guide, August 2026",
      "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
      "date": "2026-08",
      "locator": "p. 20 table 'Exports of services to world (billion EUR, %)', column 'World share 2025'"
    },
    "confidence": "verified",
    "note": "The EU is the world's largest services exporter. Services are a genuine strength and a counterweight to the erosion of the EU's share in goods."
  },
  {
    "id": "eu-share-world-trade-gs-total",
    "pillar": "trade",
    "name": "Share of world trade in goods and services (exports plus imports)",
    "unit": "% share",
    "higherIsBetter": true,
    "eu": {
      "value": 15.9,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US",
        "value": 13.5,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 13.0,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "dgtrade-statguide-2026",
    "source": {
      "label": "DG Trade statistical pocket guide, August 2026",
      "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
      "date": "2026-08",
      "locator": "PDF p. 4, Summary, 'The position of the EU in world trade in 2025 in brief'"
    },
    "confidence": "verified",
    "note": "Stated as an estimate. The EU ranks 1st among the world's traders in combined goods and services trade."
  },
  {
    "id": "eu-goods-balance-china",
    "pillar": "trade",
    "name": "EU trade balance in goods with China",
    "unit": "bn EUR",
    "higherIsBetter": true,
    "eu": {
      "value": -360.6,
      "year": "2025"
    },
    "euEarlier": {
      "value": -150.4,
      "year": "2015"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "EU, 2022 peak",
        "value": -397.8,
        "year": "2022"
      },
      {
        "label": "EU",
        "value": -312.2,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "dgtrade-factsheet-china-2026",
    "source": {
      "label": "DG TRADE factsheet, EU trade in goods with China (20-05-2026)",
      "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_china_en.pdf",
      "date": "2026-05-20",
      "locator": "p. 3, 'Total goods: EU trade flows and balance, annual data 2015–2025' (Eurostat Comext, statistical regime 4)"
    },
    "confidence": "verified",
    "note": "In 2025 imports were 560.0 bn EUR (+6.5 %) and exports 199.4 bn EUR (-6.6 %). The August 2026 Statistical Guide (p. 42) gives -365 bn on a later data vintage. Eurostat monthly data show the deficit widening again in January–September 2026 (see eu-china-deficit-jan-sep-2026)."
  },
  {
    "id": "eu-goods-balance-us",
    "pillar": "trade",
    "name": "EU trade balance in goods with the US",
    "unit": "bn EUR",
    "higherIsBetter": true,
    "eu": {
      "value": 198.4,
      "year": "2025"
    },
    "euEarlier": {
      "value": 113.4,
      "year": "2015"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "EU",
        "value": 197.6,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "dgtrade-factsheet-usa-2026",
    "source": {
      "label": "DG TRADE factsheet, EU trade in goods with USA (20-05-2026)",
      "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_usa_en.pdf",
      "date": "2026-05-20",
      "locator": "p. 3, 'Total goods: EU trade flows and balance, annual data 2015–2025'"
    },
    "confidence": "verified",
    "note": "In 2025 exports to the US rose 3.5 % to 554.6 bn EUR, partly front-loaded ahead of the tariffs. The US is the EU's largest export market (21.0 %). DG TRADE's US page reports a services deficit of 178.4 bn EUR in 2024, which makes total goods and services trade broadly balanced."
  },
  {
    "id": "eu-exports-us-jan-sep-2026",
    "pillar": "trade",
    "name": "EU goods exports to the US, January–September, year on year",
    "unit": "% change",
    "higherIsBetter": true,
    "eu": {
      "value": -12.4,
      "year": "Jan–Sep 2026 vs Jan–Sep 2025"
    },
    "euEarlier": {
      "value": 10.0,
      "year": "Jan–Sep 2025 vs Jan–Sep 2024"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-ext-st-eu27-2020sitc",
    "source": {
      "label": "Eurostat ext_st_eu27_2020sitc (TRD_VAL, SITC TOTAL, partner US, exports), retrieved via API 2026-12-01",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ext_st_eu27_2020sitc?format=JSON&lang=EN&sinceTimePeriod=2024-01&partner=US&sitc06=TOTAL&stk_flow=EXP&indic_et=TRD_VAL&geo=EU27_2020",
      "date": "2026-11-13",
      "locator": "monthly values summed: Jan–Sep 2024 398 354.6; 2025 438 043.5; 2026 383 523.4 million EUR"
    },
    "confidence": "verified",
    "note": "Computed by this agent from monthly Eurostat values in nominal, unadjusted terms. The 2025 base is inflated by front-loading before the US tariffs. Against Jan–Sep 2024 the 2026 level is 3.7 % lower. This is corroboration only; it is not a Commission causal estimate of the tariff effect."
  },
  {
    "id": "eu-china-deficit-jan-sep-2026",
    "pillar": "trade",
    "name": "EU goods trade balance with China (excluding Hong Kong), January–September",
    "unit": "bn EUR",
    "higherIsBetter": true,
    "eu": {
      "value": -324.9,
      "year": "Jan–Sep 2026"
    },
    "euEarlier": {
      "value": -279.5,
      "year": "Jan–Sep 2025"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-ext-st-eu27-2020sitc",
    "source": {
      "label": "Eurostat ext_st_eu27_2020sitc (TRD_VAL, SITC TOTAL, partner CN_X_HK), retrieved via API 2026-12-01",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ext_st_eu27_2020sitc?format=JSON&lang=EN&sinceTimePeriod=2024-01&partner=CN_X_HK&sitc06=TOTAL&indic_et=TRD_VAL&geo=EU27_2020",
      "date": "2026-11-13",
      "locator": "Jan–Sep sums: exports 2025 147 727.3 / 2026 145 710.7; imports 2025 427 219.4 / 2026 470 601.9 million EUR"
    },
    "confidence": "verified",
    "note": "Computed by this agent. Imports from China rose 10.2 % and exports fell 1.4 % year on year. Annual 2025 totals in this dataset (imports 574.4 bn) differ from the DG TRADE factsheet (560.0 bn) because of data vintage and definition, so the two series are not spliced."
  },
  {
    "id": "china-share-eu-extra-imports",
    "pillar": "dependencies",
    "name": "China's share of EU extra-EU goods imports",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 22.2,
      "year": "2025"
    },
    "euEarlier": {
      "value": 18.0,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US share of EU imports",
        "value": 14.2,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "dgtrade-factsheet-china-2026",
    "source": {
      "label": "DG TRADE factsheet, EU trade in goods with China (20-05-2026)",
      "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_china_en.pdf",
      "date": "2026-05-20",
      "locator": "p. 3, column '% Extra-EU' (imports); US value from USA factsheet p. 3"
    },
    "confidence": "verified",
    "note": "China has been the EU's largest import source since 2020 (above 20 % each year). This measures concentration by partner, not product-level dependency."
  },
  {
    "id": "foreign-dependent-products",
    "pillar": "dependencies",
    "name": "Number of foreign-dependent products (HS6) for the EU",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 835,
      "year": "2023"
    },
    "euEarlier": {
      "value": 810,
      "year": "2017"
    },
    "comparators": [],
    "target": null,
    "reportId": "dgtrade-ce-dependencies-2026",
    "source": {
      "label": "DG TRADE Chief Economist Note, Issue 2, March 2026",
      "url": "https://circabc.europa.eu/rest/download/a2e01f42-cfac-4669-bb18-fe287788bd1d",
      "date": "2026-03",
      "locator": "pp. 4–5, Executive summary"
    },
    "confidence": "verified",
    "note": "These products make up 16 % of imported products and 17 % of extra-EU import value. China supplies 47 % of the vulnerable products. The method is new: 2021 used a 390-product count that is not comparable. The 2017–2023 comparison uses the same method."
  },
  {
    "id": "china-share-renewables-dependent-products",
    "pillar": "dependencies",
    "name": "China's share of foreign-dependent products in the Renewable Energy ecosystem",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 80,
      "year": "2023"
    },
    "euEarlier": {
      "value": 40,
      "year": "2017"
    },
    "comparators": [],
    "target": null,
    "reportId": "dgtrade-ce-dependencies-2026",
    "source": {
      "label": "DG TRADE Chief Economist Note, Issue 2, March 2026",
      "url": "https://circabc.europa.eu/rest/download/a2e01f42-cfac-4669-bb18-fe287788bd1d",
      "date": "2026-03",
      "locator": "p. 5, Executive summary"
    },
    "confidence": "verified",
    "note": "The note attributes this to China's expanding control over the photovoltaic value chain. It has a direct bearing on net-zero deployment."
  },
  {
    "id": "eu-tdi-new-investigations",
    "pillar": "trade",
    "name": "New EU trade defence investigations initiated",
    "unit": "count",
    "higherIsBetter": false,
    "eu": {
      "value": 32,
      "year": "2025"
    },
    "euEarlier": {
      "value": 33,
      "year": "2024"
    },
    "comparators": [],
    "breakdown": [
      {
        "label": "Previous historical annual average",
        "value": 12,
        "year": "pre-2024"
      }
    ],
    "target": null,
    "reportId": "tdi-annual-report-2026",
    "source": {
      "label": "44th Annual TDI Report, COM(2026) 475",
      "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
      "date": "2026-09-17",
      "locator": "p. 3, section I.1.2"
    },
    "confidence": "verified",
    "note": "This counts demand for trade defence, which the report reads as a sign of unfair trade pressure. Chemicals accounted for over a third of 2025 initiations. Measures in force rose from 199 to 232."
  },
  {
    "id": "oecd-gdp-per-hour-eu-pct-us",
    "pillar": "productivity",
    "name": "GDP per hour worked, current prices and PPPs, EU27 as a share of the US level (OECD Productivity Database)",
    "unit": "% of US level",
    "higherIsBetter": true,
    "eu": {
      "value": 80.5,
      "year": "2025"
    },
    "euEarlier": {
      "value": 79.6,
      "year": "2019"
    },
    "comparators": [
      {
        "label": "US",
        "value": 100.0,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "oecd-pdb",
    "source": {
      "label": "OECD Productivity Database, GDPHRS, USD_PPP_H, current prices (V), EU27_2020 and USA",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_PDB@DF_PDB,2.0/EU27_2020+USA.A.GDPHRS.......?startPeriod=2014&format=csvfilewithlabels",
      "date": "2026-12-02",
      "locator": "Series GDPHRS / USD_PPP_H / PRICE_BASE=V; EU27 84.30 and US 104.74 USD per hour (2025); 2019: 60.12 and 75.56"
    },
    "confidence": "verified",
    "note": "Ratio derived by this agent from two OECD series with the same definition (EU 84.30 / US 104.74 USD PPP per hour in 2025 = 80.5 %; 2024 = 81.3 %; 2019 = 79.6 %; 2015 = 73.1 %). Current-PPP level ratios move with PPP benchmark revisions, so the trend in this ratio should not be read as real catch-up; the real-growth indicator oecd-gdp-per-hour-real-growth shows the EU growing more slowly. The ASMCR KPI 1 (AMECO, GDP in PPS per hour) gives 78.5 % for 2024; the two sources should not be spliced."
  },
  {
    "id": "oecd-gdp-per-hour-real-growth",
    "pillar": "productivity",
    "name": "Average annual growth of real GDP per hour worked, 2015-2025 (OECD Productivity Database, chain-linked volumes)",
    "unit": "% per year",
    "higherIsBetter": true,
    "eu": {
      "value": 0.68,
      "year": "2015-2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US",
        "value": 1.58,
        "year": "2015-2025"
      }
    ],
    "target": null,
    "reportId": "oecd-pdb",
    "source": {
      "label": "OECD Productivity Database, GDPHRS, USD_PPP_H, chain-linked volume rebased 2020 (LR)",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_PDB@DF_PDB,2.0/EU27_2020+USA.A.GDPHRS.......?startPeriod=2014&format=csvfilewithlabels",
      "date": "2026-12-02",
      "locator": "Series GDPHRS / USD_PPP_H / PRICE_BASE=LR; EU27 60.11 (2015) to 64.33 (2025); US 73.20 (2015) to 85.60 (2025)"
    },
    "confidence": "verified",
    "note": "Compound annual growth computed by this agent from the OECD level series (same source and definition for both). Over 2020-2025 the gap is wider: EU 0.37 %/yr against US 1.35 %/yr. Single-year 2025 growth: EU 1.37 %, US 1.77 % (OECD growth series GY). The round-1 Eurostat indicator eu-real-labour-productivity-per-hour carries no US comparator; this fills that gap."
  },
  {
    "id": "oecd-real-gdp-per-capita-eu-pct-us",
    "pillar": "productivity",
    "name": "Real GDP per capita (constant 2020 prices and PPPs), EU as a share of the US level (OECD National Accounts at a Glance)",
    "unit": "% of US level",
    "higherIsBetter": true,
    "eu": {
      "value": 68.5,
      "year": "2025"
    },
    "euEarlier": {
      "value": 71.4,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US",
        "value": 100.0,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "oecd-naag",
    "source": {
      "label": "OECD NAAG Chapter 1, B1GQ_R_POP, USD_PPP_PS, chain-linked volume, reference year 2020",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAAG@DF_NAAG_I,1.0/A.EU+USA..........?startPeriod=2015&format=csvfilewithlabels",
      "date": "2026-12-02",
      "locator": "EU 50 513 and US 73 786 USD per person (2025); EU 43 930 and US 61 502 (2015)"
    },
    "confidence": "verified",
    "note": "Ratio derived by this agent from one OECD dataflow for both areas. The OECD area code is 'EU' (label 'European Union'); its exact composition was not checked in the metadata. In current PPPs the ratio reads 71.8 % (2025) against 63.6 % (2015), so the direction depends on the price basis; the constant-price ratio is the appropriate one for relative growth. Draghi Part A (PDF p. 14) reports a per-capita PPP gap rising from 31 % in 2002 to 34 % 'today', on a different basis."
  },
  {
    "id": "oecd-gfcf-pct-gdp-vs-us",
    "pillar": "investment",
    "name": "Gross fixed capital formation, total economy (OECD National Accounts at a Glance)",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 21.48,
      "year": "2025"
    },
    "euEarlier": {
      "value": 20.01,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US",
        "value": 21.55,
        "year": "2025"
      },
      {
        "label": "Japan",
        "value": 27.78,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 39.87,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "oecd-naag",
    "source": {
      "label": "OECD NAAG Chapter 3, P51G, PT_B1GQ, current prices",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAAG@DF_NAAG_III_GFCF,1.0/A.EU+USA+CHN+JPN..........?startPeriod=2015&format=csvfilewithlabels",
      "date": "2026-12-02",
      "locator": "MEASURE=P51G, UNIT_MEASURE=PT_B1GQ, areas EU, USA, JPN, CHN"
    },
    "confidence": "verified",
    "note": "Fills the round-1 gap 'US gross fixed capital formation % of GDP'. On the total-economy measure, the EU and US investment rates are almost equal; the EU-US difference lies in the composition (see oecd-ipp-share-of-gfcf) and in residential versus productive investment, which Draghi Part A (PDF p. 65) stresses by defining productive investment as GFCF minus residential investment. EU peak was 22.14 % in 2023."
  },
  {
    "id": "oecd-ipp-share-of-gfcf",
    "pillar": "investment",
    "name": "Intellectual property products (R&D, software, databases) as a share of gross fixed capital formation (OECD NAAG)",
    "unit": "% of GFCF",
    "higherIsBetter": true,
    "eu": {
      "value": 20.48,
      "year": "2025"
    },
    "euEarlier": {
      "value": 19.85,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US",
        "value": 31.38,
        "year": "2025"
      },
      {
        "label": "Japan",
        "value": 26.81,
        "year": "2024"
      }
    ],
    "target": null,
    "reportId": "oecd-naag",
    "source": {
      "label": "OECD NAAG Chapter 3, P51G_N117G, PT_P51G, current prices",
      "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.NAD,DSD_NAAG@DF_NAAG_III_GFCF,1.0/A.EU+USA+CHN+JPN..........?startPeriod=2015&format=csvfilewithlabels",
      "date": "2026-12-02",
      "locator": "MEASURE=P51G_N117G, UNIT_MEASURE=PT_P51G"
    },
    "confidence": "verified",
    "note": "Composition of investment: the US share rose from 25.8 % (2015) to 31.4 % (2025) while the EU share stayed around 20 %. Dwellings take 23.5 % of EU GFCF against 17.7 % in the US (2025, P51G_N111G). This is consistent with Draghi Part A (PDF p. 30), which attributes the productive-investment gap mainly to tangible ICT, software, databases and intellectual property."
  },
  {
    "id": "draghi-gdp-per-capita-gap-ppp",
    "pillar": "productivity",
    "name": "EU-US gap in GDP per capita at PPP, as stated in the Draghi report",
    "unit": "% below US level",
    "higherIsBetter": false,
    "eu": {
      "value": 34.0,
      "year": "2023"
    },
    "euEarlier": {
      "value": 31.0,
      "year": "2002"
    },
    "comparators": [],
    "target": null,
    "reportId": "draghi-2024",
    "source": {
      "label": "Draghi report, The future of European competitiveness, Part A (September 2024)",
      "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
      "date": "2024-09-09",
      "locator": "Chapter 1, PDF p. 14 (printed p. 12), and Figure 4"
    },
    "confidence": "verified",
    "note": "The report states that the gap 'has risen from 31% in 2002 to 34% today'; 'today' is read as 2023 from Figure 4 (GDP per capita, 2023). It also gives a GDP-level gap (2015 prices) widening from slightly more than 15 % in 2002 to 30 % in 2023, and says around 70 % of the per-capita gap is explained by lower productivity. Footnote 02 warns that the gap in any year is 'only indicative'."
  },
  {
    "id": "draghi-investment-share-need",
    "pillar": "investment",
    "name": "EU investment share of GDP against the level the Draghi report says is needed",
    "unit": "% of GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 22.0,
      "year": "2023"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 27.0,
      "year": "not stated",
      "label": "About 27 % of GDP (EUR 750-800 bn a year of additional investment, 4.4-4.7 % of 2023 GDP)"
    },
    "reportId": "draghi-2024",
    "source": {
      "label": "Draghi report, The future of European competitiveness, Part A (September 2024)",
      "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
      "date": "2024-09-09",
      "locator": "Chapter 5, Financing investments, PDF p. 65 (printed p. 63)"
    },
    "confidence": "verified",
    "note": "The report says the share would need to 'jump from around 22% of GDP today to around 27%'. Both values are rounded ('around'); 'today' is read as 2023 because the 4.4-4.7 % is expressed relative to 2023 GDP. The 27 % is a need estimate, not an adopted EU target. The EUR 750-800 bn is described as 'based on the latest Commission estimates'."
  },
  {
    "id": "simplification-net-annual-savings",
    "pillar": "regulation",
    "name": "Net annual administrative cost savings from omnibus and other simplification proposals since 1 January 2025 (Commission estimate)",
    "unit": "EUR bn per year",
    "higherIsBetter": true,
    "eu": {
      "value": 22.0,
      "year": "2026-07"
    },
    "euEarlier": null,
    "comparators": [],
    "target": {
      "value": 37.5,
      "year": "2029",
      "label": "Cut recurring administrative costs by EUR 37.5 bn by the end of the 2024-2029 mandate (alongside -25 % burden for all businesses, -35 % for SMEs)"
    },
    "reportId": "commission-simplification",
    "source": {
      "label": "European Commission, Simplification topic page",
      "url": "https://commission.europa.eu/topics/competitiveness/simplification_en",
      "date": "2026-07-31",
      "locator": "Section 'What savings can be expected?'"
    },
    "confidence": "verified",
    "note": "The value is 'over EUR 22 billion' (a lower bound) from 1 January 2025 to 31 July 2026, plus EUR 5.6 bn in one-off costs removed. These are ex ante estimates for proposals, many not yet adopted, not measured savings. The same page also says the twelve omnibus proposals of January 2025 to June 2026 reduce recurrent costs by EUR 14 bn, a narrower scope; the two figures are not contradictory but must not be mixed. The first package (Omnibus I and II, IP/25/614, 26 Feb 2025) was 'conservatively estimated' at around EUR 6.3 bn a year. Several omnibus proposals amend climate-relevant law (CSRD, CSDDD, Taxonomy, CBAM), so this indicator bears directly on the clash analysis."
  },
  {
    "id": "sdd-ict-specialists-employed",
    "pillar": "skills",
    "name": "ICT specialists in employment (Digital Decade KPI)",
    "unit": "million persons",
    "higherIsBetter": true,
    "eu": {
      "value": 10.5,
      "year": "2025"
    },
    "euEarlier": {
      "value": 10.2,
      "year": "2024"
    },
    "comparators": [],
    "target": {
      "value": 20.0,
      "year": "2030",
      "label": "Digital Decade target: 20 million ICT specialists in employment"
    },
    "reportId": "sdd-2026",
    "source": {
      "label": "State of the Digital Decade 2026, Annex 1 (Council ST 10476/26 ADD 1 REV 1)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1-REV-1/en/pdf",
      "date": "2026-06-17",
      "locator": "Section 3.1.2 ICT Specialists, PDF p. 65; also COM(2026) 288, PDF p. 26"
    },
    "confidence": "verified",
    "note": "The annex says 10.5 million is 'around 78% of the ideal trajectory value', that about 12.2 million are expected by 2030 on the baseline (61 % of target), and that the full target would be reached only in 2052. The share of total employment is 5.0 % (round-1 indicator eu-ict-specialists-share-employment covers the share; this indicator carries the headcount target)."
  },
  {
    "id": "sdd-unicorns-eu-target",
    "pillar": "digital",
    "name": "Number of unicorns in the EU (Digital Decade KPI)",
    "unit": "companies",
    "higherIsBetter": true,
    "eu": {
      "value": 324,
      "year": "2025"
    },
    "euEarlier": {
      "value": 294,
      "year": "2024"
    },
    "comparators": [
      {
        "label": "US",
        "value": 1886,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 452,
        "year": "2025"
      }
    ],
    "target": {
      "value": 500,
      "year": "2030",
      "label": "Target of 500 unicorns (2023 Communication on EU-level trajectories)"
    },
    "reportId": "sdd-2026",
    "source": {
      "label": "State of the Digital Decade 2026, Annex 1 (Council ST 10476/26 ADD 1 REV 1)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1-REV-1/en/pdf",
      "date": "2026-06-17",
      "locator": "Section 2.2.4 Unicorns, PDF pp. 52 and 54"
    },
    "confidence": "verified",
    "note": "324 is 64.8 % of the target; the baseline projects 440 by 2030 and the target being reached in 2033. Overlaps conceptually with round-1 eis-unicorns-count (EIS, different source and count); do not splice. The US and China comparators are raw counts in economies of different size; see sdd-unicorns-per-gdp."
  },
  {
    "id": "sdd-unicorns-per-gdp",
    "pillar": "investment",
    "name": "Unicorns per USD 100 billion of GDP (2025 values)",
    "unit": "unicorns per USD 100 bn GDP",
    "higherIsBetter": true,
    "eu": {
      "value": 1.54,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US",
        "value": 6.16,
        "year": "2025"
      },
      {
        "label": "China",
        "value": 2.33,
        "year": "2025"
      },
      {
        "label": "Japan",
        "value": 0.37,
        "year": "2025"
      },
      {
        "label": "UK",
        "value": 4.45,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "sdd-2026",
    "source": {
      "label": "State of the Digital Decade 2026, Annex 1 (Council ST 10476/26 ADD 1 REV 1)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1-REV-1/en/pdf",
      "date": "2026-06-17",
      "locator": "Section 2.2.4, Figure 13, PDF p. 54"
    },
    "confidence": "verified",
    "note": "The annex also gives Israel 7.04, Canada 3.24 and South Korea 1.99, and concludes the EU 'generates fewer than one-fourth as many unicorns per unit of GDP' as the US."
  },
  {
    "id": "sdd-cloud-take-up",
    "pillar": "digital",
    "name": "Enterprises using cloud computing services (Digital Decade KPI 'Cloud take-up')",
    "unit": "% of enterprises",
    "higherIsBetter": true,
    "eu": {
      "value": 46.7,
      "year": "2025"
    },
    "euEarlier": {
      "value": 34.0,
      "year": "2021"
    },
    "comparators": [],
    "target": null,
    "reportId": "sdd-2026",
    "source": {
      "label": "State of the Digital Decade 2026, COM(2026) 288 (Council ST 10476/26)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-INIT/en/pdf",
      "date": "2026-06-17",
      "locator": "Section 2.2, Figure 3 (DESI 2022 vs DESI 2026), PDF p. 9; Annex 1, PDF p. 23"
    },
    "confidence": "verified",
    "note": "No target attached on purpose. The annex compares cloud uptake with 'the 2030 target of 75%', but the Digital Decade target (Decision (EU) 2022/2481) covers take-up of cloud, big data or AI combined, so scoring cloud alone against 75 % would overstate the gap; this follows the round-1 merge curation for AI. The communication also notes a 36-point cloud gap between large firms and SMEs (PDF p. 20)."
  },
  {
    "id": "eu-labour-limiting-production-industry",
    "pillar": "skills",
    "name": "Manufacturing firms citing labour as a factor limiting production (EU business survey, quarterly, unadjusted; annual mean)",
    "unit": "% of firms",
    "higherIsBetter": false,
    "eu": {
      "value": 16.9,
      "year": "2026"
    },
    "euEarlier": {
      "value": 17.4,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat ei_bsin_q_r2, indic BS-FLP3-PC, EU27_2020, NSA",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsin_q_r2?geo=EU27_2020&indic=BS-FLP3-PC&s_adj=NSA&sinceTimePeriod=2015-Q1",
      "date": "2026-11-27",
      "locator": "Mean of 2026-Q1 to Q4 (16.3, 15.8, 17.9, 17.7) and of 2019-Q1 to Q4"
    },
    "confidence": "verified",
    "note": "Annual means computed by this agent from quarterly values. 2015 mean was 7.9 %; the series peaked at 30.4 % in 2022-Q3. So labour constraints are back to their pre-pandemic level, roughly double their 2015 level. A survey of perceived constraints, not a vacancy count; it does not separate skills mismatch from overall tightness."
  },
  {
    "id": "eu-labour-limiting-business-services",
    "pillar": "skills",
    "name": "Services firms citing labour as the main factor limiting business (EU business survey, quarterly, unadjusted; annual mean)",
    "unit": "% of firms",
    "higherIsBetter": false,
    "eu": {
      "value": 20.2,
      "year": "2026"
    },
    "euEarlier": {
      "value": 20.0,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat ei_bsse_q_r2, indic BS-FLB3-PC, EU27_2020, NSA",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ei_bsse_q_r2?geo=EU27_2020&indic=BS-FLB3-PC&s_adj=NSA&sinceTimePeriod=2015-Q1",
      "date": "2026-11-27",
      "locator": "Mean of 2026-Q1 to Q4 (20.8, 18.8, 21.8, 19.5) and of 2019-Q1 to Q4"
    },
    "confidence": "verified",
    "note": "Annual means computed by this agent. 2015 mean 10.8 %; peak 36.1 % in 2022-Q3; 2025 mean 23.6 %. Easing since 2023 but still about double the 2015 level."
  },
  {
    "id": "draghi-stem-graduates-per-million",
    "pillar": "skills",
    "name": "STEM graduates per million inhabitants per year, as stated in the Draghi report",
    "unit": "graduates per million inhabitants",
    "higherIsBetter": true,
    "eu": {
      "value": 850,
      "year": "not stated"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US (more than)",
        "value": 1100,
        "year": "not stated"
      }
    ],
    "target": null,
    "reportId": "draghi-2024",
    "source": {
      "label": "Draghi report, The future of European competitiveness, Part A (September 2024)",
      "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
      "date": "2024-09-09",
      "locator": "Chapter 2, Closing skills gaps, PDF p. 38 (printed p. 36)"
    },
    "confidence": "verified",
    "note": "The report says 'around 850' for the EU and 'more than 1,100' for the US, with no reference year or underlying source in the sentence; the US figure is a lower bound. Rounded values only; treat as context."
  },
  {
    "id": "acer-industrial-electricity-eu-vs-us",
    "pillar": "energy",
    "name": "Average nominal end-user electricity price for large industrial consumers, EU-27 vs United States",
    "unit": "€/MWh",
    "higherIsBetter": false,
    "eu": {
      "value": 151,
      "year": "2025-H1"
    },
    "euEarlier": {
      "value": 98,
      "year": "2015"
    },
    "comparators": [
      {
        "label": "US",
        "value": 74,
        "year": "2025-H1"
      }
    ],
    "breakdown": [
      {
        "label": "US",
        "value": 62,
        "year": "2015"
      }
    ],
    "target": null,
    "reportId": "acer-key-developments-2026",
    "source": {
      "label": "ACER, Key developments in EU electricity and gas markets, 2026 Monitoring Report",
      "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
      "date": "2026-03-16",
      "locator": "p. 12, chart 'Average nominal electricity end-user price evolution for industrial sector, EU-27, United States and China, 2015-2025'"
    },
    "confidence": "verified",
    "note": "Values read from the chart data labels, which ACER annotates as an EU premium of +58 % (2015), +172 % (2022: EU 215 vs US 79) and +104 % (2025-H1); the labelled ratios reconcile with the values. The EU figure uses Eurostat nrg_pc_205 band IF (70 000-149 999 MWh, large industry) and the US figure uses EIA data, so it is not the same band as round-1 indicator eu-industrial-electricity-price-band-id. ACER also plots China (Inner Mongolia proxy, IEA data) without readable labels, so no China value is taken."
  },
  {
    "id": "aeap-industrial-electricity-price-ratios",
    "pillar": "energy",
    "name": "EU industrial retail electricity price as a multiple of the price in the US, China and Japan (Commission estimate)",
    "unit": "ratio (EU price / partner price)",
    "higherIsBetter": false,
    "eu": {
      "value": 2.2,
      "year": "2024-Q2"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US (parity = 1, by definition)",
        "value": 1,
        "year": "2024-Q2"
      }
    ],
    "breakdown": [
      {
        "label": "EU / China ratio",
        "value": 2.0,
        "year": "2024-Q2"
      },
      {
        "label": "EU / Japan ratio",
        "value": 1.2,
        "year": "2024-Q2"
      }
    ],
    "target": null,
    "reportId": "aeap-2025",
    "source": {
      "label": "COM(2025) 79 final, Action Plan for Affordable Energy (Cellar PDF; communication, no consolidation applies)",
      "url": "https://publications.europa.eu/resource/celex/52025DC0079",
      "date": "2025-02-26",
      "locator": "p. 1, footnote 3 and Figure 1"
    },
    "confidence": "verified",
    "note": "The eu value is the EU/US ratio. The single same-source comparison across the US, China and Japan that was found. Quote from footnote 3: 'EU electricity retail prices for industry were in Q2 2024 2.2 times those in the US, twice those in China and 1.2 times higher than in Japan (historically lower).' The consumption band is not stated. Figure 1 shows the ratios for 2019-2024 as a chart only."
  },
  {
    "id": "iea-eii-electricity-eu-vs-us-china",
    "pillar": "energy",
    "name": "EU electricity price for energy-intensive industries relative to the US and China (IEA)",
    "unit": "ratio (EU price / partner price)",
    "higherIsBetter": false,
    "eu": {
      "value": 2.0,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US (parity = 1, by definition)",
        "value": 1,
        "year": "2025"
      }
    ],
    "breakdown": [
      {
        "label": "EU / China ratio (approx.)",
        "value": 1.5,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "iea-electricity-2026",
    "source": {
      "label": "IEA, Electricity 2026, Prices: 'Affordability and competitiveness take centre stage'",
      "url": "https://www.iea.org/reports/electricity-2026/prices",
      "date": "2026",
      "locator": "Prices chapter (search snippet only)"
    },
    "confidence": "snippet",
    "note": "Search snippet: EU prices for energy-intensive industries 'again averaging over twice US levels and nearly 50% above those in China, similar to 2024'. The values 2.0 and 1.5 are lower bounds and approximations of 'over twice' and 'nearly 50% above'. iea.org returned a 403 Cloudflare challenge, so the page could not be verified. Do not publish this as verified."
  },
  {
    "id": "eu-us-gas-price-multiple",
    "pillar": "energy",
    "name": "EU wholesale gas price as a multiple of the US (Henry Hub) price",
    "unit": "ratio (EU price / US price)",
    "higherIsBetter": false,
    "eu": {
      "value": 3,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [
      {
        "label": "US (parity = 1, by definition)",
        "value": 1,
        "year": "2025"
      }
    ],
    "target": null,
    "reportId": "acer-key-developments-2026",
    "source": {
      "label": "ACER, Key developments in EU electricity and gas markets, 2026 Monitoring Report",
      "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
      "date": "2026-03-16",
      "locator": "p. 4, 'The EU market is exposed to global dynamics' ('…gas is ~3 times more expensive than in the US.')"
    },
    "confidence": "verified",
    "note": "An approximate (~3x) figure for 2025 day-ahead prices. Not spliced with the Affordable Energy Action Plan figure (p. 16: 'nearly five times those in the US', citing Bruegel, December 2024), which is a different source and period. Together the two sources indicate that the gap narrowed in 2025. ACER p. 13 also states that the US-EU spread narrowed, especially in Q4 2025. The same slide puts EU wholesale electricity at ~1.5 times the US level."
  },
  {
    "id": "industrial-electricity-energy-component-share",
    "pillar": "energy",
    "name": "Energy and supply costs as a share of the end-user electricity price for large industrial consumers, EU-27",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 63,
      "year": "2024"
    },
    "euEarlier": {
      "value": 46,
      "year": "2020"
    },
    "comparators": [],
    "target": null,
    "reportId": "acer-key-developments-2026",
    "source": {
      "label": "ACER, Key developments in EU electricity and gas markets, 2026 Monitoring Report",
      "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
      "date": "2026-03-16",
      "locator": "p. 21, chart 'Average nominal end-user electricity (left) and gas (right) prices for industrial consumers and their price components in EU-27, 2020-2024'"
    },
    "confidence": "verified",
    "note": "Band IF (70 000-149 999 MWh). The price rose from 94 €/MWh (2020) to 150 €/MWh (2024). In 2024 the components were energy and supply 63 %, taxes, fees, levies and charges 26 % and network costs 11 %; in 2020 they were 46 %, 42 % and 12 %. Read from chart labels. The Commission energy prices and costs report (COM(2025) 72, section 2.1) gives a similar split for band ID in 2023: energy 63 %, network 12 %, taxes and levies 25 %. Neither source separates out the ETS carbon cost, which sits inside the energy component."
  },
  {
    "id": "industrial-gas-price-large-consumers",
    "pillar": "energy",
    "name": "Average nominal end-user gas price for large industrial consumers, EU-27",
    "unit": "€/MWh",
    "higherIsBetter": false,
    "eu": {
      "value": 53,
      "year": "2024"
    },
    "euEarlier": {
      "value": 22,
      "year": "2020"
    },
    "comparators": [],
    "target": null,
    "reportId": "acer-key-developments-2026",
    "source": {
      "label": "ACER, Key developments in EU electricity and gas markets, 2026 Monitoring Report",
      "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
      "date": "2026-03-16",
      "locator": "p. 21, chart (right panel) 'Gas prices – industrial consumers'"
    },
    "confidence": "verified",
    "note": "Eurostat band 1 000 000-3 999 999 GJ (I5). In 2024, energy and supply costs were 71 % of the price and taxes, fees, levies and charges 24 %; in 2020 the energy share was 64 %. Read from chart labels. Round 1 holds band I3 from Eurostat directly; the two bands differ."
  },
  {
    "id": "ets-cost-share-electricity-price",
    "pillar": "energy",
    "name": "Share of ETS allowance costs in the overall electricity price, highest value among the five largest euro-area countries",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 9,
      "year": "2024"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "ecb-eb-2026-1-electricity-box",
    "source": {
      "label": "ECB Economic Bulletin 1/2026, Box: Drivers of electricity prices across households and energy-intensive industries (Arlia and Hutchinson)",
      "url": "https://www.ecb.europa.eu/press/economic-bulletin/focus/2026/html/ecb.ebbox202601_02~a552b71378.en.html",
      "date": "2026-02",
      "locator": "Chart D(b) and accompanying text"
    },
    "confidence": "verified",
    "note": "An ECB estimate, not an EU-wide Commission figure: the 2024 ETS price (€65/t) multiplied by the GHG intensity of each country's generation. Quote: 'with its contribution to the price of electricity reaching up to 9%'. The ECB adds that the share 'tends to be higher for energy-intensive firms'. It is lowest in France because of nuclear power. This is an average-intensity approach and may understate the marginal pass-through in hours when gas or coal sets the price."
  },
  {
    "id": "indirect-cost-compensation-paid",
    "pillar": "energy",
    "name": "State aid paid by Member States to compensate indirect ETS carbon costs in electricity (ICC compensation)",
    "unit": "€ million",
    "higherIsBetter": false,
    "eu": {
      "value": 6910,
      "year": "2025 (for 2024 costs)"
    },
    "euEarlier": {
      "value": 5518,
      "year": "2024 (for 2023 costs)"
    },
    "comparators": [],
    "target": null,
    "reportId": "carbon-market-report-2025",
    "source": {
      "label": "COM(2026) 596 final, Report on the functioning of the European carbon market in 2025",
      "url": "https://ec.europa.eu/transparency/documents-register/api/files/COM(2026)596_0/090166e53689632f",
      "date": "2026-11-09",
      "locator": "pp. 37-38, section 4.2, Table 6"
    },
    "confidence": "verified",
    "note": "15 Member States and 1 962 installations (+5 %). Germany paid €2 783.7 million and France €1 048 million. The euEarlier value is derived as 6 910 minus the stated change of +1 392 (+20 %), not printed directly. Separately, the report says €5.1 billion (24 %) of the 2025 auction revenue reported on was used for ICC aid (p. 34). In December 2025 the Commission amended the guidelines to add sectors and raise aid intensity, so totals are likely to rise further."
  },
  {
    "id": "icc-share-of-auction-revenue-median",
    "pillar": "energy",
    "name": "Median share of national ETS auction revenues spent on indirect-cost compensation",
    "unit": "% share",
    "higherIsBetter": false,
    "eu": {
      "value": 24,
      "year": "2025 payments vs 2024 revenue"
    },
    "euEarlier": {
      "value": 15,
      "year": "previous year"
    },
    "comparators": [],
    "target": {
      "value": 25,
      "year": "annual",
      "label": "Art. 10a(6) ETS Directive: Member States are encouraged to stay at or below 25 % (a report is required above it)"
    },
    "reportId": "carbon-market-report-2025",
    "source": {
      "label": "COM(2026) 596 final, Report on the functioning of the European carbon market in 2025",
      "url": "https://ec.europa.eu/transparency/documents-register/api/files/COM(2026)596_0/090166e53689632f",
      "date": "2026-11-09",
      "locator": "pp. 38-39, Table 7 and text"
    },
    "confidence": "verified",
    "note": "The Commission says the 24 % is inflated by a price-timing effect and would be about 18 % at constant prices. Six Member States exceeded 25 %: Belgium, Finland, France, Germany, Greece and Luxembourg (France 71 %, Germany 51 %, Luxembourg 817 %)."
  },
  {
    "id": "chemical-capacity-closures-announced",
    "pillar": "energy",
    "name": "Cumulative announced chemical production capacity closures in Europe, 2022-2025YTD",
    "unit": "Mt capacity",
    "higherIsBetter": false,
    "eu": {
      "value": 37,
      "year": "2022-2025YTD"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "cefic-closures-radar-2026",
    "source": {
      "label": "Cefic / Roland Berger, European Chemical Closures & Investments Radar 2022-2025",
      "url": "https://cefic.org/app/uploads/2026/01/European-Chemical-Closures-and-Investments-Radar-2022-2025.pdf",
      "date": "2026-01-28",
      "locator": "p. 4, Executive summary (1/2); p. 7 footnote 1"
    },
    "confidence": "verified",
    "note": "About 9 % of 417 Mt European capacity. The scope is Europe including the UK; EU27 is 32 Mt. Annual announcements rose from 2.9 Mt (2022) to 17.2 Mt (2025YTD). About 20 000 direct jobs are cited as affected, and nine steam crackers account for about half (a 16 % net reduction in cracking capacity). These are announcements compiled by an industry association, not realised closures or official statistics."
  },
  {
    "id": "eu-employment-index-c20-chemicals",
    "pillar": "energy",
    "name": "Persons employed, chemicals (NACE C20), EU27",
    "unit": "index 2021=100",
    "higherIsBetter": true,
    "eu": {
      "value": 100.8,
      "year": "2025"
    },
    "euEarlier": {
      "value": 98.8,
      "year": "2019"
    },
    "comparators": [],
    "target": null,
    "reportId": "eurostat-api",
    "source": {
      "label": "Eurostat sts_inlb_a (labour input in industry, annual; dataset updated 2026-11-24)",
      "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inlb_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17&indic_bt=EMP&unit=I21&s_adj=NSA",
      "date": "2026-11-24",
      "locator": "EU27_2020, indic_bt=EMP, unit=I21, s_adj=NSA, nace_r2=C20"
    },
    "confidence": "verified",
    "note": "Same query, other sectors in 2025 (2021=100): basic metals C24 99.9, non-metallic minerals C23 97.9, paper C17 98.6, total manufacturing C 101.0. Values for 2024-2025 carry Eurostat flag 'i' (see metadata). Employment has held near its 2021 level while round-1 output indices fell to 81-89, so labour productivity in these sectors has fallen. Job losses may lag closures."
  },
  {
    "id": "aeap-projected-import-bill-savings",
    "pillar": "energy",
    "name": "Projected annual savings in the EU fossil-fuel import bill from implementing the Affordable Energy Action Plan (Commission estimate)",
    "unit": "€ billion per year",
    "higherIsBetter": true,
    "eu": {
      "value": 45,
      "year": "2025"
    },
    "euEarlier": null,
    "comparators": [],
    "target": null,
    "reportId": "aeap-2025",
    "source": {
      "label": "COM(2025) 79 final, Action Plan for Affordable Energy (Cellar PDF; communication, no consolidation applies)",
      "url": "https://publications.europa.eu/resource/celex/52025DC0079",
      "date": "2025-02-26",
      "locator": "p. 5 and footnotes 19-20"
    },
    "confidence": "verified",
    "note": "A Commission projection, not an outturn. The €45 bn is the extra 2025 import bill that would have arisen without the energy transition, compared with 2019 volumes at 2024 spot prices. With 2022 prices the figures would be €140 bn (2025), €340 bn (2030) and €600 bn (2040). The 2040 figure assumes a 90 % GHG reduction. No independent verification was found."
  }
];

export const PROBLEMS: Finding[] = [
  {
    "id": "energy-intensive-output-decline",
    "pillar": "energy",
    "title": "Sustained output decline in energy-intensive manufacturing",
    "diagnosis": "Data-derived (not a report paraphrase): EU27 production volumes in chemicals (C20), non-metallic minerals (C23) and basic metals (C24) were 81-89 % of their 2021 level in 2025, while total manufacturing was back above 2021. The decline coincides with industrial electricity and gas prices that, despite easing, remain 49 % and 84 % above 2019-S1 in nominal terms.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "sts_inpr_a nace_r2 C20/C23/C24, I21, 2025; nrg_pc_205 and nrg_pc_203 2026-S1",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C&nace_r2=C20&nace_r2=C23&nace_r2=C24&nace_r2=C17",
    "confidence": "verified",
    "climateLink": "These sectors are the core of hard-to-abate industrial emissions; output loss lowers EU territorial emissions but risks carbon leakage and erodes the base needed to deploy low-carbon process technologies."
  },
  {
    "id": "industrial-energy-prices-above-pre-crisis",
    "pillar": "energy",
    "title": "Industrial electricity and gas prices still well above pre-crisis",
    "diagnosis": "Data-derived: band ID electricity (excl. VAT and recoverable taxes) was 0.1559 €/kWh in 2026-S1 against 0.1045 in 2019-S1; band I3 gas was 0.0616 against 0.0335. Both have fallen from their 2022 peaks but have not returned to pre-crisis levels.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "nrg_pc_205 / nrg_pc_203, EU27_2020, 2019-S1 and 2026-S1",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_pc_205?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&nrg_cons=MWH2000-19999&tax=X_VAT&currency=EUR&unit=KWH",
    "confidence": "verified",
    "climateLink": "High electricity prices relative to gas weaken the business case for electrifying industrial heat, a central decarbonisation lever."
  },
  {
    "id": "rd-intensity-gap",
    "pillar": "innovation",
    "title": "R&D intensity stuck well below 3 % and falling behind peers",
    "diagnosis": "Data-derived: EU GERD rose only from 2.10 % (2015) to 2.26 % of GDP (2024), while the US reached 3.44 %, Japan 3.48 %, South Korea 5.13 % and China overtook the EU in 2019-2020 (2.69 % in 2024). The gap is concentrated in business R&D (EU 1.5 % vs US 2.67 %).",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "rd_e_gerdtot sectperf TOTAL and BES, PC_GDP",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/rd_e_gerdtot?geo=EU27_2020&geo=US&geo=CN_X_HK&geo=JP&geo=KR&format=JSON&lang=EN&sinceTimePeriod=2015&sectperf=TOTAL&unit=PC_GDP",
    "confidence": "verified",
    "climateLink": "Low business R&D limits the EU's capacity to originate and scale the clean technologies its climate targets depend on."
  },
  {
    "id": "slow-productivity-growth",
    "pillar": "productivity",
    "title": "Slow growth of real labour productivity per hour",
    "diagnosis": "Data-derived: EU27 real productivity per hour grew only 7.4 % in ten years (2015-2025), with an outright fall of 0.8 % in 2023.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "nama_10_lp_ulc RLPR_HW I15/PCH_PRE",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_lp_ulc?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015&na_item=RLPR_HW&unit=I15&unit=PCH_PRE",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "thin-venture-capital",
    "pillar": "investment",
    "title": "Very thin venture-capital market relative to GDP",
    "diagnosis": "Data-derived (aggregate computed by this agent from OECD country values): EU-25 venture capital investment was about 0.065 % of GDP in 2025, roughly a tenth of the US ratio (0.624 %) and below the UK (0.162 %).",
    "quote": null,
    "reportId": "oecd-sdmx",
    "locator": "DSD_VC@DF_VC_INV, _T, PT_B1GQ/USD_EXC, 2025",
    "url": "https://sdmx.oecd.org/public/rest/data/OECD.SDD.TPS,DSD_VC@DF_VC_INV,1.0/all?startPeriod=2022&format=csvfilewithlabels",
    "confidence": "verified",
    "climateLink": "Early-stage cleantech firms rely on risk capital to reach scale; a thin VC market pushes them to seek funding or relocate abroad."
  },
  {
    "id": "digital-targets-off-track",
    "pillar": "digital",
    "title": "Digital Decade skills and ICT-specialist targets off track",
    "diagnosis": "Data-derived: 60.4 % of 16-74-year-olds had at least basic digital skills in 2025 against an 80 % 2030 target, and 10.45 million ICT specialists were employed against a 20 million target.",
    "quote": "at least 20 million ICT specialists are employed within the Union",
    "reportId": "digital-decade-decision",
    "locator": "Art. 4(1)(1)(b)",
    "url": "https://publications.europa.eu/resource/celex/32022D2481",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-single-market-plateau",
    "pillar": "single-market",
    "title": "Single Market integration plateau and persistent national barriers",
    "diagnosis": "Intra-EU goods trade is stable to falling and services integration is slow. The 'Terrible Ten' barriers (services restrictiveness, product compliance, standards, packaging and labelling, posting of workers) show little progress, so most barrier-related KPIs barely move.",
    "quote": "Integration in the Single Market has reached a plateau (KPI 2) and most barrier-relevant KPIs show limited progress.",
    "reportId": "asmcr-2026",
    "locator": "p. 1, Introduction; p. 2, Section 1",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Fragmented rules on packaging, waste and secondary materials directly slow circularity and the market for recycled inputs."
  },
  {
    "id": "asmcr-conformity-deficit-rising",
    "pillar": "regulation",
    "title": "Rising conformity deficit and weak Member State ownership",
    "diagnosis": "The share of incorrectly transposed Single Market directives rose to 1.1%, more than double the 0.5% target, with wide variation across Member States. The Commission responds with a first Annual Single Market Enforcement Agenda.",
    "quote": "The conformity deficit has increased to 1.1% in 2025, remaining much above the target of 0.5% (KPI 4), with wide variation among Member States.",
    "reportId": "asmcr-2026",
    "locator": "p. 5, Section 1",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The 2026 enforcement priorities explicitly include obstacles in construction and installation services related to the green transition."
  },
  {
    "id": "asmcr-rd-innovation-gap",
    "pillar": "innovation",
    "title": "R&D intensity stuck below 3% and innovation gap widening",
    "diagnosis": "R&D has hovered around 2.2% of GDP for a decade, with private and digital R&D trailing peers and patenting flat. Start-ups struggle to scale, and the EU produced only one-fifth as many new unicorns as the US.",
    "quote": "Expenditure in Research and Development remains below the 3% of GDP target (KPI 12) and is too low to close the innovation gap.",
    "reportId": "asmcr-2026",
    "locator": "p. 1, Introduction; p. 7, Section 2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The report notes the EU is nonetheless a frontrunner in green inventions; the gap is concentrated in digital."
  },
  {
    "id": "asmcr-slow-digital-adoption",
    "pillar": "digital",
    "title": "Slow uptake of AI, cloud and data analytics",
    "diagnosis": "Business adoption of AI, cloud and data analytics grew in 2025 but more slowly than in competing economies and far from the 75% 2030 target, especially among SMEs. Telecom market fragmentation hampers deployment, and only about 60% of Europeans have basic digital skills.",
    "quote": "The adoption of digital technologies is increasing, but too slowly",
    "reportId": "asmcr-2026",
    "locator": "p. 7, Section 2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-weak-private-investment-vc",
    "pillar": "investment",
    "title": "Falling private investment and a venture capital gap",
    "diagnosis": "Private investment fell to 17.6% of GDP in 2024 and industrial production declined in 2023 and 2024. Business finance is over-reliant on bank lending (over 51%), only 44% of household financial savings go to capital-market instruments, and VC is one-tenth of US levels.",
    "quote": "Venture capital investment in the EU is only equivalent to 0.06% of GDP (KPI 20), one-tenth of US levels.",
    "reportId": "asmcr-2026",
    "locator": "p. 9, Section 3",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Weak private and risk capital constrains financing of clean-tech scale-up and industrial decarbonisation; the report relies on InvestEU and CISAF to compensate."
  },
  {
    "id": "asmcr-high-electricity-prices",
    "pillar": "energy",
    "title": "Industrial electricity prices high and more than double US levels",
    "diagnosis": "Large-industry electricity prices (about EUR 0.16/kWh in H1 2025) are below the 2023 peak but have stabilised at historically high levels, about 50% above 2020. High gas prices set wholesale prices, and energy-intensive industries are hit hardest.",
    "quote": "However, electricity prices for business in the EU remain very high in international comparison, more than twice as high as in the US, as higher natural gas prices impact electricity wholesale markets.",
    "reportId": "asmcr-2026",
    "locator": "p. 10, Section 3; SWD(2026) 30 p. 27",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Gas setting the marginal price links the price gap to fossil dependence; the report expects renewables build-out to lower prices over time and notes it is starting to in some areas."
  },
  {
    "id": "asmcr-stagnant-electrification",
    "pillar": "energy",
    "title": "Electrification stagnant at about 23% for a decade",
    "diagnosis": "Electricity covers only 22.9% of final energy consumption against a 32% 2030 objective. High electricity taxes, slow permitting and insufficient grid build-out hold back electrification of industry and transport.",
    "quote": "Electrification has stagnated over the last ten years.",
    "reportId": "asmcr-2026",
    "locator": "p. 10, Section 3",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Electrification is a core decarbonisation lever; stagnation undermines both the climate pathway and the competitiveness case for cheap clean power."
  },
  {
    "id": "asmcr-green-skills-shortages",
    "pillar": "skills",
    "title": "Labour and skills shortages, especially in green-transition occupations",
    "diagnosis": "Nearly 80% of firms cite labour shortages and skills gaps as the second biggest obstacle to investment. Green-transition shortage occupations doubled to 25 in one year, and PISA basic-skills scores have fallen.",
    "quote": "Labour shortages and skills gaps remain a challenge, weighing on Europe’s ability to innovate and scale up.",
    "reportId": "asmcr-2026",
    "locator": "p. 8, Section 2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Shortages of installers, plumbers, insulation workers and engineers are a direct bottleneck for heat pumps, building renovation and grid build-out."
  },
  {
    "id": "asmcr-cleantech-capacity-gap",
    "pillar": "cleantech",
    "title": "Domestic clean-tech manufacturing far below the NZIA benchmark",
    "diagnosis": "Only 6 of 27 tracked net-zero technology components meet the 40% domestic manufacturing benchmark. Capacity in batteries, electrolysers, hydrogen and solar significantly trails, and battery materials are critical.",
    "quote": "However, for the vast majority of monitored key components in battery technologies, electrolysers, hydrogen and solar, EU manufacturing capacity still significantly trails the benchmark",
    "reportId": "asmcr-2026",
    "locator": "p. 13, Section 4; SWD(2026) 30 p. 33",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Determines whether EU decarbonisation relies on imported equipment, which links climate delivery to economic-security risk."
  },
  {
    "id": "asmcr-strategic-dependencies",
    "pillar": "dependencies",
    "title": "Elevated and weaponisable strategic dependencies, mainly on China",
    "diagnosis": "The EXVI for strategic industrial products is unchanged at about 0.20, worse than China (0.12) though better than the US (0.28). More than half of single-supplier dependencies in sensitive ecosystems are on China, and Chinese export restrictions have exposed critical raw materials.",
    "quote": "The strengthening of EU supply chains is progressing, but strategic dependencies remain stubbornly elevated and at increasing risk of being weaponised.",
    "reportId": "asmcr-2026",
    "locator": "p. 11, Section 4; p. 13",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Critical raw materials and net-zero components are inputs to the energy transition; less than 1% of rare earths are recycled (p. 10)."
  },
  {
    "id": "asmcr-manufacturing-pressure-fdi",
    "pillar": "trade",
    "title": "Mounting pressure on manufacturing from overcapacities and falling FDI share",
    "diagnosis": "Extra-EU goods trade fell as a share of GDP for the second year. Subsidised third-country overcapacities, tariffs and currency depreciation squeeze manufacturing, with about 27 000 manufacturing jobs lost a month. The EU's share of world FDI inflows fell to 14% from a peak of 27%.",
    "quote": "Nevertheless, the EU’s share of world FDI inflows has receded sharply to 14%, from its peak at 27% seven years ago",
    "reportId": "asmcr-2026",
    "locator": "p. 8 (jobs); p. 11-12, Section 4",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Energy-intensive industries face both overcapacity competition and the highest energy-cost burden; the EU trade balance in these sectors has steadily declined (p. 12)."
  },
  {
    "id": "compass-scaleup-finance-gap",
    "pillar": "investment",
    "title": "Scale-up and risk-capital gap (Competitiveness Compass diagnosis)",
    "diagnosis": "The Compass names a lack of innovation as the root cause of a two-decade productivity-growth gap. Start-ups face fragmented markets and scarce risk capital, the EU raises only 5% of global VC funds, and EU firms draw under 30% of funding from markets against about 70% for US firms.",
    "quote": "the share of global venture capital funds raised in the EU is only 5%, compared to 52% in the US and 40% in China",
    "reportId": "compass-2025",
    "locator": "p. 4, section 1.1; p. 20, footnote 26",
    "url": "https://publications.europa.eu/resource/celex/52025DC0030",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "compass-energy-import-dependence",
    "pillar": "energy",
    "title": "High, volatile energy prices rooted in fossil import dependence (Compass diagnosis)",
    "diagnosis": "The Compass says EU energy prices are much higher than in competitor regions and vary widely across the EU. A structural driver is reliance on imported fossil fuels for almost two-thirds of energy; network tariffs, taxation and incomplete market integration are short-term levers.",
    "quote": "Europe relies on fossil fuel imports for almost two thirds of its energy.",
    "reportId": "compass-2025",
    "locator": "p. 9, 'Affordable energy'",
    "url": "https://publications.europa.eu/resource/celex/52025DC0030",
    "confidence": "verified",
    "climateLink": "The Compass explicitly makes accelerating the clean energy transition and electrification the long-run cure for the energy-price handicap."
  },
  {
    "id": "product-dependencies-concentrated-on-china",
    "pillar": "dependencies",
    "title": "Import dependencies concentrated on China",
    "diagnosis": "The 2021 bottom-up mapping found 137 products in sensitive ecosystems, mostly energy-intensive industry inputs, health products and green or digital inputs, on which the EU is highly import-dependent. China supplies about half of their import value, and 34 products have low scope for diversification or substitution.",
    "quote": "China represents around 52% of the total value of imports of the most foreign dependent products and it is among the top three suppliers for around 54% of these goods.",
    "reportId": "swd-2021-352",
    "locator": "Council doc 8553/21 ADD 2, PDF p. 25",
    "url": "https://www.parlament.gv.at/dokument/XXVII/EU/60419/imfname_11064800.pdf",
    "confidence": "verified",
    "climateLink": "Many of the dependent products are inputs to the green transition (raw and processed materials, batteries, renewables components), so supply shocks would directly slow decarbonisation."
  },
  {
    "id": "rare-earth-magnet-magnesium-dependence",
    "pillar": "dependencies",
    "title": "Near-total reliance on China for magnesium and rare-earth magnets",
    "diagnosis": "The second-stage review finds that China dominates magnesium production and the whole rare-earth permanent-magnet value chain. The EU has no magnesium production and does not mine rare earths, and the scope for diversification is limited.",
    "quote": "China holds 89% of magnesium global production. It also dominates the whole rare earth permanent magnets value chain, from access to rare earths to the production of rare earth permanent magnets (for which it holds 93% of global production).",
    "reportId": "swd-2022-41",
    "locator": "Council doc 6506/22, PDF p. 14",
    "url": "https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Permanent magnets are essential for wind turbines and EV motors, and magnesium for lightweight alloys, so this dependency sits directly on the climate-transition supply chain."
  },
  {
    "id": "pv-upstream-manufacturing-gap",
    "pillar": "cleantech",
    "title": "Upstream solar PV manufacturing largely absent",
    "diagnosis": "The EU holds only a marginal share of global production of wafers, cells and modules, while China leads every manufacturing step. The 2025 JRC observatory finds that ingots, wafers, cells and modules remain far below the NZIA 40 % benchmark.",
    "quote": "they only have a minor role in several important areas of the upstream manufacturing segments, holding 1% of global production for solar wafers, 0.4% for solar cells and 2-3% for modules.",
    "reportId": "swd-2022-41",
    "locator": "Council doc 6506/22, PDF p. 16; see also JRC CETO PV 2025 Table 9",
    "url": "https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Solar PV is the largest single contributor to the EU's 2030 renewables build-out, so upstream dependency exposes deployment pace and cost to a single supplier."
  },
  {
    "id": "crma-capacity-benchmarks-off-track",
    "pillar": "dependencies",
    "title": "CRMA processing and recycling benchmarks far from reach",
    "diagnosis": "The ECA estimates that, when the targets were set, EU capacity covered about 8 % of strategic raw material consumption in extraction, 24 % in processing and 12 % in recycling, against benchmarks of 10/40/25 %. It also finds that the aggregate targets lack justification and can be met without improving individual materials.",
    "quote": "For processing, we estimated the capacity to account for about 24 %, which is also far from the 40 % target (Figure 5).",
    "reportId": "eca-sr-04-2026",
    "locator": "PDF p. 17-18, paras 33-34, Figure 5",
    "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
    "confidence": "verified",
    "climateLink": "The ECA frames the strategic raw materials as inputs to energy-transition technologies, so a shortfall in processing capacity is a direct risk to deploying batteries, wind turbines and electrolysers on time."
  },
  {
    "id": "single-country-concentration-above-65",
    "pillar": "dependencies",
    "title": "Four strategic raw materials breach the 65 % single-supplier ceiling",
    "diagnosis": "At the processing stage, lithium (Chile), magnesium, gallium and rare earth elements (China) each exceed the CRMA ceiling of 65 % from one third country, and boron (Türkiye) does so at extraction. The ECA judges that diversification efforts have not yet produced tangible results.",
    "quote": "At the processing stage, four strategic raw materials, which are relevant for the energy transition (lithium, magnesium, gallium and rare earth elements) currently exceed this threshold.",
    "reportId": "eca-sr-04-2026",
    "locator": "PDF p. 8, para. 10; PDF p. 22-23, para. 40, Figure 8",
    "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
    "confidence": "verified",
    "climateLink": "Lithium and rare earths are core inputs to batteries, EVs and wind turbines, so single-country concentration is a direct transition-security risk."
  },
  {
    "id": "crm-financing-permitting-bottlenecks",
    "pillar": "dependencies",
    "title": "Financing, permitting and project-call bottlenecks for domestic CRM supply",
    "diagnosis": "The ECA finds that exploration, mining and processing in the EU struggle to secure financing and face lengthy permitting. The CRMA provides no EU funding for strategic projects, and only two calls had been launched by November 2025, against a requirement of four a year.",
    "quote": "exploration, mining and processing activities in the EU currently face significant difficulties in securing financing.",
    "reportId": "eca-sr-04-2026",
    "locator": "PDF p. 10, paras 16-17; PDF p. 12, para. 21",
    "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
    "confidence": "verified",
    "climateLink": "Permitting and financing speed determine whether domestic supply arrives before 2030 demand peaks for clean-tech materials. Permitting also interacts with environmental safeguards (Natura 2000, Water Framework Directive)."
  },
  {
    "id": "negligible-recycling-of-transition-metals",
    "pillar": "dependencies",
    "title": "Secondary supply negligible for rare earths, gallium and lithium",
    "diagnosis": "Although some bulk metals are widely recycled, the 2023 criticality study finds that secondary production covers only a marginal share of demand for rare earths, gallium, indium and other high-tech materials. Its annex gives end-of-life recycling input rates of 0 % for lithium and gallium and 1 % for rare earths.",
    "quote": "For others, however, especially those needed in renewable energy technologies or high-tech applications such as rare earths, gallium, or indium, secondary production makes only a marginal contribution.",
    "reportId": "crm-study-2023",
    "locator": "PDF p. 13 (Figure F commentary); Annex 11, PDF p. 122",
    "url": "https://ec.europa.eu/docsroom/documents/54114/attachments/1/translations/en/renditions/native",
    "confidence": "verified",
    "climateLink": "Circularity is a lever for both supply security and lower lifecycle emissions; low recycling of transition metals leaves the EU dependent on primary imports as clean-tech stocks grow."
  },
  {
    "id": "nzia-components-trail-benchmark",
    "pillar": "cleantech",
    "title": "Most net-zero technology components miss the 40 % domestic benchmark",
    "diagnosis": "EU manufacturing meets the NZIA benchmark of 40 % of EU consumption in only six of 27 tracked technology areas. Battery, electrolyser, hydrogen and solar components trail by a wide margin.",
    "quote": "However, for the vast majority of monitored key components in battery technologies, electrolysers, hydrogen and solar, EU manufacturing capacity still significantly trails the benchmark",
    "reportId": "asmcr-2026",
    "locator": "Council doc 5898/26, PDF p. 15; KPI 28 table PDF p. 13",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The NZIA benchmark is defined against the deployment needed for the EU's 2030 climate and energy targets, so the gap measures how far that deployment depends on imports."
  },
  {
    "id": "semiconductor-share-stagnant",
    "pillar": "dependencies",
    "title": "Semiconductor share flat at about 9 % against a 20 % target",
    "diagnosis": "DG CNECT reports that the EU's share of global semiconductor value-chain revenues is about 8.8 % and projected to stay roughly stable, leaving the EU in what it calls extreme dependency. The ECA judges that the Chips Act is very unlikely to deliver the 20 % target.",
    "quote": "In 2025 the EU's share of global value chain revenues is estimated at 8.8%, still far from the 20% target to be reached by 2030.",
    "reportId": "sdd-2026",
    "locator": "COM(2026) 288 Annex 1, Council doc 10476/26 ADD 1, PDF p. 13",
    "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1/en/pdf",
    "confidence": "verified",
    "climateLink": "Power semiconductors are inputs to inverters, EV drivetrains and grid equipment; dependency here is a secondary risk to the electrification needed for climate neutrality."
  },
  {
    "id": "external-vulnerability-elevated",
    "pillar": "dependencies",
    "title": "External vulnerability of strategic industrial products not falling",
    "diagnosis": "The 2026 ASMCR reports that the EU's exposure to external shocks for Clean Industrial Deal products is largely unchanged (EXVI 0.20 in 2023, against 0.19 in 2022). The EU is more exposed than China, and China's export restrictions on critical raw materials have shown the risk of weaponisation.",
    "quote": "Among products in sensitive ecosystems where the EU is heavily dependent on a single supplier country, more than half of the EU’s dependencies originate from China",
    "reportId": "asmcr-2026",
    "locator": "Council doc 5898/26, PDF p. 15; KPI 29 table PDF p. 13",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The EXVI scope includes net-zero technologies and raw materials, so rising vulnerability tracks exposure of the clean-industrial transition itself."
  },
  {
    "id": "eu-outranked-by-global-innovators",
    "pillar": "innovation",
    "title": "EU ranks 6th of 12 on the global innovation index",
    "diagnosis": "five global competitors (South Korea, China, Canada, Australia, the US) outperform the EU on the summary innovation index. China, South Korea and Australia have widened their lead since 2019. The EU gained ground on the US and Canada in 2026, while China has moved ahead of the EU since 2019–2020 under the revised framework.",
    "quote": "South Korea remains the most innovative global competitor in 2026 outperforming the EU average by 21.9% in 2026. China, Canada, Australia and the United States (which drops to 5th place in 2026) also outperform the EU.",
    "reportId": "eis-2026",
    "locator": "p. 11 (executive summary, section 1.4); p. 75 section 5.2",
    "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
    "confidence": "verified",
    "climateLink": "China's lead rests partly on fast growth in government-backed business R&D, much of it in clean-tech supply chains where the EU's decarbonisation depends on imports."
  },
  {
    "id": "weak-intellectual-assets-and-firm-investment",
    "pillar": "innovation",
    "title": "Intellectual assets and firm investment are stagnating or shrinking",
    "diagnosis": "the EIS names Firm investments and Intellectual assets as medium-term weak spots. Firm investment has stagnated since 2019 and intellectual assets fell markedly, through declining design, patent and trademark applications and lower non-R&D innovation expenditure.",
    "quote": "Firm investments and Intellectual assets remain medium‑term weak spots: over 2019–2026, the Firm investments dimension has essentially stagnated and Intellectual assets have declined markedly",
    "reportId": "eis-2026",
    "locator": "p. 72, Box 10 (key takeaways)",
    "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
    "confidence": "verified",
    "climateLink": "Weak business investment in new IP limits the EU's ability to turn its clean-tech research base into patented, commercialised technologies."
  },
  {
    "id": "weak-innovation-linkages",
    "pillar": "innovation",
    "title": "Weak innovation linkages and SME collaboration",
    "diagnosis": "Linkages fell 9.2 %-points in 2025–26, driven by job-to-job mobility of HRST and public-private co-publications. Against global competitors the EU ranks only 9th for innovative SMEs collaborating with others and 10th for trademark applications.",
    "quote": "the innovation networks that connect actors and translate ideas into market outcomes are under strain",
    "reportId": "eis-2026",
    "locator": "p. 72, Box 10; p. 78 (rankings)",
    "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "eu-corporate-rd-falling-behind",
    "pillar": "innovation",
    "title": "EU corporate R&D growth stalls and the gap with the US widens",
    "diagnosis": "EU top-2 000 firms raised R&D by only 2.9 % nominal in 2024, the lowest since the pandemic, and by about 0.1 % in real terms, while US firms grew 7.8 %. The EU's share of global top-2 000 R&D fell from 16.7 % to 16.2 %.",
    "quote": "after a slight catching up with the US, the EU companies fell further behind again in 2024",
    "reportId": "rd-scoreboard-2025",
    "locator": "p. 41, section 2.4",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
    "confidence": "verified",
    "climateLink": "Stagnant corporate R&D in real terms undercuts the innovation the EU needs for cost-competitive decarbonisation technologies."
  },
  {
    "id": "sector-mix-middle-technology",
    "pillar": "innovation",
    "title": "Sector mix: EU R&D concentrated in autos, under-represented in ICT and health",
    "diagnosis": "about 35 % of EU Scoreboard R&D is in automotive, against 5 % in the US, and only 6.8 % is in ICT software, against 40.7 % in the US. The EU is over-represented in lower-R&D-intensity sectors and under-represented in ICT hardware, ICT software and health. EU automotive R&D grew only 0.8 % in 2024 while Chinese and Japanese firms grew about 12 %. The Scoreboard does not use the phrase 'middle-technology trap'.",
    "quote": "However, these six sectors are of lower R&D intensity (see Table 10), and in fact, EU firms are significantly under-represented in the top 3 R&D-investing sectors: ICT hardware, ICT software,",
    "reportId": "rd-scoreboard-2025",
    "locator": "pp. 62–63, section 3.2; Table 12 p. 62; executive summary p. 8",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
    "confidence": "verified",
    "climateLink": "EU R&D depends heavily on an automotive sector under pressure from Chinese electric-vehicle competition, so the EV transition is both a climate and an industrial-innovation risk."
  },
  {
    "id": "scaleup-finance-gap",
    "pillar": "investment",
    "title": "Scale-up finance gap above EUR 100 million",
    "diagnosis": "the EU financial system is bank-centred (bank assets 300 % of GDP against 85 % in the US). The VC market is small and fragmented, and a clear funding gap exists for capital-intensive, high-risk scale-ups needing over EUR 100 m, which risks losing firms and critical technologies abroad.",
    "quote": "A clear funding gap persists when it comes to the scaleup financing of high-risk, capital intensive technologies requiring investments above EUR 100 million.",
    "reportId": "startup-scaleup-strategy-2025",
    "locator": "p. 6, section 3",
    "url": "https://publications.europa.eu/resource/celex/52025DC0270",
    "confidence": "verified",
    "climateLink": "Clean-tech and industrial decarbonisation start-ups are typically capital-intensive and fall squarely into this late-stage gap."
  },
  {
    "id": "thin-exit-markets-foreign-buyouts",
    "pillar": "investment",
    "title": "Thin exit markets and foreign buyouts of EU start-ups",
    "diagnosis": "limited exit options hold back EU venture and growth capital. The EU stock market is 55 % of GDP against 147 % in the US, the EU has 11 % of global IPOs, and over 60 % of European start-up buyouts are by non-EU companies.",
    "quote": "over 60% of European startup buyouts are by non-EU companies",
    "reportId": "startup-scaleup-strategy-2025",
    "locator": "p. 8, section 3",
    "url": "https://publications.europa.eu/resource/celex/52025DC0270",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "scaleup-gap-vs-us",
    "pillar": "regulation",
    "title": "Few high-growth scalers despite comparable start-up activity",
    "diagnosis": "the SME report states that the EU is roughly on par with the US in start-up activity but has a substantial gap in start-ups that turn into scale-ups or unicorns. Administrative barriers and finance in the Single Market hold these firms back.",
    "quote": "the EU is more or less on par with partner countries, especially the United States, as regards startup activity, but there exists a substantial gap as regards scale-up firms that evolve from those startups",
    "reportId": "sme-annual-2025",
    "locator": "p. 65, section 4.1",
    "url": "https://webgate.ec.europa.eu/circabc-ewpp/d/d/workspace/SpacesStore/cc93d53c-13f1-41b7-b188-81f2b0e208cf/download",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "sme-high-tech-and-ai-lag",
    "pillar": "digital",
    "title": "SMEs lag in high-tech manufacturing and AI adoption",
    "diagnosis": "SME employment in high-technology sectors is expected to contract for a second year, and real value added barely recovers relative to 2021. Only around 20 % of small firms use AI, against 55 % of large firms, and the SME–large-firm productivity gap is unlikely to close soon.",
    "quote": "High-technology sectors thus remain a persistent challenge: SME employment is expected to contract for a second consecutive year, and real value added recovers only marginally relative to 2021 levels.",
    "reportId": "sme-annual-2026",
    "locator": "p. 9 (executive summary); p. 68 section 4.2.2; p. 67 section 4.2.1",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC147223/JRC147223_01.pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "us-tariffs-above-15pc-ceiling",
    "pillar": "trade",
    "title": "US Section 232 tariffs above the 15 % ceiling",
    "diagnosis": "Despite the July/August 2025 EU-US framework, EU exports of steel, aluminium, copper and their derivatives, and of trucks, still face US tariffs above the agreed 15 % ceiling. The US accounted for 4 of the 13 new barriers registered in 2025, all Section 232 tariffs.",
    "quote": "The EU continues to work with the US to find solutions, especially where EU exports face tariffs exceeding the 15% tariff ceiling, including on steel and aluminium, copper and their derivatives, as well as trucks and truck components.",
    "reportId": "ie-2026",
    "locator": "p. 13, section IV; p. 14 and annex list of new barriers",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Steel, aluminium and copper are core inputs for low-carbon products; tariff walls on them weaken the export case for EU green-steel and grid-equipment producers."
  },
  {
    "id": "raw-material-export-restrictions",
    "pillar": "dependencies",
    "title": "Partner export restrictions on (critical) raw materials",
    "diagnosis": "Trading partners keep using export bans, licensing and quotas on raw materials, e.g. DR Congo's 2025 cobalt export ban (replaced by quotas for 2026-27), Indonesia's nickel ore ban, China's rare-earth restrictions and lithium bans in Namibia and Zimbabwe.",
    "quote": "EU businesses continued to face export restrictive measures targeting (critical) raw materials to create policy space for industrial development and processing",
    "reportId": "ie-2025",
    "locator": "COM(2025) 920 p. 21, section IV; update in COM(2026) 506 p. 16 (DRC cobalt)",
    "url": "https://data.consilium.europa.eu/doc/document/ST-15024-2025-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Cobalt, nickel, lithium and rare earths are battery and magnet inputs, so these restrictions directly threaten EU net-zero manufacturing supply chains."
  },
  {
    "id": "china-overcapacity-import-pressure",
    "pillar": "trade",
    "title": "Sustained import pressure from Chinese overcapacity",
    "diagnosis": "EU industry's main concern has moved from short-term tariff-driven trade diversion to longer-term import pressure from global overcapacity, especially from China. China accounts for roughly six in ten definitive EU anti-dumping/anti-subsidy measures, and the Commission will introduce a new methodology in 2026 to capture sustained import increases.",
    "quote": "the broader, longer-term import pressure driven by global overcapacities, particularly originating in China.",
    "reportId": "tdi-2026",
    "locator": "p. 2, introduction (import surveillance task force); SWD(2026) 277 p. 5",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Overcapacity is concentrated in steel, chemicals and clean-tech goods such as battery electric vehicles (subject to countervailing duties), so it bears on both the viability of EU decarbonising industry and the cost of the transition."
  },
  {
    "id": "record-trade-defence-demand-chemicals",
    "pillar": "trade",
    "title": "Near-record trade defence caseload, led by chemicals",
    "diagnosis": "The Commission opened 32 new investigations in 2025, close to the 2024 record of 33 and far above the historical average of 12 a year; chemicals accounted for over a third of new cases and iron and steel for nine. The Commission reads this as a sign of rising unfair trade practices.",
    "quote": "The increased demand for trade defence is an indicator of the rise in unfair trade practices harming EU industry and the gravity of the situation, in particular in the chemical sector",
    "reportId": "tdi-2026",
    "locator": "p. 1, introduction; p. 3, section 1.2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Chemicals and steel are energy-intensive ETS sectors; injury from dumped imports compounds carbon-cost pressure and raises leakage risk alongside CBAM."
  },
  {
    "id": "steel-demand-contraction",
    "pillar": "trade",
    "title": "Contracting EU steel demand under import pressure",
    "diagnosis": "The steel safeguard functioning review found EU steel consumption fell by 14 % between 2021 and 2024 while the industry faced significant import pressure, so the Commission cut the quota liberalisation rate from 1 % to 0.1 % in March 2025.",
    "quote": "between 2021 and 2024, consumption significantly declined (by 14%), and the Union industry was facing significant import pressure across many categories.",
    "reportId": "tdi-2026",
    "locator": "p. 4, section 1.3",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Weak demand and import pressure undermine the investment case for hydrogen-based and scrap-based green steel in the EU."
  },
  {
    "id": "circumvention-transhipment",
    "pillar": "trade",
    "title": "Circumvention of measures via transhipment",
    "diagnosis": "Evasion of trade defence duties through transhipment via third countries with minimal assembly is increasing; for example, anti-dumping duties on Chinese monosodium glutamate were extended to imports from Malaysia.",
    "quote": "Circumvention remains a challenge, with evasion of measures by practices such as transhipment via third countries",
    "reportId": "tdi-2026",
    "locator": "p. 1, introduction",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Circumvention would also be a risk for CBAM and for any resilience criteria on net-zero technology imports."
  },
  {
    "id": "third-country-tdi-safeguards",
    "pillar": "trade",
    "title": "Rising third-country trade defence against EU exports",
    "diagnosis": "181 third-country measures targeted EU exports at end-2025, 14 more than at the start of the year, led by the US (45), Türkiye (25) and China (19). They include 49 safeguards, the most in ten years. China kept measures on EU brandy, pork and dairy despite what the Commission calls weak cases.",
    "quote": "The 181 total measures in force include 49 safeguard measures, which is the highest number of the last 10 years.",
    "reportId": "tdi-2026",
    "locator": "p. 2 (introduction) and p. 13, section 5",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "barriers-in-non-fta-partners-tbt",
    "pillar": "trade",
    "title": "Barriers concentrated in partners without (modern) FTAs",
    "diagnosis": "63 % of the 410 registered barriers at end-2024 were imposed by non-preferential partners. About EUR 25 billion of EU exports were affected by technical barriers in 2024, EUR 14 billion of it in China, and such barriers are most acute where there is no or only an old trade agreement.",
    "quote": "TBT are often most acute with partners which either do not have an EU trade agreement or which have a relatively old agreement with the EU.",
    "reportId": "ie-2025",
    "locator": "p. 4 (Figure 1) and p. 22 (Figure 6)",
    "url": "https://data.consilium.europa.eu/doc/document/ST-15024-2025-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Technical regulations on clean-tech goods (standards, conformity assessment) are a growing barrier class; India's removal of quality control orders on 115 EU products (2026 report p. 16) shows the stakes."
  },
  {
    "id": "low-preference-utilisation",
    "pillar": "trade",
    "title": "Under-used FTA preferences in some markets",
    "diagnosis": "Data-derived (not a report narrative): EU exporters claimed preferences on only 38 % of eligible exports to Viet Nam in 2025, down from 43 % in 2023, and on 71 % to Canada, against about 89 % to the UK. Foregone duty savings are about EUR 351 million (Viet Nam), EUR 288 million (Canada) and EUR 682 million (Türkiye).",
    "quote": null,
    "reportId": "ie-2026-pur",
    "locator": "sheet 'data', par=EU27, pro=all; columns pur, frg_sav",
    "url": "https://circabc.europa.eu/rest/download/51db8ef5-c4dc-461c-9a9e-ce2d9d7c3628",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "eroding-goods-market-share",
    "pillar": "trade",
    "title": "Erosion of EU world market share in goods driven by competitiveness losses",
    "diagnosis": "between 2010 and 2024 the EU's share of world goods exports fell from 15.1 % to 13.9 % while China's rose. A shift-share decomposition attributes about -20 % (around -$300 bn) of the change in EU exports to a 'pure' competitiveness effect, with competitors, above all China, gaining share in most product–destination pairs.",
    "quote": "The competitiveness effect contributed negatively to the change in EU exports by around 20% (approximately –$300 billion), indicating that third-country competitors – above all China – have systematically gained market share at the EU’s expense across most product- destination combinations.",
    "reportId": "dgtrade-ce-marketshares-2026",
    "locator": "PDF p. 35, section 6 'Summary and conclusions'",
    "url": "https://circabc.europa.eu/rest/download/6b07786f-5377-4d17-9dc9-9d1a3a38256c",
    "confidence": "verified",
    "climateLink": "Losses are concentrated in machinery and chemicals, which supply clean-tech and electrification equipment, so eroding competitiveness there weakens the EU's industrial base for the transition."
  },
  {
    "id": "export-destination-misalignment",
    "pillar": "trade",
    "title": "Exports concentrated in slow-growing markets",
    "diagnosis": "EU exports have gone disproportionately to slower-growing OECD markets, while dynamic regions such as ASEAN and Sub-Saharan Africa remain under-penetrated. This geographic effect subtracted about 6 % from EU export growth over 2010–2024.",
    "quote": "EU exports have been disproportionately directed towards slower-growing markets, particularly within the OECD, while dynamic regions like ASEAN and Sub-Saharan Africa remain underpenetrated.",
    "reportId": "dgtrade-ce-marketshares-2026",
    "locator": "p. 1, Abstract",
    "url": "https://circabc.europa.eu/rest/download/6b07786f-5377-4d17-9dc9-9d1a3a38256c",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "widening-china-deficit",
    "pillar": "trade",
    "title": "Widening goods deficit with China, with falling EU exports",
    "diagnosis": "the EU's goods deficit with China grew from 150 bn EUR (2015) to 361 bn EUR (2025). Imports rose 6.5 % while EU exports to China fell 6.6 % in 2025, the third consecutive annual fall. Eurostat monthly data show the deficit still widening in January–September 2026.",
    "quote": null,
    "reportId": "dgtrade-factsheet-china-2026",
    "locator": "p. 2 Key Figures; p. 3 annual table 2015–2025",
    "url": "https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_china_en.pdf",
    "confidence": "verified",
    "climateLink": "Much of the import growth is in machinery, vehicles and other manufactures, including clean-tech goods, so the EU's deployment of net-zero technologies is tied to a growing bilateral imbalance."
  },
  {
    "id": "china-overcapacity-import-pressure-trade-position",
    "pillar": "trade",
    "title": "Broad-based import pressure from Chinese overcapacity",
    "diagnosis": "the import surveillance task force was set up in April 2025 to detect tariff-driven trade diversion. The Commission reports that industry concerns have since shifted to gradual, broad-based import pressure from global overcapacity, notably from China. It will change its methodology in 2026 to capture sustained increases rather than short-term surges. Textiles, chemicals, machinery and metals are the sectors flagged most often.",
    "quote": "Exchanges with industry and Member States show that stakeholders’ concerns have shifted from short-term trade diversion to the broader, longer-term import pressure driven by global overcapacities, notably from China.",
    "reportId": "tdi-annual-report-2026",
    "locator": "p. 18 (Council doc PDF p. 20), section II.5 'Next steps'",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Overcapacity in steel, chemicals and clean-tech squeezes EU producers just as they must invest in decarbonisation, which raises the risk of carbon leakage through production relocation."
  },
  {
    "id": "record-trade-defence-demand",
    "pillar": "trade",
    "title": "Record demand for trade defence, led by chemicals and steel",
    "diagnosis": "the Commission opened 32 new anti-dumping and anti-subsidy investigations in 2025, close to the 2024 record of 33 and far above the historical average of 12. Chemicals accounted for over a third of cases. The report reads this as a sign of rising unfair trading practices. Circumvention through transhipment is also increasing.",
    "quote": "The increased demand for trade defence is an indicator of the rise in unfair trade practices harming EU industry and the gravity of the situation, in particular in the chemical sector",
    "reportId": "tdi-annual-report-2026",
    "locator": "p. 1, Executive summary",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Chemicals and steel are energy-intensive sectors at the centre of EU decarbonisation, and import pressure there interacts with CBAM and with investment decisions on low-carbon processes."
  },
  {
    "id": "us-tariffs-above-ceiling",
    "pillar": "trade",
    "title": "US tariffs: 15 % ceiling not respected for steel, aluminium, copper and trucks",
    "diagnosis": "the July 2025 deal and the 21 August 2025 Joint Statement aimed to restore predictability, but the Commission still treats high tariffs as harmful. EU exports still face tariffs above the 15 % ceiling on steel, aluminium, copper and derivatives, and on trucks. Eurostat data show EU goods exports to the US 12.4 % lower in January–September 2026 than a year earlier (a front-loaded base).",
    "quote": "The EU continues to work with the US to find solutions, especially where EU exports face tariffs exceeding the 15% tariff ceiling, including on steel and aluminium, copper and their derivatives, as well as trucks and truck components.",
    "reportId": "implementation-report-2026",
    "locator": "p. 13 (Council doc PDF p. 15), section IV",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Steel and aluminium are carbon-intensive sectors. Lost US market access adds to the margin pressure on EU producers that are investing in low-carbon production."
  },
  {
    "id": "foreign-dependencies-china",
    "pillar": "dependencies",
    "title": "Persistent, structural foreign dependencies concentrated on China",
    "diagnosis": "the DG TRADE Chief Economist identifies 835 foreign-dependent products in 2023 (17 % of extra-EU import value). China supplies 47 % of them, about 206 bn EUR. Roughly half are structural dependencies that have persisted since 2017, and 206 critical dependencies involve geopolitically exposed suppliers.",
    "quote": "China is the primary source of dependencies, supplying 47% of vulnerable products and nearly for about half of their total imports (€206 billion).",
    "reportId": "dgtrade-ce-dependencies-2026",
    "locator": "p. 5, Executive summary",
    "url": "https://circabc.europa.eu/rest/download/a2e01f42-cfac-4669-bb18-fe287788bd1d",
    "confidence": "verified",
    "climateLink": "Renewable Energy is among the strategic ecosystems most exposed, so supply disruption or coercion would directly affect the pace of decarbonisation."
  },
  {
    "id": "renewables-dependency-doubled",
    "pillar": "dependencies",
    "title": "China's grip on renewable-energy supply chains doubled",
    "diagnosis": "while China's import share for dependent products fell slightly in most strategic ecosystems, in Renewable Energy it doubled from 40 % to 80 % between 2017 and 2023 because of its control of the photovoltaic value chain. A handful of suppliers dominate global supply, which limits the EU's options to diversify.",
    "quote": "it has strengthened markedly in Renewable Energy, where its share of dependent products has doubled from 40% to 80% between 2017 and 2023, largely due to its expanding control over the photovoltaic value chain.",
    "reportId": "dgtrade-ce-dependencies-2026",
    "locator": "p. 5, Executive summary",
    "url": "https://circabc.europa.eu/rest/download/a2e01f42-cfac-4669-bb18-fe287788bd1d",
    "confidence": "verified",
    "climateLink": "This bears directly on the security of the solar and wider renewables build-out needed for EU 2030 and 2040 climate targets."
  },
  {
    "id": "china-vehicle-chemical-import-acceleration",
    "pillar": "cleantech",
    "title": "Accelerating Chinese vehicle and chemical imports into the EU",
    "diagnosis": "(Commission, DG ECFIN): China's share of EU imports has risen steadily to 9.5 % in the first eight months of 2026. The Commission does not find evidence of systematic re-routing to the EU, but chemical import volumes have grown more than 20 % a year since 2021. Vehicle imports accelerated to over 30 % in the first eight months of 2026, and China's 2026 export gains are concentrated in AI-related and 'new energy' products.",
    "quote": "Notably, chemical import volumes have expanded at rates above 20% since 2021 per year, while vehicle imports accelerated from a roughly 20% average annual pace in 2021-2025 to more than 30% in the first eight months of 2026.",
    "reportId": "ecfin-af2026",
    "locator": "Autumn 2026 forecast, box 'China's export and import performance amidst escalating US-China trade tensions', Graph 3 text",
    "url": "https://economy-finance.ec.europa.eu/economic-forecast-and-surveys/economic-forecasts/autumn-2026-economic-forecast-shows-continued-growth-amid-higher-inflation/chinas-export-and-import-performance-amidst-escalating-us-china-trade-tensions_en",
    "confidence": "verified",
    "climateLink": "Electric vehicles, batteries and solar panels are the 'new energy' products driving Chinese export growth, which squeezes EU clean-tech manufacturers in the very markets the transition creates."
  },
  {
    "id": "draghi-productivity-driven-gdp-gap",
    "pillar": "productivity",
    "title": "A widening EU-US income gap, driven mainly by productivity",
    "diagnosis": "The Draghi report finds the EU-US GDP gap at 2015 prices widened from slightly more than 15 % in 2002 to 30 % in 2023, and the per-capita PPP gap rose from 31 % to 34 %. Around 70 % of the per-capita gap is explained by lower EU productivity, and real disposable income per head grew almost twice as much in the US since 2000.",
    "quote": "Around 70% of the gap in per capita GDP with US at PPP is explained by lower productivity in the EU",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 1, PDF p. 14 (printed p. 12), Figures 3-4",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": "Slower productivity growth narrows the fiscal and private room for the transition investment the Climate Law requires; Draghi also argues decarbonisation could support growth if policies are coordinated."
  },
  {
    "id": "draghi-middle-technology-trap",
    "pillar": "productivity",
    "title": "The 'middle technology trap': a static industrial structure",
    "diagnosis": "EU business R&D and investment stay concentrated in mature, medium-R&D-intensity sectors (the top three EU R&D spenders have been carmakers for two decades), while US leaders shifted to software and digital. EU firms spent about half as much on R&I as a share of GDP in 2021, a gap of around EUR 270 bn. Low dynamism, low innovation, low investment and low productivity reinforce each other.",
    "quote": "The resulting cycle of low industrial dynamism, low innovation, low investment and low productivity growth in Europe has been termed “the middle technology trap”",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 2, PDF p. 30 (printed p. 28); Part B, innovation chapter, PDF p. 233",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": "Fills the round-1 notFound item: the term is sourced here. The automotive concentration means the EV transition hits the EU's largest R&D spenders directly; clean tech is one of the few areas where Draghi sees an EU innovation lead."
  },
  {
    "id": "draghi-investment-need-750-800bn",
    "pillar": "investment",
    "title": "EUR 750-800 bn a year of additional investment needed, while productive investment lags",
    "diagnosis": "Meeting the report's objectives (including decarbonisation, digitalisation and defence) requires a minimum of EUR 750-800 bn a year of additional investment, 4.4-4.7 % of 2023 GDP, raising the investment share from about 22 % to about 27 % of GDP. Since the financial crisis a persistent gap in private productive investment has opened with the US, although EU household savings are higher (EUR 1 390 bn against EUR 840 bn in 2022).",
    "quote": "a minimum annual additional investment of EUR 750 to 800 billion is needed … corresponding to 4.4-4.7% of EU GDP in 2023",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 5, PDF p. 65 (printed p. 63)",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": "A large part of the need is energy-system and industrial decarbonisation investment; Letta separately cites a Commission estimate of over EUR 620 bn a year for the Green Deal and REPowerEU (Letta, PDF p. 29)."
  },
  {
    "id": "draghi-regulatory-burden-obstacle",
    "pillar": "regulation",
    "title": "Regulation seen by most firms as an obstacle to investment",
    "diagnosis": "More than 60 % of EU companies see regulation as an obstacle to investment, and 55 % of SMEs name regulatory obstacles and administrative burden as their greatest challenge. The report calls for stricter subsidiarity and a lower regulatory burden.",
    "quote": "Regulation is seen by more than 60% of EU companies as an obstacle to investment, with 55% of SMEs flagging regulatory obstacles and the administrative burden as their greatest challenge",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 1, PDF p. 20 (printed p. 18)",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": "The 2025-26 omnibus response has concentrated on sustainability reporting, due diligence, Taxonomy and CBAM, so burden reduction and climate-policy integrity interact directly."
  },
  {
    "id": "draghi-digital-regulatory-fragmentation",
    "pillar": "digital",
    "title": "Dense and fragmented digital rulebook hampers tech scale-ups",
    "diagnosis": "The EU has around 100 tech-focused laws and over 270 regulators active in digital networks; heterogeneous national requirements and gold-plating deter cross-border activity. Of 147 unicorns founded in Europe in 2008-2021, 40 relocated their headquarters abroad, mostly to the US.",
    "quote": "the EU now has around 100 tech-focused … and over 270 regulators active in digital networks across all Member States",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 2, PDF pp. 31-32 (printed pp. 29-30)",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "draghi-skills-gaps-stem",
    "pillar": "skills",
    "title": "Persistent skills gaps, including for the clean-tech workforce",
    "diagnosis": "Around a quarter of EU companies have difficulty finding employees with the right skills and another half report some difficulty; 77 % say new recruits lack required skills. The EU produces about 850 STEM graduates per million inhabitants against more than 1 100 in the US, and about 42 % of Europeans lack basic digital skills. Job vacancy rates for clean-tech manufacturing doubled between 2019 and 2023.",
    "quote": "The rates of job vacancies for clean tech manufacturing in the EU doubled between 2019 and 2023, with 25% of EU companies reporting labour shortages in the third quarter of 2023.",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 2, Closing skills gaps, PDF p. 38 (printed p. 36), Figure 10; Part B skills chapter PDF p. 259 (63 % of firms recruiting ICT specialists report difficulties)",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": "Skills shortages 'could potentially hinder decarbonisation as well' (same page): clean-tech manufacturing, installers and grid trades compete for the same scarce technical workers."
  },
  {
    "id": "letta-services-barriers-persist",
    "pillar": "single-market",
    "title": "Most services barriers identified in 2002 still persist",
    "diagnosis": "Services are among the most heavily regulated parts of the economy, which deters cross-border provision; tax complexity across 27 systems is a further barrier. Citing Commission research, Letta says around 60 % of services barriers identified in 2002 still persist more than 20 years later.",
    "quote": "According to the European Commission’s own research, around 60% of the barriers to the Single Market for services identified in 2002 still persist today, more than 20 years later.",
    "reportId": "letta-2024",
    "locator": "Section on a European Business Code / Accelerating integration in the Single Market for services, PDF p. 110",
    "url": "https://institutdelors.eu/content/uploads/2025/04/Much-more-than-a-market.pdf",
    "confidence": "verified",
    "climateLink": "Fragmented services markets raise costs for cross-border installation, engineering and energy services needed for building renovation and grid deployment."
  },
  {
    "id": "letta-savings-diverted-capital-fragmentation",
    "pillar": "single-market",
    "title": "Financial-market fragmentation diverts about EUR 300 bn of savings abroad each year",
    "diagnosis": "The EU holds about EUR 33 trillion of private savings, mostly in currency and deposits, but around EUR 300 bn of household savings a year flow out, mainly to the US, because financial markets are fragmented. Letta proposes a Savings and Investments Union built on the incomplete Capital Markets Union.",
    "quote": "A concerning trend is the annual diversion of around €300 billion of European families’ savings from EU markets abroad, primarily to the American economy, due to the fragmentation of our financial markets.",
    "reportId": "letta-2024",
    "locator": "Foreword / Single Market to finance strategic goals, PDF p. 12 (also PDF p. 29)",
    "url": "https://institutdelors.eu/content/uploads/2025/04/Much-more-than-a-market.pdf",
    "confidence": "verified",
    "climateLink": "Letta ties the Savings and Investments Union to financing the green transition, citing the Commission estimate of over EUR 620 bn a year of additional investment for the Green Deal and REPowerEU (PDF p. 29)."
  },
  {
    "id": "eu-us-industrial-electricity-gap-widened",
    "pillar": "energy",
    "title": "EU-US industrial electricity price gap roughly doubled versus pre-crisis",
    "diagnosis": "ACER finds that EU industrial end-user electricity prices fell after the crisis but stayed above pre-crisis levels while US prices stayed flat, so the EU premium rose from about +58 % (2015) to about +104 % (2025-H1). It names efficient wholesale pricing, network charges and taxes as vital for competitiveness.",
    "quote": "After the energy crisis, EU industrial electricity prices declined but did not revert to pre-crisis levels. In contrast, US prices stayed stable due to abundant domestic resources.",
    "reportId": "acer-key-developments-2026",
    "locator": "p. 12",
    "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
    "confidence": "verified",
    "climateLink": "ACER attributes the gap mainly to the generation mix and gas exposure, not to climate policy, and it credits the EU's cleaner, renewables-based mix as the long-term remedy. The ETS carbon cost is one component inside the energy price."
  },
  {
    "id": "eu-us-gas-price-gap",
    "pillar": "energy",
    "title": "EU gas prices several times US levels, feeding through to power",
    "diagnosis": "The Affordable Energy Action Plan states that EU wholesale gas was on average nearly five times the US price, against two to three times before the crisis. Because gas often sets the marginal power price, this lifts electricity prices. ACER puts the 2025 multiple at about three and says the spread narrowed in late 2025.",
    "quote": "EU gas wholesale prices have not fully reverted to pre-crisis levels and are on average nearly five times those in the US, as compared to double to triple before the crisis.",
    "reportId": "aeap-2025",
    "locator": "p. 16, Action 3 (citing Bruegel, December 2024); ACER 2026 p. 4",
    "url": "https://publications.europa.eu/resource/celex/52025DC0079",
    "confidence": "verified",
    "climateLink": "Reducing gas demand through renewables, efficiency and electrification lowers exposure to imported-gas price shocks. The AEAP credits about 50 % of its projected import savings to replacing fossil generation with clean power."
  },
  {
    "id": "wholesale-component-dominates-industrial-bill",
    "pillar": "energy",
    "title": "Wholesale energy component dominates industrial power bills",
    "diagnosis": "The Commission's energy prices and costs report says industrial electricity prices track the wholesale market more closely than household prices. In 2023 the energy component was 63 % of the band-ID bill, network charges 12 % (down from about 30 % in 2018) and taxes and levies 25 %. Cutting taxes alone therefore has limited reach for industry.",
    "quote": "But unlike household prices, industrial electricity prices are driven more by the wholesale market, because of their bigger exposure to the energy price component.",
    "reportId": "epc-2025",
    "locator": "section 2.1 (PDF p. 6)",
    "url": "https://publications.europa.eu/resource/celex/52025DC0072",
    "confidence": "verified",
    "climateLink": "The ETS allowance cost sits inside this energy component (ECB: up to 9 % of the price in carbon-intensive grids in 2024). Low-marginal-cost renewables and long-term contracts (PPAs, CfDs) act on the same component."
  },
  {
    "id": "chemical-closures-energy-cost-driven",
    "pillar": "energy",
    "title": "Wave of chemical plant closures, mostly attributed to energy costs",
    "diagnosis": "(industry source): A Cefic-commissioned Roland Berger radar counts 37 Mt of announced chemical capacity closures in Europe in 2022-2025YTD, about 9 % of capacity, with about 20 000 direct jobs affected. Announced investment fell from 2.7 Mt (2022) to 0.3 Mt (2025YTD). Energy cost competitiveness is the main stated rationale.",
    "quote": "In 49% of the cases, companies indicate energy cost competitiveness as the primary rationale for closing, followed by demand-related considerations (19%), overcapacity (9%), and regulatory factors (8%)",
    "reportId": "cefic-closures-radar-2026",
    "locator": "p. 4, Executive summary (1/2)",
    "url": "https://cefic.org/app/uploads/2026/01/European-Chemical-Closures-and-Investments-Radar-2022-2025.pdf",
    "confidence": "verified",
    "climateLink": "Regulatory factors, which include climate rules, are the stated rationale in only 8 % of announcements. The closures shrink the integrated clusters on which electrification, hydrogen feedstock and circular-plastics pathways depend; Cefic reports that investment in these pathways has collapsed to barely one pilot."
  },
  {
    "id": "indirect-cost-compensation-escalating",
    "pillar": "energy",
    "title": "Indirect carbon-cost state aid rising fast and concentrated in a few Member States",
    "diagnosis": "Member States paid €6.9 billion in 2025 to compensate electro-intensive industry for ETS costs passed through in electricity prices, up 20 % year on year. The Commission says the rise was driven mainly by wider aid provision, not by the carbon price. Germany and France account for over half, and six Member States exceeded the 25 % revenue guideline.",
    "quote": "The total payments amounted to EUR 6.9 billion, which is an increase of 20% compared to the previous year",
    "reportId": "carbon-market-report-2025",
    "locator": "p. 37, section 4.2 and Table 6",
    "url": "https://ec.europa.eu/transparency/documents-register/api/files/COM(2026)596_0/090166e53689632f",
    "confidence": "verified",
    "climateLink": "This revenue is exempt from the Article 10(3) climate-spending obligation, so it diverts ETS revenue from decarbonisation. Uneven national fiscal space also tilts the single-market playing field. On the other side, beneficiaries must reinvest part of the aid in decarbonisation projects."
  }
];

export const STRENGTHS: Finding[] = [
  {
    "id": "pharma-output-growth",
    "pillar": "productivity",
    "title": "Strong growth in pharmaceutical output",
    "diagnosis": "Data-derived: EU27 pharmaceutical production (C21) reached 153.2 in 2025 (2021=100), up from 82.1 in 2019, and is the main reason total manufacturing is above its 2021 level.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "sts_inpr_a nace_r2=C21, CA, I21, 2025",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_inpr_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&s_adj=CA&unit=I21&nace_r2=C21&nace_r2=C26&nace_r2=C29",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "employment-rate-record",
    "pillar": "skills",
    "title": "Record employment rate",
    "diagnosis": "Data-derived: the EU27 employment rate for 20-64-year-olds rose from 68.5 % in 2015 to 76.1 % in 2025, increasing every year except 2020.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "lfsi_emp_a Y20-64, EMP_LFS, PC_POP",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsi_emp_a?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2015&age=Y20-64&sex=T&indic_em=EMP_LFS&unit=PC_POP",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "ai-adoption-acceleration",
    "pillar": "digital",
    "title": "Rapid acceleration of AI adoption by enterprises",
    "diagnosis": "Data-derived: the share of EU enterprises (10+ employees) using at least one AI technology rose from 8.06 % in 2023 to 19.95 % in 2025.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "isoc_eb_ai E_AI_TANY, GE10",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/isoc_eb_ai?geo=EU27_2020&format=JSON&lang=EN&size_emp=GE10&nace_r2=C10-S951_X_K&unit=PC_ENT&indic_is=E_AI_TANY",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "energy-prices-easing",
    "pillar": "energy",
    "title": "Industrial energy prices easing from the 2022 peak",
    "diagnosis": "Data-derived: band ID electricity excl. VAT fell from 0.2016 €/kWh (2022-S2) to 0.1559 (2026-S1), about 23 % lower; band I3 gas fell from 0.0867 to 0.0616.",
    "quote": null,
    "reportId": "eurostat-api",
    "locator": "nrg_pc_205 / nrg_pc_203, 2022-S2 and 2026-S1",
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_pc_205?geo=EU27_2020&format=JSON&lang=EN&sinceTimePeriod=2019&nrg_cons=MWH2000-19999&tax=X_VAT&currency=EUR&unit=KWH",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-single-market-gains",
    "pillar": "single-market",
    "title": "Single Market as the main asset and shock absorber",
    "diagnosis": "The Single Market is credited with raising EU GDP by 3-4% and creating over 3.5 million jobs. It offers a stable, rule-of-law business environment and a home market to scale.",
    "quote": "The Single Market has raised EU GDP by 3-4% annually … and created more than 3.5 million jobs.",
    "reportId": "asmcr-2026",
    "locator": "p. 2, Section 1",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-services-export-leadership",
    "pillar": "trade",
    "title": "Resilient global market share; world's top services exporter",
    "diagnosis": "EU goods exports hold 12.6% of world imports, slightly above 10 years ago. The services share has grown to 25%, making the EU the top global services exporter, and the goods trade balance is back in surplus.",
    "quote": "exports of goods account for 12.6% of global imports, slightly above the levels of 10 years ago, showing remarkable resilience.",
    "reportId": "asmcr-2026",
    "locator": "p. 12, Section 4; SWD(2026) 30 p. 32",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-clean-energy-buildout",
    "pillar": "cleantech",
    "title": "Accelerating renewables build-out and decoupling",
    "diagnosis": "Renewables reached 25.2% of energy in 2024 and annual capacity additions more than doubled since 2020. GHG emissions are 37.2% below 1990 while the economy is 71% larger, and the EU is broadly on track for -55% by 2030 if agreed measures are delivered.",
    "quote": "Greenhouse gas emissions fell by 2.5% in 2024 compared with 2023, and now stand at 37.2% below 1990 levels, while the EU economy is 71% larger than it was in 1990.",
    "reportId": "asmcr-2026",
    "locator": "p. 10, Section 3",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Directly relevant to ESABCC: the Commission's own competitiveness report presents decarbonisation as compatible with growth and as a route to lower import bills (EUR 2.8 trillion fewer fossil imports 2031-2050)."
  },
  {
    "id": "asmcr-green-invention-lead",
    "pillar": "innovation",
    "title": "Frontrunner in green inventions and strong in health/biotech",
    "diagnosis": "Despite the overall R&D gap, the EU leads in green inventions (circularity, energy-intensive industries, clean transport patenting) and performs well in health, biotech and pharmaceuticals. Digital is the weak spot.",
    "quote": "the EU is a frontrunner in green inventions … and performs well in health, biotech and pharmaceuticals … while it continues to score low in the area of digital",
    "reportId": "asmcr-2026",
    "locator": "p. 7, Section 2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Green-invention leadership is an asset for net-zero industrial policy if it can be commercialised in the EU."
  },
  {
    "id": "asmcr-record-employment",
    "pillar": "skills",
    "title": "Record employment rate on track for 2030 target",
    "diagnosis": "The employment rate reached a record 75.8% in 2024, broadly in line with the US and on track for the 78% 2030 target. A gender gap remains and manufacturing employment is shrinking.",
    "quote": "The EU employment rate reached a record high of 75.8% in 2024 … (KPI 15) and is on track to meet the EU’s headline target of 78% in 2030",
    "reportId": "asmcr-2026",
    "locator": "p. 7, Section 2",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "asmcr-simplification-public-investment",
    "pillar": "regulation",
    "title": "Burden reduction and public investment starting to deliver",
    "diagnosis": "Ten omnibus packages and other initiatives are projected to cut recurring administrative costs by about EUR 15 bn a year, against an estimated EUR 150 bn burden and a 25% reduction goal. Public investment rose to 3.7% of GDP, and InvestEU has mobilised almost EUR 300 bn.",
    "quote": "At the same time, EU efforts to reduce administrative burdens on companies and administrations are starting to bear fruit (KPI 3).",
    "reportId": "asmcr-2026",
    "locator": "p. 1, Introduction; p. 5; p. 9",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Savings are ex-ante projections at proposal stage, not realised savings; some omnibus measures (e.g. sustainability reporting) bear on climate-related disclosure."
  },
  {
    "id": "pv-inverters-trackers-exceed-nzia",
    "pillar": "cleantech",
    "title": "PV inverters and trackers already meet both NZIA benchmarks",
    "diagnosis": "The JRC observatory finds that current EU capacity already exceeds the 40 % deployment benchmark and the 15 % global-share benchmark for PV inverters and trackers. In 2024 the EU also moved from a trade deficit to a surplus in inverters.",
    "quote": "With the currently operational manufacturing capacity, the EU accomplishes both NZIA targets (at least 40% of the Union’s annual deployment with domestically manufactured components and 15% share of global manufacturing) only for PV inverters and PV trackers and their mounting structures.",
    "reportId": "jrc-ceto-pv-2025",
    "locator": "PDF p. 10 (executive summary); Table 9 PDF p. 61-62",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
    "confidence": "verified",
    "climateLink": "Domestic strength in balance-of-system components supports grid integration of solar and reduces exposure in parts of the PV value chain."
  },
  {
    "id": "eu-processing-niches",
    "pillar": "dependencies",
    "title": "EU holds significant global shares in some CRM processing",
    "diagnosis": "The 2023 criticality study records niches where EU processing is globally significant: hafnium (49 % of global supply), antimony (18 %), cobalt refining (17 %) and germanium (7 %). Finland, Poland and Spain are the main EU-internal suppliers of nickel, copper and strontium.",
    "quote": "The EU processes and refines 49% of global supply of hafnium in France; 18% of antimony in Belgium, France, Spain and many others; 17% of cobalt in Finland, Belgium and France",
    "reportId": "crm-study-2023",
    "locator": "PDF p. 10 (executive summary, Figure C commentary)",
    "url": "https://ec.europa.eu/docsroom/documents/54114/attachments/1/translations/en/renditions/native",
    "confidence": "verified",
    "climateLink": "Cobalt refining capacity is directly relevant to battery supply chains for electrification."
  },
  {
    "id": "strategic-projects-pipeline",
    "pillar": "dependencies",
    "title": "First CRMA and NZIA strategic projects selected",
    "diagnosis": "The Commission selected the first strategic projects under both Acts: 47 integrated EU-based CRMA projects from 170 applications, plus 13 non-EU projects. The ASMCR says that efforts to strengthen manufacturing capacity are starting to bear fruit. The ECA cautions that many projects will struggle to supply the EU by 2030.",
    "quote": "The Commission selected 61 EU-based projects (grouped into 47 integrated projects), and 14 non-EU projects (grouped into 13 integrated projects).",
    "reportId": "eca-sr-04-2026",
    "locator": "PDF p. 44, para. 92; ASMCR 2026 PDF p. 15",
    "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
    "confidence": "verified",
    "climateLink": "The strategic projects cover materials for batteries, magnets and other clean-tech inputs, so they are a direct enabler of the transition if delivered."
  },
  {
    "id": "semiconductor-revenues-growing",
    "pillar": "dependencies",
    "title": "EU semiconductor revenues growing in absolute terms",
    "diagnosis": "Although the global share is flat, EU semiconductor value-chain revenues have grown steadily and are projected to keep rising. The Chips Act has catalysed thirteen major investment announcements totalling EUR 32 billion.",
    "quote": "EU semiconductor value-chain revenues have increased almost steadily, from EUR 53 billion in 2019 to an estimated EUR 93 billion in 2025",
    "reportId": "sdd-2026",
    "locator": "COM(2026) 288 Annex 1, PDF p. 13; COM(2026) 288 PDF p. 13",
    "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "pv-downstream-leadership",
    "pillar": "cleantech",
    "title": "EU leadership in downstream PV segments",
    "diagnosis": "Despite upstream weakness, EU companies lead globally in downstream solar PV segments such as monitoring and control and balance of system, and the EU still hosts a leading polysilicon producer.",
    "quote": "EU companies are global leaders in a number of downstream segments of the solar PV value chain (e.g. monitoring and control, balance of system).",
    "reportId": "swd-2022-41",
    "locator": "Council doc 6506/22, PDF p. 16",
    "url": "https://data.consilium.europa.eu/doc/document/ST-6506-2022-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Downstream capability keeps value added and jobs from the solar build-out in the EU even where modules are imported."
  },
  {
    "id": "eu-less-exposed-than-us",
    "pillar": "dependencies",
    "title": "EU less externally vulnerable than the US on strategic products",
    "diagnosis": "On the Commission's External Vulnerability Index for Clean Industrial Deal products, the EU (0.20) is more exposed than China (0.12) but less exposed than the US (0.28). The Commission's reply to the ECA states that significant progress has been made towards the CRM objectives.",
    "quote": "with the EU being significantly more exposed to external vulnerabilities than China, although less exposed than the US",
    "reportId": "asmcr-2026",
    "locator": "Council doc 5898/26, PDF p. 15 and footnote 69",
    "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "eu-leads-co2-productivity-and-ict-skills",
    "pillar": "innovation",
    "title": "EU tops global competitors on CO₂ productivity and ranks highly on ICT skills",
    "diagnosis": "among the 12 economies benchmarked, the EU ranks 1st on production-based CO₂ productivity, 2nd on employed ICT specialists, 3rd on labour productivity, new doctorate graduates and SME business-process innovation, and 4th on medium/high-tech and knowledge-intensive services exports.",
    "quote": "Production-based CO2 productivity (1st)",
    "reportId": "eis-2026",
    "locator": "p. 77, section 5.3",
    "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
    "confidence": "verified",
    "climateLink": "This directly reflects decarbonisation progress: the EU produces the most GDP per tonne of production-based CO₂ among the competitors benchmarked."
  },
  {
    "id": "eu-digital-uptake-gains",
    "pillar": "digital",
    "title": "Rapid gains in digital infrastructure and uptake",
    "diagnosis": "since 2019, high-speed internet access and cloud computing have more than doubled relative to 2019 levels, and the number of ICT specialists has grown. The Digitalisation dimension stands at 161.0 (EU 2019 = 100).",
    "quote": "High‑speed internet access and Cloud Computing have more than doubled relative to 2019 levels",
    "reportId": "eis-2026",
    "locator": "p. 72, Box 10; Figure 30 p. 73",
    "url": "https://op.europa.eu/o/opportal-service/download-handler?identifier=273fbdb3-7c07-11f1-bf5e-01aa75ed71a1&format=pdf&language=en&productionSystem=cellar",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "eu-green-invention-leadership",
    "pillar": "cleantech",
    "title": "EU leads green inventions in circularity, energy-intensive industries and clean transport",
    "diagnosis": "the EU leads cumulative international green patent filings alongside Japan, specialises in energy-intensive industries and circularity, and is second to Japan in clean transport. It underperforms in twin-transition (green and digital) inventions, and China is catching up fast.",
    "quote": "EU leads globally in green inventions related to circularity, energy-intensive industries and clean transport, while lagging in twin transition related inventions.",
    "reportId": "rd-scoreboard-2025",
    "locator": "p. 12, executive summary (Figure 6 p. 13)",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
    "confidence": "verified",
    "climateLink": "This gives the EU a genuine technological base for industrial decarbonisation, though the digital-green overlap is weak."
  },
  {
    "id": "eu-rd-strength-energy-health-defence",
    "pillar": "innovation",
    "title": "Strong R&D growth in energy, health and defence; global lead in automotive R&D",
    "diagnosis": "in 2024 EU electricity and renewable-energy companies raised R&D by 19.8 % and capex by about 23 %. EU health R&D rose 13 %, against 7.1 % in the US, and aerospace and defence R&D rose 4.8 %. EU firms still lead global automotive R&D, and the number of EU firms in the top 2 000 rose by 10 while the US count fell by 31.",
    "quote": "EU companies in the electricity and renewable energy sectors increased their R&D and capital investments by 19.8% and 17.8% respectively",
    "reportId": "rd-scoreboard-2025",
    "locator": "p. 5 (foreword); pp. 8–10 (executive summary); p. 21",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144638/JRC144638_01.pdf",
    "confidence": "verified",
    "climateLink": "Fast-rising R&D and capex by EU energy firms is a direct contribution to the clean-energy transition."
  },
  {
    "id": "sme-resilient-growth-2025",
    "pillar": "regulation",
    "title": "SMEs grew solidly in 2025 and drive most job creation",
    "diagnosis": "EU SMEs (about 34 m firms, 63.7 % of employment, 51.7 % of value added) grew real value added by 2.5 % and employment by 1.0 % in 2025. They are projected to provide 65.4 % of new jobs in 2026. The 'energy-renewables' ecosystem leads SME productivity in 21 Member States.",
    "quote": "EU SMEs demonstrated continued solid performance in 2025, with real value added growing by 2.5%, employment by 1.0%, and the number of enterprises by 1.8%",
    "reportId": "sme-annual-2026",
    "locator": "p. 6 (executive summary); p. 10",
    "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC147223/JRC147223_01.pdf",
    "confidence": "verified",
    "climateLink": "SME productivity leadership in 'energy-renewables' suggests SMEs are a real part of the clean-energy value chain."
  },
  {
    "id": "eu-vc-returns-competitive",
    "pillar": "investment",
    "title": "EU venture capital returns match non-EU peers",
    "diagnosis": "the Commission states that European VC investments have performed strongly, with returns now on par with or above non-EU counterparts (citing InvestEurope 2024). It also notes that foreign VC investment has been rising since 2016. The binding constraint is therefore scale and exits rather than returns.",
    "quote": "European venture capital (VC) investments have performed strongly, with returns now on par with or surpassing non-EU counterparts.",
    "reportId": "startup-scaleup-strategy-2025",
    "locator": "p. 6, section 3",
    "url": "https://publications.europa.eu/resource/celex/52025DC0270",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "fta-exports-outgrow",
    "pillar": "trade",
    "title": "FTA markets outgrow the rest",
    "diagnosis": "In 2025, EU goods exports to preferential partners grew 3.3 % against 2.0 % to all partners and 0.6 % to non-FTA partners. Agri-food exports to FTA partners grew 4.6 % while those to non-FTA partners fell 3.6 %.",
    "quote": "Exports of goods to preferential partners rose by 3.3%, while exports to all partners combined and to the subgroup of non-FTA partners increased more moderately (by 2.0% and 0.6% respectively).",
    "reportId": "ie-2026",
    "locator": "p. 6, Figures 3 and 4",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "fta-network-absorbs-russia-shock",
    "pillar": "trade",
    "title": "FTA network absorbed the loss of the Russian market",
    "diagnosis": "The EUR 54.5 billion fall in EU goods exports to Russia (2025 against the 2019-2021 average) was more than offset by over EUR 250 billion of additional exports to FTA partners, including vehicles redirected to the UK.",
    "quote": "was more than offset by an increase of over EUR 250 billion in EU exports to EU free trade agreement (FTA) partners that year.",
    "reportId": "ie-2026",
    "locator": "p. 4, Introduction",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "fta-crm-diversification",
    "pillar": "dependencies",
    "title": "Trade agreements diversifying critical raw material supply",
    "diagnosis": "Preferential partners supply a quarter of EU critical raw material imports. In 2025, CRM imports from Canada rose 62 % to EUR 3.3 billion and from DR Congo 79 % to EUR 2.9 billion, and mineral imports from Chile rose 33 % after the interim agreement took effect. An EU-US critical minerals MoU followed in April 2026.",
    "quote": "Preferential partners supply a quarter of the EU’s critical raw materials (CRM) imports.",
    "reportId": "ie-2026",
    "locator": "p. 3, Introduction; p. 13 (EU-US MoU)",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "Diversified CRM supply lowers supply risk for batteries, wind and grid equipment needed for the 2030/2040 targets."
  },
  {
    "id": "widening-agreement-network",
    "pillar": "trade",
    "title": "Rapidly widening agreement network",
    "diagnosis": "Agreements concluded in 2025 and Q1 2026 (Mercosur, provisionally applied from 1 May 2026; Mexico; Indonesia; India; Australia) will raise the preferential share of EU trade from 46.3 % to 53.3 %. They sit alongside new digital trade agreements and a Clean Trade and Investment Partnership with South Africa.",
    "quote": "Together, they will bring up the share of EU preferential trade to 53.3%, as Figure 1 shows.",
    "reportId": "ie-2026",
    "locator": "p. 4, section II.1; p. 9 (CTIP)",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The South Africa CTIP explicitly targets clean supply chains and raw materials; TSD chapters in 15 agreements carry environmental commitments, including the Paris Agreement as an 'essential element' in the EU-Chile review."
  },
  {
    "id": "robust-trade-defence",
    "pillar": "trade",
    "title": "Legally robust and faster trade defence",
    "diagnosis": "The Commission won seven of eight General Court rulings in 2025. It applied measures retroactively in three cases, using automatic registration of imports, and introduced consignment tracking to monitor the price undertaking on battery electric vehicles.",
    "quote": "out of eight rulings delivered by the General Court in 2025, the Commission won seven.",
    "reportId": "tdi-2026",
    "locator": "p. 1, introduction",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13332-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "The BEV price-undertaking monitoring tool links trade defence directly to clean-tech market conditions in the EU."
  },
  {
    "id": "export-supported-jobs-rising",
    "pillar": "trade",
    "title": "Rising employment supported by foreign demand",
    "diagnosis": "(Eurostat, not DG TRADE): 31.6 million EU jobs, or 14.4 % of employment, depended on non-EU final demand in 2024, up from 22.6 million (11.5 %) in 2010. The US accounts for 6.0 million of these jobs.",
    "quote": "In 2024, 31.6 million people were employed in the EU due to the final use of goods and services by non-EU economies, representing 14.4% of total EU employment.",
    "reportId": "estat-figaro-2026",
    "locator": "news text, paragraph 1",
    "url": "https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260720-1",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "world-largest-trader-gs",
    "pillar": "trade",
    "title": "EU remains the world's largest trader of goods and services",
    "diagnosis": "in 2025 the EU accounted for an estimated 15.9 % of world trade in goods and services, ahead of the US (13.5 %) and China (13.0 %). It was the world's first services trader (about 22.8 % of world services trade) and second goods trader.",
    "quote": "Taken together, the EU remained in 2025 the world’s 1st trader of goods and services, imports and exports combined, accounting for an estimated 15.9% of world trade, followed by USA (13.5%) and China (13.0%).",
    "reportId": "dgtrade-statguide-2026",
    "locator": "PDF p. 4, Summary",
    "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "partner-of-choice",
    "pillar": "trade",
    "title": "Most important trading partner for countries covering over half of world GDP",
    "diagnosis": "among the top three traders, the EU is the main trading partner for 61 countries representing 52.5 % of world GDP, against 85 countries (20.5 %) for China and 37 (25.9 %) for the US. It is also the first goods trading partner of both the US and China.",
    "quote": "the EU is the most important trading partner for 61 countries representing 52.5% of world GDP",
    "reportId": "dgtrade-statguide-2026",
    "locator": "PDF p. 4, Summary; map p. 30",
    "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
    "confidence": "verified",
    "climateLink": "Trade leverage gives the EU influence over standards such as CBAM, deforestation rules and TSD chapters that shape partners' climate policies."
  },
  {
    "id": "fta-network",
    "pillar": "trade",
    "title": "Large and growing preferential trade network",
    "diagnosis": "44 agreements with 76 partners covered 46.3 % of EU external trade in 2025. Trade with preferential partners grew faster than trade with non-FTA partners. Agreements concluded with Mercosur, Mexico, Indonesia, India and Australia will raise the preferential share to 53.3 %.",
    "quote": "At the end of 2025, the EU had 44 preferential trade agreements in place with 76 partners, corresponding to 46.3% of total EU external trade.",
    "reportId": "implementation-report-2026",
    "locator": "p. 4, section II.1",
    "url": "https://data.consilium.europa.eu/doc/document/ST-13704-2026-INIT/en/pdf",
    "confidence": "verified",
    "climateLink": "FTAs are the main channel for diversifying critical raw material and clean-tech input supply away from concentrated sources."
  },
  {
    "id": "product-specialisation-vehicles",
    "pillar": "trade",
    "title": "Favourable product mix, with competitiveness gains in vehicles and with new FTA partners",
    "diagnosis": "the EU's export basket is aligned with fast-growing demand (product effect +8 %, for example pharmaceuticals and prepared food). The largest competitiveness gains were in vehicles (HS XVII). Competitiveness losses were significantly smaller in new FTA partners (Canada, Japan, New Zealand), and the EU gained market share in the US and Chinese markets during their bilateral trade war.",
    "quote": "the EU’s export basket has been composed of products whose import demand has grown faster than the overall average, as the product specialisation effect represents 8% of the change in EU exports.",
    "reportId": "dgtrade-ce-marketshares-2026",
    "locator": "PDF p. 35, section 6",
    "url": "https://circabc.europa.eu/rest/download/6b07786f-5377-4d17-9dc9-9d1a3a38256c",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "services-surplus-and-us-balance",
    "pillar": "trade",
    "title": "Robust services exports and a broadly balanced EU–US relationship",
    "diagnosis": "the EU is the world's largest services exporter (22.9 % share in 2025). DG TRADE describes EU–US goods and services trade as broadly balanced, a difference of 20.8 bn EUR or 1.3 % of total trade, with a 199 bn EUR EU goods surplus offset by a 178 bn EUR services deficit.",
    "quote": null,
    "reportId": "dgtrade-statguide-2026",
    "locator": "Guide p. 20 (services shares); DG TRADE United States page 'Trade picture' (https://policy.trade.ec.europa.eu/eu-trade-relationships-country-and-region/countries-and-regions/united-states_en)",
    "url": "https://op.europa.eu/en/publication-detail/-/publication/e08c5489-9dcf-11f1-b25c-01aa75ed71a1",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "draghi-non-tech-productivity-parity",
    "pillar": "productivity",
    "title": "Outside the tech sector, EU productivity growth broadly matched the US",
    "diagnosis": "The Draghi report attributes the productivity divergence mainly to digital technology. Excluding the tech sector, EU productivity growth over the past twenty years would be broadly at par with the US, so the gap is concentrated rather than economy-wide.",
    "quote": "if we exclude the tech sector, EU productivity growth over the past twenty years would be broadly at par with the US",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 2, PDF p. 26 (printed p. 24), Figure 2",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "draghi-ai-robotics-niches",
    "pillar": "digital",
    "title": "Strong positions in autonomous robotics and AI services",
    "diagnosis": "Despite the overall digital lag, the EU hosts around 22 % of worldwide activity in autonomous robotics and around 17 % in AI services (JRC data cited by Draghi), so it can still carve out leading positions in selected AI segments.",
    "quote": "Europe holds a strong position in autonomous robotics, hosting around 22% of worldwide activity, and in AI services, hosting around 17% of activity",
    "reportId": "draghi-2024",
    "locator": "Part A, Chapter 2, PDF p. 26 (printed p. 24)",
    "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "sdd-unicorn-creation-accelerating",
    "pillar": "digital",
    "title": "Unicorn creation and AI take-up accelerating",
    "diagnosis": "The EU's unicorn count rose by a net 30 to 324 in 2025 (+10.2 %), almost twice the net increase of 2024, and AI take-up by enterprises rose 48 % between 2024 and 2025. The gap with the US remains large (1 886 unicorns; about a quarter of the US rate per unit of GDP).",
    "quote": "The number of unicorns rose by 30 units (net increase), from 294 in 2024 to 324 in 2025, corresponding to 64.8% of the EU target.",
    "reportId": "sdd-2026",
    "locator": "Annex 1, Section 2.2.4, PDF p. 52; COM(2026) 288 Section 2.2, PDF p. 7 (AI +48 %)",
    "url": "https://data.consilium.europa.eu/doc/document/ST-10476-2026-ADD-1-REV-1/en/pdf",
    "confidence": "verified",
    "climateLink": null
  },
  {
    "id": "simplification-savings-proposed",
    "pillar": "regulation",
    "title": "Simplification programme has proposed over EUR 22 bn of annual savings",
    "diagnosis": "Against targets of cutting administrative burden by at least 25 % (35 % for SMEs) and recurring costs by EUR 37.5 bn by 2029, the Commission reports that omnibus and other simplification proposals from January 2025 to July 2026 yield over EUR 22 bn in net annual savings plus EUR 5.6 bn in one-off costs. These are ex ante estimates for proposals, not measured outcomes.",
    "quote": "From 1 January 2025 until 31 July 2026 the omnibus proposals and other simplification initiatives have resulted in over € 22 billion in net annual savings.",
    "reportId": "commission-simplification",
    "locator": "Simplification topic page, section 'What savings can be expected?'",
    "url": "https://commission.europa.eu/topics/competitiveness/simplification_en",
    "confidence": "verified",
    "climateLink": "The first omnibus (IP/25/614) exempted about 182 000 small importers (90 %) from CBAM while, by the Commission's estimate, still covering over 99 % of embedded emissions in scope; other omnibus changes to CSRD, CSDDD and the Taxonomy are contested on climate-integrity grounds."
  },
  {
    "id": "letta-single-energy-market-asset",
    "pillar": "single-market",
    "title": "The single energy market as a strategic asset",
    "diagnosis": "Letta judges that energy-market integration, a late arrival in the Single Market, has advanced significantly and that completing it is Europe's best asset in a new geopolitical order, and urges faster action on the energy system as clean-tech competition intensifies.",
    "quote": "And today, the Single Energy Market can well be Europe’s best asset to ensure its success in a novel global order.",
    "reportId": "letta-2024",
    "locator": "A Single Market to foster efficient energy-climate policies, PDF p. 62",
    "url": "https://institutdelors.eu/content/uploads/2025/04/Much-more-than-a-market.pdf",
    "confidence": "verified",
    "climateLink": "Alignment: integrated grids and cross-border trading lower the cost of absorbing variable renewables, serving both energy-price competitiveness and decarbonisation."
  },
  {
    "id": "eu-cleaner-power-mix-than-us-china",
    "pillar": "cleantech",
    "title": "EU power system far cleaner than those of the US and China",
    "diagnosis": "ACER reports that renewables provided about 50 % of EU generation in 2025 and that the EU's mix is far greener than those of the US and China, which rely heavily on fossil generation. It presents renewables and flexibility as the route to limiting exposure to imported fossil fuels.",
    "quote": "Europe stands out for its cleaner electricity mix. Wind and solar have expanded steadily, creating an electricity system, on average, far greener than those of the United States and China.",
    "reportId": "acer-key-developments-2026",
    "locator": "p. 11; p. 2 (key trends)",
    "url": "https://www.acer.europa.eu/sites/default/files/documents/Publications/2026-ACER-Gas-Electricity-Key-Developments.pdf",
    "confidence": "verified",
    "climateLink": "A clean power mix lowers the indirect carbon cost borne by industry and positions EU producers for low-carbon product markets and CBAM-protected sectors."
  },
  {
    "id": "eu-industry-energy-intensity-competitive",
    "pillar": "energy",
    "title": "EU industry is as energy-efficient as or more efficient than its trading partners",
    "diagnosis": "The Commission's energy prices and costs report finds that EU industrial energy intensities are comparable to or lower than those of the main trading partners, except in pulp and paper and refineries. The competitiveness handicap is therefore one of prices, which weigh on profitability, rather than of efficiency.",
    "quote": "Energy intensities of EU industries tend to be comparable or lower than in the EU’s main trading partners (with the exception of Pulp and paper and Refineries)",
    "reportId": "epc-2025",
    "locator": "section 3.3 (PDF p. 16)",
    "url": "https://publications.europa.eu/resource/celex/52025DC0072",
    "confidence": "verified",
    "climateLink": "Efficiency gains (the AEAP notes industry cut energy use by about 20 % since 2000) are a no-regret shared lever for climate and cost."
  },
  {
    "id": "integrated-electricity-market-benefits",
    "pillar": "single-market",
    "title": "Integrated EU electricity market already saves consumers about €34 billion a year",
    "diagnosis": "The Affordable Energy Action Plan credits the internal energy market and electricity market integration with consumer benefits of about €34 billion a year. It says further integration could raise this to €40-43 billion a year by 2030.",
    "quote": "The Internal Energy Market and the integration of European electricity markets already benefit consumers by around EUR 34 billion every year.",
    "reportId": "aeap-2025",
    "locator": "p. 4, section 3",
    "url": "https://publications.europa.eu/resource/celex/52025DC0079",
    "confidence": "verified",
    "climateLink": "Interconnection and integration let variable renewables be shared across borders, which lowers both the cost and the curtailment of clean power."
  }
];

export const NOT_FOUND: string[] = [
  "[eurostat] US/China industrial electricity and gas prices: not carried in Eurostat nrg_pc_205/nrg_pc_203; no same-definition comparator fetched.",
  "[eurostat] US gross fixed capital formation % of GDP: requested geo=US from nama_10_gdp but Eurostat returned only EU27_2020.",
  "[eurostat] EU27 aggregate for venture capital: neither Eurostat nor OECD publishes one; the EU value shown is an agent-derived EU-25 aggregate (Cyprus and Malta not in the OECD dataflow).",
  "[eurostat] US/China comparator for labour productivity per hour growth: not in nama_10_lp_ulc; the OECD productivity-levels dataflow (DSD_PDB@DF_PDB_LV) exists but was not queried in this pass.",
  "[eurostat] Primary text for the 78 % 2030 employment-rate target: not fetched, so no target is attached to the employment indicator.",
  "[grow-asmcr] Competitiveness Compass (COM(2025) 30) defines no separate KPI set or monitoring framework. It states (p. 26) that progress 'will be annually monitored and reported through the Annual Single Market and Competitiveness Report'. In practice the ASMCR's 29 KPIs, grouped by Compass pillars, plus the SWD(2026) 30 Annex 2 implementation tracker are that framework. No other follow-up KPI set was found.",
  "[grow-asmcr] Numeric US/China comparators for KPI 18 (private investment), KPI 20 (venture capital) and KPI 22 (EU vs US electricity beyond the approximate EUR 0.07/kWh) are not printed in COM(2026) 46 or SWD(2026) 30 text; they are only in charts. Only ratios are given (VC 1/10 of US, 1/4 of China; electricity more than 2x US).",
  "[grow-asmcr] R&D intensity comparators (US, China, Japan) for the 2024 value: the 2026 SWD shows them only in a chart. The 2025 edition gave US 3.59%, Japan 3.41%, China 2.56% for an unstated year; not used, to avoid splicing.",
  "[grow-asmcr] Online 2026 Single Market and Competitiveness Scoreboard (~160 indicators) not harvested.",
  "[grow-asmcr] Posting-of-workers KPI: does not yet exist (Commission and ELA developing one for the 2027 edition, COM p. 4).",
  "[grow-asmcr] No Eurostat euEarlier added for labour productivity, private investment or VC: the ASMCR uses AMECO/Invest Europe constructs that are not identical to a single Eurostat series.",
  "[grow-dependencies] Per-technology NZIA domestic-manufacturing shares for batteries, heat pumps, electrolysers and wind: the Single Market and Competitiveness Scoreboard renders them in an embedded Power BI chart that cannot be extracted, and the JRC CETO battery and heat-pump reports were blocked by the JRC repository WAF for curl (only the PV report was retrieved, through WebFetch).",
  "[grow-dependencies] An updated count of highly dependent products (the comparable figure to 137 in SWD(2021) 352) in a later DG GROW document: none found. SWD(2022) 41 contains in-depth reviews, not a re-count, and the 2026 ASMCR gives only 'more than half from China' on a different basis.",
  "[grow-dependencies] The current value of the Clean Industrial Deal KPI 'Reach 40% of domestically produced key components of clean tech products' (COM(2025) 85, PDF p. 11): the CID gives no baseline. The ASMCR KPI 28 (22 %) is the operational proxy.",
  "[grow-dependencies] A Commission (RMIS or DG GROW) monitoring report on progress towards the CRMA 10/40/25/65 % benchmarks after 2025: none found. The ECA SR 04/2026 estimates (2016-2020 baseline) are the only quantified status.",
  "[grow-dependencies] The reference year for the EXVI China and US comparators in ASMCR footnote 69 is not stated explicitly.",
  "[grow-dependencies] The EU share of the global semiconductor market from a DG GROW source: only DG CNECT (State of the Digital Decade) and ECA figures were found.",
  "[grow-innovation] The phrase 'middle-technology trap' does not appear in the 2025 EU Industrial R&D Investment Scoreboard (nor in EIS 2025/2026). The underlying sector-mix data are recorded instead (Table 12). The term comes from elsewhere (e.g. the Draghi report and Fuest et al.) and was not sourced here.",
  "[grow-innovation] The 2026 EU Industrial R&D Investment Scoreboard was not yet published at retrieval (the 2025 edition came out on 22 Dec 2025), so 2024 company data are the latest.",
  "[grow-innovation] The EIS gives no data reference year for the raw business-R&D values in its global database. Values are labelled by EIS edition year.",
  "[grow-innovation] The Startup and Scaleup Strategy gives no EU-vs-US venture capital as % of GDP figure, and no source or year for the '8% of global scaleups' statistic.",
  "[grow-innovation] The SME annual reports give no EU-vs-US SME productivity or value-added comparison. SME 2024 growth (−0.2 %, 2024/25 edition) is not comparable with the 2025/26 edition because of the coverage break (26 m to 34 m SMEs).",
  "[grow-innovation] A precise EU SME productivity as a % of large firms was not stated numerically in text (Figure 41 is a chart only), so it was not recorded.",
  "[grow-innovation] Internal inconsistencies noted rather than resolved: the R&D Scoreboard's executive summary gives EU automotive R&D as EUR 87 bn against EUR 81.6 bn in Table 11, and Table 12 gives a Japan share of 7.1 % against 7.8 % in the text. EIS 2025 text says Intellectual assets 'fell by 31.7%-points' since 2018, while its Figure 32 shows 83.0 (−17.0).",
  "[trade-enforcement] End-2025 stock of market access barriers in Access2Markets: the 2026 report (COM(2026) 506) gives only new (13) and removed (20) barriers; latest sourced stock is 410 at end-2024 (COM(2025) 920). The live Access2Markets barrier database was not queried.",
  "[trade-enforcement] Value of trade affected by the 20 barriers removed in 2025 (and an aggregate value for barriers removed or in place): not stated in either the 2025 or 2026 report; only case examples (e.g. Colombia wine about EUR 33 million).",
  "[trade-enforcement] An official EU-wide aggregate preference utilisation rate on EU exports for 2025: the DG TRADE file gives partner-level rates only, and partner coverage changes by year (33 partners in 2023, 26 in 2025). The 2026 report text does not quote an aggregate PUR.",
  "[trade-enforcement] The China share of all 232 EU trade defence measures as a published percentage: not stated; the indicator above is derived from SWD(2026) 277 counts of definitive AD/AS measures.",
  "[trade-enforcement] A 2024-2026 edition of DG TRADE/JRC 'EU exports to the world: effects on employment': latest found is the 2021 edition (2019 data, JRC126043); Eurostat FIGARO (July 2026) used for recent years instead.",
  "[trade-enforcement] The SWD to the 2026 implementation and enforcement report with per-agreement detail was not located (only the COM, brochure and CIRCABC data annexes).",
  "[trade-position] A DG TRADE Chief Economist or Commission quantitative estimate of the causal effect of the 2025 US tariffs / August 2025 framework on EU exports: none found. The 2026 implementation report gives only qualitative assessment; the Autumn 2026 forecast gives tariff-rate assumptions (US effective tariff on EU imports assumed to fall from 12.1 % to 11.4 %, Box I.10.2, PDF p. 100) but no EU-export impact figure.",
  "[trade-position] Import surveillance task force monthly 'hits' lists and the new 2026 'import barometer' results (product counts, China-specific numbers): not retrieved; only the summary in COM(2026) 475 (sector shares 21 % textiles, 14 % chemicals, 12 % / 10 % machinery and metals) was read.",
  "[trade-position] 2010 'first trading partner' country counts (Guide p. 31): the map legend could not be mapped reliably to China, EU and US from the extracted text, so the figures were omitted.",
  "[trade-position] A time series of EU share of world exports of goods and services from the Guide for intermediate years (2016–2024): only end-point chart labels (2015, 2025) were legible in the extracted text.",
  "[trade-position] EU trade in services with China and the US for 2025: the Guide notes that 2025 partner data are incomplete; only 2024 values (p. 48) are available.",
  "[r2-structural] [r2-structural] Letta report: the official Council-hosted PDF (consilium.europa.eu/media/ny3j24sm/...) returned a 403 browser check and the EESC copy a 429; text was read from the Institut Jacques Delors copy (uploaded 2025/04). It was not byte-compared with the Council copy.",
  "[r2-structural] [r2-structural] Letta report: no tariff-equivalent estimate of internal Single Market barriers was found in the text (the often-quoted IMF figures of about 45 % for manufacturing and 110 % for services come from later IMF work, not from Letta). Not recorded.",
  "[r2-structural] [r2-structural] Draghi report: no single EU-US labour-productivity-per-hour level in the text (only charts and decompositions); the OECD Productivity Database was used instead. The 'today' in the 34 % per-capita gap and the 22 % investment share is read as 2023 from context.",
  "[r2-structural] [r2-structural] OECD SDMX: the archived dataflow DSD_PDB@DF_PDB_LV returned HTTP 500; the current DSD_PDB@DF_PDB v2.0 was used. The composition of the OECD 'EU' area in the NAAG dataflows (assumed EU27_2020) was not checked in metadata.",
  "[r2-structural] [r2-structural] Simplification: the dedicated Commission news item of 24 June 2026 (reported in search snippets as EUR 18 bn of annual savings from 12 omnibus proposals) returned 429 rate limits and was not read; only the simplification topic page (EUR 22 bn to 31 July 2026; EUR 14 bn for the twelve omnibus proposals) and IP/25/614 were read. Per-omnibus savings figures on the topic page were not attributed to individual packages.",
  "[r2-structural] [r2-structural] Simplification: no measured (ex post) figure for the 25 % / 35 % burden-reduction targets was found; only ex ante savings estimates of proposals.",
  "[r2-structural] [r2-structural] Digital Decade: no separate 2030 target for cloud take-up alone (the 75 % target covers cloud, big data or AI combined), so none was attached; the annex itself compares cloud alone with 75 %.",
  "[r2-structural] [r2-structural] Cedefop skills-shortage indicators (European Skills Index, shortage occupations) were not retrieved in this pass; Eurostat business-survey labour-constraint series were used instead. The Eurostat survey series cannot separate skills mismatch from general labour-market tightness.",
  "[r2-structural] [r2-structural] A same-source US comparator for labour shortages (e.g. JOLTS vacancy rate) was not fetched; definitions differ from the EU survey and would not be comparable.",
  "[r2-energy] Numeric China and Japan comparators for industrial gas and electricity prices in the Commission energy prices and costs report (COM(2025) 72). The report gives them only in charts (Figures 5, 8 and 10); its text says EU industrial prices are '2-4 times higher than in the EU’s main trading partners' (section 1) without a per-country breakdown. The underlying Trinomics (2024) study was not retrieved.",
  "[r2-energy] A Commission figure for the ETS carbon-cost share of industrial electricity prices. Neither COM(2025) 72 nor ACER separates carbon cost from the energy component. The ECB 2024 estimate (up to 9 %, five largest euro-area countries) is used instead.",
  "[r2-energy] IEA Electricity 2026 'Prices' page and World Energy Outlook 2025: iea.org returned a 403 Cloudflare challenge to curl and WebFetch, so only a search snippet was captured (indicator iea-eii-electricity-eu-vs-us-china, confidence 'snippet').",
  "[r2-energy] ACER China industrial electricity values (Inner Mongolia proxy): plotted on p. 12 without readable data labels, so not extracted.",
  "[r2-energy] No 2026 edition of the Commission energy prices and costs report was found. The latest is COM(2025) 72 of 26 February 2025, which calls itself the 2024 edition.",
  "[r2-energy] EUROFER 2025 EU crude steel output and steel job-loss figures: not found in primary text. The EUROFER press release of 25 June 2026 only states that apparent steel consumption rose 4.4 % in 2025 and remains about 10 Mt below pre-pandemic levels.",
  "[r2-energy] Cefic Facts & Figures chemical output and employment series were not retrieved. Eurostat sts_inlb_a employment indices are used instead.",
  "[r2-energy] No independent verification was found of the Affordable Energy Action Plan savings claims (€45 bn in 2025, €130 bn/yr by 2030, €260 bn/yr by 2040)."
];
