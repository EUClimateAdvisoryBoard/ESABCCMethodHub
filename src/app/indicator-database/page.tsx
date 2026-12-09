/**
 * M · 57 — Indicator Database (main module)
 * -----------------------------------------
 * Route: `/indicator-database`
 *
 * Thin route shell. The calculations live in `src/lib/indicator-database/`,
 * the page in `src/components/indicator-database/IndicatorDatabase.tsx`.
 * Loaded client-side only: the data are fetched at runtime from
 * `public/data/indicator-database/indicators.json`, which the site-auth
 * middleware gates, so the embargoed pathway values never ship in the
 * (ungated) JavaScript bundle.
 */
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const IndicatorDatabase = dynamic(() => import('@/components/indicator-database/IndicatorDatabase'), { ssr: false });

export const metadata = {
  title: 'Indicator Database — progress indicators, benchmarks and scores · MethodHub',
};

export default function IndicatorDatabasePage() {
  return (
    <Suspense fallback={null}>
      <IndicatorDatabase />
    </Suspense>
  );
}
