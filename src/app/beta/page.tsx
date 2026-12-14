/**
 * Other modules — /beta
 * ---------------------
 * The home page, the site header and the footer show only the eight core
 * modules (M·01–M·08). Everything else that is routed in the app is listed
 * here, so nothing becomes unreachable:
 *
 *   1. Further modules: Scenarios (M·55) and the Indicator Database (M·57).
 *      They live in `src/app/` but are outside the eight-module scope.
 *   2. Beta prototypes (M·09 upwards), source in `beta/modules/<slug>` and
 *      routed through one-line stubs in `src/app/beta/<slug>/page.tsx`.
 *
 * `experimentalModules` below is the canonical registry of beta module
 * numbers and tiles (it moved here from `src/app/page.tsx`). The page is
 * linked only from the footer ("Other modules (beta)"), never from the
 * header.
 */
import Link from 'next/link';
import fs from 'node:fs/promises';
import path from 'node:path';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Other modules (beta) · ESABCC MethodHub',
};

async function countFaqItems(): Promise<number> {
  try {
    const raw = await fs.readFile(
      path.join(process.cwd(), 'beta/modules/faq/page.tsx'),
      'utf-8'
    );
    return (raw.match(/^\s+id: '/gm) ?? []).length;
  } catch {
    return 0;
  }
}

// Routed modules that sit outside the eight-module scope but are not beta.
const furtherModules = [
  {
    code: 'M · 55',
    title: 'Scenarios',
    description:
      'EU scenario pathways under the 2040 screening: move the 2050 net-GHG tolerance, the 2040 window, the ESABCC filter and the risk levels, and every sector chart recomputes.',
    href: '/scenario-pathways',
  },
  {
    code: 'M · 57',
    title: 'Indicator Database',
    description:
      'Every progress indicator with its source, series, framework location, 2030/2040/2050 benchmarks and WEM/WAM. Choose benchmarks, period and method; charts, required change and scores follow.',
    href: '/indicator-database',
  },
];

export default async function OtherModulesPage() {
  const faqCount = await countFaqItems();

  const experimentalModules = [
    { code: 'M · 09', title: 'Energy System Modelling', href: '/beta/energy-system',     tags: ['PyPSA', 'NUTS-2'] },
    { code: 'M · 10', title: 'Climate Adaptation',      href: '/beta/climate-adaptation', tags: ['CLIMADA', 'CMIP6'] },
    { code: 'M · 11', title: 'Maritime & Aviation',     href: '/beta/maritime-aviation',  tags: ['SEAMAPS', 'OAG'] },
    { code: 'M · 12', title: 'Climate Finance',         href: '/beta/climate-finance',    tags: ['NGFS v5', 'EIB'] },
    { code: 'M · 13', title: 'Media Monitoring',        href: '/beta/media-monitoring',   tags: ['GDELT', 'MEDIAC'] },
    { code: 'M · 14', title: 'Fact Sheet Builder',      href: '/beta/fact-sheets',        tags: ['Templates', 'LaTeX'] },
    { code: 'M · 15', title: 'FAQ & Prebunking',        href: '/beta/faq',                tags: [`${faqCount} entries`, 'Prebunking'] },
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

  return (
    <div className="min-h-screen bg-white text-[#3D5265]">
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#E87722] font-semibold">
          <span className="inline-block w-6 border-t border-[#E87722] align-middle mr-2" />
          Outside the eight-module scope
        </p>
        <h1 className="mt-3 text-[24px] sm:text-[32px] font-bold text-[#3D5265] leading-[1.15]">
          Other modules
        </h1>
        <p className="mt-3 max-w-3xl text-[13.5px] text-[#3D5265]/75 leading-relaxed">
          MethodHub presents eight modules (M·01–M·08) on the home page and in the navigation. The modules
          below are still available, but they are not part of that scope: two further modules, and the beta
          prototypes, which are experimental and not covered by the production guarantees.
        </p>
        <div className="mt-4 max-w-3xl border border-[#E87722]/40 bg-[#FFF7EE] px-4 py-3 rounded-sm text-[12.5px] text-[#3D5265]">
          Beta modules are prototypes. Many contain AI-compiled content that is pending Secretariat verification;
          each module page states its own status and caveats.
        </div>

        <h2 className="mt-10 text-[18px] sm:text-[20px] font-bold text-[#3D5265]">Further modules</h2>
        <div className="mt-2 border-t border-[#3D5265]" />
        <div className="mt-4 grid gap-3 sm:gap-4 sm:grid-cols-2">
          {furtherModules.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="group bg-white border border-[#E6E7E8] p-4 sm:p-5 rounded-sm hover:border-[#00928F] hover:shadow-md transition flex flex-col mh-focus"
            >
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#8A95A3]">{m.code}</span>
              <h3 className="mt-2 text-[15.5px] font-bold text-[#3D5265] group-hover:text-[#00928F] transition">
                {m.title}
              </h3>
              <p className="mt-2 text-[12px] text-[#3D5265]/75 leading-relaxed flex-1">{m.description}</p>
              <span className="mt-3 text-[12px] font-semibold text-[#E87722]">Open module →</span>
            </Link>
          ))}
        </div>

        <h2 className="mt-10 text-[18px] sm:text-[20px] font-bold text-[#3D5265]">
          Beta prototypes{' '}
          <span className="font-mono text-[13px] font-normal text-[#8A95A3] tabular-nums">
            ({experimentalModules.length})
          </span>
        </h2>
        <div className="mt-2 border-t border-[#3D5265]" />
        <div className="mt-4 border border-dashed border-[#B8BCC2] rounded-sm p-4 sm:p-5 bg-[#FBFBFA]">
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experimentalModules.map((m) => (
              <Link
                key={m.code}
                href={m.href}
                className="group relative bg-white border border-[#E6E7E8] p-3 rounded-sm hover:border-[#E87722] hover:shadow-md transition flex flex-col mh-focus"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#8A95A3]">{m.code}</span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#E87722]">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E87722]" aria-hidden />
                    Beta
                  </span>
                </div>
                <h3 className="mt-2 text-[13.5px] font-bold text-[#3D5265] leading-snug group-hover:text-[#E87722] transition">
                  {m.title}
                </h3>
                <div className="mt-2 pt-2 border-t border-dashed border-[#D1D5DB] font-mono text-[10px] tracking-[0.1em] uppercase text-[#8A95A3]">
                  {m.tags.join('  ·  ')}
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] text-[#3D5265]/70">
            Source in repo: <code className="font-mono text-[11px] bg-white border border-[#E6E7E8] px-1.5 py-0.5 rounded-sm">beta/modules/&lt;slug&gt;/page.tsx</code>
            &nbsp;·&nbsp; Routed via <code className="font-mono text-[11px] bg-white border border-[#E6E7E8] px-1.5 py-0.5 rounded-sm">src/app/beta/&lt;slug&gt;/page.tsx</code>.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
