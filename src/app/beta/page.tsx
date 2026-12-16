/**
 * Other modules — /beta
 * ---------------------
 * The site header and the footer show only the eight core modules
 * (M·01–M·08). Everything else that is routed in the app is listed here, so
 * nothing becomes unreachable:
 *
 *   1. Further modules: Scenarios (M·55) and the Indicator Database (M·57).
 *      They live in `src/app/` but are outside the eight-module scope.
 *   2. Beta prototypes (M·09 upwards), source in `beta/modules/<slug>` and
 *      routed through one-line stubs in `src/app/beta/<slug>/page.tsx`.
 *
 * The beta list comes from the registry in `src/lib/beta-modules.ts`, which
 * the home page's beta ribbon reads too. The page is linked from the footer
 * ("Other modules (beta)") and from the home-page ribbon, never from the
 * header.
 */
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import BetaModuleGrid from '@/components/BetaModuleGrid';
import { listBetaModules } from '@/lib/beta-modules';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Other modules (beta) · ESABCC MethodHub',
};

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
  const experimentalModules = await listBetaModules();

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
          The navigation shows the eight core modules (M·01–M·08). The modules below sit outside that scope:
          two further modules, and the beta prototypes, which are experimental and not covered by the
          production guarantees. The beta prototypes are also listed on the home page.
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
        <div className="mt-4">
          <BetaModuleGrid modules={experimentalModules} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
