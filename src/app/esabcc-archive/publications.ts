/**
 * ESABCC publication archive — records for the temporary mirror of the
 * "Reports and publications" section of climate-advisory-board.europa.eu.
 *
 * Provenance:
 * - Press release text is transcribed verbatim from
 *   `public/esabcc-archive/20261127_science-for-policy-brief_press-release.pdf`
 *   (Word export, created 27 Nov 2026, 2 pages) via `pdftotext`. Line-end
 *   hyphens were checked against `pdftotext -raw`: "three-quarters" and
 *   "2028-2034" carry a literal hyphen in the source. Paragraph breaks
 *   follow the PDF. Nothing has been paraphrased or added.
 * - The report file is a PLACEHOLDER (a one-page figure, "table2 heatmap
 *   panels"), not the Science-for-Policy brief. Swap the file and set
 *   `reportIsPlaceholder: false` once the final brief is available.
 * - Earlier publications (`EARLIER` below) take slug, date, official URL
 *   and PDF from `src/data/esabcc-reports.ts`. Titles and subtitles are
 *   copied from each PDF's cover page (`pdftotext -f 1 -l 1`), not from
 *   that file's shortened titles. PDFs are copied into
 *   `public/esabcc-archive/reports/` at build time by
 *   `scripts/build-esabcc-archive-files.mjs`; cover thumbnails in
 *   `public/esabcc-archive/covers/` are page 1 rendered with `pdftoppm`.
 *
 * Compiled 2026-11-30. AI-compiled — pending Secretariat verification.
 */

export type ArchiveFile = {
  label: string;
  href: string;
  /** Human-readable size, measured from the file on disk. */
  size: string;
  kind: 'report' | 'press-release';
};

export type PressReleaseBlock =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'quote'; speaker: string; text: string }
  | { type: 'ol'; items: string[] };

export type Publication = {
  slug: string;
  /** ISO date of publication. */
  date: string;
  /**
   * Document type, only where the document states it (cover or press
   * release) or plainly is one (a two-page signed letter); otherwise omitted.
   */
  type?: string;
  /** Topic label from the `category` field of `src/data/esabcc-reports.ts`. */
  topic: string;
  title: string;
  subtitle?: string;
  /** Verbatim lead text; only where a source text exists. */
  summary?: string;
  /** Cover thumbnail under /public. */
  cover: string;
  /** Page count of the main PDF, measured with pdfinfo. */
  pages?: number;
  files: ArchiveFile[];
  /** The publication's page on climate-advisory-board.europa.eu, where known. */
  officialUrl?: string;
  /** True while the report file is a stand-in, which shows a warning box. */
  reportIsPlaceholder?: boolean;
  pressRelease?: {
    headline: string;
    standfirst: string;
    body: PressReleaseBlock[];
    about: string;
    contact: { name: string; email: string };
  };
};

const NEW_PUBLICATIONS: Publication[] = [
  {
    slug: 'science-for-policy-brief-europes-choices-for-the-decade-ahead',
    date: '2026-11-27',
    type: 'Science-for-Policy brief',
    topic: 'Climate policy framework',
    cover: '/esabcc-archive/covers/science-for-policy-brief-2026.jpg',
    title: 'Europe’s choices for the decade ahead',
    subtitle: 'Why mitigation and adaptation must advance together',
    // Verbatim: press release, p. 1, standfirst.
    summary:
      'The EU faces key decisions on emissions trading, climate resilience and the post-2030 climate and energy framework. Although these decisions follow separate legislative tracks, they must reinforce one another to enable the EU to meet its climate commitments, manage rising climate risks and strengthen its energy security.',
    files: [
      {
        label: 'Science-for-Policy brief: Europe’s choices for the decade ahead',
        href: '/esabcc-archive/20261127_science-for-policy-brief_PLACEHOLDER.pdf',
        size: '70 KB',
        kind: 'report',
      },
      {
        label: 'Press release',
        href: '/esabcc-archive/20261127_science-for-policy-brief_press-release.pdf',
        size: '145 KB',
        kind: 'press-release',
      },
    ],
    reportIsPlaceholder: true,
    pressRelease: {
      headline:
        'The EU’s next climate decisions must advance emissions cuts and resilience together',
      standfirst:
        'The EU faces key decisions on emissions trading, climate resilience and the post-2030 climate and energy framework. Although these decisions follow separate legislative tracks, they must reinforce one another to enable the EU to meet its climate commitments, manage rising climate risks and strengthen its energy security.',
      body: [
        {
          type: 'p',
          text: 'Following the adoption, earlier this year, of the EU’s 2040 climate target of a 90% net reduction in greenhouse gas emissions compared to 1990, the coming months will be decisive in shaping how the EU delivers on this commitment. In a new Science-for-Policy brief, the European Scientific Advisory Board on Climate Change draws on its published scientific advice to highlight key considerations for these decisions.',
        },
        { type: 'h2', text: 'Safeguard the effectiveness of EU emissions trading' },
        {
          type: 'p',
          text: 'The review of the EU Emissions Trading System (ETS 1) is one of the first major policy decisions to reflect the recently adopted 2040 climate target. Together, ETS 1 and ETS 2 (which will cover fuels used in buildings, road transport and smaller industrial activities) are expected to cover around three-quarters of EU greenhouse gas emissions. This makes the EU ETS essential to achieving the 2040 target cost-effectively and reducing the EU’s dependence on fossil fuels.',
        },
        {
          type: 'quote',
          speaker: 'Professor Ottmar Edenhofer, Chair of the Advisory Board, commented:',
          text: 'ETS 1 and 2 are central to cutting emissions cost-effectively, reducing the EU’s dependence on volatile fossil fuel imports, and generating revenues that can support a fair transition. Ongoing policy discussions should safeguard the effectiveness of ETS 1, and implement ETS 2 as agreed. Weakening ETS 1 or further delaying ETS 2 would undermine a central pillar of the EU’s post-2030 policy framework, raise mitigation costs, and increase the risk of missing EU climate targets.',
        },
        { type: 'h2', text: 'Turn climate risk assessments into adaptation action' },
        {
          type: 'p',
          text: 'The summer of 2026 provided another stark reminder of the costs of the climate crisis, bringing record-breaking heat, widespread drought and devastating wildfires. An estimated 50,000 people died from heat in Europe’s urban areas, while early estimates put economic costs at EUR 113–180 billion.',
        },
        {
          type: 'p',
          text: 'The European Commission has recently proposed the first European Climate Resilience Law, as part of a wider EU Framework for Climate Resilience. The proposal reflects several of the Advisory Board’s recommendations, including common climate risk assessments and scenarios, resilience planning and clearer responsibilities for managing risks. The next challenge is to use that understanding to guide more effective and consistent action.',
        },
        {
          type: 'quote',
          speaker: 'Professor Suraje Dessai, Vice-Chair of the Advisory Board, commented:',
          text: 'Robust risk management requires preparing for a range of possible climate futures. The Commission’s proposal to use a common reference trajectory reaching +3 °C of global warming by 2100, alongside stress tests for more adverse scenarios, is an important step. Preparing for such warming does not mean accepting it. Strong mitigation remains essential to avoid the most dangerous climate impacts. At the same time, climate risk assessments must systematically inform policies, plans and investments at all levels.',
        },
        { type: 'h2', text: 'Advance mitigation and adaptation together across EU policies' },
        {
          type: 'p',
          text: 'Mitigation and adaptation reinforce one another and are both essential to Europe’s security and prosperity. Rapid and sustained emission reductions limit the escalation of climate hazards, while adaptation helps to protect people, ecosystems and infrastructure, including those needed for the transition to climate neutrality. Climate and energy policies also reduce Europe’s dependence on volatile fossil fuel imports. Higher fossil fuel prices in 2026 are estimated to have cost the EU an additional EUR 104 billion over six months.',
        },
        {
          type: 'p',
          text: 'The wider post-2030 climate and energy framework will soon take shape through forthcoming proposals on national targets and flexibilities, international credits and energy, as well as the 2028-2034 EU budget. These policy processes offer an opportunity to advance mitigation and adaptation together.',
        },
        {
          type: 'quote',
          speaker: 'Professor Laura Diaz Anadon, Vice-Chair of the Advisory Board, commented:',
          text: 'Climate policies work best as part of a coherent policy mix. Across different sectors, EU policies need to support both mitigation and adaptation, rather than pull in different directions. The wider climate and energy framework is crucial to making the transition feasible and fair, by supporting innovation, investment in climate-resilient infrastructure, and vulnerable households and businesses.',
        },
        {
          type: 'p',
          text: 'To strengthen coherence across the wider post-2030 climate and energy framework, the Advisory Board reiterates several recommendations from its previous advice:',
        },
        {
          type: 'ol',
          items: [
            'Address affordability while preserving incentives to decarbonise, through complementary policies and targeted use of emissions trading revenue',
            'Strengthen Europe’s energy security, by investing in and aligning signals for clean domestic energy, electrification, and climate-resilient energy systems.',
            'Give emission reductions and carbon dioxide removals distinct roles, with separate targets and appropriate incentives',
            'Reverse the decline of the land carbon sink, and make forests and ecosystems more resilient to climate risks',
            'Use international cooperation to strengthen global mitigation and adaptation, including robust safeguards for international credits',
          ],
        },
        {
          type: 'p',
          text: 'Read more about the Advisory Board’s recommendations in the Science-for-Policy brief: ‘Europe’s choices for the decade ahead. Why mitigation and adaptation must advance together.’',
        },
      ],
      about:
        'The European Scientific Advisory Board on Climate Change is an independent body established under the European Climate Law to provide the EU with scientific knowledge, expertise and advice relating to climate change. The Advisory Board evaluates policies and identifies actions and opportunities to successfully achieve the EU’s climate targets.',
      contact: { name: 'Rasmus Sangild', email: 'rasmus.sangild@esabcc.europa.eu' },
    },
  },
];

const R = '/esabcc-archive/reports/';
const O = 'https://climate-advisory-board.europa.eu/reports-and-publications/';

/** Builds a record for a publication that has a single PDF. */
function earlier(p: {
  slug: string;
  date: string;
  topic: string;
  title: string;
  subtitle?: string;
  type?: string;
  pdf: string;
  size: string;
  pages: number;
  official?: string;
}): Publication {
  return {
    slug: p.slug,
    date: p.date,
    type: p.type,
    topic: p.topic,
    title: p.title,
    subtitle: p.subtitle,
    cover: `/esabcc-archive/covers/${p.slug}.jpg`,
    pages: p.pages,
    officialUrl: p.official ? O + p.official : undefined,
    files: [{ label: p.subtitle ? `${p.title}: ${p.subtitle}` : p.title, href: R + p.pdf, size: p.size, kind: 'report' }],
  };
}

// Titles and subtitles: verbatim from each PDF's cover (or, for the two
// letters, the "Subject:" line). Sizes and page counts: measured from the
// files in esabcc-reports/.
const EARLIER: Publication[] = [
  earlier({
    slug: 'acer-energy-infrastructure-2022', date: '2022-11-14', topic: 'Energy infrastructure', type: 'Letter',
    title: 'Input to framework guidelines on scenarios for network development planning',
    pdf: '20221114-lettertoacer.pdf', size: '142 KB', pages: 2,
    official: 'towards-a-climate-neutral-and-climate-resilient-eu-energy-infrastructure-recommendations-to-acer',
  }),
  earlier({
    slug: 'scenario-guidelines-2022', date: '2022-11-14', topic: 'Energy infrastructure',
    title: 'Towards a climate-neutral and climate-resilient EU energy infrastructure',
    subtitle: 'Advice on scenario guidelines for trans-European networks for energy',
    pdf: '2022-11-14-adviceontene_scenarioguidelines.pdf', size: '1.0 MB', pages: 27,
  }),
  earlier({
    slug: 'climate-targets-2023', date: '2023-01-16', topic: 'Climate targets', type: 'Key recommendations',
    title: 'Setting climate targets based on scientific evidence and EU values',
    subtitle: 'Initial recommendations to the European Commission',
    pdf: 'setting-climate-targets-based-on.pdf', size: '97 KB', pages: 4,
    official: 'setting-climate-targets-based-on-scientific-evidence-and-eu-values-initial-recommendations-to-the-european-commission',
  }),
  earlier({
    slug: 'energy-crisis-2023', date: '2023-02-07', topic: 'Energy crisis',
    title: 'Aligning policy responses to rising energy prices with EU’s long-term climate neutrality objective',
    pdf: '2023-02-07-recommendationspolicyresponsesenergycrisisclimateneutrality.pdf', size: '1.6 MB', pages: 49,
    official: 'addressing-the-energy-crisis-while-delivering-on-eus-climate-objectives-recommendations-to-policy-makers',
  }),
  earlier({
    slug: 'decarbonised-energy-infrastructure-2023', date: '2023-03-15', topic: 'Energy infrastructure',
    title: 'Towards a decarbonised and climate-resilient EU energy infrastructure',
    subtitle: 'Recommendations on a harmonised EU energy system-wide cost–benefit analysis',
    pdf: '2023-03-15-towards-a-decarbonised-and-climate-resilient-eu-energy-infrastructure.pdf', size: '1.0 MB', pages: 35,
    official: 'towards-a-decarbonised-and-climate-resilient-eu-energy-infrastructure-recommendations-on-an-energy-system-wide-cost-benefit-analysis',
  }),
  earlier({
    slug: '2040-climate-target-2023', date: '2023-06-15', topic: 'Climate targets',
    title: 'Scientific advice for the determination of an EU-wide 2040 climate target and a greenhouse gas budget for 2030–2050',
    pdf: 'scientific-advice-for-the-determination-of-an-eu-wide-2040-climate-target-and-a-greenhouse-gas-budget-for-2030-2050.pdf', size: '4.3 MB', pages: 110,
  }),
  earlier({
    slug: 'eu-climate-neutrality-2024', date: '2024-01-18', topic: 'Climate neutrality', type: 'Assessment Report 2024',
    title: 'Towards EU climate neutrality',
    subtitle: 'Progress, policy gaps and opportunities',
    pdf: 'esabcc_report_towards-eu-climate-neutrality.pdf', size: '12.5 MB', pages: 360,
    official: 'towards-eu-climate-neutrality-progress-policy-gaps-and-opportunities',
  }),
  earlier({
    slug: 'ten-e-draft-scenarios-2024', date: '2024-06-27', topic: 'Energy infrastructure',
    title: 'Towards climate-neutral and resilient energy networks across Europe',
    subtitle: 'Advice on draft scenarios under the EU regulation on trans-European energy networks',
    pdf: '20240627advice-on-draft-scenarios-under-ten-e-regulation_for-publication.pdf', size: '773 KB', pages: 34,
    official: 'towards-climate-neutral-and-resilient-energy-networks-across-europe-advice-on-draft-scenarios-under-the-eu-regulation-on-trans-european-energy-networks',
  }),
  earlier({
    slug: 'carbon-removals-2025', date: '2025-02-21', topic: 'Carbon removals',
    title: 'Scaling up carbon dioxide removals',
    subtitle: 'Recommendations for navigating opportunities and risks in the EU',
    pdf: '2025-02-21-scaling-up-carbon-dioxide-removals-recommendations-for-navigating-opportunities-and-risks-in-the-eu.pdf', size: '10.5 MB', pages: 333,
    official: 'scaling-up-carbon-dioxide-removals-recommendations-for-navigating-opportunities-and-risks-in-the-eu',
  }),
  earlier({
    slug: 'climate-law-amendment-2025', date: '2025-06-02', topic: 'Climate law',
    title: 'Scientific advice for amending the European Climate Law',
    subtitle: 'Setting climate goals to strengthen EU strategic priorities',
    pdf: '20250602_european-climate-law_advice-for-publication.pdf', size: '1.9 MB', pages: 61,
    official: 'scientific-advice-for-amending-the-european-climate-law-setting-climate-goals-to-strengthen-eu-strategic-priorities',
  }),
  earlier({
    slug: 'adaptation-2026', date: '2026-02-17', topic: 'Adaptation',
    title: 'Strengthening Resilience to Climate Change',
    subtitle: 'Recommendations for an effective EU adaptation policy framework',
    pdf: '20260217_adaptation-report.pdf', size: '6.2 MB', pages: 169,
    official: 'strengthening-resilience-to-climate-change-recommendations-for-an-effective-eu-adaptation-policy-framework',
  }),
  {
    ...earlier({
      slug: 'agri-food-2026', date: '2026-03-11', topic: 'Agri-food',
      title: 'Climate adaptation and mitigation in the agri-food system',
      subtitle: 'Recommendations for coherent EU policies',
      pdf: '2026-03-1120260311_eu-agri-food-system-report.pdf', size: '6.9 MB', pages: 359,
      official: 'climate-adaptation-and-mitigation-in-the-agri-food-system-recommendations-for-coherent-eu-policies',
    }),
    // The technical annex is published on the same official page, so it is
    // offered as a second download here rather than as its own entry.
    files: [
      {
        label: 'Climate adaptation and mitigation in the agri-food system: Recommendations for coherent EU policies',
        href: R + '2026-03-1120260311_eu-agri-food-system-report.pdf',
        size: '6.9 MB',
        kind: 'report',
      },
      { label: 'Technical Annex', href: R + '2026-03-11-eu-agri-food-system-report_technical_annex.pdf', size: '436 KB', kind: 'report' },
    ],
  },
];

/** All publications, newest first. */
export const PUBLICATIONS: Publication[] = [...NEW_PUBLICATIONS, ...EARLIER].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function getPublication(slug: string): Publication | undefined {
  return PUBLICATIONS.find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
