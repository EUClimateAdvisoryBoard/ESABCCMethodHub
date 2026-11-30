/**
 * Stand-in thumbnail for a publication with no cover image yet: the
 * signature teal panel, title, subtitle and white logo, in the layout of an
 * ESABCC report cover. Built from the record's own title, not an image.
 */
import { LOGO_WHITE } from './brand';

export default function CoverTile({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex aspect-[360/510] w-full flex-col justify-between bg-[color:var(--es-teal)] p-5 text-white shadow-sm transition-shadow group-hover:shadow-md">
      <div>
        <p className="text-[20px] font-bold leading-tight">{title}</p>
        {subtitle && <p className="mt-2 text-[16px] leading-snug text-white/95">{subtitle}</p>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_WHITE} alt="" width={336} height={237} className="ml-auto h-[56px] w-auto" />
    </div>
  );
}
