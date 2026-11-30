# ESABCC publication archive

A temporary public mirror of the *Reports and publications* section of
[climate-advisory-board.europa.eu](https://climate-advisory-board.europa.eu/),
for publishing while the main website is down. It lives at
`/esabcc-archive/` and deliberately shows no Method Hub navigation. It uses
the ESABCC identity instead: the official logo (extracted from ESABCC PDFs),
the signature teal-grey of the report covers and the ESABCC colour system
from `src/lib/esabcc-palette.ts` (see `src/app/esabcc-archive/brand.ts`).
The live site and its web archives were unreachable when this was built, so
the page structure is not a copy of the official site.

It lists every publication in `src/data/esabcc-reports.ts` plus the
November 2026 Science-for-Policy brief, as cover cards with a topic filter
(`?topic=`). Titles are taken from each PDF's cover page.

| File | Role |
|---|---|
| `src/app/esabcc-archive/publications.ts` | Publication records: metadata, download files, press release as structured verbatim text |
| `src/app/esabcc-archive/layout.tsx` | Official-site-style header, notice strip and footer |
| `src/app/esabcc-archive/page.tsx` | Listing page |
| `src/app/esabcc-archive/[slug]/page.tsx` | Publication page: downloads sidebar + press release text |
| `src/app/esabcc-archive/brand.ts`, `CoverTile.tsx`, `TitleBand.tsx` | Brand values, logo paths, cover-style title band and stand-in cover tile |
| `public/esabcc-archive/*.pdf` | The Science-for-Policy brief files |
| `public/esabcc-archive/covers/*.jpg` | Cover thumbnails (page 1 of each PDF, `pdftoppm`) |
| `public/esabcc-archive/brand/*.png` | ESABCC logos, white and teal |
| `scripts/build-esabcc-archive-files.mjs` | Prebuild step: copies the report PDFs from `esabcc-reports/` to `public/esabcc-archive/reports/` (gitignored); fails if one is missing |

## Making it public

The pages stay behind the site password unless the deployment sets
`ESABCC_ARCHIVE_PUBLIC=1` (checked in `src/middleware.ts`). Only
`/esabcc-archive/*` opens; the rest of the Hub stays gated. The PDFs under
`public/esabcc-archive/` are static files and, like every PDF in `public/`,
are never gated by the middleware.

## Adding or finalising a publication

1. For an ESABCC report, add it to `src/data/esabcc-reports.ts` with its PDF
   in `esabcc-reports/` (the prebuild copies it); otherwise copy the PDF to
   `public/esabcc-archive/`. Render a cover thumbnail with
   `pdftoppm -f 1 -l 1 -scale-to-x 360 -scale-to-y -1 -jpeg -singlefile`.
2. Add or edit the record in `publications.ts`. Transcribe the press release
   verbatim from the PDF (`pdftotext`; check line-end hyphens with
   `pdftotext -raw`).
3. When the real report replaces a placeholder, swap the file and set
   `reportIsPlaceholder: false` — that removes the orange "Preview" box.
4. The archive pages are `noindex` while placeholders exist; remove the
   `robots` entry in `layout.tsx` once the content is final.
