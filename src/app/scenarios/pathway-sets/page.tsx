/**
 * M · 02 — Data & Scenarios · Pathway sets
 * ----------------------------------------
 * Route: `/scenarios/pathway-sets`
 *
 * Thin route shell. The page lives in
 * `src/components/pathway-sets/PathwaySets.tsx`. Loaded client-side only:
 * the screening result is fetched at runtime from
 * `public/data/pathway-screening/screening.json`, which the site-auth
 * middleware gates, so the embargoed Scenario Compass rows never ship in
 * the (ungated) JavaScript bundle.
 */
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const PathwaySets = dynamic(() => import('@/components/pathway-sets/PathwaySets'), { ssr: false });

export const metadata = {
  title: 'Pathway sets — the extended three-set screening · MethodHub',
};

export default function PathwaySetsPage() {
  return (
    <Suspense fallback={null}>
      <PathwaySets />
    </Suspense>
  );
}
