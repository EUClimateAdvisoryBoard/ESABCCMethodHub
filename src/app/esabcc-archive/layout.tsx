/**
 * Standalone layout for the ESABCC publication archive (`/esabcc-archive`).
 *
 * A temporary mirror of the "Reports and publications" section of
 * climate-advisory-board.europa.eu, used while the main website is down.
 * It deliberately shows no Method Hub chrome: `MethodHubChrome` hides the
 * Hub's navigation on this path, and this layout supplies a header and
 * footer modelled on the official site (white header, ESABCC blue title
 * band, dark footer), using the ESABCC brand tokens from
 * `tailwind.config.ts`.
 *
 * Public access is opt-in: the middleware only lets this path past the
 * site password when `ESABCC_ARCHIVE_PUBLIC=1` is set (see
 * `src/middleware.ts`).
 */
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    default: 'Reports and publications — European Scientific Advisory Board on Climate Change',
    template: '%s — European Scientific Advisory Board on Climate Change',
  },
  description:
    'Temporary publication archive of the European Scientific Advisory Board on Climate Change.',
  // Kept out of search indexes while the archive holds placeholder files.
  robots: { index: false, follow: false },
};

const OFFICIAL_SITE = 'https://climate-advisory-board.europa.eu/';

const NAV = [
  { label: 'Home', href: OFFICIAL_SITE },
  { label: 'Reports and publications', href: '/esabcc-archive', current: true },
];

export default function EsabccArchiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-tertiary antialiased">
      {/* Notice strip: says plainly why this page exists. */}
      <div className="bg-surface-yellow text-[13px] text-tertiary-dark">
        <p className="mx-auto max-w-[1200px] px-4 py-2 sm:px-6">
          The main website{' '}
          <a href={OFFICIAL_SITE} className="mh-focus underline underline-offset-2">
            climate-advisory-board.europa.eu
          </a>{' '}
          is temporarily unavailable. Publications are provided here in the meantime.
        </p>
      </div>

      <header className="border-b border-grey-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/esabcc-archive" className="mh-focus flex items-center gap-3">
            <span
              aria-hidden
              className="grid h-12 w-16 shrink-0 place-items-center rounded-sm bg-primary text-[12px] font-bold tracking-wide text-white"
            >
              ESABCC
            </span>
            <span className="max-w-[260px] text-[15px] font-semibold leading-tight text-primary">
              European Scientific Advisory Board on Climate Change
            </span>
          </Link>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-medium">
              {NAV.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    aria-current={item.current ? 'page' : undefined}
                    className={`mh-focus border-b-2 pb-1 transition-colors ${
                      item.current
                        ? 'border-secondary text-primary'
                        : 'border-transparent text-tertiary-dark hover:border-primary-lighter hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 bg-primary-dark text-white">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6">
          <div>
            <p className="text-[15px] font-semibold">European Scientific Advisory Board on Climate Change</p>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-white/80">
              An independent body established under the European Climate Law (Regulation (EU)
              2021/1119) to provide the EU with scientific knowledge, expertise and advice relating
              to climate change.
            </p>
          </div>
          <div className="text-[13px] sm:text-right">
            <p className="font-semibold">Press contact</p>
            <p className="mt-1 text-white/80">
              <a href="mailto:rasmus.sangild@esabcc.europa.eu" className="mh-focus underline underline-offset-2">
                rasmus.sangild@esabcc.europa.eu
              </a>
            </p>
            <p className="mt-4">
              <a href={OFFICIAL_SITE} className="mh-focus underline underline-offset-2">
                climate-advisory-board.europa.eu ↗
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
