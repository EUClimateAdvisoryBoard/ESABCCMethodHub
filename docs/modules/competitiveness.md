# M · 56 — EU Competitiveness Dashboard

!!! tip "Status"
    Beta · route [`/beta/competitiveness`](https://github.com/EUClimateAdvisoryBoard/ESABCCMethodHub/tree/main/beta/modules/competitiveness)

!!! warning "AI-compiled — pending Secretariat verification"
    Compiled 2026-12-01 by six parallel research agents. No separate
    fact-check pass has been run yet. This is not an ESABCC position and must not be cited.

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
4. **Method.** This section sets out the status rules, the integrity check (every `reportId` must resolve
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

## What it does not show

- A gap to the US is not evidence of an EU policy failure, because structural differences explain part of it.
- The pressure ranking depends on how many indicators each pillar happened to receive.
- Comparators are never spliced across sources. As a result, some indicators have no
  benchmark and can only reach watch or context.
- No stored value has been fact-checked. Under the QA rhythm, a separate dated
  `docs-internal/competitiveness-factcheck-YYYY-MM.md` pass is required before
  the module is relied on.
