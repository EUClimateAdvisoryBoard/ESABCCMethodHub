# ESABCC publication archive

A temporary public mirror of the *Reports and publications* section of
[climate-advisory-board.europa.eu](https://climate-advisory-board.europa.eu/),
for publishing while the main website is down. It lives at
`/esabcc-archive/` and deliberately shows no Method Hub navigation: its own
header and footer follow the official site's structure (white header, ESABCC
blue title band, dark footer) using the brand tokens in `tailwind.config.ts`.

| File | Role |
|---|---|
| [`src/app/esabcc-archive/publications.ts`](../../src/app/esabcc-archive/publications.ts) | Publication records: metadata, download files, press release as structured verbatim text |
| [`src/app/esabcc-archive/layout.tsx`](../../src/app/esabcc-archive/layout.tsx) | Official-site-style header, notice strip and footer |
| [`src/app/esabcc-archive/page.tsx`](../../src/app/esabcc-archive/page.tsx) | Listing page |
| [`src/app/esabcc-archive/[slug]/page.tsx`](../../src/app/esabcc-archive/%5Bslug%5D/page.tsx) | Publication page: downloads sidebar + press release text |
| `public/esabcc-archive/*.pdf` | The downloadable files |

## Making it public

The pages stay behind the site password unless the deployment sets
`ESABCC_ARCHIVE_PUBLIC=1` (checked in `src/middleware.ts`). Only
`/esabcc-archive/*` opens; the rest of the Hub stays gated. The PDFs under
`public/esabcc-archive/` are static files and, like every PDF in `public/`,
are never gated by the middleware.

## Adding or finalising a publication

1. Copy the PDF(s) to `public/esabcc-archive/`.
2. Add or edit the record in `publications.ts`. Transcribe the press release
   verbatim from the PDF (`pdftotext`; check line-end hyphens with
   `pdftotext -raw`).
3. When the real report replaces a placeholder, swap the file and set
   `reportIsPlaceholder: false` — that removes the orange "Preview" box.
4. The archive pages are `noindex` while placeholders exist; remove the
   `robots` entry in `layout.tsx` once the content is final.
