/**
 * Sections of the eight core modules
 * ----------------------------------
 * The header and the footer show only the eight core modules (M·01–M·08),
 * and the home page leads with them. Work that was added outside them — the Scenarios module
 * (M·55), the pathway-set screening, the Indicator Database (M·57), the EU
 * Competitiveness Dashboard (M·56, beta) and the ESABCC publication archive —
 * is attached here to the core module it belongs to, so that it is reachable
 * from that module and not only from the home-page beta ribbon or the
 * `/beta` "Other modules" page.
 *
 * This file is the single registry. `SiteHeader` reads it to
 *   1. keep the parent core module highlighted on a section's route, and
 *   2. render the section bar (`ModuleSectionNav`) under the header.
 * The home page reads it to list the sections on each core-module tile.
 *
 * Routes do not move: a section keeps its own route and module number.
 * Adding a section is one entry below. Labels are task verbs where the
 * section is a tool, following the ModeSwitcher convention.
 */

export interface ModuleSection {
  /** Absolute route; must resolve to a page. */
  href: string;
  /** Short label for the section bar. */
  label: string;
  /** One-line explanation, shown as the tooltip and on the home tile. */
  hint: string;
  /** Module number when the section is a numbered module of its own. */
  code?: string;
  /** Marks AI-compiled beta prototypes; shown as a small orange tag. */
  beta?: boolean;
  /**
   * The section has no MethodHub header (it opens a self-contained page),
   * so it can never be the active section of the bar.
   */
  external?: boolean;
}

export interface CoreModuleSections {
  /** Route of the core module, as in `SiteHeader`'s MODULES list. */
  core: string;
  code: string;
  sections: ModuleSection[];
}

export const CORE_MODULE_SECTIONS: CoreModuleSections[] = [
  {
    core: '/references',
    code: 'M·01',
    sections: [
      { href: '/references', label: 'Library', hint: 'The shared reference library.' },
      {
        href: '/esabcc-archive',
        label: 'ESABCC publications',
        hint: 'Archive of the Advisory Board’s own publications (opens in the ESABCC layout).',
        external: true,
      },
    ],
  },
  {
    core: '/scenarios',
    code: 'M·02',
    sections: [
      { href: '/scenarios', label: 'Explore data', hint: 'Eurostat, IPCC AR6 and IIASA scenarios in one explorer.' },
      {
        href: '/scenario-pathways',
        label: 'Screen EU pathways',
        hint: 'EU scenario pathways under the 2040 screening, every criterion movable.',
        code: 'M·55',
      },
      {
        href: '/scenarios/pathway-sets',
        label: 'Pathway sets',
        hint: 'The extended three-set screening for the industry report, with the meeting, Board and sector decks.',
      },
      {
        href: '/indicator-database',
        label: 'Indicators',
        hint: 'Progress indicators with 2030/2040/2050 benchmarks, WEM/WAM and scores.',
        code: 'M·57',
      },
    ],
  },
  {
    core: '/policy-navigator',
    code: 'M·04',
    sections: [
      { href: '/policy-navigator', label: 'Policy map', hint: 'Network map of EU climate laws.' },
      {
        href: '/beta/competitiveness',
        label: 'Competitiveness × climate policy',
        hint: 'EU Competitiveness Dashboard: where competitiveness problems clash or align with EU climate policy.',
        code: 'M·56',
        beta: true,
      },
    ],
  },
];

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}

/**
 * The core module a route belongs to and the active section, or null when
 * the route is not part of a core module that has sections. The longest
 * matching section wins, so `/scenarios/pathway-sets` is not mistaken for
 * `/scenarios`.
 */
export function resolveModuleSection(
  pathname: string | null | undefined,
): { module: CoreModuleSections; active: ModuleSection } | null {
  if (!pathname) return null;
  let best: { module: CoreModuleSections; active: ModuleSection } | null = null;
  for (const m of CORE_MODULE_SECTIONS) {
    for (const s of m.sections) {
      if (s.external || !matches(pathname, s.href)) continue;
      if (!best || s.href.length > best.active.href.length) best = { module: m, active: s };
    }
  }
  return best;
}

/** Sections of a core module other than the module's own landing page. */
export function extraSections(core: string): ModuleSection[] {
  return CORE_MODULE_SECTIONS.find((m) => m.core === core)?.sections.filter((s) => s.href !== core) ?? [];
}
