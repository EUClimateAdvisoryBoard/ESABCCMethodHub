'use client';

/**
 * ModuleSectionNav — the section bar under the site header.
 *
 * Shown on every route that belongs to a core module with more than one
 * section (see `src/lib/module-sections.ts`). It is how work outside the
 * eight core modules stays reachable from them: Scenarios (M·55), the
 * pathway sets and the Indicator Database (M·57) under Data & Scenarios,
 * the ESABCC publication archive under the Reference Manager, and the
 * competitiveness dashboard (M·56, beta) under the Policy Navigator.
 *
 * Rendered by `SiteHeader`, so no page mounts it itself. Not sticky: it
 * scrolls away with the page, which keeps pages that size themselves
 * against the sticky header unchanged.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { resolveModuleSection } from '@/lib/module-sections';

export default function ModuleSectionNav() {
  const pathname = usePathname();
  const resolved = resolveModuleSection(pathname);
  if (!resolved) return null;
  const { module, active } = resolved;

  return (
    <nav
      aria-label={`${module.code} sections`}
      className="border-b border-[var(--mh-border)] bg-surface-teal dark:bg-[var(--mh-card)]"
    >
      <div className="mx-auto flex max-w-[1280px] items-center gap-1 overflow-x-auto px-3 py-1.5 sm:px-6">
        <span className="mr-2 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-tertiary/70 dark:text-[var(--mh-muted)]">
          {module.code}
        </span>
        {module.sections.map((s) => {
          const isActive = s.href === active.href;
          return (
            <Link
              key={s.href}
              href={s.href}
              title={s.code ? `${s.code} · ${s.hint}` : s.hint}
              aria-current={isActive ? 'page' : undefined}
              className={`mh-focus inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1.5 text-[12.5px] transition-colors motion-reduce:transition-none ${
                isActive
                  ? 'bg-white font-semibold text-secondary shadow-sm dark:bg-[var(--mh-bg)]'
                  : 'font-medium text-tertiary hover:bg-white hover:text-secondary dark:text-[var(--mh-muted)] dark:hover:bg-[var(--mh-bg)]'
              }`}
            >
              {s.label}
              {s.beta && (
                <span className="rounded-sm bg-accent-orange/15 px-1 py-px text-[9.5px] font-semibold uppercase tracking-wide text-[#B35A00]">
                  beta
                </span>
              )}
              {s.external && <span aria-hidden>↗</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
