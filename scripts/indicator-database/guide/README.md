# Teaching guide: "Adding an indicator — step by step" (M·57)

AI-compiled — pending Secretariat verification.

`build-guide.mjs` builds the slide deck
`public/data/indicator-database/Adding_an_indicator_step_by_step.pdf`
(19 slides, 16:9). The page links to it from the **Add data** view
("Step-by-step guide (PDF)").

The slides are screenshots of the real page. The script opens the Indicator
Database in a headless browser, walks through a worked example as a colleague
would (paste, calculate, describe, benchmarks, source, save, validate, choose
for a project, update), takes a
screenshot at each step, measures where the buttons and fields are so that
the numbered marks sit on them, and lays the result out as slides. After a
change to the page, run it again and the guide is up to date.

## Building it

Playwright with Chromium is needed. It is not a dependency of this
repository; install it once where you build the guide
(`npm i --no-save playwright && npx playwright install chromium`).

Start a development server with a stub sign-in backend, so that nothing can
reach a real database:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://stub.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=stub-anon-key npx next dev -p 3111
```

Then, in a second terminal:

```bash
BASE=http://localhost:3111 VERIFY=1 node scripts/indicator-database/guide/build-guide.mjs
```

| Variable | Meaning |
|---|---|
| `BASE` | Address of the development server. Only `localhost` and `127.0.0.1` are accepted. |
| `VERIFY=1` | First compare the 59 figures of the worked example with the Eurostat API. The build stops on any difference, and on an empty answer. |
| `SHOTS_DIR=<folder>` | Also write every slide as a PNG file, for a visual check. Use a folder outside the repository. |
| `SITE_AUTH_SECRET` | Only if the development server sets one; otherwise the development fallback of `src/lib/site-auth.ts` is used. |

The build stops, with a message that names the cause, when

- an element it wants to capture is no longer on the page (the page changed:
  update the script);
- the page reports a console or page error while the example is entered;
- what the example saves is not what was entered;
- the page calculates something other than the published rate from the raw data;
- the text or screenshot of a slide does not fit on the slide.

Look at every slide after a rebuild. The script places the numbered marks
next to the elements, but only a person can see whether a mark hides
something.

## Rules for this guide

1. **No embargoed data.** PDF files under `public/` are served without the
   site login (the middleware matcher leaves `.pdf` out). The guide therefore
   shows only the add-data screens and the worked example's own indicator. It
   must never capture a system indicator, a pathway value or a scenario
   chart. The one slide of the module's front page shows the menu, the title,
   the buttons and the strip of views, nothing else, and the picture of the
   project database is searched down to the example's own indicator.
2. **Nothing is written anywhere.** The sign-in and the API for changes are
   answered inside the browser by the script. It refuses any address that is
   not local.
3. **No invented numbers.** The worked example is real and sourced:
   - values: Eurostat, "Recycling rate of municipal waste", dataset
     `sdg_11_60`, unit PC, EU-27, Germany and France, 2010–2024, dataset
     updated on 15 October 2026, read on 16 December 2026;
   - raw data for the formula: Eurostat, "Municipal waste by waste management
     operations", dataset `env_wasmun`, EU-27, thousand tonnes, operations
     `RCY` and `GEN`, 2018–2024, dataset updated on 15 October 2026, read on
     22 December 2026. `RCY / GEN * 100` gives the published rate for each year;
   - definition: Eurostat metadata (ESMS) of `sdg_11_60`, section 4.1;
   - benchmarks: Directive 2008/98/EC, Article 11(2)(c), (d) and (e) — 55 %
     by 2025, 60 % by 2030, 65 % by 2035 — consolidated text of
     16 October 2025 (CELEX 02008L0098-20251016), read through the
     Publications Office Cellar service.

   The targets apply to each Member State and their attainment is calculated
   under Article 11a of the Directive. Whether the Eurostat indicator follows
   the same calculation rules was not checked, so the guide places the EU-27
   rate next to the targets as an illustration of the tool and says so on its
   last slide. Do not reuse the example as an assessment.
4. **No real people.** "Anna Analyst" and "Ben Colleague" are invented names.
5. The picture of the Excel sheet is a drawing, labelled as such, not a
   screenshot of Excel.
6. **Little text, and no "AI-compiled" label on the slides.** The steward
   asked for both on 21 December 2026 (guide v3): one short line per numbered
   mark, at most one tip per slide. The label stays in this README and in the
   header of the script. The last slide keeps the source of every figure and
   the sentence that the example is an illustration, not an assessment; do
   not shorten those away.

## Changing the guide

- The text of the slides is in `slides()`; the walk through the page is in
  `takeShots()`.
- Elements are found through `data-guide="…"` attributes in
  `src/components/indicator-database/` (`DataGrid.tsx`, `RawData.tsx`,
  `ContributeView.tsx`, `Validation.tsx`, `DatabaseSwitch.tsx`,
  `PickIndicators.tsx`, `IndicatorDatabase.tsx`). Keep them when you change those components.
- A mark is `{ n, at, side, inset, frame }`: the number, the element (or a
  list of elements, framed together), the side of the frame on which the
  number sits (`left`, `right`, `top`, `bottom`, `corner`), the distance of
  the frame from the element, and whether a frame is drawn at all.
- A tall screen is shown in two pieces: `until` cuts the first piece above an
  element, and the cut edge is drawn dashed.
- Raise `GUIDE_VERSION` when the content of the guide changes.
