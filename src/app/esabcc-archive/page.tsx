/**
 * ESABCC archive — "Reports and publications" listing: cover cards, newest
 * first, with a topic filter kept in the URL (`?topic=`).
 */
import Link from 'next/link';
import TitleBand from './TitleBand';
import CoverTile from './CoverTile';
import { PUBLICATIONS, formatDate } from './publications';

const ALL = 'All';

export default function EsabccArchiveIndex({ searchParams }: { searchParams: { topic?: string } }) {
  const topics = [ALL, ...Array.from(new Set(PUBLICATIONS.map((p) => p.topic))).sort()];
  const active = topics.includes(searchParams.topic ?? '') ? (searchParams.topic as string) : ALL;
  const pubs = active === ALL ? PUBLICATIONS : PUBLICATIONS.filter((p) => p.topic === active);

  return (
    <>
      <TitleBand
        crumbs={[{ label: 'Home', href: 'https://climate-advisory-board.europa.eu/' }, { label: 'Reports and publications' }]}
        title="Reports and publications"
        subtitle="Scientific advice, reports and recommendations of the Advisory Board"
      />

      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <nav aria-label="Filter by topic" className="flex flex-wrap gap-2">
          {topics.map((t) => {
            const on = t === active;
            return (
              <Link
                key={t}
                href={t === ALL ? '/esabcc-archive' : `/esabcc-archive?topic=${encodeURIComponent(t)}`}
                aria-current={on ? 'true' : undefined}
                scroll={false}
                className={`mh-focus rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                  on
                    ? 'border-[color:var(--es-teal-dark)] bg-[color:var(--es-teal-dark)] text-white'
                    : 'border-grey-300 bg-white hover:border-[color:var(--es-teal)]'
                }`}
              >
                {t}
              </Link>
            );
          })}
        </nav>

        <p className="mt-5 text-[14px] text-grey-600">
          <span className="font-mono tabular-nums">{pubs.length}</span> {pubs.length === 1 ? 'publication' : 'publications'}
        </p>

        {pubs.length === 0 ? (
          <p className="mt-6 rounded-sm bg-[color:var(--es-mist)] p-6 text-[15px]">No publications under this topic.</p>
        ) : (
          <ul className="mt-4 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {pubs.map((p) => (
              <li key={p.slug}>
                <article className="group flex h-full flex-col">
                  <Link href={`/esabcc-archive/${p.slug}`} className="mh-focus block" tabIndex={-1} aria-hidden>
                    {p.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.cover}
                        alt=""
                        loading="lazy"
                        width={360}
                        height={510}
                        className="aspect-[360/510] w-full border border-grey-200 object-cover object-top shadow-sm transition-shadow group-hover:shadow-md"
                      />
                    ) : (
                      <CoverTile title={p.title} subtitle={p.subtitle} />
                    )}
                  </Link>
                  <p className="mt-3 text-[12px] font-semibold uppercase tracking-wide text-[color:var(--es-teal-dark)]">
                    {p.type ?? p.topic}
                  </p>
                  <h2 className="mt-1 text-[17px] font-bold leading-snug">
                    <Link href={`/esabcc-archive/${p.slug}`} className="mh-focus hover:text-[color:var(--es-sea)] hover:underline">
                      {p.title}
                    </Link>
                  </h2>
                  {p.subtitle && <p className="mt-1 text-[14px] leading-snug text-grey-600">{p.subtitle}</p>}
                  <p className="mt-auto pt-2 text-[13px] text-grey-600">
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
