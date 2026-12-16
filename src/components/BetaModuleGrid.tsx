/**
 * Beta module tiles
 * -----------------
 * The dashed panel of beta-module tiles, shared by the home-page beta ribbon
 * (`src/app/page.tsx`) and the `/beta` "Other modules" page, so the two
 * render the registry in `src/lib/beta-modules.ts` the same way. Each tile
 * opens the prototype at `/beta/<slug>`.
 */
import Link from 'next/link';
import type { BetaModule } from '@/lib/beta-modules';

export default function BetaModuleGrid({ modules }: { modules: BetaModule[] }) {
  return (
    <div className="border border-dashed border-[#B8BCC2] rounded-sm p-4 sm:p-5 bg-[#FBFBFA]">
      <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {modules.map((m) => (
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
  );
}
