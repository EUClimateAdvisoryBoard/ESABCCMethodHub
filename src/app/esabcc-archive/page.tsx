/**
 * ESABCC archive — "Reports and publications" listing.
 * Records come from `./publications.ts`, newest first.
 */
import Link from 'next/link';
import TitleBand from './TitleBand';
import { PUBLICATIONS, formatDate } from './publications';

export default function EsabccArchiveIndex() {
  const pubs = [...PUBLICATIONS].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <TitleBand
        crumbs={[{ label: 'Home', href: 'https://climate-advisory-board.europa.eu/' }, { label: 'Reports and publications' }]}
        title="Reports and publications"
      />
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <p className="text-[14px] text-grey-600">
          <span className="font-mono tabular-nums">{pubs.length}</span>{' '}
          {pubs.length === 1 ? 'publication' : 'publications'}
        </p>
        <ul className="mt-4 divide-y divide-grey-200 border-y border-grey-200">
          {pubs.map((p) => (
            <li key={p.slug} className="py-6">
              <article className="flex flex-col gap-2">
                <p className="text-[13px] text-grey-600">
                  <span className="font-semibold uppercase tracking-wide text-secondary">{p.type}</span>
                  <span aria-hidden> · </span>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                </p>
                <h2 className="text-xl font-bold leading-snug text-primary">
                  <Link
                    href={`/esabcc-archive/${p.slug}`}
                    className="mh-focus hover:underline"
                  >
                    {p.title}
                    {p.subtitle ? `: ${p.subtitle}` : ''}
                  </Link>
                </h2>
                <p className="max-w-3xl text-[15px] leading-relaxed">{p.summary}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
