# MethodHub

Internal research workspace for the Secretariat of the European
Scientific Advisory Board on Climate Change (ESABCC). Built and
maintained by CCE5. Packaged to run on EEA infrastructure, not on
Vercel in production.

This README is a quick overview. Every section links into the
[documentation site](https://methodhub.vercel.app/docs/), served under
the app behind the site login, which is the single source of truth.

## At a glance

<p align="center">
  <img src="docs/assets/fig-system-context.svg" alt="MethodHub system context — CCE5 stewards the code, EEA hosts the service, the ESABCC Secretariat uses it daily, and peer EEA units can fork it." width="100%">
</p>

## What is MethodHub?

A Next.js 14 application that bundles the Secretariat's day-to-day
research tooling (reference management, scenario data, news
monitoring, EU policy tracking, content analysis, anonymous voting,
per-project workspaces and recommendation tracking) behind a single
sign-in.

- **Eight core modules (M·01–M·08)** ship in `src/`. They lead the home
  page and are the only modules in the header and footer navigation.
- **Two further routed modules** sit outside the core: Scenarios
  (M·55, `/scenario-pathways`) and the Indicator Database (M·57,
  `/indicator-database`).
- **Forty-six experimental modules** (M·09–M·56; M·35 is retired and
  M·55 is the Scenarios module) live in `beta/modules/` and are reached
  through one-line route stubs in `src/app/beta/`. They are promoted to
  production once the science team signs off.

The beta modules are listed on the home page, in a beta ribbon below
the eight core modules, and again with M·55 and M·57 on the `/beta`
"Other modules" page, linked from the footer; both read the registry in
`src/lib/beta-modules.ts`. Recent work is also attached to
the core module it belongs to and shown in a section bar under the
header: Scenarios (M·55) and the Indicator Database (M·57) under
Data & Scenarios, next to the Eurostat data; the ESABCC
publication archive under the Reference Manager; the EU Competitiveness
Dashboard (M·56, beta) under the EU Policy Navigator. The registry is
[`src/lib/module-sections.ts`](src/lib/module-sections.ts).
[`beta/README.md`](beta/README.md) is the canonical beta registry.

Read more:
[What is MethodHub?](https://methodhub.vercel.app/docs/overview/what-is-methodhub/) ·
[The eight modules](https://methodhub.vercel.app/docs/overview/the-eight-modules/) ·
[Beta parking lot](https://methodhub.vercel.app/docs/overview/beta/) ·
[FAQ (non-technical)](https://methodhub.vercel.app/docs/FAQ-NON-TECHNICAL/).

## The eight core modules

| # | Module | Route | What it does | Docs |
| --- | --- | --- | --- | --- |
| M·01 | Reference Manager | `/references` | Literature library with DOI lookup, PDF annotation and a Word add-in. | [references](docs/modules/references.md) |
| M·02 | Data & Scenarios | `/scenarios` | Eurostat, IPCC AR6 and IIASA scenarios in one queryable explorer. | [scenarios](docs/modules/scenarios.md) |
| M·03 | Secretariat News | `/news-feed` | Curated climate-policy news and the daily 24 h EU briefing. | [news feed](docs/modules/news-feed.md) |
| M·04 | EU Policy Navigator | `/policy-navigator` | Network map of EU climate laws with article-level annotation. | [policy navigator](docs/modules/policy-navigator.md) |
| M·05 | Content Analysis | `/content-analysis` | Hierarchical qualitative coding of policy texts and references. | [content analysis](docs/modules/content-analysis.md) |
| M·06 | Voting Tool | `/voting` | Anonymous Advisory-Board ballots with seven voting systems and live analysis. | [voting tool](docs/modules/voting-tool.md) |
| M·07 | Project Workspace | `/project-workspace` | Per-project binder: indicator databases, member-state matrix, recommendation tracker, meetings. | [project workspace](docs/modules/project-workspace.md) |
| M·08 | Recommendations | `/recommendations` | Advisory-Board recommendation tracker: status and dated uptake events against EU law. | [recommendations](docs/modules/recommendations.md) |

### Other routed modules

| # | Module | Route | What it does | Docs |
| --- | --- | --- | --- | --- |
| M·55 | Scenarios | `/scenario-pathways` | 1,328 EU scenario pathways from the EEA export `EU_six_sectors_export.zip`, screened with movable 2040-advice criteria. Built by [`scripts/build-scenario-pathways.py`](scripts/build-scenario-pathways.py); embargoed Scenario Compass data, served only behind the site login. | [scenario pathways](docs/modules/scenario-pathways.md) |
| M·57 | Indicator Database | `/indicator-database` | Indicators with 2030/2040/2050 benchmarks and progress scores; also downloadable as the Excel workbook "Indicator database v1". The team adds indicators and values on the page by pasting from Excel into a table, as final values or as raw data with a formula; a mark says whether each indicator is validated; a project database starts empty and takes indicators from the general one. A step-by-step slide deck teaches it. AI-compiled, pending Secretariat verification. | [indicator database](docs/modules/indicator-database.md) |

Module index: [modules overview](docs/modules/index.md).

## Repository layout

| Path | Contents |
| --- | --- |
| `src/` | Next.js 14 application: the core modules, shared components, API routes. |
| `beta/` | Experimental modules (M·09–M·56), routed through stubs in `src/app/beta/`. |
| `docs/` | MkDocs source for the `/docs/` documentation subpage. |
| `docs-internal/` | Private QA ledger (fact-checks, audits, reviews); not part of the docs site. |
| `scripts/` | Data pipelines, migration tooling, IT handoff kit. |
| `supabase/` | Postgres migrations. |
| `public/data/` | Static datasets and downloadable masterfiles served by the app. |
| `pypsa-service/`, `bridge-service/` | Optional back-end services (energy-system modelling, bridge). |
| `word-addin/`, `word-addin-app/`, `word-vba/`, `outlook-vba/`, `browser-extension/` | Office and browser clients; see [Clients & extensions](docs/reference/clients.md). |
| `Dockerfile`, `docker-compose.yml` | Single-host demo and production build target. |
| `.github/workflows/` | CI, daily pipelines, docs deployment. |
| `project-documents/` | Source and governance documents (Project Manual, PIRs); reference only, not used by the runtime. |

The pathway-screening export of 24 November 2026 (the three pathway
sets for the EU 2040 and 2050 targets, its CSV/JSON files, working
scripts and decks) also sits at the repository root. Its own README is
[`PATHWAY-SETS-EXPORT.md`](PATHWAY-SETS-EXPORT.md); the maintained
pipeline is [`scripts/pathway-screening/`](scripts/pathway-screening/README.md).
Those files contain embargoed Scenario Compass data: internal use only.

## Infrastructure

MethodHub is packaged for self-hosted deployment on EEA infrastructure.
The Vercel deployment exists only to host the documentation site and a
demo; the production target is a single Docker host inside the EEA
estate, with Postgres on Supabase-compatible storage and an LLM layer
that can be pointed at three different back-ends depending on the
unit's procurement situation.

* [Infrastructure overview](https://methodhub.vercel.app/docs/infrastructure/): the picture in one page.
* [Architecture overview](https://methodhub.vercel.app/docs/infrastructure/architecture/).
* [Stewardship model](https://methodhub.vercel.app/docs/infrastructure/stewardship/): who owns what after handoff.
* [Deployment on EEA](https://methodhub.vercel.app/docs/infrastructure/deployment/): Docker, env, secrets, CI.
* [AI layer — three paths](https://methodhub.vercel.app/docs/infrastructure/ai-layer/): hosted, EEA-internal, on-prem.
* [Copilot — technical deep-dive](https://methodhub.vercel.app/docs/infrastructure/copilot/).
* [Azure Whisper — meeting transcription](https://methodhub.vercel.app/docs/infrastructure/azure-whisper-transcription/).
* [Tech stack](https://methodhub.vercel.app/docs/infrastructure/tech-stack/): Next.js, Postgres, MkDocs and the rest.
* [Data & GDPR](https://methodhub.vercel.app/docs/infrastructure/data-gdpr/): what is stored, what is not, retention.
* [ESABCC publication archive](https://methodhub.vercel.app/docs/infrastructure/esabcc-archive/).

## Vision and roadmap

MethodHub is positioned as a blueprint for other EEA units, not just a
tool for the ESABCC Secretariat.

* [Blueprint for EEA units](https://methodhub.vercel.app/docs/vision/blueprint/).
* [Roadmap](https://methodhub.vercel.app/docs/vision/roadmap/).
* [User Space](https://methodhub.vercel.app/docs/vision/user-space/).
* [Brainstorm — 20 module improvements](https://methodhub.vercel.app/docs/vision/brainstorm-modules-ux-userspace/).
* [Brainstorm — professional UX for the five modules](https://methodhub.vercel.app/docs/vision/brainstorm-pro-ux-five-modules/).
* [Brainstorm — major UI/UX review re-ranked](https://methodhub.vercel.app/docs/vision/brainstorm-modules-uxui-feasibility-rank/).
* [Brainstorm rollout TODO](https://methodhub.vercel.app/docs/vision/brainstorm-rollout-todo/).

## Reference

* [API reference](https://methodhub.vercel.app/docs/reference/api/): every route under `src/app/api/`.
* [Scripts reference](https://methodhub.vercel.app/docs/reference/scripts/): the pipelines and IT handoff kit under `scripts/`.
* [Accessing Eurostat, EEA & EUR-Lex](https://methodhub.vercel.app/docs/how-to-access-eurostat-eea-data/).
* [Component library](https://methodhub.vercel.app/docs/reference/components/) and [design system](https://methodhub.vercel.app/docs/reference/design-system/): tokens, components, ESABCC palette.
* [Clients & extensions](https://methodhub.vercel.app/docs/reference/clients/): Word add-in, VBA macros, browser extension.

## Documentation

The full documentation (module deep-dives, infrastructure, vision,
deployment, GDPR and tech stack) ships as a subpage of MethodHub
itself, at **<https://methodhub.vercel.app/docs/>**, behind the same
site login as the app.

The MkDocs source lives under [`docs/`](docs/README.md) and is built
into `public/docs/` during the Vercel build (see
`scripts/build-docs.sh` and the `vercel-build` script in
`package.json`). A broken MkDocs build breaks the app deploy, so every
new page must be wired into the `mkdocs.yml` nav. To preview locally:

```bash
bash scripts/build-docs.sh   # writes to public/docs/
```

```bash
mkdocs serve                 # http://127.0.0.1:8000
```

Not a developer? The non-technical FAQ is shipped as a PDF at the
repository root:
[`ESABCC-MethodHub-FAQ-non-technical.pdf`](ESABCC-MethodHub-FAQ-non-technical.pdf).

Contributors: the standing working conventions (data honesty rules,
QA rhythm, beta-module checklist, design system, verification gates)
are in [`CLAUDE.md`](CLAUDE.md).

## Contact

* **Code stewardship (CCE5): Sebastian Franz.**
  <sebastian.franz@esabcc.europa.eu>
* **About the Board.**
  <https://climate-advisory-board.europa.eu>

Please ask CCE5 before pulling design details from this repository
directly; the docs site is the single source of truth for the current
architecture.
