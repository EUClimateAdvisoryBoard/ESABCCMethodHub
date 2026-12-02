# M · 56 — EU Competitiveness Dashboard

!!! tip "Status"
    Beta · route [`/beta/competitiveness`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/tree/main/beta/modules/competitiveness)

!!! warning "AI-compiled — pending Secretariat verification"
    Compiled 2026-12-01 (v1) and 2026-12-02 (v2) by twelve parallel research
    agents. No separate fact-check pass has been run yet. The common
    solutions are AI-drafted options, not Board recommendations. This is not an ESABCC position and must not be cited.

The module answers one question: **according to the Commission's own DG GROW and DG TRADE
reporting, where is EU competitiveness weakest?** It brings the indicators and
diagnoses of those reports together with live Eurostat series into one sourced dashboard.

## Sources

Six research agents ran in parallel, each with a disjoint scope:

| Agent | Scope |
|-------|-------|
| `grow-asmcr` | Annual Single Market and Competitiveness Report 2026 (COM(2026) 46 + SWD(2026) 30), Competitiveness Compass COM(2025) 30 |
| `grow-innovation` | European Innovation Scoreboard 2026, EU Industrial R&D Investment Scoreboard 2025, Annual Report on European SMEs 2025/26, Startup and Scaleup Strategy COM(2025) 270 |
| `grow-dependencies` | Strategic-dependency SWDs, CRMA benchmarks (Reg. (EU) 2024/1252) with ECA SR 04/2026 status, NZIA / Clean Industrial Deal, Chips Act share |
| `trade-enforcement` | Implementation and Enforcement report COM(2026) 506, the 44th trade defence report COM(2026) 475, market-access barriers, preference utilisation |
| `trade-position` | DG TRADE Statistical Guide 2026, Chief Economist notes, the 2025 US tariffs, Chinese overcapacity |
| `eurostat` | Live Eurostat dissemination API (plus OECD SDMX for venture capital) as the primary-data backbone |
| `r2-structural` (v2) | Draghi and Letta reports, OECD productivity database (same-source EU vs US), simplification savings, State of the Digital Decade 2026 |
| `r2-energy` (v2) | Energy prices and costs report COM(2025) 72, Affordable Energy Action Plan COM(2025) 79, ACER 2026, 2025 Carbon Market Report |
| `r2-clash-pricing` (v2) | ETS1 free allocation and power-price pass-through, CBAM, ETS2, ETD recast, indirect-cost compensation, CISAF, Innovation Fund, Industrial Decarbonisation Bank, 2026 ETS review |
| `r2-clash-industry` (v2) | Car CO2 standards, Chinese BEVs, NZIA resilience criteria, solar on Chinese modules, CRMA, Omnibus I, EPBD and heat pumps, wind, permitting |
| `r2-solutions-pricing` / `r2-solutions-industry` (v2) | Common solutions for each half of the clash map, with sourced proposers and ESABCC-advice links |

Every record carries a URL, a locator and a compile-time confidence flag. The
agents were told to list anything they could not source under "not found"
instead of filling the gap.

## What it shows

1. **Where the problems are.** The eleven pillars are ranked by a stated pressure
   score: 2 × problem indicators + watch indicators + report-diagnosed
   problems − strength indicators − report-diagnosed strengths. The score is an
   ordering device, not a competitiveness index. Selecting a row filters the rest of the page.
2. **Indicator board.** Each card shows the EU value, its same-source
   comparators and target, the EU's earlier point, and a computed status.
   Partner breakdowns and other vintages appear in light grey and are never scored.
3. **What the reports say.** For each pillar, the reports' own diagnosed problems sit
   beside the strengths they record, following the steel-man rule. Each finding has a verbatim quote where one
   was extracted and a one-line climate-transition link.
4. **Where competitiveness meets climate policy** (v2). This is a pillar × kind
   matrix plus 25 clash cards. Each card names the climate instrument and its legal
   reference, the mechanism through which it touches the competitiveness
   problems, any quantified effect, the evidence and **counter-evidence in
   the same card**, and links back to the dashboard records it affects.
   `kind` is *tension*, *mixed* or *alignment*: the reading the cited
   evidence supports, not an ESABCC judgement. Alignments, such as heat pumps
   and wind as EU lead markets, renewables and EVs cutting the fossil import
   bill, and permitting as a shared bottleneck, are recorded as carefully as
   tensions such as CBAM export leakage and the ETS pass-through to power prices.
5. **Common solutions** (v2). There are 18 policy options, each easing at least one
   clash without weakening climate ambition. Each card carries the AI-drafted
   recommendation, why it serves both goals, honest trade-offs (WTO
   exposure, fiscal cost, deployment-cost premium, climate-integrity risk),
   the clashes it resolves, the sources that already propose it, and the
   earlier ESABCC advice it builds on. Those advice links are deep links into the
   Recommendations module and must resolve in `src/data/esabcc-recommendations.ts`.
6. **Method.** This section sets out the status rules, the integrity check (every `reportId` must resolve
   and every record must carry a URL and locator) and the list of items that could not be sourced.

## The status rule

The rule lives in [`model.ts`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/blob/main/beta/modules/competitiveness/model.ts)
and is deterministic. The benchmark is the US where the source gives a US value,
and otherwise the first listed comparator. The gap to the benchmark and the gap to
the target are each read against a ±10 % band, and the worse one wins. The EU's own
trend (with a ±2 % flat band) then moves the status up or down one step:

- **Problem**: more than 10 % behind, and the trend is not improving.
- **Watch**: more than 10 % behind but improving; or 0–10 % behind and worsening; or no benchmark and worsening.
- **Strength**: at least 10 % ahead, or the target is met, and the trend is not worsening.
- **Context**: everything else.

## Cross-reference integrity (v2)

`integrityErrorsV2` in `model.ts` runs at render time and fails loudly if any of the following breaks:
- a clash's `competitivenessRefs` must resolve to a dashboard record;
- every solution must address at least one existing clash and name at least one sourced proposer;
- every ESABCC recommendation id must resolve in the Recommendations registry.

All 379 quotes in v1 and v2 were re-checked as verbatim substrings of the saved source texts.

## What it does not show

- A gap to the US is not evidence of an EU policy failure, because structural differences explain part of it.
- The pressure ranking depends on how many indicators each pillar happened to receive.
- Comparators are never spliced across sources. As a result, some indicators have no
  benchmark and can only reach watch or context.
- The solutions are not costed or modelled. Their trade-offs are stated in prose, and several
  overlap pending proposals (for example the Industrial Accelerator Act COM(2026) 100),
  so they are framed as "adopt, calibrate or condition".
- No stored value has been fact-checked. Under the QA rhythm, a separate dated
  `docs-internal/competitiveness-factcheck-YYYY-MM.md` pass is required before
  the module is relied on.
