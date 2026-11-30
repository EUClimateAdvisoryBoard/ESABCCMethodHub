/**
 * Breadcrumb + title band shared by the archive pages. The band copies the
 * layout of an ESABCC report cover: signature teal panel, white title,
 * lighter subtitle, and (on publication pages) the cover image beside it.
 */
import Link from 'next/link';
import { LOGO_WHITE } from './brand';

type Crumb = { label: string; href?: string };

export default function TitleBand({
  crumbs,
  kicker,
  title,
  subtitle,
  cover,
}: {
  crumbs: Crumb[];
  kicker?: string;
  title: string;
  subtitle?: string;
  cover?: string;
}) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mx-auto max-w-[1200px] px-4 pt-5 text-[13px] sm:px-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-grey-600">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {c.href ? (
                <Link href={c.href} className="mh-focus text-[color:var(--es-sea)] hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-[color:var(--es-ink)]">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <section className="mx-auto mt-4 max-w-[1200px] px-0 sm:px-6">
        <div className="flex flex-col-reverse overflow-hidden bg-[color:var(--es-teal)] text-white sm:flex-row">
          <div className="flex flex-1 flex-col justify-center px-6 py-8 sm:px-10 sm:py-12">
            {kicker && (
              <p className="mb-3 inline-block self-start bg-[color:var(--es-teal-dark)] px-2 py-1 text-[12px] font-semibold uppercase tracking-wider">
                {kicker}
              </p>
            )}
            <h1 className="max-w-3xl text-[28px] font-bold leading-tight sm:text-[38px]">{title}</h1>
            {subtitle && <p className="mt-3 max-w-3xl text-[22px] leading-snug text-white/95 sm:text-[26px]">{subtitle}</p>}
          </div>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="hidden w-[260px] object-cover object-top sm:block lg:w-[300px]" />
          ) : (
            <div className="hidden items-end justify-end p-8 sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_WHITE} alt="" width={336} height={237} className="h-[90px] w-auto" />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
