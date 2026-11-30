/**
 * Breadcrumb + page-title band shared by the archive pages, modelled on
 * the blue title band of the official ESABCC website.
 */
import Link from 'next/link';

type Crumb = { label: string; href?: string };

export default function TitleBand({
  crumbs,
  kicker,
  title,
  subtitle,
}: {
  crumbs: Crumb[];
  kicker?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-primary text-white">
      <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-6 sm:px-6 sm:pb-12">
        <nav aria-label="Breadcrumb" className="text-[13px] text-white/80">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>›</span>}
                {c.href ? (
                  <Link href={c.href} className="mh-focus hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {kicker && (
          <p className="mt-6 text-[13px] font-semibold uppercase tracking-wider text-primary-lightest">
            {kicker}
          </p>
        )}
        <h1 className="mt-2 max-w-4xl text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-3xl text-lg text-white/90 sm:text-xl">{subtitle}</p>}
      </div>
    </section>
  );
}
