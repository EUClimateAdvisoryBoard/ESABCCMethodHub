/**
 * Standalone layout for the ESABCC publication archive (`/esabcc-archive`).
 *
 * A temporary mirror of the "Reports and publications" section of
 * climate-advisory-board.europa.eu, used while the main website is down.
 * It shows no Method Hub chrome (`MethodHubChrome` hides it on this path)
 * and uses the ESABCC identity instead: the official logo, the signature
 * teal-grey of the report covers and the ESABCC colour system (see
 * `./brand.ts`). The live site and its web archives could not be reached
 * when this was built, so the page structure is not a copy of the site.
 *
 * Public access is opt-in: the middleware only lets this path past the
 * site password when `ESABCC_ARCHIVE_PUBLIC=1` is set (see
 * `src/middleware.ts`).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND_VARS, LOGO_TEAL, LOGO_WHITE, OFFICIAL_SITE } from './brand';

export const metadata: Metadata = {
  title: {
    default: 'Reports and publications — European Scientific Advisory Board on Climate Change',
    template: '%s — European Scientific Advisory Board on Climate Change',
  },
  description: 'Publications of the European Scientific Advisory Board on Climate Change.',
  // Kept out of search indexes while the archive holds placeholder files.
  robots: { index: false, follow: false },
};

export default function EsabccArchiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={BRAND_VARS} className="flex min-h-screen flex-col bg-white text-[color:var(--es-ink)] antialiased">
      <header className="border-b border-grey-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-6">
          <Link href="/esabcc-archive" className="mh-focus block" aria-label="European Scientific Advisory Board on Climate Change — Reports and publications">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_TEAL} alt="European Scientific Advisory Board on Climate Change" width={179} height={126} className="h-[64px] w-auto sm:h-[76px]" />
          </Link>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-x-7 gap-y-1 text-[15px] font-semibold">
              <li>
                <a href={OFFICIAL_SITE} className="mh-focus border-b-[3px] border-transparent pb-1 hover:border-[color:var(--es-teal)]">
                  Home
                </a>
              </li>
              <li>
                <Link
                  href="/esabcc-archive"
                  aria-current="page"
                  className="mh-focus border-b-[3px] border-[color:var(--es-orange)] pb-1"
                >
                  Reports and publications
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Notice strip: says plainly why this page exists. */}
      <div className="bg-[color:var(--es-mist)] text-[13px]">
        <p className="mx-auto max-w-[1200px] px-4 py-2 sm:px-6">
          The main website{' '}
          <a href={OFFICIAL_SITE} className="mh-focus font-semibold text-[color:var(--es-sea)] underline underline-offset-2">
            climate-advisory-board.europa.eu
          </a>{' '}
          is temporarily unavailable. Publications are provided here in the meantime.
        </p>
      </div>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 bg-[color:var(--es-teal-dark)] text-white">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-[auto_1fr_auto] sm:items-start sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_WHITE} alt="European Scientific Advisory Board on Climate Change" width={336} height={237} className="h-[84px] w-auto" />
          <p className="max-w-md text-[13px] leading-relaxed text-white/90">
            An independent body established under the European Climate Law (Regulation (EU)
            2021/1119) to provide the EU with scientific knowledge, expertise and advice relating to
            climate change.
          </p>
          <div className="text-[13px] sm:text-right">
            <p className="font-semibold">Press contact</p>
            <p className="mt-1">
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
