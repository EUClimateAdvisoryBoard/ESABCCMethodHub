/**
 * EU Competitiveness Dashboard v2 — where competitiveness problems meet
 * climate policy, and the common solutions (beta module M · 56).
 *
 * PROVENANCE (read before citing anything)
 * ----------------------------------------
 * AI-compiled 2026-12-02 by four research agents under the workspace's data
 * rules (no invented numbers or quotes; verbatim quotes of at most about 60
 * words; a compile-time confidence flag on every evidence item):
 *   r2-clash-pricing      EU ETS1 free allocation and electricity pass-through,
 *                         CBAM (export leakage, downstream, omnibus), ETS2,
 *                         the ETD recast, indirect-cost compensation, CISAF,
 *                         the Innovation Fund and the Industrial
 *                         Decarbonisation Bank, the 2026 ETS review, and the
 *                         ex-post firm evidence;
 *   r2-clash-industry     car CO2 standards (2035, 2025–27 flexibility,
 *                         Chinese BEVs, oil imports), NZIA resilience criteria,
 *                         solar on Chinese modules, CRMA, Omnibus I
 *                         (CSRD/CSDDD/Taxonomy), EPBD and heat pumps, wind,
 *                         permitting, and the renewables import bill;
 *   r2-solutions-pricing  common solutions for the pricing and energy block;
 *   r2-solutions-industry common solutions for the industry and clean-tech block.
 *
 * The clash agents were told to steel-man both sides (rule 9): every clash
 * carries counter-evidence where any was found, and alignments, where
 * climate policy helps competitiveness, are recorded alongside tensions.
 * `kind` is the reading the cited evidence supports. It is not an ESABCC
 * judgement.
 *
 * Solutions: the `recommendation` text is AI-DRAFTED. It is not an ESABCC
 * recommendation and not a Board position. `proposedBy` records who in the
 * literature already argues for each option, with sources, and
 * `esabccRecIds` points to earlier ESABCC advice in the Recommendations
 * registry (src/data/esabcc-recommendations.ts) that the option builds on.
 *
 * Known caveats recorded by the agents:
 *   - The ESABCC website was unreachable (connection reset, HTTP 503), so
 *     ESABCC advice is cited from the in-repo registry and flagged
 *     `secondary`.
 *   - Several legal acts are cited from the original or amending OJ texts,
 *     not EUR-Lex consolidated versions. The latest consolidated ETS Directive
 *     in Cellar (01.03.2024) pre-dates the ETS2 postponement. Each source label
 *     says which version is cited.
 *   - The IEA and ICCT sites blocked automated fetches. Their figures appear
 *     only as quoted by Commission or JRC documents.
 *   - IEA ETP 2024 quotes in the industry solutions were read from a
 *     third-party mirror (developmentaid.org) because iea.org returned 403.
 *     They are downgraded from `verified` to `secondary` at merge.
 *   - Several industry solutions overlap the pending Industrial Accelerator
 *     Act proposal COM(2026) 100 (FDI value-added test, Union-origin rules,
 *     auction scope, single permitting). They are framed as "adopt, calibrate
 *     or condition", not as new ideas.
 *   - Industry-association and think-tank sources (ERT, Cefic, Bruegel, T&E,
 *     Agora …) are labelled as such.
 *
 * Merged by a session-scratchpad script that drops unresolvable
 * competitivenessRefs, clash ids and ESABCC recommendation ids, and logs
 * every drop. Cross-reference integrity is re-checked at render time
 * (integrityErrorsV2). A separate fact-check pass is required before reliance.
 *
 * AI-compiled — pending Secretariat verification.
 */

import type { Clash, Solution } from './model';

export const COMPILED_V2 = '2026-12-02';

export const CLASHES: Clash[] = [
  {
    "id": "car-co2-2035-target-vs-auto-competitiveness",
    "policy": {
      "name": "CO2 emission standards for new cars and vans: 2035 100 % target and the December 2025 proposal to lower it to 90 %",
      "ref": "Regulation (EU) 2019/631 as amended by Regulation (EU) 2023/851, Art. 1; proposal COM(2025) 995 (pending)",
      "url": "https://publications.europa.eu/resource/celex/52025PC0995"
    },
    "kind": "mixed",
    "pillars": [
      "cleantech",
      "innovation",
      "trade",
      "skills"
    ],
    "competitivenessRefs": [
      "china-vehicle-chemical-import-acceleration",
      "sector-mix-middle-technology",
      "rd-automotive-share-of-rd",
      "eu-rd-strength-energy-health-defence",
      "product-specialisation-vehicles",
      "china-overcapacity-import-pressure"
    ],
    "mechanism": "The standards force the EU fleet, and therefore EU manufacturers’ R&D and capital spending, towards battery-electric vehicles, a segment in which Chinese producers hold a cost and battery advantage and in which roughly a third of a car’s value added sits in the battery. At the same time the standards create the predictable home market that the Commission itself regards as the precondition for regaining zero-emission leadership. The December 2025 proposal trades some of that certainty for short-term flexibility.",
    "evidence": [
      {
        "claim": "The Commission’s own impact assessment reports that EU manufacturers are losing share in China and that overcapacity threatens their ability to fund the transition.",
        "quote": "In China, the world’s biggest market, EU manufacturers are rapidly losing market shares, as well as facing overcapacity which is impacting their profitability and risks affecting their ability to keep investing in the transition.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 2 (problem definition), PDF p. 9 (printed p. 8)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment, citing the IEA, states that a small SUV is over 30 % cheaper to produce in China than in Germany or the US, for both powertrains.",
        "quote": "the International Energy Agency reports that producing a small SUV in China is over 30% cheaper than in other advanced economies such as Germany or the US, for both conventional and battery electric powertrains",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 10 (printed p. 9), footnote 22 cites the IEA"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment argues that an EU-wide end to combustion-engine sales could damage EU makers’ competitiveness in export markets where such vehicles remain on sale after 2035.",
        "quote": "If there is no market in the EU for technologies such as vehicles equipped with an internal combustion engine, this will hamper the development of those products for EU industry which in turn can damage its competitiveness on the markets where such technologies will continue to be sold after 2035.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 12 (printed p. 11)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Batteries account for 30–40 % of the value added of a typical electric car, which is where the EU has a cost gap.",
        "quote": "Batteries, which account for 30-40% of value-added of a typical electric passenger car, are a critical battleground for future employment and value creation.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.3, PDF p. 13"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi reports ECB simulations in which a Chinese EV subsidy path like the one in solar would cut EU EV production by 70 %.",
        "quote": "According to ECB simulations, if the Chinese EV industry were to follow a similar trajectory of subsidies to that applied in the solar PV industry, EU domestic production of EVs would decline by 70% and EU producers’ global market share would fall by 30 percentage points",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 43 (printed p. 41)"
        },
        "confidence": "verified"
      },
      {
        "claim": "ESABCC (2024) warned, citing the ECA, that the EU might lack sufficient domestic battery supply for 100 % ZEV sales in 2035 and would then rely on imports.",
        "quote": "As a result, the EU might not be able to supply sufficient batteries to achieve its objective of 100 % of new cars and vans sold being ZEVs as of 2035.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Transport chapter, PDF p. 120"
        },
        "confidence": "verified"
      },
      {
        "claim": "Automotive suppliers reported more than 54 000 announced job cuts in 2024 and 22 000 in the first half of 2025, as quoted by the impact assessment.",
        "quote": "EU vehicle part suppliers report that the sector announced more than 54 000 jobs to be cut in 2024, and 22 000 additional job cuts were announced in the first half of 2025",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 6.3.1.4, PDF p. 45 (printed p. 44); source is CLEPA (footnote 89)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The Commission states that the CO2 standards provide investment certainty for the whole value chain.",
        "quote": "These standards provide long-term certainty and predictability for investors along the value chain, while allowing sufficient lead time for a fair transition.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.2 (Emission standards), PDF p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission sees regaining zero-emission leadership, not delaying it, as the condition for commercial success.",
        "quote": "it is also critical that European OEMs, which are already strongly investing in zero-emission technologies, regain technology and product leadership in zero-emission vehicles.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.2, PDF p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "In the impact assessment’s own macro-modelling, weakening the standards lowers employment in EV equipment and batteries, so the jobs effect of the flexibility is not one-sided.",
        "quote": "The sharpest employment declines are observed in EV equipment, reflecting the substitution towards ICE vehicles, as well as in batteries, due to reduced demand from the EV transport equipment sector.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 6.3.1.4 and Table 7, PDF p. 45 (printed p. 44)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment attributes the job losses to several causes, not to the CO2 standards alone.",
        "quote": "Overall, these impacts on employment are triggered by different causes, including competitiveness problems, alongside structural production changes that include growing automation and digitalisation, and overcapacity.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 45 (printed p. 44)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment’s preferred option (COMBI_1) kept the 100 % 2035 target and was preferred because it gave more certainty to zero-emission investors. The adopted proposal instead lowers the target to 90 % with credit compensation; this gap between the preferred option and the proposal is worth flagging.",
        "quote": "COMBI_1 allows for a higher contribution of the LDV CO2 standards towards the climate targets set in the EU Climate Law and also provides more certainty and predictability for manufacturers and investors",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 8 (Preferred option), PDF p. 54 (printed p. 53)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The proposal’s 90 % target is conditional on compensation through low-carbon steel or renewable fuel credits.",
        "quote": "The fleet-wide emissions reduction target as from 2035 is reduced from 100% to 90%, provided that the remaining emissions are compensated by the use of low-carbon steel credits or sustainable renewable fuel credits",
        "source": {
          "label": "European Commission, Proposal amending Regulation (EU) 2019/631 as regards CO2 emission performance standards for cars and vans, COM(2025) 995 final",
          "url": "https://publications.europa.eu/resource/celex/52025PC0995",
          "date": "2025-12-16",
          "locator": "Recital (9), PDF p. 11"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Production-cost gap, small SUV, China vs other advanced economies (IEA figure quoted by the Commission)",
      "value": "over 30% cheaper in China",
      "source": {
        "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
        "url": "https://publications.europa.eu/resource/celex/52025SC1058",
        "date": "2025-12-16",
        "locator": "PDF p. 10 (printed p. 9)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "car-co2-2025-penalties-vs-investment-capacity",
    "policy": {
      "name": "2025 CO2 targets for cars and vans and the three-year (2025–2027) compliance flexibility",
      "ref": "Regulation (EU) 2019/631, Art. 4, as amended by Regulation (EU) 2025/1214",
      "url": "https://publications.europa.eu/resource/celex/32025R1214"
    },
    "kind": "tension",
    "pillars": [
      "cleantech",
      "investment",
      "innovation"
    ],
    "competitivenessRefs": [
      "eu-corporate-rd-falling-behind",
      "rd-automotive-share-of-rd",
      "china-vehicle-chemical-import-acceleration"
    ],
    "mechanism": "With battery-electric sales below the share needed to meet the 2025 target, manufacturers faced excess-emission premiums that the Commission judged would divert money from investment. The 2025/1214 amendment averaged compliance over 2025–2027 without changing the target level, which eases cash-flow pressure at the price of a slower near-term ZEV ramp-up.",
    "evidence": [
      {
        "claim": "In March 2025 the Commission identified a risk of significant penalties under the 2025 targets.",
        "quote": "there is still a risk that the 2025 passenger vehicles emission targets may result in significant penalties",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.2, PDF p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission framed the three-year averaging as protecting the industry’s capacity to invest.",
        "quote": "This will contribute to safeguarding industry’s capacity to invest, keeping the overall ambition of the 2025 targets.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.2, PDF p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment (citing ICCT) reports that most manufacturers were still not compliant over the first ten months of 2025.",
        "quote": "over this period most manufacturers are still not compliant with the standards (on average, manufacturers exceed their CO2 targets by 7%)",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 10 (printed p. 9), footnote 25 cites ICCT"
        },
        "confidence": "verified"
      },
      {
        "claim": "The BEV share was 16.4 % in January–October 2025, below what the 2025 targets require.",
        "quote": "Although the situation is improving in 2025 with a BEV market share of 16,4% in the first ten months of the year, this is still below what would be needed to reach the 2025 CO2 emission targets",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 10 (printed p. 9)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The adopted amendment is a one-off change to the compliance calculation and keeps the reduction targets.",
        "quote": "it is appropriate to urgently adopt an amendment that provides for a one-off flexibility for those three years in respect of calculating compliance with CO 2 emission performance standards, while maintaining the targets for reducing CO 2 emissions.",
        "source": {
          "label": "Regulation (EU) 2025/1214 amending Regulation (EU) 2019/631 (2025–2027 compliance flexibility), OJ text (amending act, not the consolidated 2019/631)",
          "url": "https://publications.europa.eu/resource/celex/32025R1214",
          "date": "2025-06-17",
          "locator": "Recital (2)"
        },
        "confidence": "verified"
      },
      {
        "claim": "BEV demand was already recovering in early 2025.",
        "quote": "While January 2025 figures showed a 15 percent share of sales for battery electric vehicles, compared to 10,9 percent in January 2024",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.2, PDF p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission links weak competitiveness to several structural causes, including overcapacity and automation, not only to the targets.",
        "quote": "Overall, these impacts on employment are triggered by different causes, including competitiveness problems, alongside structural production changes that include growing automation and digitalisation, and overcapacity.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "PDF p. 45 (printed p. 44)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Average exceedance of 2025 CO2 targets by manufacturers, January–October 2025 (ICCT, as quoted by the Commission)",
      "value": "7%",
      "source": {
        "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
        "url": "https://publications.europa.eu/resource/celex/52025SC1058",
        "date": "2025-12-16",
        "locator": "PDF p. 10 (printed p. 9)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ev-demand-pull-vs-chinese-bev-imports",
    "policy": {
      "name": "ZEV demand created by the car CO2 standards, in combination with the EU countervailing duty on Chinese BEVs",
      "ref": "Regulation (EU) 2019/631 as amended; Implementing Regulation (EU) 2024/2754",
      "url": "https://publications.europa.eu/resource/celex/32024R2754"
    },
    "kind": "tension",
    "pillars": [
      "trade",
      "cleantech",
      "dependencies"
    ],
    "competitivenessRefs": [
      "china-vehicle-chemical-import-acceleration",
      "china-overcapacity-import-pressure",
      "widening-china-deficit",
      "china-overcapacity-import-pressure-trade-position",
      "tdi-share-targeting-china"
    ],
    "mechanism": "A regulated shift to battery-electric cars creates demand that the lowest-cost supplier, China, is best placed to fill. Without an industrial and trade response, part of the new demand leaks to imports rather than to EU production. Closing the market raises the cost of the transition.",
    "evidence": [
      {
        "claim": "In the countervailing duty investigation, Chinese BEV imports rose from 3.9 % to 25.0 % of the EU BEV market between 2020 and the investigation period. The figure includes imports by EU-based groups from their own Chinese plants.",
        "quote": "imports from the country concerned and its market share increased significantly from 21 243 to 412 425 pieces and from 3,9 % to 25,0 % respectively between 2020 and the investigation period",
        "source": {
          "label": "Commission Implementing Regulation (EU) 2024/2754 imposing a definitive countervailing duty on imports of new battery electric vehicles from China",
          "url": "https://publications.europa.eu/resource/celex/32024R2754",
          "date": "2024-10-29",
          "locator": "Recital (940)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi judged that, on current policies, Chinese technology may be the cheapest route to some EU targets, including the 2035 car target.",
        "quote": "Based on current policies, Chinese technology may represent the lowest-cost route to achieving some of these targets.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 42 (printed p. 40)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission imposed countervailing duties and announced further trade defence along the battery supply chain.",
        "quote": "The Commission imposed countervailing duties against Chinese electric vehicle imports to address unfair trading practices",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 2.5 (Trade defence instruments), PDF p. 18"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Draghi warned that shutting out Chinese technology would slow the transition and raise costs.",
        "quote": "Emulating the US approach of systematically shutting out Chinese technology would likely set back the energy transition and therefore impose higher costs on the EU economy.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 43 (printed p. 41)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Part of the Chinese import volume consists of EU producers’ own imports from China, which the duty regulation addressed separately.",
        "quote": "some of the Union producers were importing BEVs from China",
        "source": {
          "label": "Commission Implementing Regulation (EU) 2024/2754 imposing a definitive countervailing duty on imports of new battery electric vehicles from China",
          "url": "https://publications.europa.eu/resource/celex/32024R2754",
          "date": "2024-10-29",
          "locator": "Recital (78)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission plans to tie public support for vehicles to resilience criteria, so the demand pull is meant to be paired with domestic-content measures rather than left to imports.",
        "quote": "Upcoming legislation such as the Industrial Accelerator Act will aim at maintaining the European production of key vehicle components of electric vehicles sold in the EU, by making public support benefitting the automotive industry conditional on resilience and sustainability criteria.",
        "source": {
          "label": "European Commission, Proposal amending Regulation (EU) 2019/631 as regards CO2 emission performance standards for cars and vans, COM(2025) 995 final",
          "url": "https://publications.europa.eu/resource/celex/52025PC0995",
          "date": "2025-12-16",
          "locator": "Explanatory memorandum, consistency with other policies, PDF p. 4"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Market share of Chinese BEV imports in the EU BEV market (countervailing duty investigation)",
      "value": "from 3,9 % (2020) to 25,0 % (investigation period)",
      "source": {
        "label": "Commission Implementing Regulation (EU) 2024/2754 imposing a definitive countervailing duty on imports of new battery electric vehicles from China",
        "url": "https://publications.europa.eu/resource/celex/32024R2754",
        "date": "2024-10-29",
        "locator": "Recital (940)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "road-transport-electrification-cuts-oil-import-bill",
    "policy": {
      "name": "CO2 emission standards for cars and vans (electrification of road transport)",
      "ref": "Regulation (EU) 2019/631 as amended by Regulation (EU) 2023/851",
      "url": "https://publications.europa.eu/resource/celex/52025SC1058"
    },
    "kind": "alignment",
    "pillars": [
      "energy",
      "dependencies",
      "trade"
    ],
    "competitivenessRefs": [
      "compass-energy-import-dependence",
      "asmcr-stagnant-electrification",
      "asmcr-electrification-rate"
    ],
    "mechanism": "Road transport uses most of the EU’s imported oil. Shifting cars to electricity replaces an imported, volatile fuel with power that can be generated domestically, which lowers the import bill and the exposure to price shocks that the Draghi report identifies as a competitiveness problem.",
    "evidence": [
      {
        "claim": "The EU imported on average EUR 290 billion of oil products a year in 2022–2024, mostly for road transport.",
        "quote": "The EU has imported on average EUR 290 billion of oil products per year in the period 2022-2024, most of which were used for road transport (86% of oil consumption in 2023)",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 1, PDF p. 4 (printed p. 3)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission states that decarbonising road transport improves strategic independence and energy security.",
        "quote": "The decarbonisation of road transport will also enhance the EU’s strategic independence and energy security.",
        "source": {
          "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
          "url": "https://publications.europa.eu/resource/celex/52025SC1058",
          "date": "2025-12-16",
          "locator": "Section 1, PDF p. 4 (printed p. 3)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The oil dependency risks being partly replaced by a dependency on imported batteries and raw materials.",
        "quote": "It faces global supply chain risks and dependencies on raw materials and battery imports, a still too large reliance on fossil fuels, fierce competition for talent, cost gaps in key inputs, and an increasingly volatile geopolitical context.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section 1, PDF p. 2"
        },
        "confidence": "verified"
      },
      {
        "claim": "ESABCC (2024) noted that a shortfall in EU battery supply would push the EU towards considerable imports.",
        "quote": "As a result, the EU might not be able to supply sufficient batteries to achieve its objective of 100 % of new cars and vans sold being ZEVs as of 2035.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Transport chapter, PDF p. 120"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi found that grid access for EV charging was not planned to match the binding vehicle rules, which limits how fast the benefit arrives.",
        "quote": "without an analogous obligation for energy providers to supply stable and powerful grid access of sufficient capacity.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3 (transport), PDF p. 50 (printed p. 48)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Average annual EU imports of oil products, 2022–2024",
      "value": "EUR 290 billion",
      "source": {
        "label": "European Commission, Impact assessment report accompanying the proposal amending Regulation (EU) 2019/631, SWD(2025) 1058 final, Part 1/2",
        "url": "https://publications.europa.eu/resource/celex/52025SC1058",
        "date": "2025-12-16",
        "locator": "PDF p. 4 (printed p. 3)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "nzia-resilience-criteria-vs-deployment-cost",
    "policy": {
      "name": "NZIA 40 % manufacturing benchmark and resilience criteria in renewable auctions and public procurement",
      "ref": "Regulation (EU) 2024/1735, Art. 5(1)(a), Art. 25(7)–(10) and Art. 26(1)–(9)",
      "url": "https://publications.europa.eu/resource/celex/32024R1735"
    },
    "kind": "tension",
    "pillars": [
      "cleantech",
      "dependencies",
      "energy"
    ],
    "competitivenessRefs": [
      "nzia-components-trail-benchmark",
      "asmcr-nzia-manufacturing-benchmark",
      "asmcr-cleantech-capacity-gap",
      "pv-modules-nzia-benchmark",
      "pv-cells-nzia-benchmark",
      "renewables-dependency-doubled",
      "pv-inverters-trackers-exceed-nzia"
    ],
    "mechanism": "Steering auctions and procurement towards non-Chinese supply builds EU manufacturing and reduces a strategic dependency, but EU-made equipment costs more, so the same budget buys less deployment. The NZIA itself anticipates the premium by letting Member States drop the criteria above 15 % (auctions) or 20 % (procurement) cost differences.",
    "evidence": [
      {
        "claim": "The NZIA sets a benchmark of 40 % of annual deployment needs to be manufactured in the EU.",
        "quote": "a benchmark of at least 40 % of the Union’s annual deployment needs for the corresponding technologies necessary to achieve the Union’s 2030 climate and energy targets",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 5(1)(a)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The NZIA treats cost differences above 15 % per auction as disproportionate, which shows that legislators expected a cost premium.",
        "quote": "Estimated cost differences above 15 % per auction, based on objective and verifiable data, may be presumed by Member States to be disproportionate.",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 26(5)"
        },
        "confidence": "verified"
      },
      {
        "claim": "For public procurement the threshold is 20 %.",
        "quote": "Estimated cost differences above 20 %, based on objective and transparent data, may be presumed by contracting authorities and contracting entities to be disproportionate.",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 25(10)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The JRC reports a study (SolarPower Europe, 2025) estimating a fully EU-made module at 25.5–30.8 EUR ct/Wp.",
        "quote": "For a fully scaled manufacturing facility (10GWp annually) a fully-EU PV module price is estimated at 25.5 EUR ct/Wp, whereas in the case of unscaled manufacturing facilities the price increases to 30.8 EUR ct/Wp.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.1, PDF p. 53"
        },
        "confidence": "verified"
      },
      {
        "claim": "The same study puts the minimum sustainable price for Chinese modules at 15.9 EUR ct/Wp, against a market price of 8.7 EUR ct/Wp.",
        "quote": "the study estimates the minimum sustainable price for a PV module manufactured in China and in South-East Asia at 15.9 EUR ct/Wp and 16.5 EUR ct/Wp, respectively, while the current market price is 8.7 EUR ct/Wp.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.1, PDF p. 53"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi gives a manufacturing-cost gap of 35–65 % for solar PV and 20–35 % for battery cells.",
        "quote": "solar PV manufacturing costs in China are around 35%-65% lower than in Europe and costs for manufacturing battery cells are 20%-35% lower",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 49 (printed p. 47)"
        },
        "confidence": "verified"
      },
      {
        "claim": "A study cited by the JRC finds that resilience criteria alone, whether pre-qualification or award criteria, do not make EU manufacturing viable.",
        "quote": "both resilience as pre-qualification and resilience as an award criteria does not accomplish a favourable situation for EU manufacturing (Dehghanimadvar et al., 2025)",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.1, PDF p. 53"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The auction criteria apply only to part of the volume, which caps the cost effect.",
        "quote": "Paragraphs 1 to 5 shall apply to at least 30 % of the volume auctioned per year per Member State or alternatively to at least 6 Gigawatt per year per Member State.",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 26(7)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission must review the effect of the criteria on deployment speed and cost from 2027.",
        "quote": "the deployment of energy from renewable sources, including their financial impact and their impact on the speed of deployment",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 26(8)(b)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The JRC, citing the IEA, frames local manufacturing as a balance between extra cost and benefits such as jobs and energy security, not as pure cost.",
        "quote": "Policy makers should consider striking a fine balance between the additional costs and benefits of local manufacturing, weighing key priorities such as job creation and energy security (IEA, 2024a).",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.1, PDF p. 53"
        },
        "confidence": "verified"
      },
      {
        "claim": "From the competitiveness side, Draghi argued the NZIA is too weak to create predictable EU demand, because it sets no local-content quotas.",
        "quote": "while the NZIA specifies EU manufacturing targets, they are not backed by explicit minimum quotas for local products and components",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 49 (printed p. 47)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Estimated price of a fully EU-made PV module vs minimum sustainable price of a Chinese module (SolarPower Europe study, reported by the JRC)",
      "value": "25.5–30.8 EUR ct/Wp (EU) vs 15.9 EUR ct/Wp (China); market price 8.7 EUR ct/Wp",
      "source": {
        "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
        "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
        "date": "2025",
        "locator": "Section 4.1.1, PDF p. 53"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "solar-deployment-on-chinese-modules",
    "policy": {
      "name": "Solar PV deployment under the RED III renewables target",
      "ref": "Directive (EU) 2018/2001 as amended by Directive (EU) 2023/2413 (42.5 % renewables target for 2030)",
      "url": "https://publications.europa.eu/resource/celex/32023L2413"
    },
    "kind": "mixed",
    "pillars": [
      "cleantech",
      "energy",
      "dependencies"
    ],
    "competitivenessRefs": [
      "pv-upstream-manufacturing-gap",
      "renewables-dependency-doubled",
      "asmcr-clean-energy-buildout",
      "pv-downstream-leadership",
      "asmcr-renewable-capacity-additions",
      "china-share-renewables-dependent-products"
    ],
    "mechanism": "Cheap Chinese modules make solar the cheapest new power source, which helps both the climate targets and electricity prices. The same low prices have pushed EU module and cell makers out of the market and deepened a supply dependency. The climate gain and the industrial loss come from the same price signal.",
    "evidence": [
      {
        "claim": "The JRC describes a direct conflict between cheap deployment and building an EU industry.",
        "quote": "on one hand, the low prices of modules made solar installations cheaper for end-users, contributing to a record year for installed capacity. On the other hand, this same price environment was destroying the very industry the EU was trying to build, highlighting a fundamental conflict between short-term deployment goals and long-term strategic independence.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.2, PDF p. 56"
        },
        "confidence": "verified"
      },
      {
        "claim": "Global utility-scale solar LCoE has fallen 87 % since 2010.",
        "quote": "Costs have plummeted, with the global utility-scale Levelised Cost of Electricity (LCoE) falling 87% since 2010 to just USD 43/MWh",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Abstract, PDF p. 5"
        },
        "confidence": "verified"
      },
      {
        "claim": "The JRC projects further falls in EU solar LCoE.",
        "quote": "Projections for the EU indicate that the LCoE will further decrease by 15% in 2030 and by 40% in 2050.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Executive summary, PDF p. 8"
        },
        "confidence": "verified"
      },
      {
        "claim": "China held 92 % of global cell production in 2024.",
        "quote": "As far as cells are concerned, China accounted for 92% in 2024 from 83% in 2020.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section on global market shares, PDF p. 51"
        },
        "confidence": "verified"
      },
      {
        "claim": "The JRC says the EU manufacturing base is struggling against low-cost Chinese imports.",
        "quote": "its manufacturing base is struggling to compete with low-cost Chinese imports, causing bankruptcies and risking technology sovereignty.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Abstract, PDF p. 5"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The EU PV module trade deficit fell by 44 % in 2024 to EUR 10.4 billion, as imports fell.",
        "quote": "In 2024, extra-EU imports fell by 43%, while exports dropped by 21% compared to 2023, reducing the trade deficit by 44% at EUR 10.4 billion.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4 (trade), PDF p. 56"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi confirms that upstream solar manufacturing capacity has already been lost, so cheap imports mainly affect a remaining segment rather than a large existing industry.",
        "quote": "In certain sectors, such as solar PV, the EU has already lost its manufacturing capacities, with production now dominated by China",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 48 (printed p. 46)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "EU extra-EU trade deficit in PV modules, 2024",
      "value": "EUR 10.4 billion",
      "source": {
        "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
        "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
        "date": "2025",
        "locator": "PDF p. 56"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "crma-supply-security-vs-clean-tech-deployment-speed",
    "policy": {
      "name": "Critical Raw Materials Act: benchmarks, strategic projects and permitting deadlines",
      "ref": "Regulation (EU) 2024/1252, Art. 5(1) benchmarks and Art. 11 permit-granting deadlines",
      "url": "https://publications.europa.eu/resource/celex/32024R1252"
    },
    "kind": "mixed",
    "pillars": [
      "dependencies",
      "cleantech",
      "regulation"
    ],
    "competitivenessRefs": [
      "crma-capacity-benchmarks-off-track",
      "crm-financing-permitting-bottlenecks",
      "single-country-concentration-above-65",
      "raw-material-export-restrictions",
      "rare-earth-magnet-magnesium-dependence",
      "crma-extraction-capacity",
      "strategic-projects-pipeline"
    ],
    "mechanism": "Clean-tech deployment raises demand for critical raw materials that are mostly mined and processed outside the EU. The CRMA aims to make that supply secure, which protects deployment from supply shocks. Domestic mining, however, is slow to permit and meets environmental and local resistance, so it cannot speed up deployment in the near term.",
    "evidence": [
      {
        "claim": "The ECA links rising raw-material demand directly to clean-tech deployment.",
        "quote": "All these technologies require critical raw materials such as lithium, nickel, cobalt, copper and rare earth elements; the consumption of these materials is therefore expected to increase dramatically.",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Paragraph 02"
        },
        "confidence": "verified"
      },
      {
        "claim": "Mining permits in the EU take between three months and three years, with outliers of four years.",
        "quote": "The time taken to obtain a mining permit varied between three months and three years. Some outliers in Finland and Portugal were found to last up to four years.",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Paragraph 70"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ECA expects many strategic projects to struggle to deliver supply by 2030.",
        "quote": "While strategic projects can benefit from faster permitting and more visibility, many projects will struggle to secure supply for the EU by 2030.",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Paragraph 06"
        },
        "confidence": "verified"
      },
      {
        "claim": "Member States cite environmental and social concerns as the main obstacle to more domestic extraction.",
        "quote": "almost half of the member states identified environmental and social considerations (such as pollution and the “not in my backyard” effect) as the primary obstacle to increasing domestic extraction",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Paragraph 71"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi gives electrolysers as an example of raw-material exposure.",
        "quote": "electrolyser production requires at least 40 raw materials and the EU currently produces just 1-5% of these domestically",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 48 (printed p. 46)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The CRMA sets binding maximum permit durations for strategic projects (27 months for extraction, 15 months for processing or recycling).",
        "quote": "For Strategic Projects in the Union, the permit-granting process shall not exceed:",
        "source": {
          "label": "Regulation (EU) 2024/1252 (Critical Raw Materials Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1252",
          "date": "2024-04-11",
          "locator": "Art. 11(1)(a)–(b)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The CRMA justifies itself by the risk that single-country dependency poses to competition and the internal market, which also protects clean-tech deployment.",
        "quote": "For some raw materials, the Union is almost fully dependent on a single country for its supply. Such dependencies create a high risk of supply disruptions that are likely to distort competition and fragment the internal market.",
        "source": {
          "label": "Regulation (EU) 2024/1252 (Critical Raw Materials Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1252",
          "date": "2024-04-11",
          "locator": "Recital (12)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Not all clean technologies are raw-material intensive; the JRC finds heat pumps need few critical raw materials.",
        "quote": "Heat pumps require limited critical raw materials and few components that cannot be manufactured in the EU.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Time to obtain a mining permit in the EU (2023 CRMA impact assessment, as reported by the ECA)",
      "value": "between three months and three years; outliers up to four years",
      "source": {
        "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition – Not a rock-solid policy",
        "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
        "date": "2026",
        "locator": "Paragraph 70"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "omnibus-sustainability-reporting-burden-vs-transition-finance-data",
    "policy": {
      "name": "CSRD, CSDDD and EU Taxonomy reporting as simplified by Omnibus I",
      "ref": "Directive (EU) 2022/2464 and Directive (EU) 2024/1760, as amended by Directive (EU) 2026/470; Regulation (EU) 2020/852 (Taxonomy)",
      "url": "https://publications.europa.eu/resource/celex/32026L0470"
    },
    "kind": "mixed",
    "pillars": [
      "regulation",
      "investment"
    ],
    "competitivenessRefs": [
      "asmcr-ease-regulatory-compliance",
      "asmcr-simplification-public-investment",
      "sme-resilient-growth-2025",
      "asmcr-weak-private-investment-vc"
    ],
    "mechanism": "Reporting and due-diligence duties are a compliance cost that the Draghi report named as a major burden, and Omnibus I cut the scope sharply. The same disclosures supply the emissions and Taxonomy data that banks, investors and supervisors use to price transition risk and to channel capital to green investment. Cutting them saves costs but leaves less data for transition finance.",
    "evidence": [
      {
        "claim": "The final Omnibus I directive cites the Draghi report’s finding that sustainability reporting is a major source of regulatory burden.",
        "quote": "The report entitled ‘The future of European competitiveness’ identified the sustainability reporting framework as ‘a major source of regulatory burden’",
        "source": {
          "label": "Directive (EU) 2026/470 (Omnibus I) amending Directives 2006/43/EC, 2013/34/EU, (EU) 2022/2464 and (EU) 2024/1760, OJ text",
          "url": "https://publications.europa.eu/resource/celex/32026L0470",
          "date": "2026-02-24",
          "locator": "Recital (7)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission estimated combined savings of EUR 4.4 billion a year from the CSRD scope change and the ESRS revision.",
        "quote": "Overall, the combined cost savings resulting from the proposed changes to the CSRD scope (including the exemptions this would bring for Taxonomy reporting), plus the modifications of the future ESRS, have been estimated to amount to EUR 4.4 billion per year.",
        "source": {
          "label": "European Commission, Staff working document accompanying the Omnibus I proposals, SWD(2025) 80 final",
          "url": "https://publications.europa.eu/resource/celex/52025SC0080",
          "date": "2025-02-26",
          "locator": "Section 3.1, PDF p. 31 (printed p. 30)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The proposal would remove about 80 % of undertakings from mandatory reporting.",
        "quote": "The number of undertakings subject to mandatory sustainability reporting requirements would be reduced by about 80%",
        "source": {
          "label": "European Commission, Omnibus I proposal amending the CSRD and CSDDD (content), COM(2025) 81 final",
          "url": "https://publications.europa.eu/resource/celex/52025PC0081",
          "date": "2025-02-26",
          "locator": "Explanatory memorandum, PDF p. 5 (printed p. 4)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The final directive limits CSRD reporting to undertakings with more than 1 000 employees and over EUR 450 million turnover.",
        "quote": "Undertakings which, on their balance sheet dates, exceed a net turnover of EUR 450 000 000 and an average number of 1 000 employees during the financial year shall include in their management report information necessary to understand the undertaking’s impacts on sustainability matters",
        "source": {
          "label": "Directive (EU) 2026/470 (Omnibus I) amending Directives 2006/43/EC, 2013/34/EU, (EU) 2022/2464 and (EU) 2024/1760, OJ text",
          "url": "https://publications.europa.eu/resource/celex/32026L0470",
          "date": "2026-02-24",
          "locator": "Art. 2 (replacing Art. 19a(1), first subparagraph, of Directive 2013/34/EU)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The CSDDD obligation to adopt a climate transition plan was repealed as disproportionate.",
        "quote": "The provisions of Directive (EU) 2024/1760 on the transition plan for climate change have been deemed to be disproportionate, particularly due to the administrative burden on companies and supervisory authorities, and could lead to legal uncertainty.",
        "source": {
          "label": "Directive (EU) 2026/470 (Omnibus I) amending Directives 2006/43/EC, 2013/34/EU, (EU) 2022/2464 and (EU) 2024/1760, OJ text",
          "url": "https://publications.europa.eu/resource/celex/32026L0470",
          "date": "2026-02-24",
          "locator": "Recital (47)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The ECB warned that the scope cut would shrink emissions coverage, which was only about 37 % of company CO2 emissions before the cut.",
        "quote": "For instance, the current scope of the CSRD is estimated to cover only around 37 % of CO2 emissions produced by undertakings in the Union (35). The proposed reduction in scope will further reduce that percentage considerably and may even result in certain significant emitters – including fossil fuel companies – falling outside the scope of the reporting obligation.",
        "source": {
          "label": "Opinion of the European Central Bank on proposals for amendments to corporate sustainability reporting and due diligence requirements (CON/2025/10), OJ C/2025/3667",
          "url": "https://publications.europa.eu/resource/celex/52025AB0010",
          "date": "2025-05-08",
          "locator": "Paragraph 3.1.4"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ECB argues that well-calibrated reporting supports competitiveness.",
        "quote": "Well-calibrated sustainability reporting requirements can support the Union’s priorities, including those set out in the Competitiveness Compass.",
        "source": {
          "label": "Opinion of the European Central Bank on proposals for amendments to corporate sustainability reporting and due diligence requirements (CON/2025/10), OJ C/2025/3667",
          "url": "https://publications.europa.eu/resource/celex/52025AB0010",
          "date": "2025-05-08",
          "locator": "Paragraph 1.3"
        },
        "confidence": "verified"
      },
      {
        "claim": "Taxonomy disclosures show EUR 250 billion of aligned capital expenditure in 2023, evidence that the Taxonomy is used to label transition investment.",
        "quote": "For the 2023 financial year, 2180 companies disclosed a total of EUR 1527 billion of capital expenditure, of which EUR 848 billion (56%) was Taxonomy eligible CapEx, and EUR 250 billion (16%) was Taxonomy aligned CapEx.",
        "source": {
          "label": "European Commission, Staff working document accompanying the Omnibus I proposals, SWD(2025) 80 final",
          "url": "https://publications.europa.eu/resource/celex/52025SC0080",
          "date": "2025-02-26",
          "locator": "Section 2 (Taxonomy), PDF p. 14 (printed p. 13)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Taxonomy-aligned CapEx grew by 34 % between 2022 and 2023.",
        "quote": "This represents a 34% increase of Taxonomy-aligned CapEx from financial year 2022 to 2023.",
        "source": {
          "label": "European Commission, Staff working document accompanying the Omnibus I proposals, SWD(2025) 80 final",
          "url": "https://publications.europa.eu/resource/celex/52025SC0080",
          "date": "2025-02-26",
          "locator": "PDF p. 14 (printed p. 13)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Estimated annual cost savings from the CSRD scope change plus ESRS revision (Commission estimate)",
      "value": "EUR 4.4 billion per year",
      "source": {
        "label": "European Commission, Staff working document accompanying the Omnibus I proposals, SWD(2025) 80 final",
        "url": "https://publications.europa.eu/resource/celex/52025SC0080",
        "date": "2025-02-26",
        "locator": "PDF p. 31 (printed p. 30)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "epbd-fossil-boiler-phase-out-lead-market-for-eu-heat-pumps",
    "policy": {
      "name": "EPBD fossil-boiler subsidy ban and boiler phase-out pathway (heat-pump demand)",
      "ref": "Directive (EU) 2024/1275, Art. 17(15) and Annex II, point (f)",
      "url": "https://publications.europa.eu/resource/celex/32024L1275"
    },
    "kind": "alignment",
    "pillars": [
      "cleantech",
      "energy",
      "skills"
    ],
    "competitivenessRefs": [
      "asmcr-stagnant-electrification",
      "asmcr-electrification-rate",
      "asmcr-green-skills-shortages",
      "compass-energy-import-dependence",
      "asmcr-green-invention-lead"
    ],
    "mechanism": "The EPBD steers building heating away from fossil boilers, which creates demand for heat pumps, a technology in which the EU has substantial manufacturing, jobs and few raw-material dependencies. Climate policy here builds a domestic lead market. The link only works if demand is stable and electricity is cheap relative to gas.",
    "evidence": [
      {
        "claim": "Since 1 January 2025 Member States may not subsidise stand-alone fossil boilers.",
        "quote": "From 1 January 2025, Member States shall not provide any financial incentives for the installation of stand-alone boilers powered by fossil fuels",
        "source": {
          "label": "Directive (EU) 2024/1275 on the energy performance of buildings (recast), OJ text",
          "url": "https://publications.europa.eu/resource/celex/32024L1275",
          "date": "2024-04-24",
          "locator": "Art. 17(15)"
        },
        "confidence": "verified"
      },
      {
        "claim": "National renovation plans must cover a pathway to a complete phase-out of fossil boilers by 2040.",
        "quote": "the phasing out of fossil fuels in heating and cooling with a view to a complete phasing out of fossil fuel boilers by 2040",
        "source": {
          "label": "Directive (EU) 2024/1275 on the energy performance of buildings (recast), OJ text",
          "url": "https://publications.europa.eu/resource/celex/32024L1275",
          "date": "2024-04-24",
          "locator": "Annex II, point (f)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The EU heat-pump sector supported 433 000 jobs in 2023.",
        "quote": "The EU's heat pump industry is a significant economic driver, supporting 433 000 direct and indirect jobs in 2023 a 120% increase since 2017.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary (Value chain), PDF p. 9"
        },
        "confidence": "verified"
      },
      {
        "claim": "The JRC finds the EU has the manufacturing capacity to meet its 2030 needs.",
        "quote": "Currently, the EU has the manufacturing capacity to accelerate progress towards the EU's 2030 climate and energy targets and the transition to climate neutrality, as defined in the Net-Zero Industry Act.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      },
      {
        "claim": "The heat-pump trade deficit narrowed to EUR 115 million in 2024.",
        "quote": "since 2022, the trend has started to shift, with the trade deficit decreasing to EUR 115 million in 2024.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      },
      {
        "claim": "ESABCC recommends a framework that keeps heat-pump uptake going.",
        "quote": "To maintain the current rate of heat pump uptake and, where relevant, shift to innovative district heating, EU policies should create a conducive framework including carbon pricing, energy taxation",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Recommendation B3, PDF p. 130"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Sales fell from 2.8 million units in 2022 to 2.0 million in 2024.",
        "quote": "Heat pump sales surged in 2022 due to the gas shortage triggered by Russia's invasion of Ukraine, with 2.8 million units sold. However, deployment slowed to 2.7 million units in 2023 and further declined to 2.0 million units in 2024.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 8"
        },
        "confidence": "verified"
      },
      {
        "claim": "Companies that expanded capacity were left with excess capacity.",
        "quote": "despite initial expectations of rapid growth, the market has experienced a decline in sales, leaving many companies coping with excess capacity and related financial burdens.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 8"
        },
        "confidence": "verified"
      },
      {
        "claim": "EU heat-pump production value fell by more than a third in 2024.",
        "quote": "In 2024, the EU production value for heat pumps declined by over one-third compared to 2023, falling to approximately EUR 3 billion",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Section 3 (production value, Figure 33), PDF p. 47"
        },
        "confidence": "verified"
      },
      {
        "claim": "Heat pumps are often uneconomic because gas is cheap relative to electricity, which links this alignment to the industrial electricity-price problem.",
        "quote": "their financial viability is often compromised by the low cost of gas, oil, or wood compared to electricity.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 8"
        },
        "confidence": "verified"
      },
      {
        "claim": "The EU has had a heat-pump trade deficit since 2020.",
        "quote": "The EU's extra-EU trade balance for heat pumps turned negative in 2020, with imports exceeding exports by EUR 40 million, and this deficit widened significantly in 2021 and 2022, reaching a record high of EUR 838 million in 2022.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025-11-27",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Direct and indirect jobs in the EU heat-pump sector, 2023",
      "value": "433 000",
      "source": {
        "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
        "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
        "date": "2025-11-27",
        "locator": "Executive summary, PDF p. 9"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "wind-deployment-lead-market-for-eu-turbine-makers",
    "policy": {
      "name": "Renewables target and wind deployment (RED III)",
      "ref": "Directive (EU) 2018/2001 as amended by Directive (EU) 2023/2413",
      "url": "https://publications.europa.eu/resource/celex/32023L2413"
    },
    "kind": "alignment",
    "pillars": [
      "cleantech",
      "trade",
      "energy"
    ],
    "competitivenessRefs": [
      "asmcr-renewable-capacity-additions",
      "eu-green-invention-leadership",
      "rare-earth-magnet-magnesium-dependence",
      "asmcr-clean-energy-buildout"
    ],
    "mechanism": "Wind is a clean technology in which EU companies still lead, so RED III deployment demand is largely met by EU manufacturing and supports exports. Climate and industrial goals point the same way here, provided deployment volumes are steady and the onshore market does not shift to Chinese suppliers.",
    "evidence": [
      {
        "claim": "The EU holds 38 % of the offshore wind market and runs a positive wind trade balance.",
        "quote": "The EU holds a strong position in the global wind energy market, particularly in offshore wind, where it captures 38% of the market. Trade dynamics show a positive trade balance, with extra-EU exports increasing to over EUR 2 billion in 2024.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
          "date": "2025-11-28",
          "locator": "Executive summary (EU positioning), PDF p. 9"
        },
        "confidence": "verified"
      },
      {
        "claim": "The EU wind value chain had EUR 51 billion turnover and EUR 22 billion gross value added in 2023.",
        "quote": "The turnover reached EUR 51 billion in 2023, with gross value added (GVA) reaching EUR 22 billion.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
          "date": "2025-11-28",
          "locator": "Executive summary (Value chain), PDF p. 8"
        },
        "confidence": "verified"
      },
      {
        "claim": "EU component capacity can cover a significant share of domestic deployment.",
        "quote": "Nonetheless, the current manufacturing capacities of key wind turbine components in the EU can cover a significant amount of domestic deployment.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
          "date": "2025-11-28",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Draghi notes that EU makers serve 85 % of domestic demand but their global share fell from 58 % to 30 % between 2017 and 2022.",
        "quote": "Europe retains primacy in wind turbine assembly – serving 85% of domestic demand and acting as a net exporter – it has lost significant market shares to China in last few years, declining from 58% in 2017 to 30% in 2022.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 48 (printed p. 46)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Chinese manufacturers dominate the global onshore market.",
        "quote": "However, the EU faces challenges from Chinese manufacturers, who dominate the global onshore market.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
          "date": "2025-11-28",
          "locator": "Executive summary, PDF p. 9"
        },
        "confidence": "verified"
      },
      {
        "claim": "Deployment in 2024 slowed and fell short of the 2030 trajectory, which weakens the lead-market effect.",
        "quote": "Despite these deployments, which included significant contributions from Germany and France, the pace was slower than in 2023 and still falls short of the trajectory needed to meet the 2030 targets.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
          "date": "2025-11-28",
          "locator": "Executive summary, PDF p. 8"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "EU share of the global offshore wind market",
      "value": "38%",
      "source": {
        "label": "JRC, Clean Energy Technology Observatory: Wind Energy in the European Union – 2025 Status Report (JRC144351)",
        "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144351/JRC144351_01.pdf",
        "date": "2025-11-28",
        "locator": "Executive summary, PDF p. 9"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "permitting-acceleration-shared-bottleneck",
    "policy": {
      "name": "Permitting acceleration: RED III renewables acceleration areas and NZIA manufacturing permit deadlines",
      "ref": "Directive (EU) 2023/2413, Art. 16a (inserted into Directive (EU) 2018/2001); Regulation (EU) 2024/1735, Art. 9 and Art. 16",
      "url": "https://publications.europa.eu/resource/celex/32023L2413"
    },
    "kind": "alignment",
    "pillars": [
      "regulation",
      "energy",
      "cleantech"
    ],
    "competitivenessRefs": [
      "asmcr-stagnant-electrification",
      "asmcr-renewable-capacity-additions",
      "crm-financing-permitting-bottlenecks",
      "asmcr-cleantech-capacity-gap"
    ],
    "mechanism": "Slow permits delay both renewable capacity, which is needed for the climate targets and for cheaper power, and clean-tech factories, which matter for industrial competitiveness. The same reform, with shorter deadlines, presumption of compliance in designated areas and single contact points, serves both agendas. The open question is environmental safeguards and administrative capacity.",
    "evidence": [
      {
        "claim": "RED III caps permit-granting at 12 months for projects in renewables acceleration areas.",
        "quote": "Member States shall ensure that the permit-granting procedure referred to in Article 16(1) shall not exceed 12 months for renewable energy projects in renewables acceleration areas.",
        "source": {
          "label": "Directive (EU) 2023/2413 (RED III, amending Directive (EU) 2018/2001), OJ text of the amending act (consolidated RED not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32023L2413",
          "date": "2023-10-18",
          "locator": "Art. 16a(1) of Directive (EU) 2018/2001 as inserted by Directive (EU) 2023/2413"
        },
        "confidence": "verified"
      },
      {
        "claim": "The NZIA records that permits for clean-tech factories can take two to seven years.",
        "quote": "Net-zero technology manufacturing projects undergo lengthy and complex permit-granting processes which can last between two and seven years, depending on the Member State technology and value chain segment.",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Recital (25)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The NZIA caps permits for large manufacturing projects at 18 months.",
        "quote": "18 months for the construction or expansion of net-zero technology manufacturing projects with a yearly manufacturing capacity of 1 GW or more",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (consolidated version not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Art. 9(1)(b)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi reports onshore wind permitting of up to 9 years in some Member States.",
        "quote": "The entire permit granting process for onshore wind farms can take up to 9 years in some Member States, compared with under 3 years in the most efficient ones.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 47 (printed p. 45)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The 2026 competitiveness report links slow permitting to stalled electrification.",
        "quote": "High electricity taxes coupled with lengthy permitting and insufficient build-out of grids have a negative impact on electrification projects and the electrification of industrial processes and transport.",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 12 (printed p. 10)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The speed gain comes partly from waiving the project-level Natura 2000 assessment in acceleration areas, which is a trade-off with nature protection.",
        "quote": "By way of derogation from Article 6(3) of Directive 92/43/EEC, the renewable energy plants referred to in the first subparagraph of this paragraph, shall not be subject to an assessment of their implications for Natura 2000 sites",
        "source": {
          "label": "Directive (EU) 2023/2413 (RED III, amending Directive (EU) 2018/2001), OJ text of the amending act (consolidated RED not retrieved)",
          "url": "https://publications.europa.eu/resource/celex/32023L2413",
          "date": "2023-10-18",
          "locator": "Art. 16a(3), second subparagraph"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi finds that implementation, not legal deadlines, is the binding constraint.",
        "quote": "there are still significant hurdles to implementation, in particular lack of administrative capacity and digitalisation. 69% of municipalities report a lack of skills related to environmental and climate assessments.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 47 (printed p. 45)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Environmental assessment time explains much of the gap between fast and slow Member States.",
        "quote": "The time devoted to analyses of environmental impacts represents a significant share of the difference between best and worst performers.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, PDF p. 47 (printed p. 45)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Permit-granting time for onshore wind farms across Member States",
      "value": "up to 9 years in some Member States vs under 3 years in the most efficient",
      "source": {
        "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
        "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
        "date": "2024-09-09",
        "locator": "Chapter 3, PDF p. 47 (printed p. 45)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "renewables-build-out-cuts-fossil-import-bill",
    "policy": {
      "name": "Renewables build-out under RED III and the Climate Law trajectory",
      "ref": "Directive (EU) 2018/2001 as amended by Directive (EU) 2023/2413, Art. 3(1)",
      "url": "https://publications.europa.eu/resource/celex/32023L2413"
    },
    "kind": "alignment",
    "pillars": [
      "energy",
      "dependencies",
      "productivity"
    ],
    "competitivenessRefs": [
      "compass-energy-import-dependence",
      "asmcr-high-electricity-prices",
      "industrial-energy-prices-above-pre-crisis",
      "asmcr-clean-energy-buildout",
      "energy-prices-easing",
      "eu-industrial-electricity-price-band-id"
    ],
    "mechanism": "Renewables have low running costs and replace imported gas and oil, so their expansion lowers the fossil import bill and, over time, the gas-driven wholesale power prices that weigh on energy-intensive industry. The benefit is medium-term and depends on grids, permitting and market design.",
    "evidence": [
      {
        "claim": "The Commission’s 2026 competitiveness report expects clean energy to cut fossil import costs and improve competitiveness.",
        "quote": "The roll-out of clean energy sources is expected to significantly reduce the costs of importing fossil fuels, improving the EU’s resilience and industrial competitiveness in the medium term.",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 12 (printed p. 10)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The shift to renewables is estimated to save EUR 2.8 trillion of fossil imports in 2031–2050.",
        "quote": "The shift to renewables is estimated to reduce fossil fuel imports by EUR 2.8 trillion between 2031 and 2050, compared with the 2011-2020 average",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 12 (printed p. 10)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The report states that clean energy will lower energy costs.",
        "quote": "the accelerated build-out of clean energy will pave the way for lower energy costs",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 17 (printed p. 15)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Draghi says decarbonisation is an opportunity for competitiveness if it is planned coherently.",
        "quote": "If Europe’s ambitious climate targets are matched by a coherent plan to achieve them, decarbonisation will be an opportunity for Europe. But if we fail to coordinate our policies, there is a risk that decarbonisation could run contrary to competitiveness and growth.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Foreword, PDF p. 8"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Industrial electricity prices remain more than twice US levels, so the price benefit has not yet arrived.",
        "quote": "electricity prices for business in the EU remain very high in international comparison, more than twice as high as in the US, as higher natural gas prices impact electricity wholesale markets.",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 12 (printed p. 10)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Renewable additions are still below the annual objective.",
        "quote": "In 2024 68 GW of renewable capacity was added, more than double the amounted added in 2020 (KPI 25) but still below the annual objective",
        "source": {
          "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
          "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
          "date": "2026-02-02",
          "locator": "PDF p. 12 (printed p. 10)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Much of the hardware is imported. See the solar clash: the JRC reports a EUR 10.4 billion PV module trade deficit in 2024.",
        "quote": "In 2024, extra-EU imports fell by 43%, while exports dropped by 21% compared to 2023, reducing the trade deficit by 44% at EUR 10.4 billion.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "PDF p. 56"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Reduction in EU fossil fuel imports from the shift to renewables, 2031–2050, vs 2011–2020 average",
      "value": "EUR 2.8 trillion",
      "source": {
        "label": "European Commission, 2026 Annual Single Market and Competitiveness Report, Council doc. ST 5898/26",
        "url": "https://data.consilium.europa.eu/doc/document/ST-5898-2026-INIT/en/pdf",
        "date": "2026-02-02",
        "locator": "PDF p. 12 (printed p. 10)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ets1-free-allocation-phaseout-cbam-sectors",
    "policy": {
      "name": "EU ETS1 free-allocation phase-out for CBAM sectors (CBAM factor), and its proposed slowdown to 2038",
      "ref": "Directive 2003/87/EC as amended by Directive (EU) 2023/959, Art. 10a(1a); proposed amendment in COM(2026) 616",
      "url": "https://publications.europa.eu/resource/celex/02003L0087-20240301"
    },
    "kind": "mixed",
    "pillars": [
      "energy",
      "trade",
      "investment"
    ],
    "competitivenessRefs": [
      "energy-intensive-output-decline",
      "eu-industrial-production-c24-basic-metals",
      "eu-industrial-production-c23-non-metallic-minerals",
      "eu-industrial-production-c20-chemicals",
      "steel-demand-contraction"
    ],
    "mechanism": "As free allocation for CBAM goods is cut from 2026, EU producers of steel, aluminium, cement, fertilisers and hydrogen pay a rising share of the ETS1 price on their output, while CBAM charges importers the equivalent on the EU market. The cost increase falls on a sector already losing output, but free allocation has also muted the decarbonisation signal and produced windfall profits, so slowing the phase-out buys short-term relief at the price of a weaker investment incentive.",
    "evidence": [
      {
        "claim": "The legislated CBAM factor reduces free allocation for CBAM goods from 97.5 % in 2026 to 14 % in 2033 and to zero from 2034.",
        "quote": "shall be equal to 97,5 % in 2026, 95 % in 2027, 90 % in 2028, 77,5 % in 2029, 51,5 % in 2030, 39 % in 2031, 26,5 % in 2032 and 14 % in 2033. From 2034, no CBAM factor shall apply.",
        "source": {
          "label": "Directive 2003/87/EC (EU ETS), consolidated text 01.03.2024 (CELEX 02003L0087-20240301)",
          "url": "https://publications.europa.eu/resource/celex/02003L0087-20240301",
          "date": "2024-03-01",
          "locator": "Art. 10a(1a), second subparagraph"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's July 2026 review proposes to reintroduce 15 % of the phased-out free allocation from 2028 and to extend the phase-out to 2038, citing the remaining carbon leakage risk.",
        "quote": "Concerning CBAM sectors, it is proposed that 15 % of the free allocation phased out due to the CBAM factor be reintroduced , starting in 2028, to reduce the speed at which CBAM is phased - in and mitigate the remaining carbon leakage risk.",
        "source": {
          "label": "European Commission, COM(2026) 616 final, proposal amending Directive 2003/87/EC (ETS review)",
          "url": "http://publications.europa.eu/resource/cellar/757bd24a-8413-11f1-bf5e-01aa75ed71a1.0001.03/DOC_1",
          "date": "2026-07-17",
          "locator": "Explanatory memorandum, section on 'Risk of carbon leakage, free allocation and benchmarks post 2031'"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's own evaluation finds that recent analyses detect small but increasingly significant carbon leakage as prices rise and free allocation falls.",
        "quote": "more recent analyses find small but increasingly significant evidence of carbon leakage",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15 (evaluation), PDF p. 141 (printed p. 140), EQ2"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel notes that CBAM, which replaces free allocation, does not address competitiveness in export markets, which sustains pressure for continued free allocation.",
        "quote": "This uncertainty is likely to sustain pressure to continue high levels of free allocation for carbon-intensive industries",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 5"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Bruegel reports estimated windfall profits from free allocation of EUR 26–46 billion for 15 sectors between 2008 and 2019.",
        "quote": null,
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 4 (citing De Bruyn et al. 2021)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel argues that maintaining free allocation alongside CBAM gives double protection and mutes decarbonisation incentives.",
        "quote": "maintaining free allocation alongside CBAM would provide double protection, muting decarbonisation incentives and continuing to put the cost of free allocation on society",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The evaluation attributes recent industrial emission (and output) declines mainly to external events and energy prices rather than to the ETS, noting 80–90 % of industrial verified emissions were still covered by free allocation at the start of Phase IV.",
        "quote": "it is more likely that the emission reductions observed are primarily driven by a decline in levels of activity across industrial sectors in response to a range of external and unexpected events, unrelated to the ETS",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 30 (printed p. 29)"
        },
        "confidence": "verified"
      },
      {
        "claim": "DG ECFIN finds the CBAM phase-in adds only about EUR 1/t (2026) and EUR 2/t (2027) to average industry carbon costs relative to 2025.",
        "quote": "the average increase in carbon costs for industry compared to 2025 prices is calculated at around EUR 1 per ton CO 2 in 2026 and around EUR 2 in 2027",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on CBAM inflation impact"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ESABCC (2024, recommendation C6) recommended ending free allocation in the EU ETS to expand climate-related revenue; the proposed slowdown runs against this advice. Quote not re-verified because the ESABCC host was unreachable from the sandbox.",
        "quote": null,
        "source": {
          "label": "ESABCC, 'Towards EU climate neutrality: progress, policy gaps and opportunities' (2024), as extracted in-repo at beta/modules/ets-review/conflicts/advice-core.ts",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Recommendation C6, p. 212 (per in-repo extraction)"
        },
        "confidence": "secondary"
      }
    ],
    "quantified": {
      "metric": "CBAM factor (share of benchmark free allocation retained) in 2030: legislated vs proposed",
      "value": "51,5 % (legislated) vs 59% (proposed in COM(2026) 616)",
      "source": {
        "label": "European Commission, COM(2026) 616 final, proposal amending Directive 2003/87/EC (ETS review)",
        "url": "http://publications.europa.eu/resource/cellar/757bd24a-8413-11f1-bf5e-01aa75ed71a1.0001.03/DOC_1",
        "date": "2026-07-17",
        "locator": "Proposed Art. 10a(1a) text; compare consolidated Directive Art. 10a(1a)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "cbam-export-leakage",
    "policy": {
      "name": "CBAM definitive period from 2026 and the unresolved export-leakage gap (Temporary Decarbonisation Fund as bridge)",
      "ref": "Regulation (EU) 2023/956 (consolidated 20.10.2025); Directive 2003/87/EC Art. 10a(1a) third subparagraph; COM(2025) 990",
      "url": "https://publications.europa.eu/resource/celex/02023R0956-20251020"
    },
    "kind": "tension",
    "pillars": [
      "trade",
      "energy"
    ],
    "competitivenessRefs": [
      "eroding-goods-market-share",
      "eu-share-world-goods-exports",
      "energy-intensive-output-decline",
      "asmcr-manufacturing-pressure-fdi"
    ],
    "mechanism": "CBAM equalises carbon costs only on goods sold inside the EU. As free allocation falls, EU exporters of CBAM goods carry the full ETS cost into third-country markets where competitors pay little or nothing, which can cost market share and shift production to more carbon-intensive producers. The proposed Temporary Decarbonisation Fund covers only 2026–2027 production.",
    "evidence": [
      {
        "claim": "UBA's interim report states that even a fully operational CBAM leaves EU exporters exposed to carbon-cost differences in third-country markets.",
        "quote": "even a fully operational CBAM would only cover products sold within the EU, but does not address different carbon costs for EU exporters in third-country markets",
        "source": {
          "label": "German Environment Agency (UBA), Climate Change 43/2026, 'Export Carbon Leakage: Assessment of different policy options in the context of CBAM' (interim report; authors from The Climate Desk) [government agency / consultancy]",
          "url": "https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-07/43_2026_CC.pdf",
          "date": "2026-07",
          "locator": "Section 1 'Problem definition and context', PDF p. 10"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ETS Directive required the Commission to assess the export carbon-leakage risk for CBAM goods by 31 December 2024 and, where appropriate, to propose a WTO-compatible remedy.",
        "quote": "the Commission shall assess the carbon leakage risk for goods subject to CBAM and produced in the Union for export to third countries which do not apply the EU ETS or a similar carbon pricing mechanism",
        "source": {
          "label": "Directive 2003/87/EC (EU ETS), consolidated text 01.03.2024 (CELEX 02003L0087-20240301)",
          "url": "https://publications.europa.eu/resource/celex/02003L0087-20240301",
          "date": "2024-03-01",
          "locator": "Art. 10a(1a), third subparagraph"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission proposed the Temporary Decarbonisation Fund as a transitional measure for remaining leakage risk, pending the 2026 ETS review.",
        "quote": "providing a transitional, targeted financial measure addressing certain risks pending the long-term solution which will be found in the proposal for a revision of the EU ETS in 2026",
        "source": {
          "label": "European Commission, COM(2025) 990 final, proposal establishing the Temporary Decarbonisation Fund (Council doc. ST 17043/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-17043-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, section 1, printed p. 1"
        },
        "confidence": "verified"
      },
      {
        "claim": "ERT reports that EU cement producers face declining exports because of unilateral carbon costs (industry association view).",
        "quote": "EU producers face declining exports due to unilateral carbon costs",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], 'Future of carbon pricing'",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "p. 6, footnote 17"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "UBA finds no single clearly superior export option; export rebates score low on decarbonisation incentives without benchmarks or strong conditionalities, and WTO compliance was outside its scope.",
        "quote": "The analysis presented in this paper does not point to a single clearly superior option.",
        "source": {
          "label": "German Environment Agency (UBA), Climate Change 43/2026, 'Export Carbon Leakage: Assessment of different policy options in the context of CBAM' (interim report; authors from The Climate Desk) [government agency / consultancy]",
          "url": "https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-07/43_2026_CC.pdf",
          "date": "2026-07",
          "locator": "Section 4 'Summary and conclusions', PDF p. 37 and Table 1 (PDF p. 36)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The European Court of Auditors notes the TDF's estimated revenue of EUR 632 million against estimated expenditure of EUR 265 million and that no estimate of additional decarbonisation investment was provided.",
        "quote": "The Commission estimates the total revenue of the Fund to amount to €632 million. Total expenditure is estimated to be €265 million.",
        "source": {
          "label": "European Court of Auditors, Opinion 13/2026 on the Temporary Decarbonisation Fund proposal",
          "url": "https://www.eca.europa.eu/ECAPublications/OP-2026-13/OP-2026-13_EN.pdf",
          "date": "2026",
          "locator": "Key observations, paragraph 14"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ECA also states that the accompanying staff working document did not estimate the additional decarbonisation investment the TDF would trigger.",
        "quote": "The staff working document accompanying the proposal did not include an estimation of the additional investments in decarbonisation expected from establishing this Fund",
        "source": {
          "label": "European Court of Auditors, Opinion 13/2026 on the Temporary Decarbonisation Fund proposal",
          "url": "https://www.eca.europa.eu/ECAPublications/OP-2026-13/OP-2026-13_EN.pdf",
          "date": "2026",
          "locator": "Key observations, paragraph 12"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Estimated TDF expenditure (support for 2026–2027 production, paid 2028–2029)",
      "value": "€265 million",
      "source": {
        "label": "European Court of Auditors, Opinion 13/2026 on the Temporary Decarbonisation Fund proposal",
        "url": "https://www.eca.europa.eu/ECAPublications/OP-2026-13/OP-2026-13_EN.pdf",
        "date": "2026",
        "locator": "paragraph 14"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "cbam-downstream-and-circumvention",
    "policy": {
      "name": "CBAM scope limited to basic materials: downstream leakage and circumvention (proposed downstream extension)",
      "ref": "Regulation (EU) 2023/956 Art. 30(3); proposal COM(2025) 989, 2025/0419(COD)",
      "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf"
    },
    "kind": "tension",
    "pillars": [
      "trade",
      "single-market"
    ],
    "competitivenessRefs": [
      "circumvention-transhipment",
      "china-overcapacity-import-pressure",
      "steel-demand-contraction",
      "record-trade-defence-demand"
    ],
    "mechanism": "Carbon costs on steel and aluminium inputs rise both for EU-made inputs (free-allocation phase-out) and imported inputs (CBAM), while finished goods containing them enter without a CBAM charge. This favours importing the downstream product rather than making it in the EU, and adds to existing transhipment and misdeclaration risks.",
    "evidence": [
      {
        "claim": "The Commission identifies a 'dual cost-push' on EU downstream producers that incentivises relocation.",
        "quote": "EU producers of these downstream products are faced with a dual cost-push, which would incentivise relocation",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, section 1, PDF p. 3 (printed p. 1)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Stakeholders raised concerns that CBAM lacks safeguards against misdeclaration of emission intensities and abusive practices.",
        "quote": "concerns that the CBAM Regulation contains insufficient safeguards against the risk of misdeclaration of emission intensities and the risk of abusive practices",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, PDF p. 4 (printed p. 2)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The proposal adds about 180 CN codes of downstream goods, which the financial statement expects to bring in around 7 500 new importers.",
        "quote": null,
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Legislative financial statement, section 4 'Digital dimensions', PDF p. 56"
        },
        "confidence": "verified"
      },
      {
        "claim": "ERT says complex chemical value chains make effective CBAM protection practically infeasible (industry association view).",
        "quote": "highly complex and deeply integrated value chains (e.g. in the chemical sector) make effective CBAM protection practically infeasible",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], 'Future of carbon pricing'",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "p. 6"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The impact assessment chose the 'balanced' downstream option because it gave environmental benefits similar to the broadest option at much lower cost, which suggests the gap can be narrowed in a targeted way.",
        "quote": "option 2 are similar to those under option 3 while the expected costs are much more limited",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, 'Impact assessment', PDF p. 8 (printed p. 6-7)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission excluded post-consumer scrap from the extension to avoid discouraging the circular economy, showing that anti-circumvention design has its own trade-offs.",
        "quote": "the inclusion of post-consumer scrap as CBAM precursor, as proposed under option 2, could disincentivise the circular economy",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, 'Impact assessment'"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Additional CN codes proposed for CBAM downstream extension",
      "value": "180 additional CN",
      "source": {
        "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
        "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
        "date": "2025-12-17",
        "locator": "Legislative financial statement, section 4, PDF p. 56"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "cbam-simplification-omnibus",
    "policy": {
      "name": "CBAM simplification omnibus: 50-tonne de minimis threshold",
      "ref": "Regulation (EU) 2025/2083 amending Regulation (EU) 2023/956, new Art. 2a and recitals",
      "url": "https://publications.europa.eu/resource/celex/32025R2083"
    },
    "kind": "alignment",
    "pillars": [
      "regulation",
      "trade"
    ],
    "competitivenessRefs": [
      "asmcr-simplification-public-investment",
      "asmcr-ease-regulatory-compliance",
      "sme-resilient-growth-2025"
    ],
    "mechanism": "A single annual mass threshold of 50 tonnes exempts most (mainly small) importers from CBAM obligations while keeping at least 99 % of embedded emissions in scope. It lowers compliance costs without materially weakening the leakage protection.",
    "evidence": [
      {
        "claim": "The threshold is designed to keep at least 99 % of embedded emissions in scope while exempting the vast majority of importers.",
        "quote": "substantially reducing the CBAM-related administrative burden for importers, the vast majority of whom will be exempted from the obligations under Regulation (EU) 2023/956. At the same time, the CBAM continues to apply to at least 99 % of emissions embedded in the imported goods.",
        "source": {
          "label": "Regulation (EU) 2025/2083 amending the CBAM Regulation (simplification), as adopted (CELEX 32025R2083)",
          "url": "https://publications.europa.eu/resource/celex/32025R2083",
          "date": "2025-10-08",
          "locator": "Recitals (threshold rationale); operative Art. 2a"
        },
        "confidence": "verified"
      },
      {
        "claim": "The single mass threshold is stated to remove the risk of consignment-splitting by an importer.",
        "quote": "Such a single mass-based threshold also eliminates the risk of circumvention through an artificial splitting of consignments by a single importer.",
        "source": {
          "label": "Regulation (EU) 2025/2083 amending the CBAM Regulation (simplification), as adopted (CELEX 32025R2083)",
          "url": "https://publications.europa.eu/resource/celex/32025R2083",
          "date": "2025-10-08",
          "locator": "Recital on the single mass-based threshold"
        },
        "confidence": "verified"
      },
      {
        "claim": "DG ECFIN expects the CBAM phase-in to have a negligible inflation impact in the short term.",
        "quote": "The implementation of CBAM is expected to have a negligible impact on inflation in the short term.",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on CBAM"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The regulation itself requires an annual Commission check for changes in trade patterns, including circumvention, and allows the threshold to be amended, which shows the exemption carries a monitored circumvention risk.",
        "quote": "whether a material change has occurred in the average emission intensities of the goods or in the pattern of trade in goods, including practices of circumvention",
        "source": {
          "label": "Regulation (EU) 2025/2083 amending the CBAM Regulation (simplification), as adopted (CELEX 32025R2083)",
          "url": "https://publications.europa.eu/resource/celex/32025R2083",
          "date": "2025-10-08",
          "locator": "Recital on annual assessment of the threshold"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Embedded emissions retained in CBAM scope after the de minimis exemption",
      "value": "at least 99 %",
      "source": {
        "label": "Regulation (EU) 2025/2083 amending the CBAM Regulation (simplification), as adopted (CELEX 32025R2083)",
        "url": "https://publications.europa.eu/resource/celex/32025R2083",
        "date": "2025-10-08",
        "locator": "Recitals; Annex VII point 2"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ets1-electricity-price-pass-through",
    "policy": {
      "name": "EU ETS1 carbon price passed through to wholesale electricity prices",
      "ref": "Directive 2003/87/EC (auctioning for power generation since 2013)",
      "url": "https://publications.europa.eu/resource/celex/02003L0087-20240301"
    },
    "kind": "tension",
    "pillars": [
      "energy",
      "cleantech"
    ],
    "competitivenessRefs": [
      "industrial-energy-prices-above-pre-crisis",
      "asmcr-high-electricity-prices",
      "asmcr-electricity-price-industry",
      "eu-industrial-electricity-price-band-id",
      "asmcr-stagnant-electrification"
    ],
    "mechanism": "When fossil plants set the marginal price, the ETS1 allowance price feeds into the wholesale electricity price paid by industry. This raises EU industrial electricity costs relative to competitors and weakens the business case for electrifying processes, which climate policy itself needs.",
    "evidence": [
      {
        "claim": "DG ECFIN concludes that the economic impacts of ETS1 are still mainly channelled through electricity prices, with full pass-through found in several markets.",
        "quote": "First, the economic impacts of carbon pricing in the existing ETS are still mainly channelled through electricity prices.",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Summary paragraph"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's evaluation states that indirect pass-through via electricity prices may have reduced the international competitiveness of EU producers.",
        "quote": "the extent to which the rising EUA price could have been passed through indirectly via electricity prices may have had a downward effect on the international competitiveness of European producers",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 30 (printed p. 29)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's CISAF notes that high electricity costs risk discouraging electrification.",
        "quote": "high electricity costs risk discouraging the electrification of production processes, which is central to the successful decarbonisation of the Union’s economy",
        "source": {
          "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
          "url": "https://publications.europa.eu/resource/celex/52025XC03602",
          "date": "2025-07-04",
          "locator": "Section 4.5.1, point (113)"
        },
        "confidence": "verified"
      },
      {
        "claim": "In the July 2026 package the Commission states that electricity often costs three times more than gas.",
        "quote": "Electricity often costs three times more than gas.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section 'The Electrification Action Plan'"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "DG ECFIN notes the price impact is lower when gas rather than coal sets the price, and that in fifteen Member States the effect on energy-intensive industry is mitigated by compensation.",
        "quote": "in fifteen Member States, the impact of ETS1-related increases in electricity prices on energy-intensive industries is mitigated by compensation mechanisms",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS1 price transmission"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment stresses that indirect cost compensation addresses only the carbon component and that other price drivers need other remedies such as grids.",
        "quote": "ICC compensation addresses only addresses the pass through of carbon costs to electricity consumers. Other high price drivers will need to be addressed by other means",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 4 (Annex 12: carbon leakage)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_4",
          "date": "2026-07-17",
          "locator": "Annex 12, PDF p. 52 (printed p. 51)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The evaluation attributes the recent fall in industrial activity mainly to energy-price increases caused by external events rather than to the ETS.",
        "quote": "This can be attributed largely to the increase in energy prices observed since the start of Phase IV of the EU ETS as a result of several external events.",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 30 (printed p. 29)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": null,
    "confidence": "verified"
  },
  {
    "id": "indirect-cost-compensation-uneven",
    "policy": {
      "name": "ETS State aid Guidelines: indirect emission cost compensation (amended December 2025)",
      "ref": "Communication C/2026/196 amending the ETS State aid Guidelines (2020/C 317/04)",
      "url": "https://publications.europa.eu/resource/celex/52026XC00196"
    },
    "kind": "mixed",
    "pillars": [
      "energy",
      "single-market"
    ],
    "competitivenessRefs": [
      "asmcr-high-electricity-prices",
      "asmcr-single-market-plateau",
      "eu-industrial-electricity-price-band-id"
    ],
    "mechanism": "Compensation for carbon costs in electricity bills protects electro-intensive industry from leakage, and the 2025 amendment raised aid intensities and widened eligibility. But compensation is optional and nationally funded, so firms in Member States that do not pay it face higher effective costs, and some spending is judged to slow decarbonisation.",
    "evidence": [
      {
        "claim": "The Commission raised the maximum aid intensity to 80 % for sectors eligible since 2020 and set 75 % for newly eligible sectors, citing a heightened leakage risk.",
        "quote": "for the most exposed energy-intensive sectors and subsectors in the EU, the combined effect of the high energy prices and the rise in emission costs has heightened the risk of carbon leakage",
        "source": {
          "label": "Commission Communication C/2026/196 amending the ETS State aid Guidelines (indirect cost compensation), OJ C 5.1.2026 (CELEX 52026XC00196)",
          "url": "https://publications.europa.eu/resource/celex/52026XC00196",
          "date": "2026-01-05",
          "locator": "Introduction, point (3)"
        },
        "confidence": "verified"
      },
      {
        "claim": "ERT reports that only 15 of 27 Member States provided aid for indirect costs incurred in 2023, with varying intensities (industry association view).",
        "quote": "In 2024, only 15/27 Member States provided aid for indirect costs incurred in 2023, with varying aid intensities.",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], 'Future of carbon pricing'",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "p. 13, footnote 41"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel reports that up to 30 % of Germany's 2025 climate and transition fund spending was estimated to be detrimental to climate objectives, including electricity price compensation for energy-intensive industries.",
        "quote": "up to 30 percent of KTF spending in 2025 was estimated to be detrimental to climate objectives",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 6"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The Guidelines keep an electricity-efficiency benchmark so that support does not reward inefficient processes.",
        "quote": "The electricity consumption efficiency benchmark ensures that support to inefficient production processes remains limited and maintains the incentive for dissemination of most energy-efficient technologies.",
        "source": {
          "label": "Commission Communication C/2026/196 amending the ETS State aid Guidelines (indirect cost compensation), OJ C 5.1.2026 (CELEX 52026XC00196)",
          "url": "https://publications.europa.eu/resource/celex/52026XC00196",
          "date": "2026-01-05",
          "locator": "Amended point (27) of the Guidelines"
        },
        "confidence": "verified"
      },
      {
        "claim": "74 % of respondents to the Commission's public consultation supported keeping indirect cost compensation after 2030.",
        "quote": "74% of respondents to the OPC considering that indirect cost compensation should remain after 2030",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 4 (Annex 12: carbon leakage)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_4",
          "date": "2026-07-17",
          "locator": "Annex 12, PDF p. 52 (printed p. 51)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Maximum aid intensity for indirect emission costs after the December 2025 amendment",
      "value": "80 % (Table 1 sectors) / 75 % (Table 2 sectors)",
      "source": {
        "label": "Commission Communication C/2026/196 amending the ETS State aid Guidelines (indirect cost compensation), OJ C 5.1.2026 (CELEX 52026XC00196)",
        "url": "https://publications.europa.eu/resource/celex/52026XC00196",
        "date": "2026-01-05",
        "locator": "Amended point (27)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "cisaf-state-aid-fiscal-asymmetry",
    "policy": {
      "name": "Clean Industrial Deal State Aid Framework (CISAF), including temporary electricity price relief and industrial decarbonisation aid",
      "ref": "Communication C/2025/3602, sections 4.5 and 5; applies 25 June 2025 to 31 December 2030",
      "url": "https://publications.europa.eu/resource/celex/52025XC03602"
    },
    "kind": "mixed",
    "pillars": [
      "single-market",
      "energy",
      "cleantech",
      "investment"
    ],
    "competitivenessRefs": [
      "asmcr-single-market-plateau",
      "asmcr-high-electricity-prices",
      "asmcr-cleantech-capacity-gap",
      "asmcr-weak-private-investment-vc"
    ],
    "mechanism": "CISAF lets Member States subsidise decarbonisation, clean-tech manufacturing and, temporarily, electricity prices for energy-intensive users, with investment conditions that serve climate goals. Because support depends on national budgets, firms in fiscally strong Member States gain an advantage, which can fragment the Single Market and spark subsidy races.",
    "evidence": [
      {
        "claim": "CISAF allows electricity price relief of up to 50 % of the wholesale price for up to 50 % of consumption, with a floor of EUR 50/MWh.",
        "quote": "if it covers at most a reduction by 50 % of the yearly average wholesale market price in the bidding zone in which the beneficiary is connected, for not more than 50 % of their annual electricity consumption",
        "source": {
          "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
          "url": "https://publications.europa.eu/resource/celex/52025XC03602",
          "date": "2025-07-04",
          "locator": "Section 4.5, point (120)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's impact assessment says national state aid approaches remain fragmented and limited by national fiscal constraints.",
        "quote": "national approaches will remain inherently fragmented, lacking the ability to exploit the economies of scale and efficient allocation of resources the single EU market can provide, and will be limited by national fiscal constraints",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
          "date": "2026-07-17",
          "locator": "Annex 9, PDF p. 156 (printed p. 155)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ECB finds State aid unevenly distributed across countries, reflecting differences in fiscal capacity, and notes critics' concern about Single Market fragmentation.",
        "quote": "State aid is unevenly distributed across countries and sectors, reflecting differences in fiscal capacity, structural characteristics and policy priorities.",
        "source": {
          "label": "ECB Economic Bulletin, Issue 4/2026, Box 'State aid in the EU: an evolving landscape'",
          "url": "https://www.ecb.europa.eu/press/economic-bulletin/focus/2026/html/ecb.ebbox202604_03~a3ff0e07f6.en.html",
          "date": "2026",
          "locator": "Box text, paragraph on distribution (Chart B)"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "CISAF requires beneficiaries of electricity price relief to invest at least 50 % of the aid in assets that reduce electricity-system costs without raising fossil fuel use.",
        "quote": "Beneficiaries of aid must be required to allocate at least 50 % of the aid amount under this measure to such investments in new or modernised assets.",
        "source": {
          "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
          "url": "https://publications.europa.eu/resource/celex/52025XC03602",
          "date": "2025-07-04",
          "locator": "Section 4.5, point (121)"
        },
        "confidence": "verified"
      },
      {
        "claim": "CISAF itself states that State aid rules exist to prevent fragmentation and subsidy races.",
        "quote": "The integrity of the internal market is important to withstand external pressure and to avoid subsidy races between Member States to the detriment of cohesion within the Union.",
        "source": {
          "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
          "url": "https://publications.europa.eu/resource/celex/52025XC03602",
          "date": "2025-07-04",
          "locator": "Section 1.2, point (8)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Minimum price after CISAF electricity price relief",
      "value": "50 EUR/MWh",
      "source": {
        "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
        "url": "https://publications.europa.eu/resource/celex/52025XC03602",
        "date": "2025-07-04",
        "locator": "Section 4.5, point (120)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ets2-start-and-price-effects",
    "policy": {
      "name": "ETS2 (buildings, road transport and small industry fuels), start postponed from 2027 to 2028",
      "ref": "Directive 2003/87/EC Chapter IVa (consolidated 01.03.2024, pre-dating the postponement); European Climate Law amendment agreed 2025–2026",
      "url": "https://www.europarl.europa.eu/news/en/press-room/20260205IPR33620/eu-climate-law-a-2040-emissions-reduction-target-of-90-for-the-eu"
    },
    "kind": "mixed",
    "pillars": [
      "energy",
      "single-market"
    ],
    "competitivenessRefs": [
      "sme-resilient-growth-2025",
      "eu-industrial-gas-price-band-i3",
      "asmcr-single-market-plateau",
      "compass-energy-import-dependence"
    ],
    "mechanism": "ETS2 adds a carbon price to fossil fuels used by households, transport and smaller industrial and commercial users outside ETS1, raising their energy costs from 2028. At the same time it replaces divergent national carbon prices with one EU price, which removes a competitive disadvantage for firms in countries that already price these fuels, and lowers exposure to fossil-fuel price shocks over time.",
    "evidence": [
      {
        "claim": "Parliament confirms ETS2 is postponed by one year to 2028.",
        "quote": "The introduction of the EU’s ETS2 is also postponed by one year, from 2027 to 2028.",
        "source": {
          "label": "European Parliament press release 20260205IPR33620, 'EU climate law: a 2040 emissions reduction target of 90% for the EU'",
          "url": "https://www.europarl.europa.eu/news/en/press-room/20260205IPR33620/eu-climate-law-a-2040-emissions-reduction-target-of-90-for-the-eu",
          "date": "2026-02-10",
          "locator": "Press release body"
        },
        "confidence": "verified"
      },
      {
        "claim": "DG ECFIN notes ETS2 also covers industrial heating in non-energy-intensive sectors and SME emissions.",
        "quote": "industries not covered by ETS1, e.g. industrial heating in non-energy intensive sectors, small district heating, SME emissions",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS2 scope"
        },
        "confidence": "verified"
      },
      {
        "claim": "At EUR 48/t, the Commission estimated relative price rises of 10–30 % for heating oil and gas across Member States.",
        "quote": "For heating oil and gas, the relative price increases in Member States were estimated to be between 10% and 30%",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS2 energy price impacts"
        },
        "confidence": "verified"
      },
      {
        "claim": "German industry (BDI) says the delay means an extra year of disadvantage for smaller German firms that already pay a national carbon price.",
        "quote": "the delay means an extra year of disadvantages for smaller industrial companies in the country, said industry association BDI",
        "source": {
          "label": "Clean Energy Wire [news service], 'EU ETS2 delay harms smaller firms, removes transition incentives – German industry'",
          "url": "https://www.cleanenergywire.org/news/eu-ets2-delay-harms-smaller-firms-removes-transition-incentives-german-industry",
          "date": "2025-11-06",
          "locator": "Article body"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "DG ECFIN expects ETS2 to protect the economy from fossil fuel price shocks over time.",
        "quote": "over time ETS2 is expected to protect the economy from fossil fuel price shocks",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS2"
        },
        "confidence": "verified"
      },
      {
        "claim": "In Germany and Austria, ETS2 is expected to have no or even a negative price impact because it replaces existing national systems.",
        "quote": "in Germany and Austria, ETS2 is likely to lead to no impact or even negative impact, as it will replace existing national emissions trading systems which currently have lower carbon pricing",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS2 energy price impacts"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Directive contains a price-stability mechanism releasing 20 million allowances when prices exceed EUR 45 (2020 prices) for two consecutive months.",
        "quote": "Where the average price of allowances referred to in paragraph 1 of this Article exceeds a price of EUR 45 for a period of two consecutive months, 20 million allowances",
        "source": {
          "label": "Directive 2003/87/EC (EU ETS), consolidated text 01.03.2024 (CELEX 02003L0087-20240301)",
          "url": "https://publications.europa.eu/resource/celex/02003L0087-20240301",
          "date": "2024-03-01",
          "locator": "Art. 30h(2) (consolidated 01.03.2024; pre-dates the 2028 postponement and later amendments)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Estimated relative price increase for petrol and diesel at an ETS2 price of EUR 48/t",
      "value": "from 7% to 14%",
      "source": {
        "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
        "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
        "date": "2025-11-17",
        "locator": "Section on ETS2 energy price impacts (citing EC 2021b)"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "etd-revision-blocked",
    "policy": {
      "name": "Energy Taxation Directive revision (recast)",
      "ref": "COM(2021) 563, procedure 2021/0213(CNS); Council unanimity required",
      "url": "https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-revision-of-the-energy-taxation-directive"
    },
    "kind": "mixed",
    "pillars": [
      "energy",
      "regulation"
    ],
    "competitivenessRefs": [
      "asmcr-stagnant-electrification",
      "asmcr-electrification-rate",
      "industrial-energy-prices-above-pre-crisis",
      "asmcr-high-electricity-prices"
    ],
    "mechanism": "The 2021 recast would tax fuels by energy content and environmental performance, with fossil fuels taxed highest and electricity lowest, which would reduce the tax penalty on electrification. It remains blocked in Council, where some ministers cited competitiveness, and the current minima leave electricity often taxed more heavily than gas.",
    "evidence": [
      {
        "claim": "The Legislative Train records that the November 2025 ECOFIN failed to reach unanimity, with some ministers citing competitiveness among other issues, and no further progress since.",
        "quote": "others considered that further work was needed, particularly on competitiveness, indexation, the taxation of aviation and maritime fuels, the treatment of natural gas and liquefied natural gas, and the interaction with other climate-related files",
        "source": {
          "label": "European Parliament Legislative Train, 'Revision of the Energy Taxation Directive (ETD)' (information updated 20/11/2026)",
          "url": "https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-revision-of-the-energy-taxation-directive",
          "date": "2026-11-20",
          "locator": "Narrative, Council negotiations"
        },
        "confidence": "verified"
      },
      {
        "claim": "The recast would tax conventional fossil fuels at the highest rate and electricity at the lowest.",
        "quote": "Conventional fossil fuels, such as gas oil and petrol will be taxed at the highest rate and electricity at the lowest rate.",
        "source": {
          "label": "European Parliament Legislative Train, 'Revision of the Energy Taxation Directive (ETD)' (information updated 20/11/2026)",
          "url": "https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-revision-of-the-energy-taxation-directive",
          "date": "2026-11-20",
          "locator": "Narrative, main changes"
        },
        "confidence": "verified"
      },
      {
        "claim": "In July 2026 the Commission proposed, in a separate act, to make sure electricity is not taxed more heavily than gas.",
        "quote": "The proposal also seeks to make sure that electricity is not taxed more heavily than gas.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section 'The Electrification Action Plan'"
        },
        "confidence": "verified"
      },
      {
        "claim": "The ESABCC (2024, recommendation C5) recommended adopting the ETD reform and aligning taxation with climate incentives. Not re-verified against the report because the ESABCC host was unreachable.",
        "quote": null,
        "source": {
          "label": "ESABCC, 'Towards EU climate neutrality: progress, policy gaps and opportunities' (2024), as extracted in-repo at beta/modules/ets-review/conflicts/advice-core.ts",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Recommendation C5 (per esabcc-recs.tsv)"
        },
        "confidence": "secondary"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The recast also removes full exemptions for intra-EU aviation, maritime and fishing fuels, which raises costs for those sectors; this is one reason Member States have not agreed.",
        "quote": "Fossil fuels used as fuel for intra-EU air transport, maritime transport and fishing should no longer be fully exempt from energy taxation in the EU.",
        "source": {
          "label": "European Parliament Legislative Train, 'Revision of the Energy Taxation Directive (ETD)' (information updated 20/11/2026)",
          "url": "https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-revision-of-the-energy-taxation-directive",
          "date": "2026-11-20",
          "locator": "Narrative, main changes"
        },
        "confidence": "verified"
      }
    ],
    "quantified": null,
    "confidence": "verified"
  },
  {
    "id": "innovation-fund-revenue-recycling",
    "policy": {
      "name": "EU ETS Innovation Fund (auction revenue recycled into first-of-a-kind clean technology)",
      "ref": "Directive 2003/87/EC Art. 10a(8)",
      "url": "https://climate.ec.europa.eu/eu-action/eu-funding-climate-action/innovation-fund/what-innovation-fund_en"
    },
    "kind": "alignment",
    "pillars": [
      "cleantech",
      "innovation",
      "investment"
    ],
    "competitivenessRefs": [
      "asmcr-cleantech-capacity-gap",
      "eu-green-invention-leadership",
      "asmcr-green-invention-lead",
      "scaleup-finance-gap"
    ],
    "mechanism": "Carbon pricing raises revenue that the Innovation Fund returns to industry as grants and auctions for first-of-a-kind clean technologies. This turns the cost of the carbon price into investment support for the clean-tech and industrial decarbonisation projects where the EU lacks scale.",
    "evidence": [
      {
        "claim": "The impact assessment reports over 200 projects in the portfolio and call oversubscription of up to 20 times, nearly 5 times on average.",
        "quote": "With over 200 projects in the portfolio",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
          "date": "2026-07-17",
          "locator": "Annex 9, PDF p. 155 (printed p. 154)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Oversubscription shows private interest in decarbonisation projects where subsidies create a business case.",
        "quote": "its continued oversubscription of call budgets (up to 20 times and on average nearly 5 times for all calls for proposals) highlights the private sector’s interest in investing in decarbonisation projects",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
          "date": "2026-07-17",
          "locator": "Annex 9, PDF p. 155 (printed p. 154)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission estimates the Fund at about EUR 40 billion for 2020–2030 at EUR 75/t.",
        "quote": "may amount to about €40 billion from 2020 to 2030, calculated by using a carbon price of €75/tCO 2",
        "source": {
          "label": "European Commission DG CLIMA, 'What is the Innovation Fund?' web page",
          "url": "https://climate.ec.europa.eu/eu-action/eu-funding-climate-action/innovation-fund/what-innovation-fund_en",
          "date": "retrieved 2026-12-02",
          "locator": "Section on funding"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "Innovation Fund resources are expected to be fully committed by 2028, leaving a 2028–2030 funding gap.",
        "quote": "current IF resources are expected to be fully committed by 2028, resulting in a temporary ‘void’ (2028–2030) in support from EU ETS revenues to industrial decarbonisation",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
          "date": "2026-07-17",
          "locator": "Annex 9, PDF p. 156 (printed p. 155)"
        },
        "confidence": "verified"
      },
      {
        "claim": "The evaluation notes that the ETS has largely failed to incentivise breakthrough innovation in industrial sectors.",
        "quote": "Several studies highlight that the EU ETS has largely failed to incentivise breakthrough innovations in these sectors.",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 30 (printed p. 29)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Innovation Fund call oversubscription",
      "value": "up to 20 times and on average nearly 5 times",
      "source": {
        "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
        "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
        "date": "2026-07-17",
        "locator": "Annex 9, PDF p. 155"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "industrial-decarbonisation-bank-ets-revenue",
    "policy": {
      "name": "Industrial Decarbonisation Bank and 50 % earmarking of national ETS revenue (proposed)",
      "ref": "COM(2026) 616; SWD(2026) 616 Annex 9",
      "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596"
    },
    "kind": "alignment",
    "pillars": [
      "investment",
      "cleantech",
      "energy"
    ],
    "competitivenessRefs": [
      "asmcr-weak-private-investment-vc",
      "asmcr-cleantech-capacity-gap",
      "asmcr-stagnant-electrification",
      "energy-intensive-output-decline"
    ],
    "mechanism": "Recycling ETS revenue through a EUR 100 billion EU-level bank and through mandatory national earmarking channels carbon-pricing receipts into industrial decarbonisation, such as process-heat electrification, hydrogen-based steel and CCS. This is EU-wide, unlike national state aid.",
    "evidence": [
      {
        "claim": "The Commission proposes a EUR 100 billion Industrial Decarbonisation Bank and requires Member States to spend 50 % of national ETS revenue on decarbonising ETS sectors.",
        "quote": "Member States will be required to spend 50% of their national ETS revenues on investments to decarbonise ETS sectors.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section 'The ETS Review'"
        },
        "confidence": "verified"
      },
      {
        "claim": "The impact assessment simulates 1 630 MtCO2 of abatement over ten years at a weighted average support of EUR 60/tCO2.",
        "quote": "the resulting weighted average awarded support amounts to EUR 60/tCO2 abated",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment accompanying the ETS review, Part 1 (main report)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_1",
          "date": "2026-07-17",
          "locator": "Section 6.1.1.4, PDF p. 34 (printed p. 29)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel calculates that auctioning allowances for energy-intensive industry could raise over EUR 37 billion in 2030, roughly matching that industry's EUR 34 billion annual investment need (think-tank estimate).",
        "quote": null,
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 7"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The impact assessment calls its own IDB abatement estimate illustrative and dependent on design, infrastructure and demand for low-carbon products.",
        "quote": "This analysis is illustrative because the actual impact of the IDB will depend on the final IDB design",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment accompanying the ETS review, Part 1 (main report)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_1",
          "date": "2026-07-17",
          "locator": "Section 6.1.1.4, PDF p. 34 (printed p. 29)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel notes that national ETS revenue use has been weakly transparent and partly used for indirect cost compensation.",
        "quote": "derogations still allow revenues to be used to compensate carbon- intensive industries for indirect carbon costs",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 6"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Simulated IDB abatement (EUR 100 bn, ten EUR 10 bn rounds)",
      "value": "1630 MtCO2 over a ten-year period",
      "source": {
        "label": "European Commission, SWD(2026) 616, impact assessment accompanying the ETS review, Part 1 (main report)",
        "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_1",
        "date": "2026-07-17",
        "locator": "Section 6.1.1.4, PDF p. 34"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ets1-firm-performance-evidence",
    "policy": {
      "name": "EU ETS1 carbon price: ex-post evidence on firm performance and leakage",
      "ref": "Directive 2003/87/EC; evaluation in SWD(2026) 616 Annex 15",
      "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5"
    },
    "kind": "alignment",
    "pillars": [
      "productivity",
      "investment",
      "innovation"
    ],
    "competitivenessRefs": [
      "slow-productivity-growth",
      "eu-leads-co2-productivity-and-ict-skills",
      "asmcr-weak-private-investment-vc"
    ],
    "mechanism": "The large ex-post literature finds the ETS cut emissions with small effects on profits, jobs, productivity and investment, and some studies find regulated firms invested more at home. This suggests that, to date, carbon pricing has not been a main driver of the EU's productivity or investment gap.",
    "evidence": [
      {
        "claim": "Bruegel summarises evidence that the ETS reduced emissions by 14–16 % against a no-policy counterfactual for 2005–2020 with only modest firm impacts.",
        "quote": "the ETS has reduced overall EU emissions by 14-16 percent, relative to a no-policy counterfactual between 2005 and 2020, while having only modest impacts on firm profitability and employment",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 2"
        },
        "confidence": "verified"
      },
      {
        "claim": "DG ECFIN reports that empirical analyses mostly find negligible or positive ETS1 impacts on firm productivity and investment.",
        "quote": "Empirical analyses of the impact of the ETS1 so far have mostly found either negligible or positive impacts on firm productivity and investment.",
        "source": {
          "label": "European Commission DG ECFIN, 'Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System' (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on growth and productivity"
        },
        "confidence": "verified"
      },
      {
        "claim": "The evaluation concludes large-scale systematic investment leakage has not yet occurred.",
        "quote": "large-scale systematic investment leakage has not yet occurred under the EU ETS",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 144 (printed p. 143)"
        },
        "confidence": "verified"
      },
      {
        "claim": "An OECD gravity-model study cited by the Commission estimates a median leakage rate of around 3 %.",
        "quote": "The median leakage rate was estimated by the OECD at around 3%",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 141, footnote 191"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "The same evaluation notes evidence of investment relocation by carbon-inefficient multinationals after Phase III price rises.",
        "quote": "some mobile and carbon inefficient firms appearing to have shifted investments abroad, particularly after prices rose in Phase III",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 144 (printed p. 143)"
        },
        "confidence": "verified"
      },
      {
        "claim": "Earlier findings of little leakage are explained by low prices and generous free allocation, conditions that no longer hold.",
        "quote": "earlier studies found little evidence of carbon leakage, largely because the EU ETS in its early stages was designed to minimise such risks",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 84 (printed p. 83)"
        },
        "confidence": "verified"
      },
      {
        "claim": "European Aluminium told the evaluation that the EU has lost around 50 % of its primary smelting capacity since the ETS began (industry statement).",
        "quote": "the EU has lost around 50% of its primary aluminium smelting capacity",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
          "date": "2026-07-17",
          "locator": "Annex 15, PDF p. 144 (printed p. 143), stakeholder interviews"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Median carbon leakage rate (OECD gravity model, 14 sectors, 2000–2020)",
      "value": "around 3%",
      "source": {
        "label": "European Commission, SWD(2026) 616, impact assessment, Part 5 (Annex 15: evaluation of the EU ETS)",
        "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_5",
        "date": "2026-07-17",
        "locator": "Annex 15, PDF p. 141, footnote 191"
      }
    },
    "confidence": "verified"
  },
  {
    "id": "ets-review-2026-relief-vs-certainty",
    "policy": {
      "name": "2026 ETS review relief package: lower post-2030 linear reduction factor, international credits, free allocation beyond 2030",
      "ref": "COM(2026) 616 (proposal, in trilogue)",
      "url": "http://publications.europa.eu/resource/cellar/757bd24a-8413-11f1-bf5e-01aa75ed71a1.0001.03/DOC_1"
    },
    "kind": "mixed",
    "pillars": [
      "investment",
      "energy",
      "cleantech"
    ],
    "competitivenessRefs": [
      "energy-intensive-output-decline",
      "asmcr-cleantech-capacity-gap",
      "asmcr-weak-private-investment-vc"
    ],
    "mechanism": "The review softens the cap trajectory and extends free allocation to relieve industrial cost pressure. That helps incumbents now but can lower the expected carbon price on which early movers based clean-industry investments, so relief and investment certainty pull in different directions; conditioning free allocation on decarbonisation plans partly reconciles them.",
    "evidence": [
      {
        "claim": "The review sets a linear reduction factor of 3.7 % for 2031–2035 and 1.7 % for 2036–2040, and allows up to 2 % international credits.",
        "quote": "It updates the Linear Reduction Factor (LRF) of 3.7% for 2031-2035 and 1.7% for 2036-2040, making the trajectory more gradual",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section 'The ETS Review'"
        },
        "confidence": "verified"
      },
      {
        "claim": "Free allocation from 2031 would be conditional on a decarbonisation investment plan, with 20 % paid only after verified implementation.",
        "quote": "conditions all free allocation in the EU ETS as of the five-year period for free allocation starting on 1 January 2031, upon establishment of a plan to invest in decarbonisation in the EU",
        "source": {
          "label": "European Commission, COM(2026) 616 final, proposal amending Directive 2003/87/EC (ETS review)",
          "url": "http://publications.europa.eu/resource/cellar/757bd24a-8413-11f1-bf5e-01aa75ed71a1.0001.03/DOC_1",
          "date": "2026-07-17",
          "locator": "Explanatory memorandum, 'Risk of carbon leakage, free allocation and benchmarks post 2031'"
        },
        "confidence": "verified"
      },
      {
        "claim": "Bruegel warns that weakening the ETS would penalise early movers.",
        "quote": "Weakening the system would undermine investment signals and penalise early movers that have already started to decarbonise.",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, 'Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness', Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "ERT notes early movers invested in anticipation of a strong and credible carbon price signal (industry association view).",
        "quote": "These ‘early movers’ have taken investment decisions in anticipation of a strong and credible",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], 'Future of carbon pricing'",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "p. 6"
        },
        "confidence": "verified"
      }
    ],
    "counterEvidence": [
      {
        "claim": "ERT argues that many installations would face significant challenges if effective carbon costs rose too fast, as public funding cannot cover all of them.",
        "quote": "Many companies – still representing a large share of Europe’s energy- intensive industries – would therefore face further significant challenges if (effective) carbon costs were to increase too rapidly.",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], 'Future of carbon pricing'",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "p. 7"
        },
        "confidence": "verified"
      },
      {
        "claim": "The Commission's macro modelling finds the review options close to GDP-neutral in 2040 (0.00 % to +0.08 %).",
        "quote": "The GDP increase ranges from 0.00% under PO2_50 to 0.08% under PO3R",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment accompanying the ETS review, Part 1 (main report)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_1",
          "date": "2026-07-17",
          "locator": "Section 6.2, PDF p. 74 (printed p. 69)"
        },
        "confidence": "verified"
      }
    ],
    "quantified": {
      "metric": "Proposed linear reduction factor",
      "value": "3.7% for 2031-2035 and 1.7% for 2036-2040",
      "source": {
        "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
        "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
        "date": "2026-07-17",
        "locator": "Section 'The ETS Review'"
      }
    },
    "confidence": "verified"
  }
];

export const SOLUTIONS: Solution[] = [
  {
    "id": "condition-inbound-battery-ev-fdi-on-eu-value-added",
    "title": "Admit Chinese battery and EV investment on EU-wide value-added conditions instead of blocking or competing for it",
    "lever": "trade",
    "addresses": [
      "ev-demand-pull-vs-chinese-bev-imports",
      "car-co2-2035-target-vs-auto-competitiveness"
    ],
    "pillars": [
      "trade",
      "dependencies",
      "cleantech",
      "innovation"
    ],
    "recommendation": "Adopt the value-added FDI chapter of the Industrial Accelerator Act (COM(2026) 100, Articles 17–23) as one EU-wide test for large greenfield investments in batteries, EVs, solar and critical raw materials, so that investors cannot play Member States against each other. Make approval and any EU or national subsidy conditional on measurable commitments (joint ventures or IP and know-how licensing, EU workforce and training, EU R&D spending, published EU sourcing strategy), verified by a single EU implementing act and monitored over the life of the plant. Pair the conditions with a clear welcome for investment that meets them, so that the capacity needed for the zero-emission transition is not delayed.",
    "rationale": "The car CO2 standards create EU demand for battery-electric vehicles that Chinese producers are best placed to supply. Hosting that production in the EU keeps jobs and value added in the Union and supplies affordable EVs for the climate targets, while conditions on technology transfer and local sourcing aim to rebuild EU battery know-how rather than leave the EU as an assembly location. It avoids the two failure modes: closing the market (slower, dearer electrification) and unconditional openness (lasting dependency).",
    "proposedBy": [
      {
        "claim": "For industries where the EU has a strategic interest in retaining know-how, Draghi recommends local-content requirements and requiring foreign producers to form joint ventures with EU companies.",
        "quote": "The latter can be achieved by requiring foreign companies that want to produce in Europe to enter into joint ventures with local companies.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 41; PDF p. 43"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "Draghi notes that about half of announced EU battery investment is by non-EU firms and is mostly not in joint ventures, a missed opportunity for know-how transfer.",
        "quote": "roughly half of the announced investment is from non-EU companies and, in most cases, projects are not taking place in the form of joint ventures.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 47; PDF p. 49"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The Automotive Action Plan announces conditions for inbound automotive FDI, with the battery supply chain as a priority.",
        "quote": "The conditions could include, for example, joint venture requirements, senior management requirements, facilitating agreements that support the needs of EU industry (such as off-take or license services and royalty agreements with foreign partners), licensing of technology or intellectual property, commitments to supply critical inputs.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section on strengthening the contribution of foreign investments; PDF p. 18"
        },
        "confidence": "verified",
        "who": "European Commission, Automotive Action Plan COM(2025) 95"
      },
      {
        "claim": "The Clean Industrial Deal proposes that Member States collectively attach conditions to foreign investment, starting with automotive and renewable manufacturing.",
        "quote": "Member States could collectively consider conditions such as ownership of the equipment, EU sourced inputs, EU-based staff recruitment, the need for joint ventures or intellectual property transfers, starting with some strategic sectors, such as for example, the automotive or renewable manufacturing.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 6.3; PDF p. 19"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The IAA proposal requires FDI above EUR 100 million in batteries, EVs, solar and CRM processing from countries holding over 40 % of global capacity to meet four of six value-added conditions, one of which (at least 50 % EU workforce) is mandatory.",
        "quote": "Investment Authorities shall only approve foreign direct investments made directly by foreign investors that fulfil either four or more of the following six conditions:",
        "source": {
          "label": "European Commission, Proposal for a Regulation on the acceleration of industrial capacity and decarbonisation in strategic sectors (Industrial Accelerator Act), COM(2026) 100 final, 2026/0068(COD) (proposal, not adopted)",
          "url": "https://publications.europa.eu/resource/celex/52026PC0100",
          "date": "2026-03-04",
          "locator": "Article 18(2) (with Article 17(1)–(2) on scope and Article 18(3) on the mandatory workforce condition); PDF p. 48"
        },
        "confidence": "verified",
        "who": "European Commission, Industrial Accelerator Act proposal COM(2026) 100"
      },
      {
        "claim": "Bruegel recommends conditional engagement: neither blocking Chinese EV investment nor absorbing it passively, but using single-market access as leverage.",
        "quote": "Europe should not passively absorb Chinese capital, nor should it seek to block it outright. Instead, it must shape the terms of engagement to align foreign investment with the EU’s climate, industrial and security objectives.",
        "source": {
          "label": "Bruegel (S. Tagliapietra, C. Trasi, G. Sebastian), A smart European strategy for electric vehicle investment from China, Policy Brief 21/2025",
          "url": "https://www.bruegel.org/sites/default/files/2025-07/PB%2021%202025.pdf",
          "date": "2025-07",
          "locator": "Executive summary, p. 1; PDF p. 1"
        },
        "confidence": "verified",
        "who": "Bruegel (Brussels economic think tank)"
      },
      {
        "claim": "Bruegel recommends that all state aid and EU funding for such investment be contingent on measurable investor commitments.",
        "quote": "All state aid and EU-level funding (eg Innovation Fund, Horizon Europe, IPCEIs, EIB) should be made contingent on measurable commitments by investors.",
        "source": {
          "label": "Bruegel (S. Tagliapietra, C. Trasi, G. Sebastian), A smart European strategy for electric vehicle investment from China, Policy Brief 21/2025",
          "url": "https://www.bruegel.org/sites/default/files/2025-07/PB%2021%202025.pdf",
          "date": "2025-07",
          "locator": "Section 4.2; PDF p. 17"
        },
        "confidence": "verified",
        "who": "Bruegel (Brussels economic think tank)"
      },
      {
        "claim": "Rhodium identifies tying local-content or employment commitments to state aid as the WTO-safer route compared with explicit local-content rules, but notes it lets investors shop around between Member States.",
        "quote": "One option is for policymakers to tie local content or other requirements like employment commitments to state aid packages—in short, making access to European subsidies conditional on certain investment criteria.",
        "source": {
          "label": "Rhodium Group, Terms and Conditions Apply: Regulating Chinese EV Manufacturing Investment in Europe (research note)",
          "url": "https://rhg.com/research/terms-and-conditions-apply-regulating-chinese-ev-manufacturing-investment-in-europe/",
          "date": "2024-10-01",
          "locator": "Section \"Conditioning Chinese EV investment\""
        },
        "confidence": "verified",
        "who": "Rhodium Group (independent research firm)"
      },
      {
        "claim": "The Delors Centre supports the IAA approach but judges its leverage weak as drafted and calls for tighter, enforceable conditions backed by trade policy.",
        "quote": "Making selective conditionality effective will require tighter and more enforceable conditions, targeted trade policy to reduce outside options, and a coherent industrial policy framework capable of supporting domestic actors.",
        "source": {
          "label": "Jacques Delors Centre (J. Jansen, A. Leichthammer), Selective Conditionality: The EU’s Emerging Approach to Foreign Investment, policy brief",
          "url": "https://www.delorscentre.eu/fileadmin/2_Research/1_About_our_research/2_Research_centres/6_Jacques_Delors_Centre/Publications/20260511_Policy_Brief_FDI_Jansen_Leichthammer.pdf",
          "date": "2026-05-11",
          "locator": "Summary, p. 1; PDF p. 1"
        },
        "confidence": "verified",
        "who": "Jacques Delors Centre, Hertie School (Berlin think tank)"
      }
    ],
    "esabccRecIds": [],
    "tradeoffs": "WTO and trade law: explicit local-content rules face national-treatment constraints (Rhodium), and the IAA exempts investors covered by EU free-trade or partnership agreements (Article 17(3)), so the regime bites mainly on Chinese investors; China may treat it as discriminatory and retaliate. Effectiveness: Beijing has reportedly told automakers to keep advanced technology at home (Rhodium), so investors may decline joint ventures and supply from China or third countries instead, and the Delors Centre judges the leverage limited as drafted. Deployment cost: delayed or cancelled plants would slow the supply of affordable EVs, which matters for meeting the car CO2 targets. Fiscal: conditions linked to subsidies only work where Member States can pay, which favours fiscally strong states. Climate integrity: neutral if approvals are fast; negative if review times or refusals delay capacity. Administrative burden falls on new national Investment Authorities.",
    "confidence": "verified"
  },
  {
    "id": "ev-demand-support-tied-to-footprint-and-eu-value-added",
    "title": "Tie EV purchase, leasing and corporate-fleet support to vehicle footprint and EU value added, coordinated at EU level",
    "lever": "regulation",
    "addresses": [
      "ev-demand-pull-vs-chinese-bev-imports",
      "car-co2-2025-penalties-vs-investment-capacity",
      "car-co2-2035-target-vs-auto-competitiveness",
      "road-transport-electrification-cuts-oil-import-bill"
    ],
    "pillars": [
      "cleantech",
      "trade",
      "single-market",
      "energy"
    ],
    "recommendation": "Issue the planned Commission Recommendation on demand-side incentives as an EU template that ranks vehicles by a life-cycle environmental score (production emissions, efficiency, size), on the model of the French score environnemental, and that adds a bounded top-up for vehicles and batteries produced in the EU. Apply the same criteria in the corporate-fleet regulation and in Social Climate Fund social-leasing schemes, so that the 60 % of registrations bought by companies and the lower-income households reached by leasing both shift to zero-emission vehicles. Keep the core eligibility test environmental, so that it remains non-discriminatory and favours small, efficient cars.",
    "rationale": "Demand support raises battery-electric sales, which helps manufacturers meet the 2025–2027 and later CO2 targets without weakening them and without diverting money into penalties, and it cuts the oil import bill. Basing the support on production emissions and efficiency rewards cleaner and nearer supply chains, which in practice favours EU-made vehicles, so the same public money serves the climate target and EU value added rather than mostly financing imports.",
    "proposedBy": [
      {
        "claim": "The Automotive Action Plan calls for coordinated national incentive schemes designed to support environmentally sustainable and resilient European production, leading to a Commission Recommendation.",
        "quote": "By now, important lessons have been learnt regarding the effectiveness of such schemes, allowing to optimize their design and support more environmentally sustainable and strategically resilient European production.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section \"Better coordinating Member States’ incentive schemes\"; PDF p. 9"
        },
        "confidence": "verified",
        "who": "European Commission, Automotive Action Plan COM(2025) 95"
      },
      {
        "claim": "The Action Plan identifies corporate fleets as the largest buyer segment and announces a legislative proposal that takes sustainability and resilience criteria into account.",
        "quote": "Vehicles purchased by undertakings currently make up around 60% of car registrations in the EU.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section \"Accelerating the uptake of zero-emission vehicles in corporate fleets\"; PDF p. 8"
        },
        "confidence": "verified",
        "who": "European Commission, Automotive Action Plan COM(2025) 95"
      },
      {
        "claim": "Bruegel recommends EU guidance and funding conditions that steer national EV incentives towards sustainability and supply-chain resilience, and non-price criteria in the corporate-fleet law.",
        "quote": "Encourage member states to align EV incentives with non-price criteria: the EU should promote the adoption of purchase incentives that favour vehicle sustainability and supply chain resilience.",
        "source": {
          "label": "Bruegel (S. Tagliapietra, C. Trasi, G. Sebastian), A smart European strategy for electric vehicle investment from China, Policy Brief 21/2025",
          "url": "https://www.bruegel.org/sites/default/files/2025-07/PB%2021%202025.pdf",
          "date": "2025-07",
          "locator": "Section 4.1; PDF p. 17"
        },
        "confidence": "verified",
        "who": "Bruegel (Brussels economic think tank)"
      },
      {
        "claim": "Bruegel cites the French ecological bonus as the only national scheme aligned with sustainability criteria and notes that its thresholds disqualify most imported Chinese EVs.",
        "quote": "Its ecological bonus excludes vehicles that do not meet specific environmental performance thresholds – criteria that disqualify most imported Chinese EVs",
        "source": {
          "label": "Bruegel (S. Tagliapietra, C. Trasi, G. Sebastian), A smart European strategy for electric vehicle investment from China, Policy Brief 21/2025",
          "url": "https://www.bruegel.org/sites/default/files/2025-07/PB%2021%202025.pdf",
          "date": "2025-07",
          "locator": "Section 3.5; PDF p. 13"
        },
        "confidence": "verified",
        "who": "Bruegel (Brussels economic think tank)"
      },
      {
        "claim": "The current French scheme requires a minimum environmental score and pays a higher coefficient when the vehicle and its battery are produced in Europe.",
        "quote": "The level of enhancement is more important when the vehicle is produced in Europe",
        "source": {
          "label": "French Government, Service-Public.fr, Premium \"boost Electric passenger vehicles\" (official English-language page, machine-translated by the site; verified by the site 20 November 2026)",
          "url": "https://www.service-public.gouv.fr/particuliers/vosdroits/F39188?lang=en",
          "date": "2026-11-20",
          "locator": "Section \"European vehicle production\"; eligibility list states the minimum score of 60"
        },
        "confidence": "verified",
        "who": "French Government (national scheme, cited as a working precedent)"
      },
      {
        "claim": "The IAA proposal would apply a \"made in the European Union\" criterion to financial support for corporate cars and vans.",
        "quote": "the ‘made in the European Union’ criterion for providing financial support for the uptake of corporate cars and vans shall comply with the criteria set out in Part II of Annex III to this Regulation.",
        "source": {
          "label": "European Commission, Proposal for a Regulation on the acceleration of industrial capacity and decarbonisation in strategic sectors (Industrial Accelerator Act), COM(2026) 100 final, 2026/0068(COD) (proposal, not adopted)",
          "url": "https://publications.europa.eu/resource/celex/52026PC0100",
          "date": "2026-03-04",
          "locator": "Article 13; PDF p. 45"
        },
        "confidence": "verified",
        "who": "European Commission, Industrial Accelerator Act proposal COM(2026) 100"
      },
      {
        "claim": "The ESABCC recommends that ZEV incentives prioritise energy- and resource-efficient vehicles.",
        "quote": "EU policies that incentivise the uptake of ZEVs should prioritise the uptake of energy- and resource-efficient ZEVs.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Transport chapter, Recommendation T3; PDF p. 104"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      }
    ],
    "esabccRecIds": [
      "t3-efficient-zev-incentives",
      "w3-social-climate-synergies"
    ],
    "tradeoffs": "WTO: an environmental score based on production emissions and transport distance is arguably origin-neutral, but an explicit \"made in Europe\" top-up (as in the IAA Article 13 and the French coefficient) is origin-based and exposed to national-treatment challenges; Bruegel notes that explicit \"Buy European\" requirements raise compatibility issues with the WTO Government Procurement Agreement and with FTAs. Deployment cost: excluding cheaper imports means fewer EVs per euro of subsidy, unless the score is designed so that low-cost, small EU-made models qualify. Fiscal: purchase support is costly and has been stop-start in several Member States; Social Climate Fund money is finite and also needed for buildings. Climate integrity: support must not become a substitute for the CO2 standards; the IAA Article 14 proposal to give \"made in EU\" small ZEVs extra credit under Regulation (EU) 2019/631 would weaken fleet targets if credits are generous. Distribution: price caps and income targeting are needed so that support does not flow mainly to high-income buyers.",
    "confidence": "verified"
  },
  {
    "id": "eu-battery-and-clean-tech-manufacturing-fund",
    "title": "Pool battery and clean-tech manufacturing support into one EU instrument that covers part of the operating-cost gap",
    "lever": "finance",
    "addresses": [
      "car-co2-2035-target-vs-auto-competitiveness",
      "ev-demand-pull-vs-chinese-bev-imports",
      "nzia-resilience-criteria-vs-deployment-cost",
      "solar-deployment-on-chinese-modules"
    ],
    "pillars": [
      "investment",
      "cleantech",
      "dependencies",
      "single-market"
    ],
    "recommendation": "In the next MFF, consolidate the Battery Booster, the Innovation Fund manufacturing calls and related lines into a single EU clean-tech manufacturing instrument with one application procedure, focused on batteries and other technologies where the EU has a lead or a strategic case. Allow it to fund both capital and time-limited production (operating) support, award it competitively per unit of output, and attach the value-added and diversification conditions of solution 1 to any beneficiary. Funding at EU level, rather than through national state aid, avoids a subsidy race between Member States.",
    "rationale": "EU factories face much higher capital costs than Chinese ones, so the domestic share of the EV and storage value chain will not grow on market terms alone. A common EU instrument lowers that gap for the battery cells on which car decarbonisation depends, which supports both the car CO2 targets (affordable batteries) and the 30–40 % of vehicle value added that sits in the battery. Funding at EU level also lets demand-side resilience criteria (solutions 2 and 4) be met with less deployment-cost penalty.",
    "proposedBy": [
      {
        "claim": "Draghi recommends that the next MFF streamline clean-tech manufacturing funds, concentrate on technologies such as batteries, and offer a single point of entry with capex and opex support.",
        "quote": "Support under the EU budget should offer companies a single point of entry with a uniform application procedure and awarding conditions, and should feature support for both capital expenditure and operational expenditure.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 51; PDF p. 53"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The Automotive Action Plan announces EUR 1.8 billion over two years for EU battery manufacturing from the Innovation Fund and considers EU direct production support.",
        "quote": "The Commission will make available EUR 1.8 billion in the next two years for supporting companies manufacturing batteries in the EU by mobilizing resources from the Innovation Fund.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section \"Battery manufacturing – Battery Booster\"; PDF p. 13"
        },
        "confidence": "verified",
        "who": "European Commission, Automotive Action Plan COM(2025) 95"
      },
      {
        "claim": "The Action Plan considers EU-level production support for battery makers, combinable with state aid.",
        "quote": "The Commission will look into EU direct production support to companies manufacturing batteries in the EU.",
        "source": {
          "label": "European Commission, Industrial Action Plan for the European automotive sector, COM(2025) 95 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0095",
          "date": "2025-03-05",
          "locator": "Section \"Battery manufacturing – Battery Booster\"; PDF p. 13"
        },
        "confidence": "verified",
        "who": "European Commission, Automotive Action Plan COM(2025) 95"
      },
      {
        "claim": "The IEA finds that clean-tech factories cost far more to build in Europe than in China.",
        "quote": "Costs in the United States and Europe are between 65% and 195% more expensive per unit of output capacity.",
        "source": {
          "label": "IEA, Energy Technology Perspectives 2024 (full report; text read from a third-party mirror of the IEA PDF because iea.org returned 403 to this client)",
          "url": "https://www.iea.org/reports/energy-technology-perspectives-2024",
          "date": "2024-10",
          "locator": "Chapter 2; PDF p. 66"
        },
        "confidence": "verified",
        "who": "International Energy Agency (IEA)"
      },
      {
        "claim": "The IEA industry survey finds that the size of the domestic market, not only cost, drives where clean-tech manufacturing locates.",
        "quote": "An IEA industry survey of more than 50 companies highlights the importance of other factors besides cost, notably the size of the domestic market.",
        "source": {
          "label": "IEA, Energy Technology Perspectives 2024 (full report; text read from a third-party mirror of the IEA PDF because iea.org returned 403 to this client)",
          "url": "https://www.iea.org/reports/energy-technology-perspectives-2024",
          "date": "2024-10",
          "locator": "Executive summary / Chapter 2 key findings; PDF p. 30"
        },
        "confidence": "verified",
        "who": "International Energy Agency (IEA)"
      },
      {
        "claim": "The ESABCC recommends continued EU support for low-emission industrial technologies at each stage of development.",
        "quote": "Dedicated EU policies should (continue to) provide support for the development and deployment of new, low-emission industrial technologies at each stage of their development.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Industry chapter, Recommendation I3; PDF p. 83"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      }
    ],
    "esabccRecIds": [
      "i3-low-emission-industrial-tech",
      "kr11-scale-climate-investment"
    ],
    "tradeoffs": "Fiscal cost: operating support for mass manufacturing is open-ended unless capped per unit and time-limited; it competes with deployment funding inside a constrained MFF, and the EU has no agreed successor to the RRF borrowing. Picking winners: concentrating funds risks backing firms that still fail (Draghi himself notes EU clean-tech producers announcing cuts and relocations). WTO: production subsidies contingent on local content are prohibited under the SCM Agreement; output-based subsidies without local-content conditions are actionable but not prohibited and may draw countervailing duties abroad. Climate integrity: positive if it lowers EU battery costs; negative if money is diverted from deployment or if subsidised capacity is sold at a premium that slows EV uptake. Overlap: industrial decarbonisation funding through ETS revenue is handled in the pricing half of this analysis.",
    "confidence": "verified"
  },
  {
    "id": "resilience-criteria-in-auctions-with-capped-eu-funded-premium",
    "title": "Apply resilience and sustainability criteria in renewable auctions within an explicit cost cap, and fund the premium so deployment volume is protected",
    "lever": "energy-system",
    "addresses": [
      "nzia-resilience-criteria-vs-deployment-cost",
      "solar-deployment-on-chinese-modules",
      "wind-deployment-lead-market-for-eu-turbine-makers"
    ],
    "pillars": [
      "cleantech",
      "dependencies",
      "energy"
    ],
    "recommendation": "Keep the NZIA non-price criteria (resilience, sustainability, cybersecurity, ability to deliver) in renewable auctions, but publish per Member State the measured cost difference that the criteria add and keep the existing disproportionate-cost escape clause binding. Fund the cost premium for the resilience share of auctions from an EU-level budget line rather than from national budgets, so that the criteria do not reduce the gigawatts auctioned. Use the 2027 Commission assessment of the criteria to decide whether the IAA proposal to raise the share from 30 % to 40 % of auctioned volume should go ahead, based on observed cost and deployment effects.",
    "rationale": "Non-price criteria create a predictable market for EU-made wind and, potentially, solar equipment and reduce a single-supplier dependency, which supports competitiveness and security of supply. Funding the premium at EU level and capping it means the climate side does not pay through fewer installations, which is the main risk the JRC and the NZIA itself identify.",
    "proposedBy": [
      {
        "claim": "The NZIA already applies non-price criteria to at least 30 % of auctioned volume (or 6 GW a year), with an escape clause where costs rise by more than 15 % per auction.",
        "quote": "Estimated cost differences above 15 % per auction, based on objective and verifiable data, may be presumed by Member States to be disproportionate.",
        "source": {
          "label": "Regulation (EU) 2024/1735 (Net-Zero Industry Act), OJ text as adopted (no consolidated version with later amendments in force at retrieval; IAA amendments are proposals only)",
          "url": "https://publications.europa.eu/resource/celex/32024R1735",
          "date": "2024-06-13",
          "locator": "Article 26(5); Article 26(7) sets the 30 % / 6 GW scope"
        },
        "confidence": "verified",
        "who": "EU co-legislators, Net-Zero Industry Act (Regulation (EU) 2024/1735)"
      },
      {
        "claim": "The IAA proposal would extend the criteria to at least 40 % of auctioned volume or 8 GW a year, raise the cost escape threshold to 20 %, and cap additional consumer compensation in support schemes at 15 % of product cost.",
        "quote": "Paragraphs 1 to 5 shall apply to at least 40% of the volume auctioned per year per Member State or alternatively to at least 8 Gigawatt per year per Member State.",
        "source": {
          "label": "European Commission, Proposal for a Regulation on the acceleration of industrial capacity and decarbonisation in strategic sectors (Industrial Accelerator Act), COM(2026) 100 final, 2026/0068(COD) (proposal, not adopted)",
          "url": "https://publications.europa.eu/resource/celex/52026PC0100",
          "date": "2026-03-04",
          "locator": "Article 34(5)(g), amending NZIA Article 26(7); see also Article 34(5)(f) and new NZIA Article 28a(3); PDF p. 62"
        },
        "confidence": "verified",
        "who": "European Commission, Industrial Accelerator Act proposal COM(2026) 100"
      },
      {
        "claim": "The Clean Industrial Deal calls for non-price sustainability and resilience criteria and EU content requirements consistent with the EU’s international commitments.",
        "quote": "Targeted mandates and non-price criteria for sustainability, resilience as well as EU content requirements in line with the Union’s international legal commitments can align national spending with the EU’s broader decarbonisation and competitiveness agenda",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 3.1; PDF p. 8"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "Draghi recommends a minimum local-production quota in public procurement and CfD auctions, combined with EU-level criteria for innovation and sustainability.",
        "quote": "the report recommends introducing an explicit minimum quota for the local production of selected products and components in public procurement and in CfD auctions and other forms of local production offtake.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 51; PDF p. 53"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The Wind Power Action Plan supports non-price award criteria but asks that their budgetary impact be weighed.",
        "quote": "The use of these elements in auction design should take into consideration the budgetary impact for Member States and the need for simplicity.",
        "source": {
          "label": "European Commission, European Wind Power Action Plan, COM(2023) 669 final",
          "url": "https://publications.europa.eu/resource/celex/52023DC0669",
          "date": "2023-10-24",
          "locator": "Section II, Improved auction design; PDF p. 12"
        },
        "confidence": "verified",
        "who": "European Commission, European Wind Power Action Plan COM(2023) 669"
      },
      {
        "claim": "The JRC, citing the IEA, advises balancing the added costs of local PV manufacturing against its benefits, and reports that EU-made modules remain far dearer than compliant alternatives.",
        "quote": "Policy makers should consider striking a fine balance between the additional costs and benefits of local manufacturing, weighing key priorities such as job creation and energy security",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Photovoltaics in the European Union – 2025 Status Report (JRC144141)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144141/JRC144141_01.pdf",
          "date": "2025",
          "locator": "Section 4.1.1, PDF p. 50"
        },
        "confidence": "verified",
        "who": "Joint Research Centre (JRC), Clean Energy Technology Observatory"
      },
      {
        "claim": "The ESABCC asks that RES support schemes balance least-cost deployment at scale against nurturing innovation.",
        "quote": "find a balance between least-cost RES at scale and nurturing technological innovation",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Energy supply chapter, Recommendation E4; PDF p. 10"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      }
    ],
    "esabccRecIds": [
      "e4-renewables-growth-support",
      "kr3-renewables-investment-outlook"
    ],
    "tradeoffs": "Deployment-cost premium: the JRC reports a fully EU-made PV module at 25.5 EUR ct/Wp for a scaled plant against a current market price of 8.7 EUR ct/Wp, so for solar the premium is large and the criteria may not rescue EU module making at all (the JRC cites a study finding that neither pre-qualification nor award criteria produce a favourable situation for EU manufacturing); the case is stronger for wind, where EU makers are competitive. Fiscal: an EU-funded premium needs new EU budget money; without it, national budgets buy fewer gigawatts. WTO: resilience criteria framed as diversification (no more than 50 % from any single third country) are less exposed than EU-content rules, but both can be challenged; the IAA treats FTA and GPA partners as EU origin for procurement, which limits exposure. Climate integrity: risk of slower deployment if the escape clause is not used when costs rise; the higher IAA thresholds (20 % cost, 40 % volume) increase that risk.",
    "confidence": "verified"
  },
  {
    "id": "multi-year-wind-auction-pipeline-with-indexation",
    "title": "Publish binding multi-year wind auction schedules with indexation and penalties for non-delivery",
    "lever": "energy-system",
    "addresses": [
      "wind-deployment-lead-market-for-eu-turbine-makers",
      "renewables-build-out-cuts-fossil-import-bill",
      "nzia-resilience-criteria-vs-deployment-cost"
    ],
    "pillars": [
      "cleantech",
      "energy",
      "investment"
    ],
    "recommendation": "Require each Member State to publish, and keep updated on the EU auctions platform, a rolling auction calendar with volumes for at least five years that is consistent with its NECP renewables trajectory. Standardise contract design so that two-sided CfDs include price indexation for input costs and penalties for non-execution, and avoid uncapped negative bidding that loads risk onto the supply chain. Report shortfalls against the published volumes in the annual State of the Energy Union.",
    "rationale": "Wind is a clean technology in which EU manufacturers still lead, but their investment in factories depends on visible, steady order books. A predictable auction pipeline delivers the renewables needed for the climate target and for lower fossil imports while giving EU turbine and component makers the demand certainty to expand at home rather than lose share.",
    "proposedBy": [
      {
        "claim": "The Wind Power Action Plan commits to an EU digital platform publishing Member States’ auction planning.",
        "quote": "The Commission will set up an interactive EU digital platform on which the auction planning of the Member States will be published.",
        "source": {
          "label": "European Commission, European Wind Power Action Plan, COM(2023) 669 final",
          "url": "https://publications.europa.eu/resource/celex/52023DC0669",
          "date": "2023-10-24",
          "locator": "Action 2; PDF p. 11"
        },
        "confidence": "verified",
        "who": "European Commission, European Wind Power Action Plan COM(2023) 669"
      },
      {
        "claim": "The Action Plan links auction visibility to manufacturers’ ability to invest in capacity.",
        "quote": "This would help industry better plan their investments in manufacturing capacity, increase their bankability and bolster their business case.",
        "source": {
          "label": "European Commission, European Wind Power Action Plan, COM(2023) 669 final",
          "url": "https://publications.europa.eu/resource/celex/52023DC0669",
          "date": "2023-10-24",
          "locator": "Action 2; PDF p. 11"
        },
        "confidence": "verified",
        "who": "European Commission, European Wind Power Action Plan COM(2023) 669"
      },
      {
        "claim": "The Action Plan calls for penalty clauses for non-execution and price indexation in auctions.",
        "quote": "This should include penalty clauses for non-execution of projects and price indexation to help industry to better cope with cost increases due to inflation",
        "source": {
          "label": "European Commission, European Wind Power Action Plan, COM(2023) 669 final",
          "url": "https://publications.europa.eu/resource/celex/52023DC0669",
          "date": "2023-10-24",
          "locator": "Action 4; PDF p. 13"
        },
        "confidence": "verified",
        "who": "European Commission, European Wind Power Action Plan COM(2023) 669"
      },
      {
        "claim": "The ESABCC recommends stable, long-term RES support schemes and use of NECPs to reveal auction volumes against the climate-neutrality pathway.",
        "quote": "investment outlook should be reinforced through the 2023–2024 NECP process, which can reveal national ambitions regarding RES investments including, for example, volumes of auctions measured against the pace of progress required to achieve climate neutrality by 2050.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Energy supply chapter, Recommendation E4; PDF p. 49"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      },
      {
        "claim": "Draghi records that EU turbine makers still serve most domestic demand but have lost global share to China.",
        "quote": "Europe retains primacy in wind turbine assembly – serving 85% of domestic demand and acting as a net exporter – it has lost significant market shares to China in last few years, declining from 58% in 2017 to 30% in 2022.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 46; PDF p. 48"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The IEA stresses that predictable end-user demand is essential for clean-tech industrial strategies.",
        "quote": "While predictable end-user demand is essential, clean energy transitions will be more affordable and sustainable if recycling, re-use and other forms of material efficiency are given high priority within industrial strategies.",
        "source": {
          "label": "IEA, Energy Technology Perspectives 2024 (full report; text read from a third-party mirror of the IEA PDF because iea.org returned 403 to this client)",
          "url": "https://www.iea.org/reports/energy-technology-perspectives-2024",
          "date": "2024-10",
          "locator": "Chapter 6, PAGE | 472; PDF p. 474"
        },
        "confidence": "verified",
        "who": "International Energy Agency (IEA)"
      }
    ],
    "esabccRecIds": [
      "e4-renewables-growth-support",
      "kr3-renewables-investment-outlook"
    ],
    "tradeoffs": "Fiscal: indexation and two-sided CfDs shift input-cost risk to consumers or budgets; if power prices fall, CfD payments rise. Cost: avoiding negative bidding gives up revenue some governments use to lower bills. Binding schedules reduce flexibility to react to grid constraints or cost spikes and need to be backed by grid build-out to avoid curtailment. WTO: none for the schedule itself; any EU-content element sits under solution 4. Climate integrity: strongly positive if volumes match the NECP trajectory; the risk is that published volumes are set below what the 2030 target needs.",
    "confidence": "verified"
  },
  {
    "id": "stable-heat-pump-demand-and-electricity-tariffs",
    "title": "Give heat pumps stable multi-year support and heat-pump electricity tariffs as the EPBD boiler phase-out is transposed",
    "lever": "energy-system",
    "addresses": [
      "epbd-fossil-boiler-phase-out-lead-market-for-eu-heat-pumps"
    ],
    "pillars": [
      "cleantech",
      "energy",
      "skills"
    ],
    "recommendation": "Use the EPBD transposition and national building renovation plans to set multi-year (at least five-year) heat-pump support programmes with published budgets instead of annual stop-start grants, financed in part by the Social Climate Fund for lower-income households. Encourage Member States to cut the running-cost disadvantage of heat pumps through network-tariff design, such as dedicated heat-pump tariffs or bill refunds as in Denmark, and to extend permitting acceleration to heat networks and large heat pumps. The energy-tax side (Energy Taxation Directive) is covered in the pricing half of this analysis and is not repeated here.",
    "rationale": "The EPBD steers heating away from fossil boilers, and heat pumps are a technology with substantial EU manufacturing and few raw-material dependencies, so stable demand builds an EU lead market while cutting gas use and emissions. The sales collapse after 2022 shows that the link only holds if demand is predictable and running costs are competitive with gas.",
    "proposedBy": [
      {
        "claim": "The JRC reports that industry asks for long-term predictability of support.",
        "quote": "Industrial stakeholders have expressed a need for robust support and long-term predictability from the policymakers to accelerate this transition effectively.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025",
          "locator": "Conclusions; PDF p. 58"
        },
        "confidence": "verified",
        "who": "Joint Research Centre (JRC), Clean Energy Technology Observatory"
      },
      {
        "claim": "The JRC concludes that a lower electricity-to-gas price ratio is needed in several markets.",
        "quote": "A faster uptake of heat pumps requires a lower electricity-gas price ratio in several markets.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025",
          "locator": "Conclusions; PDF p. 58"
        },
        "confidence": "verified",
        "who": "Joint Research Centre (JRC), Clean Energy Technology Observatory"
      },
      {
        "claim": "The JRC cites Denmark’s bill refund for heat-pump households as an example of tariff-based support.",
        "quote": "In Denmark, households with heat pumps can apply for a refund on their electricity bill, resulting in a tariff that can be up to 30-40% lower than the standard rate.",
        "source": {
          "label": "JRC, Clean Energy Technology Observatory: Heat Pumps in the European Union – 2025 Status Report (JRC144191)",
          "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC144191/JRC144191_01.pdf",
          "date": "2025",
          "locator": "Section on technology trends; PDF p. 20"
        },
        "confidence": "verified",
        "who": "Joint Research Centre (JRC), Clean Energy Technology Observatory"
      },
      {
        "claim": "The ESABCC recommends a conducive framework for heat pumps covering pricing, taxation, system integration and supply chains including skills.",
        "quote": "To maintain the current rate of heat pump uptake and, where relevant, shift to innovative district heating, EU policies should create a conducive framework including carbon pricing, energy taxation",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Buildings chapter, Recommendation B3; PDF p. 130"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      },
      {
        "claim": "Draghi recommends extending permitting acceleration to heat networks and heat generators.",
        "quote": "The report recommends extending acceleration measures and emergency regulation to heat networks, heat generators, and hydrogen and carbon capture and storage infrastructure.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 50; PDF p. 52"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      }
    ],
    "esabccRecIds": [
      "b3-heat-pumps-district-heating",
      "b1-ets2-epbd-implementation",
      "s1-skills-investment"
    ],
    "tradeoffs": "Fiscal: multi-year grant programmes lock in spending; network-tariff discounts shift costs to other electricity users unless funded. Distribution: grants tend to go to owner-occupiers who could afford the switch anyway unless targeted. Trade: stable EU demand will also be met by Asian manufacturers and by non-EU brands with EU plants; the JRC notes that the EU heat-pump trade balance turned negative in 2020, so demand alone does not guarantee EU production. Climate integrity: positive; the risk is only of public money supporting oversized or badly installed systems without quality and skills requirements. Overlap: the electricity/gas price ratio is driven mainly by taxes and levies, which belong to the pricing half (ETD revision).",
    "confidence": "verified"
  },
  {
    "id": "crm-joint-purchasing-stockpiles-offtake-and-recycling",
    "title": "Secure critical raw materials through joint purchasing, an EU stockpile, offtake de-risking and binding recycling targets",
    "lever": "trade",
    "addresses": [
      "crma-supply-security-vs-clean-tech-deployment-speed",
      "ev-demand-pull-vs-chinese-bev-imports",
      "permitting-acceleration-shared-bottleneck"
    ],
    "pillars": [
      "dependencies",
      "cleantech",
      "trade",
      "regulation"
    ],
    "recommendation": "Give the Critical Raw Materials Centre announced in RESourceEU a clear mandate and budget for joint purchasing and an EU-level stockpile of battery and magnet materials, and use contracts for difference or guarantees to de-risk offtake agreements between EU users and Strategic Projects. Require Member States to resource their CRMA single points of contact so the 27- and 15-month permit deadlines are met, and introduce material-specific recycling and recovery targets (for example for lithium and rare earths) in the next CRMA and battery-law reviews.",
    "rationale": "Clean-tech deployment depends on raw materials whose supply is concentrated in a few countries. Pooled purchasing, stockpiles and recycling reduce the risk that supply shocks halt EV, wind and storage deployment, while offtake de-risking makes EU extraction, processing and recycling projects bankable. Recycling also lowers primary-material demand and the environmental footprint of the transition.",
    "proposedBy": [
      {
        "claim": "Draghi proposes an EU Critical Raw Material Platform for joint purchasing and EU-level stockpiles.",
        "quote": "The platform would leverage Europe’s market power by aggregating demand for the joint purchasing of critical materials (following the model used in South Korea and Japan) and coordinating the negotiation of joint purchases with producer countries.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 4, printed p. 57; PDF p. 59"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "Draghi recommends mandated staff resources for permitting of Strategic Projects.",
        "quote": "the report recommends additional actions to accelerate the pace of permitting, for example increasing administrative capacity by mandating pre-defined staff resources to be allocated to Strategic Projects.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 4, printed p. 58; PDF p. 60"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The Clean Industrial Deal announces a Critical Raw Material Centre for joint purchasing, with possible stockpile coordination.",
        "quote": "the Commission will set up a dedicated EU Critical Raw Material Centre to jointly purchase raw materials on behalf of interested companies and in cooperation with the Member States.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 5.1; PDF p. 15"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "RESourceEU gives the Centre a mandate for joint purchasing and stockpiles from 2026.",
        "quote": "To ensure the viability of projects and to develop the stockpiles, the Centre will have the necessary mandate to undertake joint purchasing operations and matchmake demand and supply.",
        "source": {
          "label": "European Commission, RESourceEU Action Plan, COM(2025) 945 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0945",
          "date": "2025-12-03",
          "locator": "Section on the European Critical Raw Materials Centre; PDF p. 4"
        },
        "confidence": "verified",
        "who": "European Commission, RESourceEU Action Plan COM(2025) 945"
      },
      {
        "claim": "RESourceEU asks Member States to resource their administrations to meet CRMA permit deadlines.",
        "quote": "all Member States should provide their administration with the necessary resources to abide by the CRMA permitting timelines for Strategic Projects.",
        "source": {
          "label": "European Commission, RESourceEU Action Plan, COM(2025) 945 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0945",
          "date": "2025-12-03",
          "locator": "Section on permitting, PDF p. 7"
        },
        "confidence": "verified",
        "who": "European Commission, RESourceEU Action Plan COM(2025) 945"
      },
      {
        "claim": "The ECA recommends binding recycling targets for individual critical raw materials.",
        "quote": "consider, where technically feasible, introducing binding recycling targets for individual critical raw materials, and realistic collection and recovery targets for waste containing critical raw materials",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Recommendation 4(b); PDF p. 11"
        },
        "confidence": "verified",
        "who": "European Court of Auditors (ECA)"
      },
      {
        "claim": "The ECA recommends prioritising Strategic Projects with EU offtake agreements.",
        "quote": "while prioritising projects that have offtake agreements with EU-based customers",
        "source": {
          "label": "European Court of Auditors, Special report 04/2026: Critical raw materials for the energy transition",
          "url": "https://www.eca.europa.eu/ECAPublications/SR-2026-04/SR-2026-04_EN.pdf",
          "date": "2026",
          "locator": "Recommendation 5; PDF p. 12"
        },
        "confidence": "verified",
        "who": "European Court of Auditors (ECA)"
      }
    ],
    "esabccRecIds": [
      "i1-circular-economy-ceap2",
      "kr12-energy-material-demand-reduction"
    ],
    "tradeoffs": "Fiscal: stockpiles tie up capital and carry storage and price risk; offtake CfDs create contingent liabilities. Market: an EU buyer can push up world prices or crowd out private contracts if poorly designed. Environment and social acceptance: faster mining permits raise water, biodiversity and local-consent concerns, which almost half of Member States named as the primary obstacle to domestic extraction in the ECA survey (SR 04/2026, paragraph 71); climate integrity is not at risk, but nature protection can be. Recycling targets raise costs for battery and magnet makers until volumes grow. WTO: joint purchasing and stockpiling are generally compatible; export-restriction responses by producer countries are a risk.",
    "confidence": "verified"
  },
  {
    "id": "digital-one-stop-permitting-with-deadlines",
    "title": "Make digital one-stop permitting with binding deadlines the norm for renewables, grids and clean-tech factories",
    "lever": "governance",
    "addresses": [
      "permitting-acceleration-shared-bottleneck",
      "renewables-build-out-cuts-fossil-import-bill",
      "wind-deployment-lead-market-for-eu-turbine-makers",
      "crma-supply-security-vs-clean-tech-deployment-speed"
    ],
    "pillars": [
      "regulation",
      "energy",
      "cleantech",
      "digital"
    ],
    "recommendation": "Enforce full transposition of the RED III permitting rules, and adopt the IAA proposal for a single national digital access point and a single permit-granting procedure for manufacturing projects, with completeness checks within 45 days. Make renewables acceleration areas backed by strategic environmental assessment the default route, and fund extra permitting staff through higher administrative fees or EU technical support. Track permitting times per Member State against the legal deadlines, publicly, so that delays become visible.",
    "rationale": "The same administrative bottleneck slows the renewables needed for the climate target and for cheaper power and the factories that matter for competitiveness. Faster, more predictable permits cut capital costs and lead times for both, without lowering any emissions target; assessments done at the level of an acceleration area can keep environmental protection.",
    "proposedBy": [
      {
        "claim": "Draghi recommends digitalising permitting and resourcing permitting authorities.",
        "quote": "Greater focus is also needed on digitalising national permitting processes across the EU and addressing permitting authorities’ lack of resources.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 50; PDF p. 52"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "Draghi proposes last-resort national authorities to decide where local authorities miss a set deadline.",
        "quote": "This revised legislation should appoint last-resort national authorities to ensure the permitting of projects in the event that there is no answer from local authorities after a predetermined time (e.g. 45 days).",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 50; PDF p. 52"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "Draghi proposes making acceleration areas and strategic environmental assessments the rule for renewables.",
        "quote": "Another potential avenue would be for the EU to make renewable acceleration areas and strategic environmental assessments the rule for renewables expansion, replacing individual assessments per project.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Chapter 3, printed p. 50; PDF p. 52"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "The Clean Industrial Deal records slow RED III transposition and calls for one-stop shops and digitalised permitting.",
        "quote": "so far only seven Member States notified full transposition of the more streamlined permitting rules in the new Renewable Energy Directive.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 2.2; PDF p. 6"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The Clean Industrial Deal states that digitalisation speeds permitting and improves predictability.",
        "quote": "Digitalisation plays an important role in the permitting process. It can speed up procedures and give greater timing predictability.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 2.2; PDF p. 6"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The IAA proposal requires a single application and single procedure for industrial manufacturing permits.",
        "quote": "Member States shall establish a single permit-granting procedure based on a single application covering all permits required for industrial manufacturing projects.",
        "source": {
          "label": "European Commission, Proposal for a Regulation on the acceleration of industrial capacity and decarbonisation in strategic sectors (Industrial Accelerator Act), COM(2026) 100 final, 2026/0068(COD) (proposal, not adopted)",
          "url": "https://publications.europa.eu/resource/celex/52026PC0100",
          "date": "2026-03-04",
          "locator": "Article 5(1); Article 4 (single access points); Articles 25–27 (industrial manufacturing acceleration areas); PDF p. 40"
        },
        "confidence": "verified",
        "who": "European Commission, Industrial Accelerator Act proposal COM(2026) 100"
      },
      {
        "claim": "The ESABCC recommends speeding up permitting as part of addressing technology-specific investment risks.",
        "quote": "EU policies should address technology-specific risks and funding gaps by speeding up permitting, removing regulatory uncertainties, and providing tailored financial incentives and solutions where investments are not yet profitable with the current carbon price trajectory",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024)",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Chapter 2 (key recommendations), printed p. 27; PDF p. 28"
        },
        "confidence": "verified",
        "who": "European Scientific Advisory Board on Climate Change (ESABCC)"
      }
    ],
    "esabccRecIds": [
      "kr3-renewables-investment-outlook",
      "e4-renewables-growth-support"
    ],
    "tradeoffs": "Environmental integrity: broad presumptions of overriding public interest and limited exemptions from nature directives (as Draghi suggests) risk biodiversity harm and legal challenge; acceleration areas only protect nature if the strategic assessment is thorough. Public acceptance: shorter consultation can provoke local opposition that later delays projects. Fiscal: extra staff and digital systems cost money, though fees can recover part. Tacit approval is not available in all national legal systems. Climate integrity: positive; WTO: no issue.",
    "confidence": "verified"
  },
  {
    "id": "proportionate-reporting-single-climate-data-set",
    "title": "Keep simplified reporting but protect one standard, digital set of climate data points for transition finance",
    "lever": "governance",
    "addresses": [
      "omnibus-sustainability-reporting-burden-vs-transition-finance-data"
    ],
    "pillars": [
      "regulation",
      "investment",
      "digital"
    ],
    "recommendation": "In the revised ESRS and the voluntary SME standard, retain the core ESRS E1 climate data points (emissions, targets, transition plan, energy) as one common data set, and make that same set the default that banks and large customers may request from smaller firms under the value-chain cap. Deliver the structured digital formats foreseen in Omnibus I so that the data are filed once and reused, and base the scope review on the measured data needs of lenders and supervisors, including a simplified regime for firms between 500 and 1 000 employees as the ECB suggested.",
    "rationale": "Firms named reporting cost as a burden, and Omnibus I cut the scope sharply. A small, standard, machine-readable climate data set keeps most of the cost saving while preserving the emissions and transition-plan data that banks and supervisors use to price transition risk and direct finance to decarbonisation, so simplification does not starve transition finance of information.",
    "proposedBy": [
      {
        "claim": "The ECB recommends retaining most ESRS E1 climate data points in the simplified standards.",
        "quote": "the ECB recommends that most data points under ESRS E1 (climate change) should be retained, along with the most important data points under ESRS E4 (biodiversity and ecosystems).",
        "source": {
          "label": "Opinion of the European Central Bank on the Omnibus I proposals (CON/2025/10), OJ C/2025/3667",
          "url": "https://publications.europa.eu/resource/celex/52025AB0010",
          "date": "2025-07-08",
          "locator": "Paragraph 3.4.2"
        },
        "confidence": "verified",
        "who": "European Central Bank (opinion CON/2025/10)"
      },
      {
        "claim": "The ECB proposes a broader scope combined with simplified, proportionate standards for medium-large firms.",
        "quote": "This option would have the benefit of combining a broad scope of undertakings subject to reporting requirements with simplified and proportionate sustainability reporting standards.",
        "source": {
          "label": "Opinion of the European Central Bank on the Omnibus I proposals (CON/2025/10), OJ C/2025/3667",
          "url": "https://publications.europa.eu/resource/celex/52025AB0010",
          "date": "2025-07-08",
          "locator": "Paragraph 3.1.8"
        },
        "confidence": "verified",
        "who": "European Central Bank (opinion CON/2025/10)"
      },
      {
        "claim": "Draghi recommends harmonised templates, de minimis thresholds and one reporting interface rather than only scope cuts.",
        "quote": "Measures should include requiring harmonised reporting templates, de minimis reporting thresholds, and centralised reporting requirements using one multilingual interface.",
        "source": {
          "label": "M. Draghi, The future of European competitiveness, Part A: A competitiveness strategy for Europe (September 2024)",
          "url": "https://commission.europa.eu/document/download/97e481fd-2dc3-412d-be4c-f152a8232961_en?filename=The%20future%20of%20European%20competitiveness%20_%20A%20competitiveness%20strategy%20for%20Europe.pdf",
          "date": "2024-09-09",
          "locator": "Section on simplification, printed p. 69; PDF p. 71"
        },
        "confidence": "verified",
        "who": "Draghi report (former ECB President, for the European Commission)"
      },
      {
        "claim": "Omnibus I itself asks the Commission to report on standardised digital data formats for sharing sustainability data, including digital VSME reports.",
        "quote": "providing harmonised, standardised and structured digital data formats for efficient business-to-business sharing of activity data, such as electronic invoices or digital VSME reports",
        "source": {
          "label": "Directive (EU) 2026/470 (Omnibus I) amending the CSRD and CSDDD, OJ text of the amending act (pre-consolidation)",
          "url": "https://publications.europa.eu/resource/celex/32026L0470",
          "date": "2026",
          "locator": "Recital 28"
        },
        "confidence": "verified",
        "who": "EU co-legislators, Omnibus I Directive (EU) 2026/470"
      },
      {
        "claim": "Omnibus I requires a review of the new scope based on the data needed to mobilise green investment.",
        "quote": "the Commission should assess the appropriateness of the new scope of Directive (EU) 2022/2464 as amended by this Directive.",
        "source": {
          "label": "Directive (EU) 2026/470 (Omnibus I) amending the CSRD and CSDDD, OJ text of the amending act (pre-consolidation)",
          "url": "https://publications.europa.eu/resource/celex/32026L0470",
          "date": "2026",
          "locator": "Recital 34"
        },
        "confidence": "verified",
        "who": "EU co-legislators, Omnibus I Directive (EU) 2026/470"
      }
    ],
    "esabccRecIds": [
      "adaptation-2026-corporate-disclosure",
      "f1-investment-gap-overview"
    ],
    "tradeoffs": "Burden: any retained data point is a cost that the Draghi report and Omnibus I sought to cut; a common data set requested via the value chain re-imports some cost to SMEs. Coverage: the Omnibus scope cut is already law, so this solution limits but does not reverse the data loss (the ECB estimates the original CSRD covered only around 37 % of CO2 emissions produced by undertakings in the Union, paragraph 3.1 of its opinion). Data quality: voluntary and simplified reports are subject to self-selection and lighter assurance. Fiscal: low. Climate integrity: positive relative to further cuts; neutral relative to the pre-Omnibus regime. WTO: none.",
    "confidence": "verified"
  },
  {
    "id": "cbam-export-leakage-conditional-bridge",
    "title": "Close the CBAM export gap with a temporary, decarbonisation-conditional instrument that hands over to investment support",
    "lever": "trade",
    "addresses": [
      "cbam-export-leakage",
      "ets1-free-allocation-phaseout-cbam-sectors"
    ],
    "pillars": [
      "trade",
      "energy",
      "investment"
    ],
    "recommendation": "Adopt the Temporary Decarbonisation Fund (COM(2025) 990) as a strictly time-limited bridge for exporters of CBAM goods, with payments conditional on verified decarbonisation investment, as the proposal already requires. Do not replace it with unconditional free allocation for the exported share. Instead, sequence it into investment support for export-oriented plants (CCfD auctions under the Industrial Decarbonisation Bank) before 2034, and test any permanent export adjustment against WTO subsidy rules before it is legislated.",
    "rationale": "Exporters of CBAM goods keep the market share that a full carbon cost would cost them in third markets, which protects output and jobs, while conditionality and the hand-over to investment support keep the price signal and the decarbonisation incentive that an unconditional rebate would remove. The UBA assessment finds rebate-type options protect faster but weaken incentives unless conditional, and investment-type options preserve the signal but act later, so a sequence of the two serves both goals.",
    "proposedBy": [
      {
        "claim": "The Commission proposes a Union fund for industry facing a remaining leakage risk, with support conditional on decarbonisation investments, as a bridge pending a long-term solution.",
        "quote": "Support granted by the Fund will be conditional on decarbonisation investments.",
        "source": {
          "label": "European Commission, COM(2025) 990 final, proposal establishing the Temporary Decarbonisation Fund (Council doc. ST 17043/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-17043-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, section 1, PDF p. 3"
        },
        "confidence": "verified",
        "who": "European Commission (Temporary Decarbonisation Fund proposal)"
      },
      {
        "claim": "The Fund is framed as transitional, pending a long-term solution in the ETS review.",
        "quote": "providing a transitional, targeted financial measure addressing certain risks pending the long-term solution",
        "source": {
          "label": "European Commission, COM(2025) 990 final, proposal establishing the Temporary Decarbonisation Fund (Council doc. ST 17043/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-17043-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, section 1, PDF p. 3"
        },
        "confidence": "verified",
        "who": "European Commission (Temporary Decarbonisation Fund proposal)"
      },
      {
        "claim": "Draghi asks to revisit the treatment of exports in CBAM, but says exporter compensation must be tested against trade rules and could trigger offsetting tariffs.",
        "quote": "Compensating exporting industries for increasing ETS costs, in particular for exports to countries with higher product carbon footprints, would have to be assessed against the rules of the international trading system, including the possibility that importers may react by imposing an offsetting tariff.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4 (energy-intensive industries), proposal 7, PDF p. 111"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "ERT asks for a permanent export solution that keeps full free allocation for exported production; this is the unconditional variant this solution does not recommend.",
        "quote": "Establish a permanent CBAM export solution that maintains full free allocation for the share of EU production destined for exports",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], Future of carbon pricing",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "Executive summary bullet list, PDF p. 2"
        },
        "confidence": "verified",
        "who": "European Round Table for Industry (ERT) [industry association]"
      },
      {
        "claim": "UBA finds no single superior option and suggests a sequenced combination of short-term protection and long-term investment support.",
        "quote": "A sequenced combination of options may offer a path forward, securing effective short-term protection while preserving long term decarbonisation incentives.",
        "source": {
          "label": "German Environment Agency (UBA), Climate Change 43/2026, Export Carbon Leakage: Assessment of different policy options in the context of CBAM (interim report) [government agency; assessment, not a recommendation]",
          "url": "https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-07/43_2026_CC.pdf",
          "date": "2026-07",
          "locator": "Abstract, PDF p. 5"
        },
        "confidence": "verified",
        "who": "German Environment Agency (UBA) [assessment, not a recommendation]"
      }
    ],
    "esabccRecIds": [
      "c2-free-allocation-alternatives",
      "i2-carbon-leakage-alternatives"
    ],
    "tradeoffs": "Climate integrity: Draghi notes that supporting emission-intensive exports would go against the objective of incentivising greener production elsewhere (Part B, PDF p. 104), and UBA finds rebate and free-allocation options tend to weaken decarbonisation incentives unless robust conditionality is imposed (abstract, PDF p. 5). ESABCC (2024, PDF p. 218) notes that extending CBAM would still leave the issue of EU exporters unresolved and points to innovation and climate diplomacy rather than to export rebates, so the ESABCC mapping covers the search for alternatives to free allocation, not export rebates as such. Trade law: any export compensation risks being treated as an export subsidy, and importers may respond with offsetting tariffs (Draghi, PDF p. 111). Fiscal: the ECA reports that the Commission estimates TDF revenue at EUR 632 million against expenditure of EUR 265 million, and that the accompanying staff working document did not estimate the additional decarbonisation investment the Fund would trigger (ECA Opinion 13/2026, paras 12 and 14), so its value for money is unproven. Distribution: support flows to the largest exporters of basic materials.",
    "confidence": "verified"
  },
  {
    "id": "cbam-downstream-extension-anti-circumvention",
    "title": "Extend CBAM to at-risk steel- and aluminium-intensive downstream goods and enforce anti-circumvention, keeping the 50-tonne de minimis",
    "lever": "trade",
    "addresses": [
      "cbam-downstream-and-circumvention",
      "cbam-simplification-omnibus",
      "ets1-free-allocation-phaseout-cbam-sectors"
    ],
    "pillars": [
      "trade",
      "single-market",
      "regulation"
    ],
    "recommendation": "Adopt the targeted downstream extension of COM(2025) 989 (the impact assessment's option 2: steel- and aluminium-intensive goods with high leakage risk) together with its anti-circumvention safeguards, and keep the single 50-tonne mass threshold of Regulation (EU) 2025/2083 with its annual review. Decide the treatment of post-consumer scrap so that it does not penalise recycled inputs, and keep complex chemical value chains out of scope until a feasible method exists.",
    "rationale": "Closing the downstream gap removes the dual cost-push that rewards importing finished goods instead of making them in the EU, which protects EU manufacturing value chains. It also keeps the carbon price on embedded emissions, which is the condition for phasing out free allocation without leakage. The 50-tonne threshold keeps the burden on small importers low while at least 99 % of embedded emissions stay in scope.",
    "proposedBy": [
      {
        "claim": "The Commission states that downstream producers face a dual cost-push that would encourage relocation.",
        "quote": "EU producers of these downstream products are faced with a dual cost-push, which would incentivise relocation",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, section 1, PDF p. 3"
        },
        "confidence": "verified",
        "who": "European Commission (CBAM downstream proposal)"
      },
      {
        "claim": "The impact assessment prefers a balanced extension (option 2).",
        "quote": "The impact assessment concludes that option 2 is the preferred option, given the objective to maximise the environmental benefits while limiting the costs in terms of additional complexity and administrative burden.",
        "source": {
          "label": "European Commission, COM(2025) 989 final, proposal extending CBAM to downstream goods and anti-circumvention (Council doc. ST 16973/25)",
          "url": "https://data.consilium.europa.eu/doc/document/ST-16973-2025-INIT/en/pdf",
          "date": "2025-12-17",
          "locator": "Explanatory memorandum, Impact assessment, PDF p. 8"
        },
        "confidence": "verified",
        "who": "European Commission (CBAM downstream proposal)"
      },
      {
        "claim": "The adopted simplification sets a de minimis threshold designed to keep at least 99 % of embedded emissions in scope.",
        "quote": "ensuring that at least 99 % of emissions embedded in imported goods remain within the scope of the CBAM",
        "source": {
          "label": "Regulation (EU) 2025/2083 amending Regulation (EU) 2023/956 (CBAM simplification), as adopted (CELEX 32025R2083)",
          "url": "https://publications.europa.eu/resource/celex/32025R2083",
          "date": "2025-10-08",
          "locator": "Recital on the single mass-based threshold"
        },
        "confidence": "verified",
        "who": "EU co-legislators (CBAM simplification, Regulation (EU) 2025/2083)"
      },
      {
        "claim": "Draghi supports a possible CBAM scope expansion balanced against administrative feasibility.",
        "quote": "expansion must strike a balance between administrative feasibility and the risk of downstream carbon leakage",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 7, PDF p. 110"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "Industry also asks for a downstream extension, limited to products at real leakage risk.",
        "quote": "Expand CBAM to downstream products at factual risk of carbon leakage to preserve Europe’s industrial value chains",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], Future of carbon pricing",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "Executive summary bullet list, PDF p. 2"
        },
        "confidence": "verified",
        "who": "European Round Table for Industry (ERT) [industry association]"
      },
      {
        "claim": "ESABCC recommends monitoring CBAM with a view to expanding it to more products and sectors.",
        "quote": "the European Commission should monitor the introduction of the CBAM carefully, with a view to expanding it to more products and sectors, as stipulated in the CBAM regulation",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Chapter 10, Recommendation C2, PDF p. 209"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation C2)"
      }
    ],
    "esabccRecIds": [
      "c2-free-allocation-alternatives",
      "i2-carbon-leakage-alternatives"
    ],
    "tradeoffs": "Administrative burden rises for importers and customs as more product lines enter scope, which is why the Commission preferred option 2 over a broad extension (COM(2025) 989, PDF p. 8). The Commission also notes that including post-consumer scrap as a precursor could disincentivise the circular economy (PDF p. 9). ERT argues that complex value chains such as chemicals make effective CBAM protection practically infeasible (ERT, PDF p. 6), so the extension cannot cover every downstream good. Trading partners may contest the extension, and downstream EU users pay higher input prices. The de minimis threshold leaves up to 1 % of embedded emissions unpriced and needs the annual review against splitting of consignments.",
    "confidence": "verified"
  },
  {
    "id": "idb-eu-wide-ccfd-auctions",
    "title": "Fund an EU-wide Industrial Decarbonisation Bank that auctions carbon contracts for difference from ETS revenue",
    "lever": "finance",
    "addresses": [
      "industrial-decarbonisation-bank-ets-revenue",
      "innovation-fund-revenue-recycling",
      "ets-review-2026-relief-vs-certainty",
      "ets1-free-allocation-phaseout-cbam-sectors"
    ],
    "pillars": [
      "investment",
      "cleantech",
      "energy"
    ],
    "recommendation": "Legislate the Industrial Decarbonisation Bank in the ETS review (COM(2026) 616) with a ring-fenced allowance volume, and run its main window as EU-wide competitive auctions of carbon contracts for difference (EUR per tonne abated, paid only on verified abatement), with an auction calendar published years ahead. Keep the Innovation Fund for first-of-a-kind technologies so that the 2028–2030 funding gap identified in the impact assessment is closed, and add CBAM revenue to the Bank as ESABCC and Draghi suggest.",
    "rationale": "CCfDs hedge investors against carbon-price swings and pay only once emissions are cut, so they turn the cost of the ETS into bankable revenue for clean production, which addresses both the investment-certainty problem and the leakage pressure from the free-allocation phase-out. EU-wide auctions select the cheapest abatement across the single market, unlike national schemes that require investment at home.",
    "proposedBy": [
      {
        "claim": "Draghi proposes earmarking ETS revenue for energy-intensive industry decarbonisation, including through CCfDs.",
        "quote": "The earmarking of ETS revenues for affected industries could cover additional costs linked to their decarbonisation (e.g. CCfDs for CCS/CCU, plant upgrades, hydrogen, etc.).",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 5, PDF p. 108"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "Draghi notes that CCfDs pay only after abatement is delivered.",
        "quote": "CCfDs only pay to successful bidders once companies have made the investment effectively reducing carbon emissions.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 6, PDF p. 109"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "The Clean Industrial Deal proposes a EUR 100 billion Industrial Decarbonisation Bank.",
        "quote": "the Commission will propose an Industrial Decarbonisation Bank aiming for EUR 100 billion in funding based on funds in the Innovation Fund, additional revenues resulting from parts of the ETS as well as the revision of InvestEU.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 4 (financing), PDF p. 11"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The Bank is to use reserved ETS allowances and carbon contracts for difference.",
        "quote": "It will use ETS allowances reserved for this purpose as part of the architecture of the EU ETS to support projects with carbon emission reduction as a metric to enable technology-neutral support across industrial sectors, including through carbon contracts for difference.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 4 (financing), PDF p. 12"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The ETS review proposes the Bank with EUR 100 billion and requires Member States to spend half of national ETS revenue on ETS-sector decarbonisation.",
        "quote": "Member States will be required to spend 50% of their national ETS revenues on investments to decarbonise ETS sectors.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section: The ETS Review"
        },
        "confidence": "verified",
        "who": "European Commission, ETS review press release IP/26/1596"
      },
      {
        "claim": "Bruegel supports a strong EU-level decarbonisation bank to turn the ETS into cap-and-invest.",
        "quote": "the expansion of EU-level initiatives through the creation of a strong industrial decarbonisation bank to scale up low-carbon investment, can turn the ETS from a cap-and-trade into a cap-and-invest framework",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness, Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 7"
        },
        "confidence": "verified",
        "who": "Bruegel [think tank]"
      },
      {
        "claim": "Industry supports EU-wide IDB auctions with CAPEX and temporary OPEX support.",
        "quote": "The Industrial Decarbonisation Bank recently announced by the Commission could play an important role by organising EU-wide auctions that avoid lengthy State aid procedures and provide both CAPEX and temporary OPEX support for the best projects.",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], Future of carbon pricing",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "Section on ETS revenues, PDF p. 14"
        },
        "confidence": "verified",
        "who": "European Round Table for Industry (ERT) [industry association]"
      }
    ],
    "esabccRecIds": [
      "i3-low-emission-industrial-tech",
      "c6-expand-climate-revenue",
      "kr11-scale-climate-investment"
    ],
    "tradeoffs": "Fiscal: the Bank competes with other uses of auction revenue; the impact assessment notes competing claims on ETS auction revenues (SWD(2026) 616 Part 1, PDF p. 44) and calls its own abatement-cost estimate of the Bank illustrative because the actual impact depends on the final design (PDF p. 34). Climate integrity: CCfDs can lock in support for technologies such as CCS that ESABCC wants targeted at no- or limited-alternative uses, and the strike price must not subsidise abatement the ETS would have delivered anyway. Distribution: EU-wide least-cost auctions concentrate awards where renewables are cheap; the first European Hydrogen Bank auction awarded all seven projects in the Iberian Peninsula and Scandinavia (Draghi Part B, PDF p. 109), which is efficient but can widen regional gaps. Governance: ERT opposes further centralising national revenue (ERT, PDF p. 14). Demand is real: Innovation Fund calls were oversubscribed up to 20 times (SWD(2026) 616 Part 3, PDF p. 155).",
    "confidence": "verified"
  },
  {
    "id": "green-lead-markets-steel-cement",
    "title": "Create lead markets for low-carbon steel and cement with a carbon-intensity label tied to public and private procurement",
    "lever": "regulation",
    "addresses": [
      "ets1-free-allocation-phaseout-cbam-sectors",
      "ets-review-2026-relief-vs-certainty"
    ],
    "pillars": [
      "cleantech",
      "investment",
      "single-market"
    ],
    "recommendation": "Adopt the voluntary carbon-intensity label for steel (from ETS and CBAM data) and the cement label under the Construction Products Regulation, and then require public buyers, through the revision of the Public Procurement Directives, to apply minimum low-carbon criteria for steel and cement in large works contracts. Extend the criteria to private demand where the material share of product value is small, for example steel in cars, as Draghi suggests.",
    "rationale": "A labelled green premium lets producers earn a return on decarbonisation investment from the market, so less protection is needed from free allocation and early movers are rewarded even if the carbon-price path is softened. Using one methodology built on ETS and CBAM data avoids a patchwork of national schemes in the single market.",
    "proposedBy": [
      {
        "claim": "Draghi proposes product carbon-footprint labelling and standardised low-carbon criteria in public procurement.",
        "quote": "Stimulate demand for green products by promoting transparency (e.g. by defining EU standards, such as labelling, for measuring and communicating Product Carbon Footprints (PCFs)). Introduce standardised low-carbon and environmental sustainability criteria for public procurement",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 8, PDF p. 111"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "Draghi identifies the right lead markets as downstream sectors where the material input share is small.",
        "quote": "Appropriate ‘lead markets’ to raise demand for low-carbon EII production are generally downstream industries in which the EII input share in total production value is relatively small (dilluting the required price premium)",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 8, PDF p. 111"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "The Clean Industrial Deal links product labels to public procurement so that producers capture a green premium.",
        "quote": "Product labelling for industrial products, accompanied by the right incentives, is a powerful tool to speed-up the transition to decarbonised manufacturing and ensure that the manufacturers can reap the “green premium” and generate a return on their decarbonisation investments. Linking this label to public procurement, will encourage manufacturers to use it.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 3 (lead markets), PDF p. 9"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The label is to build on ETS data and the CBAM methodology, starting with steel.",
        "quote": "The Industrial Decarbonisation Accelerator Act will develop a voluntary label on the carbon intensity of industrial products, while avoiding duplication, based on a simple methodology with ETS data and building on the CBAM methodology.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 3 (lead markets), PDF p. 9"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "ESABCC recommends exploring standards and public procurement alongside price signals.",
        "quote": "it would be prudent to explore other policy measures to support the demand management and efficiency of materials, such as through spatial planning (see also Section 7.5), standards or public procurement.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Chapter 5, Recommendation I2, PDF p. 82"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation I2)"
      }
    ],
    "esabccRecIds": [
      "i2-carbon-leakage-alternatives"
    ],
    "tradeoffs": "Fiscal: low-carbon criteria raise the cost of public works, and the premium falls on public budgets and, through private criteria, on consumers. Climate integrity: a label is only as good as its method; a scale that rewards relative improvement or scrap use without guarding against reshuffling of low-carbon output between customers can certify little real abatement, so the method must be tied to verified ETS and CBAM data as the Commission proposes. Trade and single market: if criteria are combined with European-preference rules they may be challenged by trading partners and raise prices; if they are national they fragment the market. Volumes from public procurement alone are limited, which is why Draghi points to downstream private lead markets. Status of the Industrial Decarbonisation Accelerator Act and of the steel label was not verified in this pass.",
    "confidence": "verified"
  },
  {
    "id": "shift-taxes-levies-off-electricity",
    "title": "Adopt the Energy Taxation Directive recast and cut electricity taxes and non-energy levies so electricity is taxed below fossil fuels",
    "lever": "pricing",
    "addresses": [
      "etd-revision-blocked",
      "ets1-electricity-price-pass-through"
    ],
    "pillars": [
      "energy",
      "regulation",
      "single-market"
    ],
    "recommendation": "Conclude the 2021 Energy Taxation Directive recast in Council, with fossil fuels in the highest band and electricity in the lowest. Pending unanimity, issue and follow up the Commission recommendation announced in the Clean Industrial Deal and the Affordable Energy Action Plan, so that Member States lower electricity excise towards the EUR 0.5/MWh business minimum, remove non-energy levies from bills and move levies that finance energy policy to the general budget, financed where possible by removing fossil-fuel tax exemptions. If unanimity fails, use enhanced cooperation among willing Member States, as Draghi suggests.",
    "rationale": "Taxes and levies, not only the ETS, make electricity expensive relative to gas, which slows the electrification that both cuts emissions and reduces fossil-import exposure. Rebalancing taxes offsets part of the ETS1 pass-through into power prices without weakening the carbon price itself, and aligns the implicit carbon price across fuels.",
    "proposedBy": [
      {
        "claim": "The Commission asks Member States to conclude the ETD and to lower electricity taxation and remove unrelated levies.",
        "quote": "Member States should also lower taxation levels on electricity and eliminate levies that finance policies unrelated to energy.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 2 (affordable energy), PDF p. 5"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The Action Plan lists the specific options for lowering electricity taxes and levies.",
        "quote": "(iii) eliminate levies that are not energy-related;29 and (iv) shift levies that finance energy policies to the general budget.",
        "source": {
          "label": "European Commission, Action Plan for Affordable Energy, COM(2025) 79 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0079",
          "date": "2025-02-26",
          "locator": "Section 2.1(b) Taxes and levies, action box, PDF p. 9"
        },
        "confidence": "verified",
        "who": "European Commission, Action Plan for Affordable Energy COM(2025) 79"
      },
      {
        "claim": "The Commission states that current electricity taxation slows electrification.",
        "quote": "High taxes on electricity increase bills and the current structure of taxation does not disincentivise the use of fossil fuels over the use of electricity, therefore slowing down electrification and demand for cheap homegrown electricity.",
        "source": {
          "label": "European Commission, Action Plan for Affordable Energy, COM(2025) 79 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0079",
          "date": "2025-02-26",
          "locator": "Section 2.1(b) Taxes and levies, PDF p. 8"
        },
        "confidence": "verified",
        "who": "European Commission, Action Plan for Affordable Energy COM(2025) 79"
      },
      {
        "claim": "Draghi proposes a common maximum level of surcharges, via a subset of Member States if unanimity fails.",
        "quote": "Propose a common maximum level of surcharges (including the different taxes, levies and network charges) across the EU. Legislative reform in this area is subject to unanimity, but cooperation among a sub-set of Member States or guidance on energy taxation may also be considered.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 1 (energy), horizontal proposal 1, PDF p. 38"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "The 2026 Electrification Action Plan proposal aims to ensure electricity is not taxed more heavily than gas.",
        "quote": "The proposal also seeks to make sure that electricity is not taxed more heavily than gas.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section: The Electrification Action Plan"
        },
        "confidence": "verified",
        "who": "European Commission, Electrification Action Plan (IP/26/1596)"
      },
      {
        "claim": "The ETD recast would tax fossil fuels highest and electricity lowest.",
        "quote": "Conventional fossil fuels, such as gas oil and petrol will be taxed at the highest rate and electricity at the lowest rate.",
        "source": {
          "label": "European Parliament Legislative Train, Revision of the Energy Taxation Directive (information updated 20/11/2026)",
          "url": "https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-revision-of-the-energy-taxation-directive",
          "date": "2026-11-20",
          "locator": "Narrative, main changes"
        },
        "confidence": "verified",
        "who": "European Parliament (Legislative Train summary of the ETD recast)"
      },
      {
        "claim": "ESABCC recommends adopting the ETD reform and aligning taxation with emission reduction.",
        "quote": "Recommendation C5. The EU should adopt the proposed reform of the ETD and consider further options for aligning taxation and incentives to reduce emissions.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Chapter 10, Recommendation C5, PDF p. 212"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation C5)"
      }
    ],
    "esabccRecIds": [
      "c5-adopt-etd-reform",
      "kr2-adopt-pending-greendeal",
      "b3-heat-pumps-district-heating"
    ],
    "tradeoffs": "Fiscal: lower electricity taxes and moving levies to the general budget cost public revenue; the Commission itself says such support should be targeted to minimise fiscal costs (COM(2025) 79, PDF p. 9). Political: the ETD needs unanimity and has been blocked, with some ministers citing competitiveness (EP Legislative Train). Climate integrity: cutting electricity taxes without raising fossil-fuel taxation narrows the price gap but does not add a carbon signal, and blanket cuts also subsidise electricity use that could be saved; ESABCC goes further and suggests taxing electricity by its carbon content (PDF p. 212). Distribution: flat cuts benefit large consumers most; ending fossil exemptions raises costs for some users, including commercial transport and heating, which needs targeted compensation.",
    "confidence": "verified"
  },
  {
    "id": "harmonised-conditional-indirect-cost-compensation",
    "title": "Give indirect-cost compensation an EU-funded harmonised floor, conditioned on efficiency and decarbonisation investment",
    "lever": "governance",
    "addresses": [
      "indirect-cost-compensation-uneven",
      "ets1-electricity-price-pass-through",
      "cisaf-state-aid-fiscal-asymmetry"
    ],
    "pillars": [
      "energy",
      "single-market"
    ],
    "recommendation": "In the ETS review, create the harmonised indirect-cost-compensation fund that the impact assessment assessed as option ICC2 (about 5 % of auction revenue), paying a common minimum compensation to eligible electro-intensive installations wherever they are located, with national State aid allowed on top within the Guidelines. Keep the electricity-efficiency benchmarks of the amended Guidelines and add a CISAF-style condition that a share of the aid be reinvested in electrification, flexibility or clean power contracts. Pay the compensation on the basis of emission factors that reflect the falling carbon content of the regional power mix.",
    "rationale": "Compensation offsets the carbon cost passed through electricity prices, which is the main ETS1 channel to industry, while leaving the carbon price intact for power generators. An EU floor removes the advantage that firms in fiscally strong Member States enjoy, and efficiency and reinvestment conditions keep the incentive to electrify and decarbonise.",
    "proposedBy": [
      {
        "claim": "The impact assessment designed an EU-level harmonised compensation fund to reduce single-market distortion. It did not choose it as the preferred option.",
        "quote": "on a harmonised basis in order to reduce distortion of the single market and provide a level playing field for industry.",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment accompanying the ETS review, Part 1 (main report)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_1",
          "date": "2026-07-17",
          "locator": "Section 5 (policy options), PDF p. 44 (printed p. 39)"
        },
        "confidence": "verified",
        "who": "European Commission (ETS review impact assessment, option ICC2)"
      },
      {
        "claim": "The suggested size of the fund is 5 % of auction revenue.",
        "quote": "In option ICC2, it is suggested to limit the ICC fund to 5% of total auction revenues",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 4 (Annex 12: carbon leakage)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_4",
          "date": "2026-07-17",
          "locator": "Annex 12, PDF p. 33 (printed p. 32)"
        },
        "confidence": "verified",
        "who": "European Commission (ETS review impact assessment, Annex 12)"
      },
      {
        "claim": "Draghi asks for EU-harmonised conditions for price relief to avoid relocation driven by unequal national spending capacity.",
        "quote": "Conditions for such price relief have to be harmonised at the EU level to ensure a level playing field between Member States (avoiding relocation due to the uneven spending capacity of Member States or an unclear approach to what is allowed under State aid guidelines).",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 1 (energy), horizontal proposal 2, PDF p. 39"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "Draghi asks that relief preserve efficiency incentives.",
        "quote": "Price relief should be designed to preserve incentives for the necessary flexibility of industrial demand and energy efficiency investments.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 1 (energy), horizontal proposal 2, PDF p. 39"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "The Guidelines limit aid to efficient processes through an electricity-consumption efficiency benchmark.",
        "quote": "The electricity consumption efficiency benchmark ensures that support to inefficient production processes remains limited",
        "source": {
          "label": "Commission Communication C/2026/196 amending the ETS State aid Guidelines (indirect cost compensation), OJ C 5.1.2026 (CELEX 52026XC00196)",
          "url": "https://publications.europa.eu/resource/celex/52026XC00196",
          "date": "2026-01-05",
          "locator": "Amended point (27) of the Guidelines"
        },
        "confidence": "verified",
        "who": "European Commission (amended ETS State aid Guidelines C/2026/196)"
      },
      {
        "claim": "CISAF already conditions electricity price relief on reinvestment of half of the aid.",
        "quote": "Beneficiaries of aid must be required to allocate at least 50 % of the aid amount under this measure to such investments in new or modernised assets.",
        "source": {
          "label": "Commission Communication C/2025/3602, Clean Industrial Deal State Aid Framework (CISAF), OJ C 4.7.2025 (CELEX 52025XC03602)",
          "url": "https://publications.europa.eu/resource/celex/52025XC03602",
          "date": "2025-07-04",
          "locator": "Section 4.5, point (121)"
        },
        "confidence": "verified",
        "who": "European Commission (CISAF, temporary electricity price relief)"
      }
    ],
    "esabccRecIds": [],
    "tradeoffs": "The Commission did not prefer this option: its preferred package continues to encourage compensation via national State aid while calling for it to contribute to decarbonisation (SWD(2026) 616 Part 1, PDF p. 103). The case for harmonisation is weaker than it looks: Annex 12 finds that, in general, Member States that do not currently compensate have little need to do so (Part 4, PDF p. 33), although it lists Spain, Austria, Italy, Romania, Slovakia and Portugal as paying little relative to indirect emissions. Fiscal: 5 % of auction revenue is diverted from decarbonisation spending, and Bruegel criticises the use of revenue derogations to compensate carbon-intensive industry for indirect costs (Bruegel, p. 6). Climate integrity: compensation lowers the effective carbon cost of electricity for recipients; ESABCC's energy-crisis advice (energy-crisis-2023-root-causes) warns against subsidising prices rather than tackling root causes, so no ESABCC recommendation is mapped as support. Compensation addresses only the carbon share of power prices (Part 4, PDF p. 52), not network charges or gas-driven prices. Administrative burden rises where firms receive both EU and national support (Part 4).",
    "confidence": "verified"
  },
  {
    "id": "eu-level-funding-to-curb-state-aid-fragmentation",
    "title": "Back CISAF with EU-level funding and auctions-as-a-service so decarbonisation support does not depend on national fiscal space",
    "lever": "governance",
    "addresses": [
      "cisaf-state-aid-fiscal-asymmetry",
      "industrial-decarbonisation-bank-ets-revenue"
    ],
    "pillars": [
      "single-market",
      "investment",
      "cleantech"
    ],
    "recommendation": "In the 2028–2034 MFF, give the European Competitiveness Fund's clean-transition window enough volume to co-fund the Industrial Decarbonisation Bank, and require that national top-ups to EU auctions (auctions-as-a-service) be open to the EU ranking rather than ring-fenced for domestic sites where possible. Tie the CISAF approvals for industrial decarbonisation aid to these common instruments, and report national aid against a single-market distortion indicator in the State Aid Scoreboard. Consider, as ESABCC suggests, a structural common fiscal capacity to finance it.",
    "rationale": "When support depends on national budgets, firms in fiscally strong Member States decarbonise with more help, which distorts the single market and leaves climate investment hostage to national fiscal space. EU-level funding with common rules keeps the volume of support while selecting projects where abatement is cheapest, which serves both cohesion of the single market and cost-effective decarbonisation.",
    "proposedBy": [
      {
        "claim": "Draghi argues for a more prominent EU-level component in decarbonisation funding.",
        "quote": "There are strong arguments in favour of a more prominent EU-level component in decarbonisation funding. Competition in bidding processes requires a sufficient number of participants in the auction.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 6, PDF p. 108"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "Draghi notes that national auctions tie investment to the funding country.",
        "quote": "Auctions at the national level tend to come with the requirement that investment be made in the respective country.",
        "source": {
          "label": "Draghi report, The future of European competitiveness, Part B: In-depth analysis and recommendations (September 2024)",
          "url": "https://commission.europa.eu/document/download/ec1409c1-d4b4-4882-8bdd-3519f86bbb92_en?filename=The%20future%20of%20European%20competitiveness_%20In-depth%20analysis%20and%20recommendations_0.pdf",
          "date": "2024-09-09",
          "locator": "Section 1, Chapter 4, proposal 6, PDF p. 108"
        },
        "confidence": "verified",
        "who": "Draghi report (Part B)"
      },
      {
        "claim": "The Commission invites Member States to pool resources through auctions-as-a-service.",
        "quote": "The Commission also invites Member States to make more use of grants- and auctions-as-a service as a proven model to pool EU and national resources in a harmonised and State aid compatible competitive selection.",
        "source": {
          "label": "European Commission, The Clean Industrial Deal: A joint roadmap for competitiveness and decarbonisation, COM(2025) 85 final",
          "url": "https://publications.europa.eu/resource/celex/52025DC0085",
          "date": "2025-02-26",
          "locator": "Section 4 (financing), PDF p. 12"
        },
        "confidence": "verified",
        "who": "European Commission, Clean Industrial Deal COM(2025) 85"
      },
      {
        "claim": "The impact assessment finds national State aid approaches inherently fragmented and limited by national fiscal constraints.",
        "quote": "national approaches will remain inherently fragmented, lacking the ability to exploit the economies of scale and efficient allocation of resources the single EU market can provide, and will be limited by national fiscal constraints.",
        "source": {
          "label": "European Commission, SWD(2026) 616, impact assessment, Part 3 (Annex 9: Industrial Decarbonisation Bank)",
          "url": "http://publications.europa.eu/resource/cellar/8230d7bd-8413-11f1-bf5e-01aa75ed71a1.0001.02/DOC_3",
          "date": "2026-07-17",
          "locator": "Annex 9, PDF p. 156 (printed p. 155)"
        },
        "confidence": "verified",
        "who": "European Commission (ETS review impact assessment, Annex 9)"
      },
      {
        "claim": "ESABCC recommends a structural common fiscal capacity to reduce single-market fragmentation.",
        "quote": "A structural common fiscal capacity based on a common debt (see recommendation F4) would help to mitigate the risk of fragmenting the single market.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Recommendation F5, PDF p. 238"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation F5)"
      }
    ],
    "esabccRecIds": [
      "f5-reorient-subsidy-savings",
      "f4-rrf-common-debt-continuation",
      "kr11-scale-climate-investment"
    ],
    "tradeoffs": "Fiscal and political: common debt and a larger EU budget are contested; the impact assessment notes the European Competitiveness Fund proposes EUR 26.2 billion for clean transition and industrial decarbonisation out of EUR 234 billion, with a broader scope than the Innovation Fund and an open legislative outcome (SWD(2026) 616 Part 3, PDF p. 156). Industry (ERT, PDF p. 14) opposes centralising national ETS revenue. Distribution: least-cost EU selection concentrates projects in regions with cheap renewables and storage sites, which can conflict with cohesion goals; the ECB box shows aid is already unevenly spread, reflecting differences in fiscal capacity (ECB Economic Bulletin 4/2026), but it makes no recommendation, so it is used here as diagnosis only. Climate integrity is neutral to positive if selection is by tonnes abated.",
    "confidence": "verified"
  },
  {
    "id": "ets-investment-certainty-msr-conditional-free-allocation",
    "title": "Protect ETS investment certainty: manage price volatility through the MSR and make any extra free allocation conditional on decarbonisation",
    "lever": "pricing",
    "addresses": [
      "ets-review-2026-relief-vs-certainty",
      "ets1-firm-performance-evidence",
      "ets1-free-allocation-phaseout-cbam-sectors"
    ],
    "pillars": [
      "investment",
      "energy",
      "cleantech"
    ],
    "recommendation": "In the 2026 ETS review, keep the post-2030 cap on a trajectory consistent with the 2040 target and handle price volatility through the reformed Market Stability Reserve (the April 2026 end of invalidation, with a buffer above 400 million allowances) rather than by repeated changes to the cap or the CBAM factor. Make every allowance of free allocation granted beyond the legislated phase-out conditional on a verified decarbonisation plan and investments, as the review proposes for part of free allocation, and publish the rules for 2031–2040 early.",
    "rationale": "Ex-post evidence finds that the ETS so far has had negligible or positive effects on firm productivity and investment, so a predictable price is not the main competitiveness risk, while repeated loosening penalises early movers who invested on the expected price. Volatility management through a rule-based reserve and conditional relief gives incumbents breathing space without removing the signal.",
    "proposedBy": [
      {
        "claim": "ESABCC calls for early clarity on post-2030 ETS design to give investment certainty, including the future design of the MSR.",
        "quote": "Recommendation C1. Discussion on carbon pricing in the sectors covered by the EU ETS needs to begin urgently, given the need to provide certainty for long-term investments.",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Chapter 10, Recommendation C1, PDF p. 208"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation C1)"
      },
      {
        "claim": "Bruegel asks policymakers not to water down the ETS and to make free allocation conditional on decarbonisation investment.",
        "quote": "Rather than watering down the ETS, policymakers should thus implement three conditions to encourage investment: 1) oblige companies to invest in decarbonisation initiatives to be eligible for free allocation",
        "source": {
          "label": "Bruegel [think tank], Mramor & Tagliapietra, Europe's emissions trading system is an ally, not an enemy, of industrial competitiveness, Analysis 03/2026",
          "url": "https://www.bruegel.org/analysis/europes-emissions-trading-system-ally-not-enemy-industrial-competitiveness",
          "date": "2026-01-22",
          "locator": "p. 8"
        },
        "confidence": "verified",
        "who": "Bruegel [think tank]"
      },
      {
        "claim": "The Commission proposes an MSR reform for predictability and lower volatility.",
        "quote": "The Commission also proposes a reform of the Market Stability Reserve (MSR) to further strengthen market stability and predictability for investments, maintain liquidity and reduce excessive price volatility.",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section: The ETS Review"
        },
        "confidence": "verified",
        "who": "European Commission (ETS review, MSR reform)"
      },
      {
        "claim": "The review makes part of continued free allocation conditional on decarbonisation investment.",
        "quote": "The proposal combines the continuation of free allocation with making a part conditional on decarbonisation investments to strike a balance between preventing carbon leakage and strengthening incentives to invest in decarbonisation measures.",
        "source": {
          "label": "European Commission, COM(2026) 616 final, proposal amending Directive 2003/87/EC (ETS review)",
          "url": "http://publications.europa.eu/resource/cellar/757bd24a-8413-11f1-bf5e-01aa75ed71a1.0001.03/DOC_1",
          "date": "2026-07-17",
          "locator": "Explanatory memorandum, stakeholder consultation"
        },
        "confidence": "verified",
        "who": "European Commission (ETS review COM(2026) 616)"
      },
      {
        "claim": "Industry, while seeking a lower LRF after 2030, asks for no change before 2030 for regulatory stability.",
        "quote": "to ensure regulatory stability, no changes to the LRF should be made during the remainder of the current trading period (i.e. until the end of 2030).",
        "source": {
          "label": "European Round Table for Industry (ERT) [industry association], Future of carbon pricing",
          "url": "https://ert.eu/wp-content/uploads/2026/06/2026-05-29-ERT-Paper-Future-of-carbon-pricing.pdf",
          "date": "2026-05-29",
          "locator": "Section on the cap trajectory, PDF p. 8"
        },
        "confidence": "verified",
        "who": "European Round Table for Industry (ERT) [industry association]"
      }
    ],
    "esabccRecIds": [
      "c1-ets-cap-to-zero",
      "kr7-ets-fit-for-net-zero",
      "c2-free-allocation-alternatives"
    ],
    "tradeoffs": "This option is partly in tension with the Commission's own relief package (a lower post-2030 linear reduction factor, international credits and slower CBAM phase-out), which many stakeholders back to contain prices (COM(2026) 616, consultation section). A firmer cap means a higher expected carbon price, which feeds into electricity prices for industry and households unless solutions 5 and 6 offset it. A reserve that releases allowances to cap prices adds supply and can weaken cap integrity if its triggers are loose. Conditionality adds administrative work for operators and authorities. Evidence limits: the evaluation finds no large-scale systematic investment leakage so far (SWD(2026) 616 Part 5, PDF p. 144), but also reports small but increasingly significant evidence of carbon leakage in recent analyses, so past results do not guarantee future ones at higher prices.",
    "confidence": "verified"
  },
  {
    "id": "ets2-revenue-social-climate-fund-affordability",
    "title": "Start ETS2 in 2028 with its price safeguards and front-load Social Climate Fund investment for vulnerable households and micro-enterprises",
    "lever": "finance",
    "addresses": [
      "ets2-start-and-price-effects"
    ],
    "pillars": [
      "energy",
      "single-market"
    ],
    "recommendation": "Keep the 2028 start of ETS2 and its price-stability mechanisms (frontloaded auctions, the dedicated reserve and the release of extra allowances at about EUR 45/t in 2020 prices) rather than postponing again. Front-load Social Climate Fund disbursement under Regulation (EU) 2023/955 so that investment in heat pumps, renovation and clean mobility for vulnerable households and micro-enterprises starts before the price arrives, with temporary direct income support within the 37.5 % ceiling. Direct the large ETS2 revenue retained by Member States to the same targets.",
    "rationale": "ETS2 replaces divergent national carbon prices with one EU price and, over time, shields the economy from fossil-price shocks, while its revenue is large enough to offset the regressive effects if it is targeted. Investment support that arrives before the price lowers the cost of compliance for households and small firms and so protects political acceptance, which is the main risk to the instrument.",
    "proposedBy": [
      {
        "claim": "The Fund is designed to support vulnerable households, micro-enterprises and transport users with temporary income support and investment.",
        "quote": "The specific objectives of the Fund shall be to support vulnerable households, vulnerable micro-enterprises and vulnerable transport users, through temporary direct income support and through measures and investments intended to increase the energy efficiency of buildings",
        "source": {
          "label": "Regulation (EU) 2023/955 establishing a Social Climate Fund, as adopted (CELEX 32023R0955; original act, no consolidated version located on Cellar)",
          "url": "https://publications.europa.eu/resource/celex/32023R0955",
          "date": "2023-05-10",
          "locator": "Article 3(2) (original act, pre-consolidation)"
        },
        "confidence": "verified",
        "who": "EU co-legislators (Social Climate Fund Regulation (EU) 2023/955)"
      },
      {
        "claim": "DG ECFIN finds ETS2 revenue sufficient to fully compensate regressive impacts.",
        "quote": "The additional revenues generated by ETS2 should be sufficient to fully compensate regressive impacts.",
        "source": {
          "label": "European Commission DG ECFIN, Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on distributional effects"
        },
        "confidence": "verified",
        "who": "European Commission DG ECFIN"
      },
      {
        "claim": "DG ECFIN describes the ETS2 safeguards against excessive prices.",
        "quote": "additional allowances will be released from the reserve when the ETS2 carbon price reaches EUR 45 per ton CO 2 in 2020 prices",
        "source": {
          "label": "European Commission DG ECFIN, Trends in carbon intensity and the macroeconomic role of the EU Emissions Trading System (Special Issue, Autumn 2025 Economic Forecast)",
          "url": "https://economy-finance.ec.europa.eu/trends-carbon-intensity-and-macroeconomic-role-eu-emissions-trading-system_en",
          "date": "2025-11-17",
          "locator": "Section on ETS2 price-stability design"
        },
        "confidence": "verified",
        "who": "European Commission DG ECFIN"
      },
      {
        "claim": "The Commission names the Social Climate Fund as a tool to lower upfront costs of electrification.",
        "quote": "ETS financial instruments, including the Social Climate Fund and the Industrial Decarbonisation Bank",
        "source": {
          "label": "European Commission press release IP/26/1596 (Electrification Action Plan and ETS review)",
          "url": "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1596",
          "date": "2026-07-17",
          "locator": "Section: The Electrification Action Plan"
        },
        "confidence": "verified",
        "who": "European Commission, Electrification Action Plan (IP/26/1596)"
      },
      {
        "claim": "ESABCC recommends adequately targeting and resourcing the Social Climate Fund.",
        "quote": "the measures compensating for regressive impacts of climate policy instruments, such as the Social Climate Fund and Just Transition Fund, should be adequately targeted and resourced",
        "source": {
          "label": "ESABCC, Towards EU climate neutrality: progress, policy gaps and opportunities (Assessment Report 2024); text as retrieved by the r2-clash-industry agent and copied here",
          "url": "https://climate-advisory-board.europa.eu/reports-and-publications/towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities",
          "date": "2024-01-18",
          "locator": "Recommendation W3 (summary at the start of Chapter 11), PDF p. 229"
        },
        "confidence": "verified",
        "who": "ESABCC (Assessment Report 2024, Recommendation W3)"
      }
    ],
    "esabccRecIds": [
      "w3-social-climate-synergies",
      "c3-ets2-post-2030-reform",
      "b1-ets2-epbd-implementation"
    ],
    "tradeoffs": "Distribution: the price effect is most significant for the two lowest income deciles (DG ECFIN), and the Social Climate Fund (EUR 65 billion over 2026–2032 according to DG ECFIN) is a fraction of total ETS2 revenue, so compensation depends on how Member States use their retained share. Income support is capped at 37.5 % of each Social Climate Plan (Regulation (EU) 2023/955, Art. 8(2)), so investment must carry most of the relief. Climate integrity: the price-release mechanism caps the signal in the early years, and the one-year postponement to 2028 already delays the incentive; German industry (BDI, via Clean Energy Wire) says the delay prolongs disadvantages for smaller firms already under a national price. Fiscal: front-loading needs bridging finance if revenue only arrives from 2028. Whether the Social Climate Fund start date moved with the ETS2 postponement was not verified.",
    "confidence": "verified"
  }
];
