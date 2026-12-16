/**
 * Beta module registry
 * --------------------
 * The canonical list of beta modules: their `M · NN` number, title, route and
 * tile tags. Two pages read it, so they cannot drift apart:
 *
 *   • the home page (`src/app/page.tsx`), which shows the list as the beta
 *     ribbon under the eight core modules, and
 *   • the `/beta` "Other modules" page (`src/app/beta/page.tsx`).
 *
 * Adding a beta module is one entry here; `beta/README.md` holds the prose
 * registry and `docs/overview/beta.md` mirrors both. Module numbers are a
 * stable presentation index: they continue from M·09 upwards, are not reused
 * and are not routing identifiers. Gaps are deliberate (see the note on
 * M · 34–36 below; M · 55 and M · 57 are the Scenarios and Indicator
 * Database modules, which live in `src/app/` and are not beta).
 *
 * Server-only: the FAQ tile shows a live entry count read from the module's
 * source file.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

export interface BetaModule {
  code: string;
  title: string;
  href: string;
  tags: string[];
}

/**
 * Number of FAQ entries, counted in the module's source. Returns null — not
 * zero — when the file cannot be read, so the tile never claims "0 entries"
 * for a module that has them (the count once read a path that no longer
 * existed and silently showed 0).
 */
async function countFaqItems(): Promise<number | null> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), 'beta/modules/faq/page.tsx'), 'utf-8');
    return (raw.match(/^\s+id: '/gm) ?? []).length;
  } catch {
    return null;
  }
}

export async function listBetaModules(): Promise<BetaModule[]> {
  const faqCount = await countFaqItems();
  const faqTags = faqCount === null ? ['Prebunking'] : [`${faqCount} entries`, 'Prebunking'];

  return [
    { code: 'M · 09', title: 'Energy System Modelling', href: '/beta/energy-system',     tags: ['PyPSA', 'NUTS-2'] },
    { code: 'M · 10', title: 'Climate Adaptation',      href: '/beta/climate-adaptation', tags: ['CLIMADA', 'CMIP6'] },
    { code: 'M · 11', title: 'Maritime & Aviation',     href: '/beta/maritime-aviation',  tags: ['SEAMAPS', 'OAG'] },
    { code: 'M · 12', title: 'Climate Finance',         href: '/beta/climate-finance',    tags: ['NGFS v5', 'EIB'] },
    { code: 'M · 13', title: 'Media Monitoring',        href: '/beta/media-monitoring',   tags: ['GDELT', 'MEDIAC'] },
    { code: 'M · 14', title: 'Fact Sheet Builder',      href: '/beta/fact-sheets',        tags: ['Templates', 'LaTeX'] },
    { code: 'M · 15', title: 'FAQ & Prebunking',        href: '/beta/faq',                tags: faqTags },
    { code: 'M · 16', title: 'Funding Sources',         href: '/beta/funding-sources',    tags: ['Horizon', 'DG DIGIT'] },
    { code: 'M · 17', title: 'Strategy & Framework',    href: '/beta/strategy-docs',      tags: ['Strategy', 'PIRs'] },
    { code: 'M · 18', title: 'EU Climate Councils',     href: '/beta/eu-climate-councils', tags: ['67 bodies', 'Leaflet map'] },
    { code: 'M · 19', title: 'Project Management',      href: '/beta/project-management',  tags: ['5 Phases', 'Gantt', 'Manual v2.1'] },
    { code: 'M · 20', title: 'National Climate Policies', href: '/beta/national-climate-policies', tags: ['EU-27', 'climate-laws.org'] },
    { code: 'M · 21', title: 'EU Transition Panorama',  href: '/beta/transition-panorama', tags: ['AR6 pathways', '2040 advice'] },
    { code: 'M · 22', title: 'Transition Stories',     href: '/beta/transition-stories',  tags: ['Cinematic', 'Real photography'] },
    { code: 'M · 23', title: 'Policy Coherence',       href: '/beta/policy-coherence',    tags: ['4-step model', 'Coherence lens'] },
    { code: 'M · 24', title: 'Transition Stories 2',   href: '/beta/transition-stories-2', tags: ['Policy gap report', 'Mind the Gap'] },
    { code: 'M · 25', title: 'Policy Coherence 2.0',   href: '/beta/policy-coherence-2',  tags: ['Sentence blocks', 'ML layer'] },
    { code: 'M · 26', title: 'ETS Endgame & CDR Safety Valve', href: '/beta/ets-cdr-price', tags: ['LIMES-EU', 'CDR price valve'] },
    { code: 'M · 27', title: 'AI Environmental Impact',   href: '/beta/ai-environmental-impact', tags: ['gCO₂e/token', 'Grid demand'] },
    { code: 'M · 28', title: 'Policy Analysis Cookbook', href: '/beta/policy-analysis-cookbook', tags: ['3-phase method', 'Coherence codebook'] },
    { code: 'M · 29', title: 'ETS Wishlist — GHG Impact', href: '/beta/ets-wishlist-impact', tags: ['EPP demands', 'Mt CO₂e setback'] },
    { code: 'M · 30', title: 'Short Formats', href: '/beta/short-formats', tags: ['ETS · LULUCF', 'Energy crisis', 'Intl. flexibilities'] },
    { code: 'M · 31', title: 'Digital & AI Energy Roadmap — Coherence Check', href: '/beta/digital-energy-roadmap', tags: ['COM(2026) 501', 'ESABCC vs goals'] },
    { code: 'M · 32', title: 'Ex-Post Policy Assessment', href: '/beta/ex-post-analysis', tags: ['Counterfactual grid', 'Quant vs qual'] },
    { code: 'M · 33', title: 'Sector Background', href: '/beta/sector-background', tags: ['Industry · Transport', 'Policies · papers'] },
    // Overview Industry (ex M · 34) and the Policy Gap Tracker (ex M · 36) are
    // no longer listed as stand-alone modules. Summer Prep (ex M · 35) is
    // retired too: its pages moved into the Project Workspace projects they
    // belong to (Policy Gap 2.0 / Industry Project) and /beta/summer-prep
    // redirects there. /beta/overview-industry and /beta/policy-gaps stay
    // alive and are reached from the workspace report-page tabs.
    { code: 'M · 34', title: 'Electricity Prices', href: '/beta/electricity-prices', tags: ['Merit order', 'EU · US · China'] },
    { code: 'M · 36', title: 'Policy Targets Register', href: '/beta/policy-targets', tags: ['Verbatim targets', 'Excel export', 'Human-confirmed'] },
    { code: 'M · 37', title: 'ETS Review & Electrification', href: '/beta/ets-review', tags: ['Electrification model', 'ETS reform overview', '17 Jul 2026 package'] },
    { code: 'M · 38', title: 'Impact Assessment — Modelling Results', href: '/beta/impact-assessment', tags: ['SWD(2026) 616', 'Reference figures', 'Screenshots + numbers'] },
    { code: 'M · 39', title: 'EU Green Deal Policy Tracker', href: '/beta/eu-green-deal-policies', tags: ['EGDSF Annex 2', 'Adopted vs reopened', 'Omnibus watch'] },
    { code: 'M · 40', title: 'NECPR 2025 — What Actually Compares', href: '/beta/necpr-targets', tags: ['24 target families', 'EU-27 land sink', 'Data-quality flags'] },
    { code: 'M · 41', title: 'Wildfires & the Land Sink', href: '/beta/wildfire-sink-risk', tags: ['EFFIS 2021-25', 'Lost sink → 2040 target', 'Sensitivity sliders'] },
    { code: 'M · 42', title: 'EU Policy Hierarchy', href: '/beta/policy-hierarchy', tags: ['Treaties → SWDs', 'Mandate rings', 'Moving now', 'EUR-Lex linked'] },
    { code: 'M · 43', title: 'Committed Damages — EU Cost of Climate Change', href: '/beta/committed-damages', tags: ['Kotz et al. (retracted)', '5 damage functions', 'EU-27 sliders'] },
    { code: 'M · 44', title: 'ETS: Impact Assessment ↔ Proposal Mismatch', href: '/beta/ets-ia-proposal-mismatch', tags: ['COM vs SWD(2026) 616', 'Passage screenshots', 'Ranked divergences'] },
    { code: 'M · 45', title: 'Climate Security Ledger', href: '/beta/climate-security', tags: ['Avoided fossil imports', 'Frozen baselines', '2030 exposure'] },
    { code: 'M · 46', title: 'Clean-Tech Manufacturing Scoreboard', href: '/beta/cleantech-manufacturing', tags: ['NZIA 40 %', 'Pace ratios', 'Import HHI'] },
    { code: 'M · 47', title: 'Competitiveness Claims Register', href: '/beta/competitiveness-claims', tags: ['7 vs 7 claims', 'Verdict bands', 'Steel-manned'] },
    { code: 'M · 48', title: 'Critical Raw Materials × 2040 Stress Test', href: '/beta/crm-pathway-stress', tags: ['CRMA benchmarks', '8 materials', 'Months-at-risk'] },
    { code: 'M · 49', title: 'CBAM & Leakage Watch', href: '/beta/cbam-leakage-watch', tags: ['3 indicators', 'Screws & cars gap', 'Event ledger'] },
    { code: 'M · 50', title: 'Grid & Interconnection Security', href: '/beta/grid-security', tags: ['15 % target', 'Investment gap', 'Incident ledger'] },
    { code: 'M · 51', title: 'Climate Investment vs Rearmament', href: '/beta/climate-defence-fiscal', tags: ['Crowd-out slider', 'Ranges not averages', 'MFF 2028-34'] },
    { code: 'M · 52', title: 'Trade Partners & Article 6', href: '/beta/trade-partner-climate', tags: ['8 partners', '260 Mt credit bet', 'Snapshot 2026-08'] },
    { code: 'M · 53', title: 'Policy Targets → Indicators', href: '/beta/policy-target-flows', tags: ['356 targets assessed', 'Sector flow charts', 'Measurement gaps'] },
    { code: 'M · 54', title: 'Summer 2026 Damage Ledger', href: '/beta/summer-2026-damages', tags: ['Heat · fire · low rivers', 'Sourced € figures', 'Preparedness gap'] },
    { code: 'M · 56', title: 'EU Competitiveness Dashboard', href: '/beta/competitiveness', tags: ['DG GROW × DG TRADE', 'Climate clashes', 'Common solutions'] },
  ];
}
