/**
 * EU Competitiveness Dashboard v3 — how DG GROW and DG TRADE set priorities
 * and put climate change (beta module M · 56).
 *
 * PROVENANCE (read before citing anything)
 * ----------------------------------------
 * AI-compiled 2026-12-03 by three research agents. Each read the DGs' own
 * planning and reporting documents and saved their full texts:
 *   r3-grow     DG GROW management plans 2025 and 2026, annual activity
 *               report 2025 (main report and annexes), and the mission
 *               letter to EVP Séjourné (17 September 2024). There is no
 *               standalone DG strategic plan 2025–2029: management plan 2026
 *               (p. 3) says each department set out its 2025–2029 outlook in
 *               its 2025 management plan;
 *   r3-trade    the equivalent DG TRADE documents, the mission letter to
 *               Commissioner Šefčovič, and the 2021 Trade Policy Review
 *               COM(2021) 66;
 *   r3-college  Commission Work Programme 2026, COM(2025) 870, with its
 *               annexes; CWP 2025; and the Political Guidelines 2024–2029.
 *               The lead DG of each work-programme item comes from the `dg`
 *               field of the Commission's "Have your say" API, cited per item.
 *
 * What is computed, not compiled:
 *   - The frame chips on each climate statement come from frameHits() in
 *     model.ts, which applies framing-vocab.json deterministically. No agent
 *     chose the frames.
 *   - The per-document salience counts (words and hits per 10,000 words)
 *     were produced by scripts/build-competitiveness-dg-framing.py over the
 *     saved full texts, with the same vocabulary file.
 *   - `climateRelated` on priorities, KPIs and work-programme items is a
 *     literal test: the item's own text names climate, emissions,
 *     decarbonisation, clean or green transition, net zero, CBAM or Paris.
 *     Borderline cases are noted in the agents' outputs, for example
 *     DG GROW's External Vulnerability Index KPI for Clean Industrial Deal
 *     products, which is false under the literal test.
 *
 * Even-handedness: the agents were told to sample climate statements across
 * documents and sections, including the first substantive mention in each,
 * and not to pick only the most climate-friendly or the most dismissive
 * sentences. Salience is not stance.
 *
 * Inconsistencies recorded, not resolved: DG GROW management plan 2026 says
 * "four General Objectives" but names three, and the DG's 2019 CO2 baseline
 * is 650 t in the management plans against 1,427 t in the AAR. None of the five
 * DG GROW documents mentions the Paris Agreement. No CWP 2026 Annex I item
 * is led by DG TRADE: trade files appear only in Annex III (pending) and
 * Annex II (evaluations).
 *
 * AI-compiled — pending Secretariat verification.
 */

import type { ClimateStatement, DgDocument, DgKpi, DgPriority, WorkProgrammeItem } from './model';

export const COMPILED_V3 = '2026-12-03';

export const DG_DOCUMENTS: DgDocument[] = [
  {
    "id": "cwp-2026",
    "dg": "COLLEGE",
    "title": "Commission work programme 2026: Europe's Independence Moment (Communication)",
    "type": "work-programme",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-14261-2025-INIT/en/pdf",
    "docRef": "COM(2025) 870 final (Council ST 14261/25)",
    "words": 4133,
    "per10k": {
      "climate": 12.1,
      "green-transition": 36.3,
      "competitiveness": 50.8,
      "security": 31.5,
      "simplification": 43.6
    }
  },
  {
    "id": "cwp-2026-annexes",
    "dg": "COLLEGE",
    "title": "Annexes 1 to 5 to the Commission work programme 2026 (Annex I new initiatives; II evaluations; III pending proposals; IV withdrawals; V repeals)",
    "type": "work-programme",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-14261-2025-ADD-1/en/pdf",
    "docRef": "COM(2025) 870 final, Annexes 1 to 5 (Council ST 14261/25 ADD 1)",
    "words": 7552,
    "per10k": {
      "climate": 19.9,
      "green-transition": 13.2,
      "competitiveness": 7.9,
      "security": 9.3,
      "simplification": 21.2
    }
  },
  {
    "id": "cwp-2026-explained",
    "dg": "COLLEGE",
    "title": "Explaining the Commission work programme 2026 (Commission factsheet)",
    "type": "other",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/aa8d20ed-148f-4eaa-b8ea-92be7acdaee6_en?filename=CWP_2026_explained-version6_0.pdf",
    "words": 1195,
    "per10k": {
      "climate": 41.8,
      "green-transition": 25.1,
      "competitiveness": 25.1,
      "security": 16.7,
      "simplification": 209.2
    }
  },
  {
    "id": "cwp-2025",
    "dg": "COLLEGE",
    "title": "Commission work programme 2025: Moving forward together: A Bolder, Simpler, Faster Union (Communication)",
    "type": "work-programme",
    "year": 2025,
    "url": "https://data.consilium.europa.eu/doc/document/ST-5985-2025-INIT/en/pdf",
    "docRef": "COM(2025) 45 final (Council ST 5985/25)",
    "words": 5509,
    "per10k": {
      "climate": 34.5,
      "green-transition": 47.2,
      "competitiveness": 52.6,
      "security": 23.6,
      "simplification": 50.8
    }
  },
  {
    "id": "cwp-2025-annexes",
    "dg": "COLLEGE",
    "title": "Annexes 1 to 5 to the Commission work programme 2025",
    "type": "work-programme",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/7617998c-86e6-4a74-b33c-249e8a7938cd_en?filename=COM_2025_45_1_annexes_EN.pdf",
    "docRef": "COM(2025) 45 final, Annexes 1 to 5",
    "words": 7892,
    "per10k": {
      "climate": 21.5,
      "green-transition": 11.4,
      "competitiveness": 21.5,
      "security": 12.7,
      "simplification": 24.1
    }
  },
  {
    "id": "political-guidelines-2024-2029",
    "dg": "COLLEGE",
    "title": "Europe's Choice: Political Guidelines for the next European Commission 2024-2029 (Ursula von der Leyen, 18 July 2024)",
    "type": "political-guidelines",
    "year": 2024,
    "url": "https://commission.europa.eu/document/download/e6cd4328-673c-4e7a-8683-f63ffb2cf648_en?filename=Political%20Guidelines%202024-2029_EN.pdf",
    "words": 13270,
    "per10k": {
      "climate": 23.4,
      "green-transition": 23.4,
      "competitiveness": 26.4,
      "security": 21.1,
      "simplification": 10.6
    }
  },
  {
    "id": "grow-management-plan-2025-strategic-outlook",
    "dg": "GROW",
    "title": "Management plan 2025 – Internal Market, Industry, Entrepreneurship and SMEs (contains DG GROW's Strategic outlook 2025-2029 and Annex 1 'Specific objectives and result indicators 2025-2029')",
    "type": "management-plan",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/e11a1ddc-0aaa-47e8-9994-657ae58e74e3_en?filename=grow_mp_2025_en.pdf",
    "docRef": "none (electronically signed 19/06/2025; published 20 November 2025)",
    "words": 10310,
    "per10k": {
      "climate": 23.3,
      "green-transition": 30.1,
      "competitiveness": 51.4,
      "security": 22.3,
      "simplification": 83.4
    }
  },
  {
    "id": "grow-management-plan-2026",
    "dg": "GROW",
    "title": "Management plan 2026 – Internal Market, Industry, Entrepreneurship and SMEs",
    "type": "management-plan",
    "year": 2026,
    "url": "https://commission.europa.eu/document/download/c1ce812e-0552-47f2-95b1-e62e550836cb_en?filename=grow_mp_2026_en.pdf",
    "docRef": "none (electronically signed 20/01/2026; published 19 March 2026)",
    "words": 8335,
    "per10k": {
      "climate": 9.6,
      "green-transition": 37.2,
      "competitiveness": 34.8,
      "security": 33.6,
      "simplification": 56.4
    }
  },
  {
    "id": "sejourne-mission-letter-2024",
    "dg": "GROW",
    "title": "Mission letter to Stéphane Séjourné, Executive Vice-President-designate for Prosperity and Industrial Strategy",
    "type": "mission-letter",
    "year": 2024,
    "url": "https://commission.europa.eu/document/download/6ef52679-19b9-4a8d-b7b2-cb99eb384eca_en?filename=Mission%20letter%20-%20S%C3%89JOURN%C3%89.pdf",
    "docRef": "none (dated Brussels, 17 September 2024)",
    "words": 2941,
    "per10k": {
      "climate": 44.2,
      "green-transition": 44.2,
      "competitiveness": 54.4,
      "security": 20.4,
      "simplification": 30.6
    }
  },
  {
    "id": "grow-aar-2025-annexes",
    "dg": "GROW",
    "title": "Annual activity report 2025 – Internal Market, Industry, Entrepreneurship and SMEs: Annexes",
    "type": "annual-activity-report",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/f42bb569-bbc5-4112-87cb-33813ab8fafc_en?filename=grow_aar_2025_annexes_en_0.pdf",
    "docRef": "none (published 16 June 2026 per search-index listing)",
    "words": 32489,
    "per10k": {
      "climate": 5.5,
      "green-transition": 3.7,
      "competitiveness": 3.7,
      "security": 2.5,
      "simplification": 9.2
    }
  },
  {
    "id": "grow-aar-2025",
    "dg": "GROW",
    "title": "Annual activity report 2025 – Internal Market, Industry, Entrepreneurship and SMEs",
    "type": "annual-activity-report",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/02eee4cd-0328-4076-a661-b33032764c2c_en?filename=grow_aar_2025_en.pdf",
    "docRef": "none (published 16 June 2026 per search-index listing)",
    "words": 14091,
    "per10k": {
      "climate": 13.5,
      "green-transition": 23.4,
      "competitiveness": 32.6,
      "security": 34.1,
      "simplification": 57.5
    }
  },
  {
    "id": "trade-management-plan-2025",
    "dg": "TRADE",
    "title": "Management plan 2025 – Directorate-General for Trade and Economic Security (includes the DG’s Strategic outlook 2025–2029 and Annex 1 “Specific objectives and result indicators 2025–2029”)",
    "type": "management-plan",
    "year": 2025,
    "url": "https://commission.europa.eu/document/download/38e1ad1b-e6f2-475e-a754-ff32213e99bc_en?filename=trade_mp_2025_en.pdf",
    "docRef": "none (publication page commission.europa.eu/publications/management-plan-2025-trade_en, published 20 November 2025)",
    "words": 15162,
    "per10k": {
      "climate": 5.9,
      "green-transition": 48.1,
      "competitiveness": 30.3,
      "security": 47.5,
      "simplification": 8.6
    }
  },
  {
    "id": "sefcovic-mission-letter-2024",
    "dg": "TRADE",
    "title": "Mission letter from President von der Leyen to Maroš Šefčovič, Commissioner-designate for Trade and Economic Security and for Interinstitutional Relations and Transparency (17 September 2024)",
    "type": "mission-letter",
    "year": 2024,
    "url": "https://commission.europa.eu/document/download/4047c277-f608-48d1-8800-dcf0405d76e8_en",
    "words": 3045,
    "per10k": {
      "climate": 9.9,
      "green-transition": 19.7,
      "competitiveness": 13.1,
      "security": 52.5,
      "simplification": 6.6
    }
  },
  {
    "id": "trade-policy-review-2021",
    "dg": "TRADE",
    "title": "Trade Policy Review – An Open, Sustainable and Assertive Trade Policy, COM(2021) 66 final (18 February 2021)",
    "type": "other",
    "year": 2021,
    "url": "http://publications.europa.eu/resource/cellar/5bf4e9d0-71d2-11eb-9ac9-01aa75ed71a1.0001.02/DOC_1",
    "docRef": "COM(2021) 66 final; CELEX 52021DC0066",
    "words": 10442,
    "per10k": {
      "climate": 30.6,
      "green-transition": 88.1,
      "competitiveness": 15.3,
      "security": 40.2,
      "simplification": 0.0
    }
  },
  {
    "id": "trade-policy-review-2021-annex",
    "dg": "TRADE",
    "title": "Annex to COM(2021) 66 – Reforming the WTO: towards a sustainable and effective multilateral trading system",
    "type": "other",
    "year": 2021,
    "url": "http://publications.europa.eu/resource/cellar/5bf4e9d0-71d2-11eb-9ac9-01aa75ed71a1.0001.02/DOC_2",
    "docRef": "COM(2021) 66 final, Annex; CELEX 52021DC0066",
    "words": 6593,
    "per10k": {
      "climate": 12.1,
      "green-transition": 28.8,
      "competitiveness": 15.2,
      "security": 0.0,
      "simplification": 0.0
    }
  },
  {
    "id": "tsd-review-2022",
    "dg": "TRADE",
    "title": "The power of trade partnerships: together for green and just economic growth, COM(2022) 409 final (22 June 2022) – the TSD review",
    "type": "other",
    "year": 2022,
    "url": "https://publications.europa.eu/resource/celex/52022DC0409",
    "docRef": "COM(2022) 409 final; CELEX 52022DC0409",
    "words": 5608,
    "per10k": {
      "climate": 53.5,
      "green-transition": 123.0,
      "competitiveness": 1.8,
      "security": 1.8,
      "simplification": 0.0
    }
  }
];

export const DG_PRIORITIES: DgPriority[] = [
  {
    "id": "grow-so-1-1-easier-to-invest",
    "dg": "GROW",
    "rank": 1,
    "title": "Businesses, from SMEs to large firms, find it easier to invest",
    "description": "First specific objective in DG GROW's strategic outlook 2025-2029, under Commission General Objective 1 (sustainable prosperity and competitiveness); its KPI is ease of regulatory compliance.",
    "quote": "Specific Objective 1.1: Businesses, from SMEs to large firms, find it easier to invest",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 1, Specific Objective 1.1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-so-1-2-investment-mobilised",
    "dg": "GROW",
    "rank": 2,
    "title": "Investment is mobilised to finance competitiveness",
    "description": "Second specific objective; measured by private and public investment mobilised through the InvestEU guarantee.",
    "quote": "Specific Objective 1.2: Investment is mobilised to finance competitiveness.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 1, Specific Objective 1.2",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-so-1-3-single-market-integrated",
    "dg": "GROW",
    "rank": 3,
    "title": "The Single Market is more integrated",
    "description": "Third specific objective; measured by intra-EU trade in services relative to EU GDP.",
    "quote": "Specific Objective 1.3: The Single Market is more integrated",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 1, Specific Objective 1.3",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-so-2-1-dependencies-reduced",
    "dg": "GROW",
    "rank": 4,
    "title": "EU dependencies are reduced",
    "description": "Specific objective under General Objective 2 (defence and security); its KPI is an External Vulnerability Index for Clean Industrial Deal products.",
    "quote": "Specific Objective 2.1: EU dependencies are reduced",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 2, Specific Objective 2.1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-so-6-1-global-markets",
    "dg": "GROW",
    "rank": 5,
    "title": "More opportunities are generated for EU industry and services on global markets",
    "description": "Specific objective under General Objective 6 (a global Europe); measured by extra-EU exports relative to world imports.",
    "quote": "Specific Objective 6.1: More opportunities are generated for EU industry and services on global markets",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 6, Specific Objective 6.1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-so-7-1-competitiveness-fund",
    "dg": "GROW",
    "rank": 6,
    "title": "Investment is mobilised to finance competitiveness (future Competitiveness Fund)",
    "description": "Specific objective under General Objective 7, tied to the future European Competitiveness Fund; its KPI is left to be defined once the next MFF is adopted.",
    "quote": "Specific Objective 7.1: investment is mobilised to finance competitiveness",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Strategic outlook 2025-2029, General Objective 7, Specific Objective 7.1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-cross-cutting-simplification",
    "dg": "GROW",
    "rank": 7,
    "title": "Cross-cutting implementation and simplification agenda",
    "description": "The strategic outlook places burden reduction at the core of the mandate, contributing to the 25% (35% for SMEs) burden-reduction targets via stress tests, reality checks and implementation dialogues.",
    "quote": "Making investments simpler and faster is at the core of our mandate.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 5, Part 1, Cross-cutting efforts – implementation and simplification",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-2025-clean-industrial-deal",
    "dg": "GROW",
    "rank": 8,
    "title": "Clean Industrial Deal",
    "description": "First new policy initiative listed for 2025 under Specific Objective 1.1; the plan describes it as turning decarbonisation into a growth driver, with 14 of its 70 actions in DG GROW's remit.",
    "quote": "The Clean Industrial Deal of 26 February 2025 aims to transform decarbonisation into a growth driver for EU industries.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 7, Part 2, Specific objective 1.1, New policy initiatives",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "grow-2026-european-product-act",
    "dg": "GROW",
    "rank": 1,
    "title": "European Product Act",
    "description": "First 2026 initiative listed (CWP 2026 item): a proposal to modernise the EU product framework (standardisation, conformity assessment, market surveillance), including an update of the New Legislative Framework.",
    "quote": "We will put forward the European Product Act (EPA) – a comprehensive proposal to modernise the EU’s product legislative framework",
    "docId": "grow-management-plan-2026",
    "locator": "p. 5, Part 2, General Objective 1, Specific objective 1.1, Initiatives linked to regulatory simplification and burden reduction",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-2026-circular-economy-act",
    "dg": "GROW",
    "rank": 5,
    "title": "Circular Economy Act (with DG ENV)",
    "description": "Fifth 2026 initiative listed, presented as part of the Clean Industrial Deal; aims to increase circularity and the supply of recycled materials, and to support decarbonisation.",
    "quote": "The CEA aims to increase circularity, leveraging the full potential of the Single Market and promoting more sustainable production, circular economy business models and supporting decarbonisation.",
    "docId": "grow-management-plan-2026",
    "locator": "p. 6, Part 2, Specific objective 1.1, Circular Economy Act",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "grow-2026-industrial-accelerator-act",
    "dg": "GROW",
    "rank": 6,
    "title": "Industrial Accelerator Act / implementation of the Clean Industrial Deal",
    "description": "Sixth 2026 item listed: continued implementation of the Clean Industrial Deal, including lead markets for clean and Made in EU products and faster industrial decarbonisation projects.",
    "quote": "Upcoming implementation measures, such as the Industrial Accelerator Act, will allow for the creation of lead markets to boost demand for clean and Made in EU industrial products in key strategic sectors and technologies, to speed up industrial decarbonisation projects",
    "docId": "grow-management-plan-2026",
    "locator": "p. 6, Part 2, Specific objective 1.1, Industrial Accelerator Act",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "grow-2026-crm-centre",
    "dg": "GROW",
    "rank": 13,
    "title": "Critical Raw Materials Centre",
    "description": "Sole new policy initiative under Specific Objective 2.1 in 2026: a centre for strategic stockpiling, joint purchasing, supply-chain monitoring and investment in raw materials.",
    "quote": "we will establish a CRM Centre to address the lack of secure and reliable access to raw materials for European industries",
    "docId": "grow-management-plan-2026",
    "locator": "p. 13, Part 2, General Objective 2, Specific Objective 2.1, Critical Raw Materials Centre",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "grow-ml-clean-industrial-deal",
    "dg": "GROW",
    "rank": 1,
    "title": "Clean Industrial Deal within the first 100 days",
    "description": "First item of the 'Industry, SMEs and the Single Market' mission list: develop the Clean Industrial Deal with the Climate Commissioner, focused on decarbonisation, clean technologies and investment.",
    "quote": "I would like you to develop, with the Commissioner for Climate, Net Zero and Clean Growth, the Clean Industrial Deal in the first 100 days of the mandate, notably with a focus on decarbonisation, clean technologies and incentivizing investment.",
    "docId": "sejourne-mission-letter-2024",
    "locator": "p. 6, Your mission, Industry, SMEs and the Single Market, bullet 1",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "grow-ml-idaa",
    "dg": "GROW",
    "rank": 3,
    "title": "Industrial Decarbonisation Accelerator Act and Net Zero Industry Act implementation",
    "description": "Third mission bullet: present an Industrial Decarbonisation Accelerator Act for clean-tech lead markets and faster permitting, and lead implementation of the Net Zero Industry Act.",
    "quote": "As part of this, you will present an Industrial Decarbonisation Accelerator Act, to support European lead markets for the development, production and diffusion of clean tech in industry",
    "docId": "sejourne-mission-letter-2024",
    "locator": "p. 6, Your mission, Industry, SMEs and the Single Market, bullet 3",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "trade-go1-sustainable-prosperity-ctips",
    "dg": "TRADE",
    "rank": 1,
    "title": "Contribution to “A new plan for Europe’s sustainable prosperity and competitiveness” via the Clean Industrial Deal and Clean Trade and Investment Partnerships",
    "description": "First of the two Commission general objectives DG TRADE says it mainly contributes to; framed through the Clean Industrial Deal and new Clean Trade and Investment Partnerships.",
    "quote": "A new plan for Europe’s sustainable prosperity and competitiveness: contributing to the Clean Industrial Deal, including new Clean Trade and Investment Partnerships (CTIPs) to help promote the climate transition, boost trade relations, secure supply of raw materials, clean energy and clean tech from across the world.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 4, Part 1 Strategic outlook 2025–2029, general objective 1",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "trade-go6-global-europe-foreign-economic-policy",
    "dg": "TRADE",
    "rank": 2,
    "title": "Contribution to “A global Europe leveraging our power and partnerships”: trade, level playing field and economic security",
    "description": "Second general objective: DG TRADE leads on trade links with growth centres, a level playing field against unfair practices, and economic security and statecraft on a de-risking-not-decoupling basis.",
    "quote": "A global Europe leveraging our power and partnerships: leading on two of the three central elements of the new foreign economic policy:",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 4, Part 1 Strategic outlook 2025–2029, general objective 6",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-so1-partnerships",
    "dg": "TRADE",
    "rank": 3,
    "title": "Specific objective 1.1: trade and investment partnerships serving competitiveness, security and sustainability",
    "description": "Broad network of FTAs and flexible agreements (SIFAs, digital trade agreements, CTIPs, TTCs) to drive competitiveness, security and sustainability. KPI: share of trade covered by applied agreements.",
    "quote": "The EU’s competitiveness, security and sustainability objectives are reinforced by a broad range of trade and investment partnerships",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 6, Specific Objective 1.1 (6.1)",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-so2-market-access",
    "dg": "TRADE",
    "rank": 4,
    "title": "Specific objective 1.2: improved market access and investment attraction",
    "description": "Implementation and enforcement of agreements, removal of barriers, Chief Trade Enforcement Officer and Access2Markets. KPI: preference utilisation rates.",
    "quote": "Improved access to markets and attraction of investment generating opportunities for EU businesses, building economies of scale and fostering innovation",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 6, Specific Objective 1.2 (6.2)",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-so3-economic-security",
    "dg": "TRADE",
    "rank": 5,
    "title": "Specific objective 1.3: economic security",
    "description": "Promote, protect and partner on economic security, using investment screening, export controls, trade sanctions and the anti-coercion instrument. KPI: evaluation of the Dual-Use Export Control Regulation.",
    "quote": "The EU’s economic security is strengthened through promoting the EU’s competitiveness, protecting the EU from economic security risks, and partnering with others to strengthen the EU’s economic security",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 7, Specific Objective 1.3",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-so4-unfair-trade",
    "dg": "TRADE",
    "rank": 6,
    "title": "Specific objective 1.4: protection from unfair trade practices",
    "description": "Defend the Single Market and EU business from unfair competition, notably through trade defence instruments. KPI: jobs in sectors covered by trade defence measures.",
    "quote": "Businesses are protected from unfair trade practices in the EU and abroad by deploying all EU instruments available to tackle such practices by third countries",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 7, Specific Objective 1.4",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-so5-rules-based-wto",
    "dg": "TRADE",
    "rank": 7,
    "title": "Specific objective 1.5: rules-based trade and WTO reform",
    "description": "Sustain the rules-based trading system through a reformed WTO, alongside the OECD and other fora. KPI: comprehensive WTO reform.",
    "quote": "Rules-based trade is sustained, including through a reformed and strengthened World Trade Organization, alongside the OECD and other relevant international fora",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 7, Specific Objective 1.5 (6.5)",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-ml-core-objectives",
    "dg": "TRADE",
    "rank": 1,
    "title": "Trade policy focused on competitiveness, security and sustainability",
    "description": "First tasking bullet of the Commissioner’s mission: an EU trade policy organised around three core objectives.",
    "quote": "I would like you to design and implement an EU trade policy that enables Europe to reach its goals. With this in mind, trade policy should focus on the core objectives of competitiveness, security and sustainability.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 5, “Your mission – Trade, customs and economic security”, bullet 1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-ml-enforcement-climate-standards",
    "dg": "TRADE",
    "rank": 4,
    "title": "Enforcement of trade agreements, notably on climate, environmental and labour standards",
    "description": "Fourth tasking bullet: monitor full enforcement of trade agreements on market access and rules.",
    "quote": "You will closely monitor the full enforcement of our trade agreements on market access and rules, notably on climate, environmental and labour standards.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 5, “Your mission – Trade, customs and economic security”, bullet 4",
    "confidence": "verified",
    "climateRelated": true
  },
  {
    "id": "trade-ml-ctips",
    "dg": "TRADE",
    "rank": 5,
    "title": "Clean Trade and Investment Partnerships",
    "description": "Fifth tasking bullet: lead on CTIPs as a template for bespoke partnerships (e.g. critical raw materials, digital trade).",
    "quote": "You will lead on Clean Trade and Investment Partnerships to bolster our competitiveness, diversify our supply chains and boost the economies of our partners.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 5, “Your mission – Trade, customs and economic security”, bullet 5",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-ml-economic-security-doctrine",
    "dg": "TRADE",
    "rank": 14,
    "title": "New economic security doctrine",
    "description": "Under the economic security part of the mission, lead a new doctrine on the strategic use of the EU’s economic security tools.",
    "quote": "You will lead the work on a new economic security doctrine, which outlines the strategic use of our economic security tools within the EU.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 7, “Your mission – Trade, customs and economic security”, bullet 14 (first bullet of the economic security part)",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-tpr-obj1-green-digital-transformation",
    "dg": "TRADE",
    "rank": 1,
    "title": "TPR core objective 1: recovery and green and digital transformation of the EU economy",
    "description": "First of three medium-term core objectives of the 2021 trade strategy; the text says trade policy should unequivocally support the Green Deal, including climate neutrality by 2050.",
    "quote": "First, supporting the recovery and fundamental transformation of the EU economy in line with its green and digital objectives.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 10, section 3.1 “Three core objectives”, objective 1",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-tpr-obj2-global-rules",
    "dg": "TRADE",
    "rank": 2,
    "title": "TPR core objective 2: global rules for a more sustainable and fairer globalisation",
    "description": "Second core objective, with WTO reform as the key priority.",
    "quote": "Second, shaping global rules for a more sustainable and fairer globalisation.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 11, section 3.1, objective 2",
    "confidence": "verified",
    "climateRelated": false
  },
  {
    "id": "trade-tpr-obj3-assertiveness",
    "dg": "TRADE",
    "rank": 3,
    "title": "TPR core objective 3: capacity to pursue interests and enforce rights, autonomously where needed",
    "description": "Third core objective, covering implementation and enforcement of agreements, including TSD chapters, and the autonomous toolbox.",
    "quote": "Third, increasing the EU’s capacity to pursue its interests and enforce its rights, including autonomously where needed.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 11, section 3.1, objective 3",
    "confidence": "verified",
    "climateRelated": false
  }
];

export const CLIMATE_STATEMENTS: ClimateStatement[] = [
  {
    "id": "pg-clean-industrial-deal-100-days",
    "dg": "GROW",
    "quote": "We need a new Clean Industrial Deal for competitive industries and quality jobs in the first 100 days of the mandate.",
    "context": "The Political Guidelines commit to an early Clean Industrial Deal, the industrial-policy framework later led on the GROW side.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 8, section 'A Clean Industrial Deal'",
    "confidence": "verified"
  },
  {
    "id": "pg-industrial-decarbonisation-accelerator-act",
    "dg": "GROW",
    "quote": "We will put forward an Industrial Decarbonisation Accelerator Act to support industries and companies through the transition.",
    "context": "The Guidelines announce the Industrial Decarbonisation Accelerator Act, a GROW-led initiative per Have your say.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 8, section 'A Clean Industrial Deal'",
    "confidence": "verified"
  },
  {
    "id": "pg-lead-markets-clean-tech",
    "dg": "GROW",
    "quote": "It will support European lead markets for the development, production and diffusion in industry of clean tech.",
    "context": "Describes the intended role of the Accelerator Act in creating lead markets for clean technology.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 8, section 'A Clean Industrial Deal'",
    "confidence": "verified"
  },
  {
    "id": "pg-clean-industrial-deal-invest",
    "dg": "GROW",
    "quote": "Looking ahead, the Clean Industrial Deal must enable us to invest more together in clean and strategic technologies and in energy intensive industries.",
    "context": "Links the Clean Industrial Deal to joint investment in clean technologies and energy-intensive industries, in the section on investment.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 12",
    "confidence": "verified"
  },
  {
    "id": "pg-clean-trade-investment-partnerships",
    "dg": "TRADE",
    "quote": "We will work on new Clean Trade and Investment Partnerships to help secure supply of raw materials, clean energy and clean tech from across the world.",
    "context": "Introduces Clean Trade and Investment Partnerships, framed around supply security for raw materials and clean technology.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 8, section 'A Clean Industrial Deal'",
    "confidence": "verified"
  },
  {
    "id": "pg-clean-trade-range-critical-minerals",
    "dg": "TRADE",
    "quote": "we will also develop a new range of Clean Trade and Investment Partnerships and deepen our relationships on critical minerals and raw materials.",
    "context": "Repeats the Clean Trade and Investment Partnerships in the economic foreign policy chapter, alongside economic security and trade defence.",
    "docId": "political-guidelines-2024-2029",
    "locator": "p. 27, 'A new economic foreign policy'",
    "confidence": "verified"
  },
  {
    "id": "cwp25-race-to-climate-neutrality",
    "dg": "GROW",
    "quote": "However, the global race to achieve climate neutrality and take the lead in developing technologies that will shape the global economy for decades to come presents significant challenges.",
    "context": "Opening of the CWP 2025 competitiveness section, which frames climate neutrality as a global technology race; first climate mention in that section.",
    "docId": "cwp-2025",
    "locator": "section 3.1, Commission p. 3",
    "confidence": "verified"
  },
  {
    "id": "cwp25-idaa-simplification",
    "dg": "GROW",
    "quote": "This includes, for example, the Industrial Decarbonisation Accelerator act that will support energy intensive industries",
    "context": "CWP 2025 lists the Accelerator Act among initiatives that simplify permitting, authorisations and reporting.",
    "docId": "cwp-2025",
    "locator": "section 2 (simplification), Commission p. 3",
    "confidence": "verified"
  },
  {
    "id": "cwp25-clean-industrial-deal-decarbonising",
    "dg": "GROW",
    "quote": "This initiative will outline our urgent, short-term strategies to support and create optimal conditions for industry to regain competitiveness while decarbonising.",
    "context": "Describes the Clean Industrial Deal as the core of the plan for decarbonisation, sustainability and competitiveness.",
    "docId": "cwp-2025",
    "locator": "section 3.1, Commission p. 4",
    "confidence": "verified"
  },
  {
    "id": "cwp26-zero-emission-vehicles",
    "dg": "GROW",
    "quote": "In addition, we will work on social leasing to make zero-emission vehicles more affordable for all.",
    "context": "Appears in the CWP 2026 competitiveness section after support for the automotive sector, small affordable cars and battery manufacturing.",
    "docId": "cwp-2026",
    "locator": "section 2, 'Sustainable prosperity and competitiveness', Commission p. 2",
    "confidence": "verified"
  },
  {
    "id": "cwp26-critical-raw-materials-clean-tech",
    "dg": "GROW",
    "quote": "To ensure that our industrial sectors such as the clean tech, digital, automotive and space and defence sectors have sufficient and timely supplies of Critical Raw Materials, we will propose setting up a Critical Raw Materials Centre",
    "context": "Justifies the GROW-led Critical Raw Materials Centre by the supply needs of clean tech and other sectors, framed as industrial sovereignty.",
    "docId": "cwp-2026",
    "locator": "section 2, Commission p. 2",
    "confidence": "verified"
  },
  {
    "id": "cwp26-clean-tech-made-in-europe",
    "dg": "GROW",
    "quote": "The future of clean tech must be made in Europe. This is why we need to accelerate work on enabling European lead markets.",
    "context": "Introduces lead markets for clean materials and sustainable products in the CWP 2026 competitiveness section.",
    "docId": "cwp-2026",
    "locator": "section 2, Commission p. 3",
    "confidence": "verified"
  },
  {
    "id": "cwp26-clean-industrial-deal-procurement",
    "dg": "GROW",
    "quote": "continue to speed up the implementation and investment under the Clean Industrial Deal. We will put forward proposals on public procurement to support this work",
    "context": "Links the GROW-led Public Procurement Act to implementation of the Clean Industrial Deal.",
    "docId": "cwp-2026",
    "locator": "section 2, Commission p. 3",
    "confidence": "verified"
  },
  {
    "id": "ml-climate-objectives-2030-2050",
    "dg": "GROW",
    "quote": "I expect you to all contribute to achieving our agreed climate objectives, notably those set for 2030 and the climate neutrality goal for 2050.",
    "context": "First climate mention in the mission letter, in the general expectations addressed to every Member of the College.",
    "docId": "sejourne-mission-letter-2024",
    "locator": "p. 2, New Commission, new approach",
    "confidence": "verified"
  },
  {
    "id": "ml-goals-depend-on-productivity",
    "dg": "GROW",
    "quote": "Europe’s goals – from security to social fairness, decarbonisation to digital, tech sovereignty to leader on the world stage – all depend on starting a new era of productivity, innovation and competitiveness.",
    "context": "Opening of the portfolio-specific mission; decarbonisation is listed among several goals presented as dependent on competitiveness.",
    "docId": "sejourne-mission-letter-2024",
    "locator": "p. 5, Your mission, Europe’s prosperity and industrial strategy",
    "confidence": "verified"
  },
  {
    "id": "ml-cbam-implementation",
    "dg": "GROW",
    "quote": "You will help guide the work on the reform of our customs systems and on the implementation of the Carbon Border Adjustment Mechanism.",
    "context": "CBAM is named in the trade and economic security paragraph of the mission, as an implementation task.",
    "docId": "sejourne-mission-letter-2024",
    "locator": "p. 6, Your mission, Europe’s prosperity and industrial strategy",
    "confidence": "verified"
  },
  {
    "id": "mp25-cid-growth-driver",
    "dg": "GROW",
    "quote": "The Clean Industrial Deal of 26 February 2025 aims to transform decarbonisation into a growth driver for EU industries.",
    "context": "First substantive climate mention in the 2025 management plan, opening the first new policy initiative under Specific Objective 1.1.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 7, Part 2, Specific objective 1.1, Clean Industrial Deal",
    "confidence": "verified"
  },
  {
    "id": "mp25-idaa-low-carbon-lead-markets",
    "dg": "GROW",
    "quote": "The Act will propose measures to speed up permitting procedures for industrial decarbonisation and access to energy, promote decarbonisation projects, and support the creation of lead markets for European low-carbon products.",
    "context": "Description of the Industrial Decarbonisation Accelerator Act, listed under regulatory simplification and burden reduction.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 8, Part 2, Specific objective 1.1, Industrial Decarbonisation Accelerator Act",
    "confidence": "verified"
  },
  {
    "id": "mp25-clean-energy-market-enforcement",
    "dg": "GROW",
    "quote": "supporting the transition to an open and competitive clean energy market",
    "context": "Fifth of five Single Market enforcement priorities for 2025 and the coming years.",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 13, Part 2, Specific objective 1.3, Major implementation activities and enforcement actions",
    "confidence": "verified"
  },
  {
    "id": "mp26-biotech-clean-digital",
    "dg": "GROW",
    "quote": "The EU Biotech Act II will reaffirm biotechnology as a cross-sectoral strategic technology, essential to Europe’s competitiveness, resilience, and clean and digital transitions.",
    "context": "First mention of the clean transition in the 2026 management plan, in the description of the Biotech Act II.",
    "docId": "grow-management-plan-2026",
    "locator": "p. 5, Part 2, Specific objective 1.1, European Biotech Act II",
    "confidence": "verified"
  },
  {
    "id": "mp26-asmcr-decarbonising-axis",
    "dg": "GROW",
    "quote": "the state of Europe’s competitiveness along the axes of the Competitiveness Compass - closing the innovation gap, decarbonising our economy, and reducing dependencies.",
    "context": "Scope of the 2026 Annual Single Market and Competitiveness Report; decarbonisation is one of three axes of competitiveness monitoring.",
    "docId": "grow-management-plan-2026",
    "locator": "p. 8, Part 2, Other major output, 2026 Annual Single Market and Competitiveness Report",
    "confidence": "verified"
  },
  {
    "id": "mp26-own-footprint-climate-neutrality",
    "dg": "GROW",
    "quote": "DG GROW remains committed to minimising its environmental and carbon footprint in support of climate neutrality by 2030.",
    "context": "Corporate (internal administration) section on the DG's own environmental management, not policy.",
    "docId": "grow-management-plan-2026",
    "locator": "p. 19, Part 3, E. Sound environmental management",
    "confidence": "verified"
  },
  {
    "id": "aar25-annex-nzia-clean-tech-goals",
    "dg": "GROW",
    "quote": "The Net Zero Industry Act identifies clear 2030 goals for European clean tech manufacturing, including benchmarks for battery production.",
    "context": "DG GROW's reply on implementation of a European Court of Auditors recommendation (Special Report 15/2023 on batteries) about targets consistent with climate neutrality.",
    "docId": "grow-aar-2025-annexes",
    "locator": "p. 87, Annex 8, ECA Special Report No 15/2023 follow-up",
    "confidence": "verified"
  },
  {
    "id": "aar25-in-brief-green-digital",
    "dg": "GROW",
    "quote": "The DG handles a wide-ranging portfolio, aiming at achieving the policy priorities of the Commission towards prosperity, the green and digital transition.",
    "context": "First climate-related mention in the 2025 annual activity report, in the 'DG GROW in brief' overview following the mission statement.",
    "docId": "grow-aar-2025",
    "locator": "p. 3, DG GROW in brief",
    "confidence": "verified"
  },
  {
    "id": "aar25-war-impact-decarbonisation",
    "dg": "GROW",
    "quote": "Russia’s protracted war of aggression against Ukraine fuelled geopolitical risks for EU supply chains and continued vulnerability of European energy security, thereby negatively impacting European competitiveness and decarbonisation.",
    "context": "Opening of the executive summary describing the 2025 operating environment; decarbonisation appears alongside competitiveness as something affected by energy-security risks.",
    "docId": "grow-aar-2025",
    "locator": "p. 5, Executive summary, A. Key results",
    "confidence": "verified"
  },
  {
    "id": "aar25-green-competitive-industry",
    "dg": "GROW",
    "quote": "In 2025, DG GROW advanced Europe’s green and competitive industry with the Clean Industrial Deal, alongside targeted action plans for steel and metals, chemicals and automotive sectors, addressing energy costs, decarbonisation, skills, and global trade challenges.",
    "context": "Executive summary of results under Specific Objective 1.1.",
    "docId": "grow-aar-2025",
    "locator": "p. 6, Executive summary, Specific objective 1.1",
    "confidence": "verified"
  },
  {
    "id": "aar25-automotive-net-zero-transition",
    "dg": "GROW",
    "quote": "It aims to strengthen the automotive sector during the net-zero transition ensuring competitiveness, innovation and resilience in the global market.",
    "context": "Description of the Industrial Action Plan for the European Automotive Sector adopted on 5 March 2025.",
    "docId": "grow-aar-2025",
    "locator": "p. 12, Section 1, Specific Objective 1.1, Main policy initiatives",
    "confidence": "verified"
  },
  {
    "id": "aar25-steel-strengthened-cbam",
    "dg": "GROW",
    "quote": "Its objectives include restoring competitiveness through energy affordability, carbon leakage prevention, trade and market safeguards, strengthened circularity, quality industrial jobs and skills development. Measures range from grid and energy system updates and strengthened CBAM to investments and demand-side levers.",
    "context": "Description of the European Steel and Metals Action Plan; carbon leakage prevention and a strengthened CBAM are listed among competitiveness measures.",
    "docId": "grow-aar-2025",
    "locator": "p. 13, Section 1, Specific Objective 1.1, Main policy initiatives",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-ctips-climate-transition",
    "dg": "TRADE",
    "quote": "A new plan for Europe’s sustainable prosperity and competitiveness: contributing to the Clean Industrial Deal, including new Clean Trade and Investment Partnerships (CTIPs) to help promote the climate transition, boost trade relations, secure supply of raw materials, clean energy and clean tech from across the world.",
    "context": "First substantive climate mention in the 2025 management plan: the DG’s contribution to the first Commission general objective is framed through the Clean Industrial Deal and CTIPs.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 4, Strategic outlook 2025–2029",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-clean-transition-context",
    "dg": "TRADE",
    "quote": "The EU faces a complex and fast-changing global landscape, characterised by geopolitical tensions, economic pressure, an urgent need for a clean transition and rapid technological developments.",
    "context": "Operating-context sentence opening Part 2 of the management plan, listing the clean transition alongside geopolitical and economic pressures.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 10, Part 2, Specific Objective 1.1",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-sustainability-pillar",
    "dg": "TRADE",
    "quote": "Sustainability: Trade is essential for a sustainable future. It ensures access to and diffusion of the clean technologies needed for decarbonisation, secures the inputs needed for the clean transition, and provides a platform to raise environmental and social standards.",
    "context": "Third of the three “core objectives” paragraphs (after competitiveness and security) explaining how trade policy serves sustainability.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 12, Part 2, Specific Objective 1.1, “Sustainability”",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-tsd-chapters",
    "dg": "TRADE",
    "quote": "In 2025, the Commission will continue to propose and negotiate trade and sustainable development chapters for EU trade and investment agreements in a number of ongoing or upcoming negotiations, reflecting the outcome of the Communication on the power of trade partnerships (10) ensuring that trade agreements foster sustainability.",
    "context": "How the management plan treats TSD chapters: continued proposal and negotiation in line with the 2022 TSD review. The plan does not name CBAM or the Paris Agreement anywhere (text search).",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 12, Part 2, Specific Objective 1.1",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-green-deal-fta-chapters",
    "dg": "TRADE",
    "quote": "With respect to European Green Deal initiatives and the Clean Industrial Deal, DG Trade will unlock trade and investment potential and promote the green transition worldwide by negotiating chapters in our FTAs on energy, raw materials and clean technologies.",
    "context": "Management plan commitment to negotiate energy, raw materials and clean-technology chapters in FTAs.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 13, Part 2, Specific Objective 1.1",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-monitoring-climate-standards",
    "dg": "TRADE",
    "quote": "Monitoring compliance with relevant international standards for labour rights and climate/environmental protection.",
    "context": "One of the 2025 enforcement focus bullets under market access (Specific Objective 1.2).",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 14, Part 2, Specific Objective 1.2",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-wto-trade-climate",
    "dg": "TRADE",
    "quote": "reinvigorating the WTO’s deliberative function by stimulating meaningful policy debates on key challenges for the global trading system, including gaps in the rulebook on state intervention in support of industrial sectors and on trade and climate/environment.",
    "context": "WTO reform aim for 2025 that pairs trade-and-climate debates with industrial-subsidy rule gaps.",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 17, Part 2, Specific Objective 1.5",
    "confidence": "verified"
  },
  {
    "id": "trade-mp-emas-climate-neutrality",
    "dg": "TRADE",
    "quote": "Objective: Reaching climate neutrality by 2030 and a reduced environmental footprint for the Commission.",
    "context": "Internal administrative objective in the “Sound environmental management” performance table (the DG’s own operations, not trade policy).",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 48, Annex 3, E. Sound environmental management",
    "confidence": "verified"
  },
  {
    "id": "trade-ml-climate-objectives-college",
    "dg": "TRADE",
    "quote": "I expect you to all contribute to achieving our agreed climate objectives, notably those set for 2030 and the climate neutrality goal for 2050.",
    "context": "First substantive climate mention in the mission letter; a College-wide expectation addressed to every Commissioner.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 2, “New Commission, new approach”",
    "confidence": "verified"
  },
  {
    "id": "trade-ml-enforcement-climate",
    "dg": "TRADE",
    "quote": "You will closely monitor the full enforcement of our trade agreements on market access and rules, notably on climate, environmental and labour standards.",
    "context": "The only climate reference within the trade-specific tasks of the mission letter.",
    "docId": "sefcovic-mission-letter-2024",
    "locator": "PDF p. 5, “Your mission – Trade, customs and economic security”, bullet 4",
    "confidence": "verified"
  },
  {
    "id": "trade-tpr-defining-objective",
    "dg": "TRADE",
    "quote": "Third, the acceleration of climate … change, together with biodiversity loss … recognition of the green transition as the … defining objective of our time.",
    "context": "First substantive climate mention in the 2021 Trade Policy Review: the third of four global shifts framing the strategy (text laid out beside a chart).",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 3, section 1",
    "confidence": "verified"
  },
  {
    "id": "trade-tpr-top-priority",
    "dg": "TRADE",
    "quote": "As reflected in the European Green Deal, combatting climate change and environmental degradation is the EU’s top priority. All EU policies need to contribute but progress will depend on global partners, on large emitters and polluters, being ready to increase their level of ambition. Trade policy will have an important supporting role.",
    "context": "Opening of the TPR area “Support the green transition and promote responsible and sustainable value chains”.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 13, section 3.2.2",
    "confidence": "verified"
  },
  {
    "id": "trade-tpr-paris-essential-element",
    "dg": "TRADE",
    "quote": "The EU will propose that the respect of the Paris Agreement be considered an essential element in future trade and investment agreements.",
    "context": "TPR commitment on the Paris Agreement as an essential element of future agreements, repeated as headline action 4.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 13, section 3.2.2",
    "confidence": "verified"
  },
  {
    "id": "trade-tpr-cbam",
    "dg": "TRADE",
    "quote": "The Commission is working on a proposal for a CBAM in order to avoid the effectiveness of its own climate policies being undermined by carbon leakage.",
    "context": "TPR cites CBAM as a “case-in-point” of autonomous measures that keep trade coherent with EU objectives.",
    "docId": "trade-policy-review-2021",
    "locator": "PDF p. 14, section 3.2.2",
    "confidence": "verified"
  },
  {
    "id": "trade-tsd-sanctions-paris",
    "dg": "TRADE",
    "quote": "The Commission now proposes the possibility of trade sanctions as a matter of last resort, in instances of serious violations of core TSD commitments, namely the ILO fundamental principles and rights at work, and of the Paris Agreement on Climate Change.",
    "context": "The 2022 TSD review (referenced in the 2025 management plan as the basis for TSD chapters) introduces sanctions as a last resort for serious Paris Agreement breaches.",
    "docId": "tsd-review-2022",
    "locator": "PDF p. 12, section 3.6",
    "confidence": "verified"
  }
];

export const DG_KPIS: DgKpi[] = [
  {
    "id": "kpi-1-1-1-ease-of-regulatory-compliance",
    "dg": "GROW",
    "name": "Ease of regulatory compliance (KPI, SO 1.1)",
    "target": "Baseline 3.87 (EU27, 2023); interim milestone 2027: Increase; target 2029: Increase",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 23, Annex 1, Result indicator 1.1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "kpi-1-2-1-investeu-investment-mobilised",
    "dg": "GROW",
    "name": "Amount of private and public investment mobilised through InvestEU guarantee (KPI, SO 1.2)",
    "target": "EUR 372 billion of investments mobilised based on approvals (2022-2028 cumulative); baseline EUR 283.4 billion (2022-2024)",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 23, Annex 1, Result indicator 1.2.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "kpi-1-3-1-intra-eu-services-trade",
    "dg": "GROW",
    "name": "Intra-EU trade in services / EU GDP (KPI, SO 1.3)",
    "target": "Baseline 7.6% (2023); interim 2027: Increase; target 2029: Increase",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 24, Annex 1, Result indicator 1.3.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "ri-1-3-2-intra-eu-goods-trade",
    "dg": "GROW",
    "name": "Intra-EU trade in goods / EU GDP (result indicator, SO 1.3)",
    "target": "Baseline 23.8% (2023); interim 2027: Increase; target 2029: Increase",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 24, Annex 1, Result indicator 1.3.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "kpi-2-1-1-single-market-resilience-exvi",
    "dg": "GROW",
    "name": "Single Market resilience – External Vulnerability Index (EXVI) for Clean Industrial Deal products (KPI, SO 2.1)",
    "target": "Baseline 0.2 (2023); interim 2027: Decrease; target 2029: Decrease (explanation: reduce external vulnerabilities further than 0.19)",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 24, Annex 1, Result indicator 2.1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "kpi-6-1-1-extra-eu-goods-exports",
    "dg": "GROW",
    "name": "Extra-EU exports in goods / world imports (KPI, SO 6.1)",
    "target": "Baseline 15.0% (2023); interim 2027: Increase; target 2029: Increase",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 25, Annex 1, Result indicator 6.1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "ri-6-1-2-extra-eu-services-exports",
    "dg": "GROW",
    "name": "Extra-EU exports in services / world imports (result indicator, SO 6.1)",
    "target": "Baseline 25.4% (2023); interim 2027: Increase; target 2029: Increase",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 25, Annex 1, Result indicator 6.1.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "ri-7-1-competitiveness-fund-tbc",
    "dg": "GROW",
    "name": "Specific Objective 7.1 indicator (future Competitiveness Fund)",
    "target": "Tbc once next MFF is adopted",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 25, Annex 1, Specific Objective 7.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "out-2025-idaa-adoption",
    "dg": "GROW",
    "name": "Output indicator: Industrial Decarbonisation Accelerator Act – Commission adoption",
    "target": "Q4 2025",
    "docId": "grow-management-plan-2025-strategic-outlook",
    "locator": "p. 26, Annex 2, Specific Objective 1.1 performance table",
    "climateRelated": true,
    "confidence": "verified"
  },
  {
    "id": "out-2026-circular-economy-act-adoption",
    "dg": "GROW",
    "name": "Output indicator: Circular Economy Act (with ENV) – Commission adoption",
    "target": "Q3 2026",
    "docId": "grow-management-plan-2026",
    "locator": "p. 21, Annex 1, Specific Objective 1.1 performance table",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "out-2026-clean-industrial-deal-implementation",
    "dg": "GROW",
    "name": "Output indicator: Clean Industrial Deal – Implementation",
    "target": "2026",
    "docId": "grow-management-plan-2026",
    "locator": "p. 22, Annex 1, Specific Objective 1.1, Major implementation activities",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "corp-travel-emissions-reduction",
    "dg": "GROW",
    "name": "Sound environmental management – Indicator 1: % reductions in emissions from staff professional travel",
    "target": "50% reduction by 2030 against a 2019 baseline of 1427 tCO2",
    "docId": "grow-aar-2025-annexes",
    "locator": "p. 101, Annex 10, Sound environmental management",
    "climateRelated": true,
    "confidence": "verified"
  },
  {
    "id": "corp-staff-awareness-co2",
    "dg": "GROW",
    "name": "Staff awareness actions – number of staff awareness actions in line with EMAS/greening corporate campaigns",
    "target": "Reduce CO2 emissions compared to the baseline of 650 t CO2 in 2019",
    "docId": "grow-management-plan-2026",
    "locator": "p. 34, Annex 2, E. Sound environmental management",
    "climateRelated": true,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-111-negotiations-agreements",
    "dg": "TRADE",
    "name": "Result indicator 1.1.1 (6.1.1): Number of on-going EU trade and investment negotiations, number of applied EU trade and investment agreements and other types of agreements",
    "target": "Baseline (2024) 76 applied trade agreements; interim milestone (2027): addition of Mercosur, Mexico, India, Indonesia, Thailand, Philippines and others; target (2029): further addition of new trade agreements if the conditions are right (Australia, GCC, Malaysia, Uzbekistan); other agreements milestone 2027 includes South Africa (CTIPs)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 26, Annex 1, Specific Objective 1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-kpi-112-trade-coverage",
    "dg": "TRADE",
    "name": "Result indicator 1.1.2 (6.1.2): Percentage of trade covered by applied bi-lateral and regional agreements (key performance indicator)",
    "target": "Goods total: 46.1% baseline (2024) → 53.6% (2027) → 57.7% (2029); services total: 48.2% baseline (2023) → 54.6% (2027) → 57.8% (2029)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 27, Annex 1, Specific Objective 1.1 (designated KPI)",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-113-eu-share-partner-imports",
    "dg": "TRADE",
    "name": "Result indicator 1.1.3 (6.1.3): EU share in imports of partner countries with which the EU has a preferential trade agreement in force",
    "target": "Baseline 22% (trade in goods 2023); maintain EU share (2027 and 2029)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 28, Annex 1, Specific Objective 1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-114-eu-world-share",
    "dg": "TRADE",
    "name": "Result indicator 1.1.4 (6.1.4): Share of EU in world trade in goods and services as well as investment",
    "target": "Goods total 13.2% (2024), services total 22.8% (2023), FDI stocks inward 25.4% / outward 32.7% (2023); target: maintain (2027, 2029)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 28, Annex 1, Specific Objective 1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-115-trade-openness",
    "dg": "TRADE",
    "name": "Result indicator 1.1.5 (6.1.5): EU trade openness",
    "target": "Baseline 44.2% (2023), 43.3% (2024); 2027 > baseline; 2029 > interim milestone",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 29, Annex 1, Specific Objective 1.1",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-121-liberalised-imports",
    "dg": "TRADE",
    "name": "Result indicator 1.2.1 (6.2.1): Percentage of fully liberalised imports from the world (MFN duty-free and preferential duty-free) - Merchandise EU imports extra EU",
    "target": "Baseline 74% (2023); 2027 > baseline; 2029 > interim milestone",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 29, Annex 1, Specific Objective 1.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-122-trading-smes",
    "dg": "TRADE",
    "name": "Result indicator 1.2.2 (6.2.2): Number of EU's exporting and importing SMEs",
    "target": "Baseline 2023: 1,157,392 importing and 681,958 exporting SMEs; maintain (2027, 2029)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 30, Annex 1, Specific Objective 1.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-kpi-123-preference-utilisation",
    "dg": "TRADE",
    "name": "Result indicator 1.2.3 (6.2.3): Preference utilisation rates of EU preferential trade arrangements for the EU and partners' side (key performance indicator)",
    "target": "Maintain or increase rates (2027, 2029); baselines per FTA, e.g. EU importers UK 83.2% and Canada 60.1% (2024)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 30, Annex 1, Specific Objective 1.2 (designated KPI)",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-124-jobs-exports",
    "dg": "TRADE",
    "name": "Result indicator 1.2.4 (6.2.4): Jobs and EU exports",
    "target": "Baseline 31.2 million jobs (2022); 2027 > baseline; 2029 > interim milestone",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 31, Annex 1, Specific Objective 1.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-ri-125-consumer-benefits",
    "dg": "TRADE",
    "name": "Result indicator 1.2.5 (6.2.5): Consumer benefits from trade",
    "target": "Baseline €436.8 billion (2023), €454.6 billion (2024); 2027 > baseline; 2029 > interim milestone",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 31, Annex 1, Specific Objective 1.2",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-kpi-131-dual-use-evaluation",
    "dg": "TRADE",
    "name": "Result indicator 1.3.1: Perform an evaluation of the functioning of the Dual-Use Export Control Regulation (key performance indicator)",
    "target": "Start evaluation (2026); stakeholder consultation (2027); conclude evaluation and present Commission report on the review of the dual use Regulation (2028)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 32, Annex 1, Specific Objective 1.3 (designated KPI)",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-kpi-141-tdi-jobs",
    "dg": "TRADE",
    "name": "Result indicator 1.4.1: Number of jobs in sectors covered by the trade defence measures (key performance indicator)",
    "target": "Baseline: more than 625.000 jobs covered at end-2024; 2027 and 2029: employment comparison shows a status quo or an increase",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 32, Annex 1, Specific Objective 1.4 (designated KPI)",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-kpi-151-wto-reform",
    "dg": "TRADE",
    "name": "Result indicator 1.5.1 (6.5.1): Comprehensive reform of the World Trade Organization (key performance indicator)",
    "target": "Interim milestone (2026): progress at MC14 on WTO reform; target (2028): Ministerial decisions delivering more effective governance and updated rules on industrial policy",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 33, Annex 1, Specific Objective 1.5 (designated KPI)",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-out-tsd-civil-society-dialogues",
    "dg": "TRADE",
    "name": "Structured dialogues with stakeholders on Trade and Sustainable Development (TSD) issues – Civil Society Dialogues where Trade and Sustainable Development issues are discussed (2025 output indicator)",
    "target": "12 (2025)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 38, Annex 2, Specific Objective 1.2, other major outputs",
    "climateRelated": false,
    "confidence": "verified"
  },
  {
    "id": "trade-out-emas-travel-emissions",
    "dg": "TRADE",
    "name": "Awareness raising actions on the need to reduce DG Trade’s emissions in professional travel – Number of events (2025 output indicator)",
    "target": "2 (2025)",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 48, Annex 3, E. Sound environmental management",
    "climateRelated": true,
    "confidence": "verified"
  },
  {
    "id": "trade-out-gpp-green-provisions",
    "dg": "TRADE",
    "name": "Gradual introduction of GPP criteria in contracts – % of contracts with \"green\" provisions (2025 output indicator)",
    "target": "Increase, in comparison to previous year, in the % of contracts with \"green\" provisions",
    "docId": "trade-management-plan-2025",
    "locator": "PDF p. 49, Annex 3, E. Sound environmental management",
    "climateRelated": false,
    "confidence": "verified"
  }
];

export const WP_ITEMS: WorkProgrammeItem[] = [
  {
    "id": "cwp26-public-procurement-act",
    "title": "Public Procurement Act (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q2 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 2 (Competitiveness), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 15492 'Revision of EU rules on public procurement' (Ares(2025)9170767) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/15492.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-critical-raw-materials-centre",
    "title": "Critical Raw Materials Centre (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q2 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 2 (Competitiveness), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14832 'EU Critical Raw Materials Centre' (Ares(2025)6918424) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14832.",
    "confidence": "verified"
  },
  {
    "id": "cwp26-european-biotech-act-ii",
    "title": "European Biotech Act II (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 3 (Research and Innovation), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 17394 'Biotech Act II' (Ares(2026)2749751) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/17394. Note: the first Biotech Act (initiative 14627) was led by DG SANTE.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-european-product-act-nlf",
    "title": "European Product Act: update of the new legislative framework of product rules (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 5 (Single Market), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14715 'Revision of the 'New Legislative Framework'' (Ares(2025)4410242) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14715.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-european-product-act-market-surveillance",
    "title": "European Product Act: update of rules on the market surveillance and compliance of products (legislative, Articles 33 and 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 5 (Single Market), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14807 'Revision of Regulation (EU) 2019/1020 on market surveillance and compliance of products' (Ares(2025)6196638) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14807.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-european-product-act-standardisation",
    "title": "European Product Act: update of rules on standardisation (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 5 (Single Market), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14511 'Revision of the Standardisation Regulation' (Ares(2025)576265) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14511.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-eu-delivery-act",
    "title": "EU Delivery Act - update of rules on postal services (legislative, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 6 (Single Market), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14821 'EU Delivery Act' (Ares(2025)6483864) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14821.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-construction-services-act",
    "title": "Construction Services Act (legislative, Articles 114, 153, 191-193, and 194 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q4 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 21 (Affordability / Housing), annex p. 4",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 15072 'Construction services Act' (Ares(2025)8223814) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/15072. The legal bases include the environment (191-193) and energy (194) Treaty articles, but the literal climate test on the title and bracket text is negative.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-28th-regime",
    "title": "28th Regime for Innovative Companies (legislative, Articles 50 and 114 TFEU)",
    "leadDg": "other",
    "quarter": "Q1 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 1 (Competitiveness and Innovation), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14674 '28th regime - a single harmonized set of rules for innovative companies throughout the EU' (Ares(2025)3673719) lists lead DG JUST: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14674. Start-up/company-law item in the competitiveness cluster; lead DG is JUST, not GROW.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-advanced-materials-act",
    "title": "Advanced Materials Act (legislative, Articles 114 and 173 TFEU)",
    "leadDg": "other",
    "quarter": "Q4 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 2 (Competitiveness), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14952 'Advanced Materials Act' (Ares(2025)7959149) lists lead DG RTD: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14952. Industrial-policy legal basis (Article 173 TFEU) and listed under 'Competitiveness', but lead DG is RTD.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-cloud-ai-and-chips-act",
    "title": "Cloud and AI Development Act (legislative, Article 114 TFEU) and Chips Act (legislative, Articles 114 and 173 TFEU)",
    "leadDg": "other",
    "quarter": "Q1 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 2 (Competitiveness), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14628 'Cloud and AI Development Act' (Ares(2025)2876603) lists lead DG CNECT: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14628; and initiative 14842 'Evaluation and Revision of the Chips Act (\"Chips Act 2.0\")', Ares(2025)7291209, lists DG CNECT: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14842. Not GROW.",
    "confidence": "verified"
  },
  {
    "id": "cwp26-circular-economy-act",
    "title": "Circular Economy Act (legislative, Article 114 TFEU)",
    "leadDg": "other",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 4 (Circular economy), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14812 'Circular Economy Act' (Ares(2025)6248916) lists lead DG ENV: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14812. The communication links it to lead markets and the Clean Industrial Deal (GROW territory), but the lead DG is ENV.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-omnibus-energy-product-legislation",
    "title": "Omnibus to simplify energy product legislation (legislative, Articles 192 and 194 TFEU)",
    "leadDg": "other",
    "quarter": "Q2 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 8 (Energy), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 16872 'Omnibus simplification of energy-efficient product legislation' (Ares(2026)1535676) lists lead DG ENER: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/16872. Product legislation overlaps GROW's single-market remit; lead DG is ENER.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-sustainable-tourism-strategy",
    "title": "European strategy on sustainable tourism (non-legislative)",
    "leadDg": "other",
    "quarter": "Q2 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 10 (Tourism), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14739 'EU tourism strategy' (Ares(2025)4927009) lists lead DG MOVE: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14739. Tourism was historically a DG GROW file; the matching Have your say entry (whose summary refers to promoting sustainable tourism) lists DG MOVE. The match between the annex title and this entry is by subject, so treat as probable rather than certain.",
    "confidence": "verified"
  },
  {
    "id": "cwp26-simplifying-defence-procurement",
    "title": "Simplifying defence and sensitive security procurement (legislative, Article 114 TFEU)",
    "leadDg": "other",
    "quarter": "Q3 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 15 (Defence), annex p. 3",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 15753 'Simplifying defence and sensitive security procurement' (Ares(2025)9801843) lists lead DG DEFIS: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/15753. Procurement/defence-industry item adjacent to GROW's remit; lead DG is DEFIS.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp26-defence-single-market-communication",
    "title": "Communication on the Defence Single Market: EU technological base fit for future (non-legislative)",
    "leadDg": "other",
    "quarter": "Q1 2026",
    "climateRelated": false,
    "docId": "cwp-2026-annexes",
    "locator": "Annex I, policy objective 17 (Defence), annex p. 3",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 16373 'Communication on the defence single market: EU technological base fit for future' (Ares(2026)215477) lists lead DG DEFIS: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/16373. Single-market item; lead DG is DEFIS.",
    "confidence": "verified"
  },
  {
    "id": "cwp25-industrial-decarbonisation-accelerator-act",
    "title": "Industrial Decarbonisation Accelerator Act (legislative, incl. impact assessment, Article 114 TFEU)",
    "leadDg": "GROW",
    "quarter": "Q4 2025",
    "climateRelated": true,
    "docId": "cwp-2025-annexes",
    "locator": "CWP 2025 Annex I, policy objective 10 (Competitiveness and Decarbonisation), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14505 'Industrial Decarbonisation Accelerator Act' (Ares(2025)428577) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14505",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp25-omnibus-small-mid-caps",
    "title": "Third Omnibus package, including on small mid-caps and removal of paper requirements (legislative)",
    "leadDg": "GROW",
    "quarter": "Q2 2025",
    "climateRelated": false,
    "docId": "cwp-2025-annexes",
    "locator": "CWP 2025 Annex I, policy objective 5 (Simplification), annex p. 1",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14700 'Burden reduction and simplification for competitiveness of small mid-cap enterprises - Omnibus' (COM(2025)501) lists lead DG GROW: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14700 (and 14701, COM(2025)502). The CWP calls it the 'Third Omnibus package'; the adopted proposals COM(2025)501/502 are the small mid-cap omnibus. Identification by subject and date.",
    "simplification": true,
    "confidence": "verified"
  },
  {
    "id": "cwp25-start-up-scale-up-strategy",
    "title": "EU Start-up and Scale-up Strategy (non-legislative)",
    "leadDg": "other",
    "quarter": "Q2 2025",
    "climateRelated": false,
    "docId": "cwp-2025-annexes",
    "locator": "CWP 2025 Annex I, policy objective 11 (Competitiveness and Decarbonisation), annex p. 2",
    "basisForLeadDg": "Have your say (Better Regulation portal) initiative 14530 'EU Start-up and Scale-up Strategy' (Ares(2025)1145715) lists lead DG RTD: https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/14530. Listed under 'Competitiveness and Decarbonisation', but lead DG is RTD.",
    "confidence": "verified"
  }
];
