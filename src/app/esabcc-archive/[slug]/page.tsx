/**
 * ESABCC archive — single publication page: title band, downloads, and
 * the press release rendered as text. Statically generated from
 * `../publications.ts`.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TitleBand from '../TitleBand';
import { PUBLICATIONS, getPublication, formatDate, type ArchiveFile } from '../publications';

export function generateStaticParams() {
  return PUBLICATIONS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const pub = getPublication(params.slug);
  return pub ? { title: pub.title, description: pub.summary ?? pub.subtitle } : {};
}

function DownloadCard({ file }: { file: ArchiveFile }) {
  return (
    <a
      href={file.href}
      download
      className="mh-focus group flex items-center gap-4 rounded-sm border border-grey-300 bg-white p-4 transition-colors hover:border-primary"
    >
      <span
        aria-hidden
        className="grid h-12 w-10 shrink-0 place-items-center rounded-sm bg-accent-red text-[11px] font-bold text-white"
      >
        PDF
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug text-primary group-hover:underline">
          {file.label}
        </span>
        <span className="mt-0.5 block font-mono text-[12px] tabular-nums text-grey-600">PDF · {file.size}</span>
      </span>
      <span className="shrink-0 rounded-sm bg-primary px-3 py-1.5 text-[13px] font-semibold text-white group-hover:bg-primary-light">
        Download
      </span>
    </a>
  );
}

export default function EsabccPublicationPage({ params }: { params: { slug: string } }) {
  const pub = getPublication(params.slug);
  if (!pub) notFound();
  const pr = pub.pressRelease;

  return (
    <>
      <TitleBand
        crumbs={[
          { label: 'Home', href: 'https://climate-advisory-board.europa.eu/' },
          { label: 'Reports and publications', href: '/esabcc-archive' },
          { label: pub.title },
        ]}
        kicker={pub.type}
        title={pub.title}
        subtitle={pub.subtitle}
      />

      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column: summary + press release text */}
        <div className="min-w-0">
          <p className="text-[13px] text-grey-600">
            Published <time dateTime={pub.date}>{formatDate(pub.date)}</time>
          </p>
          {pub.summary && <p className="mt-3 text-lg leading-relaxed text-tertiary-dark">{pub.summary}</p>}

          {pub.reportIsPlaceholder && (
            <div role="note" className="mt-6 rounded-sm border-l-4 border-accent-orange bg-surface-orange p-4 text-[14px] text-tertiary-dark">
              <strong>Preview.</strong> The report file on this page is a placeholder and not the
              final Science-for-Policy brief. The press release is the final version.
            </div>
          )}

          {pr && (
          <article className="mt-10 border-t border-grey-200 pt-8" aria-labelledby="press-release">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-secondary">Press release</p>
            <h2 id="press-release" className="mt-2 text-2xl font-bold leading-snug text-primary">
              {pr.headline}
            </h2>
            {/* The standfirst usually doubles as the page lead; show it only if it differs. */}
            {pr && pr.standfirst !== pub.summary && (
              <p className="mt-4 text-[17px] font-semibold leading-relaxed text-tertiary-dark">{pr.standfirst}</p>
            )}

            <div className="mt-6 space-y-5 text-[16px] leading-relaxed">
              {pr.body.map((b, i) => {
                switch (b.type) {
                  case 'h2':
                    return (
                      <h3 key={i} className="pt-4 text-xl font-bold text-primary">
                        {b.text}
                      </h3>
                    );
                  case 'p':
                    return <p key={i}>{b.text}</p>;
                  case 'quote':
                    return (
                      <figure key={i} className="border-l-4 border-secondary bg-surface-teal px-5 py-4">
                        <figcaption className="text-[15px] font-semibold text-tertiary-dark">{b.speaker}</figcaption>
                        <blockquote className="mt-2 italic">“{b.text}”</blockquote>
                      </figure>
                    );
                  case 'ol':
                    return (
                      <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary">
                        {b.items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ol>
                    );
                }
              })}
            </div>

            <section className="mt-10 rounded-sm bg-grey-50 p-5 text-[14px] leading-relaxed">
              <h3 className="font-semibold text-tertiary-dark">
                About the European Scientific Advisory Board on Climate Change
              </h3>
              <p className="mt-2">{pr.about}</p>
              <p className="mt-3">
                Press contact: {pr.contact.name} /{' '}
                <a href={`mailto:${pr.contact.email}`} className="mh-focus text-primary underline underline-offset-2">
                  {pr.contact.email}
                </a>
              </p>
            </section>
          </article>
          )}
        </div>

        {/* Sidebar: downloads */}
        <aside className="order-first lg:order-none lg:sticky lg:top-6 lg:self-start" aria-labelledby="downloads">
          <h2 id="downloads" className="text-[13px] font-semibold uppercase tracking-wider text-tertiary-dark">
            Downloads
          </h2>
          <ul className="mt-3 space-y-3">
            {pub.files.map((f) => (
              <li key={f.href}>
                <DownloadCard file={f} />
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-grey-200 pt-4 text-[13px]">
            <dt className="text-grey-600">Type</dt>
            <dd>{pub.type ?? '—'}</dd>
            <dt className="text-grey-600">Published</dt>
            <dd>{formatDate(pub.date)}</dd>
          </dl>
        </aside>
      </div>
    </>
  );
}
