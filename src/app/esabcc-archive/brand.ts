/**
 * ESABCC brand values for the publication archive.
 *
 * Colours are the official ESABCC colour system (`src/lib/esabcc-palette.ts`,
 * "ESABCC colour system sheet"); the signature teal-grey is the panel colour
 * of every ESABCC report cover. Logos are extracted unchanged from ESABCC
 * PDFs with `pdfimages` (image + soft mask → RGBA PNG):
 * - white: cover of "Scaling up carbon dioxide removals" (2025), 336×237
 * - teal:  header of the 27 Nov 2026 press release, 179×126
 *
 * Contrast (WCAG 2.2): white on the signature teal is 3.7:1, so it carries
 * only large titles (≥ 24 px, or bold ≥ 18.7 px); small text on a teal
 * ground uses tealDark (white on it 5.5:1). Meaning never rests on colour
 * alone: the active nav item is also underlined, and the active filter
 * carries aria-current.
 */
import { ESABCC } from '@/lib/esabcc-palette';

export const BRAND = {
  teal: ESABCC.signature, // #608c95 — cover panels, title bands, footer
  tealDark: '#4b6f77', // darker step of the signature teal for hovers and small text (white on it 5.5:1)
  sea: ESABCC.seaBlue, // #3d5584 — links
  orange: ESABCC.signalOrange, // #f26119 — active-state accent
  ink: ESABCC.almostBlack, // #2c2d2d — body text
  mist: '#eef3f4', // tint of the signature teal for quiet panels
} as const;

export const LOGO_WHITE = '/esabcc-archive/brand/esabcc-logo-white.png';
export const LOGO_TEAL = '/esabcc-archive/brand/esabcc-logo-teal.png';
export const OFFICIAL_SITE = 'https://climate-advisory-board.europa.eu/';

/** CSS custom properties, set once on the archive layout wrapper. */
export const BRAND_VARS = {
  '--es-teal': BRAND.teal,
  '--es-teal-dark': BRAND.tealDark,
  '--es-sea': BRAND.sea,
  '--es-orange': BRAND.orange,
  '--es-ink': BRAND.ink,
  '--es-mist': BRAND.mist,
} as React.CSSProperties;
