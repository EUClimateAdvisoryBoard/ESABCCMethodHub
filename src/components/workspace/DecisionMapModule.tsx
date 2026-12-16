/**
 * Decision map — the Policy Gap 2.0 project's "Report decisions" tab.
 * ---------------------------------------------------------------------------
 * Draws the working document "PGR 2.0 decisions by level" as a tree: one
 * column per level (Foundations → Details) from the xl breakpoint, an
 * indented outline below it. Every decision is a card that opens in place to
 * show what was decided (the document's Details cell, verbatim), which
 * decisions it builds on and which sit under it.
 *
 * Nothing on the tab is written here. Titles, statuses and details come from
 * `src/data/pgr2-decisions.generated.ts`, transcribed from the document by
 * `scripts/build-pgr2-decisions.mjs`; the "builds on" and "sits under" lists
 * are the parent links walked up and down (`src/lib/decision-map.ts`).
 *
 * View state lives in the URL (`dm_*`), so a link reopens the same view:
 *   dm_open    decisions whose details are open (`all` for every one)
 *   dm_status  status filter — non-matching cards are dimmed, not removed,
 *              so the tree keeps its shape
 *   dm_depth   deepest level drawn
 *   dm_trace   decision whose line of dependence is highlighted
 *
 * States: the data are bundled with the app, so there is no loading or
 * network-error state to show. An empty dataset renders `EmptyState`; a
 * dataset whose parent links do not form a clean tree renders `ErrorState`
 * with the problems listed, never a silently wrong diagram.
 */
'use client';

import { useCallback, useMemo } from 'react';
import { FilterPill, FilterPillRow } from '@/components/ui/FilterPill';
import { EmptyState, ErrorState } from '@/components/ui/StateView';
import { useUrlState, codecs } from '@/lib/useUrlState';
import { buildDecisionTree, type DecisionTree } from '@/lib/decision-map';
import {
  PGR2_DECISIONS,
  PGR2_DECISIONS_META,
  PGR2_DECISION_LEVELS,
  PGR2_DECISION_STATUSES,
  type Decision,
  type DecisionStatus,
} from '@/data/pgr2-decisions.generated';

/**
 * Status colours, from the `--mh-status-*` tokens. Colour is never the only
 * cue: the status is written on every card, and an open decision also has a
 * dashed outline and an italic title (the document's own convention), so the
 * three read apart under any colour-vision deficiency and in greyscale.
 */
const STATUS_STYLE: Record<DecisionStatus, { color: string; bg: string }> = {
  Agreed: { color: 'var(--mh-status-success)', bg: 'var(--mh-status-success-bg)' },
  Proposed: { color: 'var(--mh-status-info)', bg: 'var(--mh-status-info-bg)' },
  Open: { color: 'var(--mh-status-warning)', bg: 'var(--mh-status-warning-bg)' },
};

const MAX_LEVEL = PGR2_DECISION_LEVELS.length;
/** Horizontal gap between two level columns, in px (Tailwind `pl-7`). */
const COLUMN_GAP = 28;

const SCHEMA = {
  dm_open: codecs.csv([]),
  dm_status: codecs.string(''),
  dm_depth: codecs.number(MAX_LEVEL),
  dm_trace: codecs.string(''),
};

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function StatusDot({ status }: { status: DecisionStatus }) {
  return (
    <span
      aria-hidden
      className="inline-block h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: STATUS_STYLE[status].color }}
    />
  );
}

interface NodeContext {
  tree: DecisionTree;
  openIds: Set<string>;
  depth: number;
  /** Null when no status filter and no trace is active. */
  emphasised: Set<string> | null;
  traceId: string;
  onToggle: (id: string) => void;
  onJump: (id: string) => void;
  onTrace: (id: string) => void;
  onShowLevel: (level: number) => void;
}

/** A small button naming another decision; opens it and scrolls to it. */
function DecisionRef({ d, withTitle, onJump }: { d: Decision; withTitle?: boolean; onJump: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onJump(d.id)}
      title={withTitle ? undefined : d.title}
      aria-label={`Go to ${d.id} ${d.title}`}
      className="mh-focus inline-flex max-w-full items-baseline gap-1 rounded border border-grey-200 bg-white px-1.5 py-0.5 text-left text-[11px] leading-snug text-tertiary-dark hover:border-primary hover:text-primary"
    >
      <span className="font-mono tabular-nums">{d.id}</span>
      {withTitle && <span className="min-w-0">{d.title}</span>}
    </button>
  );
}

function DecisionCard({ d, ctx }: { d: Decision; ctx: NodeContext }) {
  const { tree, openIds, emphasised, traceId } = ctx;
  const open = openIds.has(d.id);
  const style = STATUS_STYLE[d.status];
  // An open card is never dimmed: its text has to stay readable, and its status
  // is written on it either way.
  const dimmed = emphasised !== null && !emphasised.has(d.id) && !open;
  const traced = traceId === d.id;
  const level = PGR2_DECISION_LEVELS.find((l) => l.n === d.level);
  const ancestors = open ? tree.ancestorsOf(d.id) : [];
  const descendants = open ? tree.descendantsOf(d.id) : [];
  const hiddenBelow = d.level === ctx.depth ? tree.descendantsOf(d.id).length : 0;

  return (
    <div
      id={`dm-${d.id}`}
      className={cx(
        'mh-motion-fast scroll-mt-24 rounded-md border border-l-[3px] bg-white transition-opacity',
        d.status === 'Open' ? 'border-dashed border-grey-400' : 'border-grey-200',
        dimmed && 'opacity-40',
        traced && 'ring-2 ring-primary/50',
        open && 'shadow-sm',
      )}
      style={{ borderLeftColor: style.color, borderLeftStyle: 'solid' }}
    >
      <button
        type="button"
        id={`dm-${d.id}-toggle`}
        aria-expanded={open}
        aria-controls={`dm-${d.id}-details`}
        onClick={() => ctx.onToggle(d.id)}
        className="mh-focus flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left hover:bg-grey-50"
      >
        <span className="mt-px font-mono text-[11px] tabular-nums text-tertiary">{d.id}</span>
        <span className="min-w-0 flex-1">
          <span
            className={cx(
              'block text-[12.5px] font-semibold leading-snug text-tertiary-dark',
              d.status === 'Open' && 'italic',
            )}
          >
            {d.title}
          </span>
          <span
            className="mt-1 inline-flex items-center gap-1.5 rounded-full px-1.5 py-px text-[10.5px] font-medium text-tertiary-dark"
            style={{ backgroundColor: style.bg }}
          >
            <StatusDot status={d.status} />
            {d.status}
          </span>
        </span>
        <svg
          aria-hidden
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cx('mh-motion-fast mt-0.5 shrink-0 text-tertiary transition-transform', open && 'rotate-180')}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div id={`dm-${d.id}-details`} className="border-t border-grey-200 px-2.5 pb-2.5 pt-2">
          <p className="text-[12.5px] leading-relaxed text-tertiary-dark">{d.details}</p>
          <dl className="mt-2.5 space-y-2 text-[11px] leading-snug text-tertiary">
            <div>
              <dt className="font-semibold uppercase tracking-wide text-[10px]">Level</dt>
              <dd className="mt-0.5 text-tertiary-dark">
                <span className="font-mono tabular-nums">{d.level}</span> · {level?.name ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wide text-[10px]">Builds on</dt>
              <dd className="mt-1 flex flex-col items-start gap-1">
                {ancestors.length === 0 ? (
                  <span className="text-tertiary-dark">Nothing — this is a foundation.</span>
                ) : (
                  ancestors.map((a) => <DecisionRef key={a.id} d={a} withTitle onJump={ctx.onJump} />)
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wide text-[10px]">
                Reopening it affects
              </dt>
              <dd className="mt-1">
                {descendants.length === 0 ? (
                  <span className="text-tertiary-dark">No other decision — nothing sits under it.</span>
                ) : (
                  <>
                    <span className="text-tertiary-dark">{plural(descendants.length, 'decision')} under it:</span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {descendants.map((x) => <DecisionRef key={x.id} d={x} onJump={ctx.onJump} />)}
                    </span>
                  </>
                )}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            aria-pressed={traced}
            onClick={() => ctx.onTrace(traced ? '' : d.id)}
            className={cx(
              'mh-focus mt-2.5 inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold',
              traced
                ? 'border-primary bg-primary text-white'
                : 'border-grey-300 bg-white text-primary hover:border-primary',
            )}
          >
            {traced ? 'Stop highlighting' : 'Highlight this line in the diagram'}
          </button>
        </div>
      )}

      {hiddenBelow > 0 && (
        <button
          type="button"
          onClick={() => ctx.onShowLevel(d.level + 1)}
          className="mh-focus block w-full rounded-b-md border-t border-dashed border-grey-300 px-2.5 py-1 text-left font-mono text-[10.5px] tabular-nums text-primary hover:bg-grey-50"
        >
          + {hiddenBelow} below · show level {d.level + 1}
        </button>
      )}
    </div>
  );
}

/**
 * One decision and its subtree. Below xl the children hang under the card,
 * indented (an outline); from xl they sit in the next column to its right.
 * The connector geometry follows from two numbers: the anchor, 18 px below a
 * card's top edge (the middle of its first line), and the 8 px gap between
 * siblings. A card that opens grows downwards, so the anchor does not move.
 */
function DecisionNode({
  d,
  ctx,
  isRoot,
  isFirst,
  isLast,
}: {
  d: Decision;
  ctx: NodeContext;
  isRoot?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  const children = d.level < ctx.depth ? ctx.tree.childrenOf(d.id) : [];
  const onlyChild = isFirst && isLast;

  return (
    <li className={cx('relative xl:flex xl:items-start', !isRoot && 'pt-2', !isRoot && isFirst && 'xl:pt-0')}>
      {!isRoot && (
        <>
          {/* Vertical run that joins the siblings. */}
          <span
            aria-hidden
            className={cx(
              'pointer-events-none absolute -left-4 top-0 border-l border-grey-400 xl:-left-3.5',
              isLast ? 'h-[26px]' : 'bottom-0',
              onlyChild && 'xl:hidden',
              isFirst && !isLast && 'xl:top-[18px]',
            )}
          />
          {/* Stub from the run to this card. */}
          <span
            aria-hidden
            className={cx(
              'pointer-events-none absolute -left-4 top-[26px] w-4 border-t border-grey-400 xl:-left-3.5 xl:w-3.5',
              isFirst && 'xl:top-[18px]',
            )}
          />
        </>
      )}

      <div className="relative xl:w-[var(--dm-col)] xl:shrink-0">
        <DecisionCard d={d} ctx={ctx} />
        {children.length > 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute left-full top-[18px] hidden w-3.5 border-t border-grey-400 xl:block"
          />
        )}
      </div>

      {children.length > 0 && (
        <ul className="relative ml-3 pl-4 xl:ml-0 xl:pl-7">
          {children.map((child, i) => (
            <DecisionNode
              key={child.id}
              d={child}
              ctx={ctx}
              isFirst={i === 0}
              isLast={i === children.length - 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function DecisionMapModule() {
  const tree = useMemo(() => buildDecisionTree(PGR2_DECISIONS), []);
  const [state, update] = useUrlState(SCHEMA);

  // Everything read from the URL is checked against the data, so a stale or
  // mistyped link degrades to the default view instead of a broken one.
  const status = PGR2_DECISION_STATUSES.find((s) => s.toLowerCase() === state.dm_status.toLowerCase()) ?? null;
  const depth = Math.min(MAX_LEVEL, Math.max(1, Math.round(state.dm_depth)));
  const traceId = tree.byId.has(state.dm_trace) ? state.dm_trace : '';
  const allOpen = state.dm_open.includes('all');
  const openKey = state.dm_open.join(',');
  const openIds = useMemo(
    () => new Set(allOpen ? tree.decisions.map((d) => d.id) : openKey.split(',').filter((id) => tree.byId.has(id))),
    [allOpen, openKey, tree],
  );

  const setOpen = useCallback(
    (ids: Set<string>) => {
      // Stored in the diagram's reading order, so the same view always has the same link.
      const ordered = tree.decisions.map((d) => d.id).filter((id) => ids.has(id));
      update({ dm_open: ordered.length === tree.decisions.length ? ['all'] : ordered });
    },
    [tree, update],
  );

  const onToggle = useCallback(
    (id: string) => {
      const next = new Set(openIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setOpen(next);
    },
    [openIds, setOpen],
  );

  const onJump = useCallback(
    (id: string) => {
      const target = tree.byId.get(id);
      if (!target) return;
      const next = new Set(openIds);
      next.add(id);
      const ordered = tree.decisions.map((d) => d.id).filter((x) => next.has(x));
      update({
        dm_open: ordered.length === tree.decisions.length ? ['all'] : ordered,
        // A decision below the drawn depth has to be drawn before it can be shown.
        dm_depth: Math.max(depth, target.level),
      });
      // Wait for the card to exist (it may have been below the drawn depth).
      window.setTimeout(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById(`dm-${id}`)?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        document.getElementById(`dm-${id}-toggle`)?.focus({ preventScroll: true });
      }, 60);
    },
    [depth, openIds, tree, update],
  );

  const traced = traceId ? tree.byId.get(traceId) ?? null : null;
  const lineage = useMemo(() => {
    if (!traceId) return null;
    return new Set([traceId, ...tree.ancestorsOf(traceId).map((d) => d.id), ...tree.descendantsOf(traceId).map((d) => d.id)]);
  }, [traceId, tree]);

  const emphasised = useMemo(() => {
    if (!status && !lineage) return null;
    return new Set(
      tree.decisions
        .filter((d) => (!status || d.status === status) && (!lineage || lineage.has(d.id)))
        .map((d) => d.id),
    );
  }, [lineage, status, tree]);

  if (tree.decisions.length === 0) {
    return (
      <EmptyState
        title="No decisions recorded yet"
        body={
          <>
            The working document <code>{PGR2_DECISIONS_META.sourceFile}</code> lists no decisions. Add them there and
            run <code>npm run build:pgr2-decisions</code>.
          </>
        }
      />
    );
  }

  if (tree.problems.length > 0) {
    return (
      <ErrorState
        title="The decision list does not form a tree"
        body={
          <ul className="list-disc pl-5 text-left">
            {tree.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        }
        hint={
          <>
            The diagram is not drawn, because it would show dependencies that the document does not state. Correct{' '}
            <code>{PGR2_DECISIONS_META.sourceFile}</code> and run <code>npm run build:pgr2-decisions</code>.
          </>
        }
      />
    );
  }

  const ctx: NodeContext = {
    tree,
    openIds,
    depth,
    emphasised,
    traceId,
    onToggle,
    onJump,
    onTrace: (id) => update({ dm_trace: id }),
    onShowLevel: (level) => update({ dm_depth: Math.min(MAX_LEVEL, level) }),
  };

  const countByStatus = (s: DecisionStatus) => tree.decisions.filter((d) => d.status === s).length;
  const drawn = tree.decisions.filter((d) => d.level <= depth);
  const columnWidth = `max(196px, calc((100cqw - ${(MAX_LEVEL - 1) * COLUMN_GAP}px) / ${MAX_LEVEL}))`;

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-lg font-bold leading-tight text-tertiary-dark">{PGR2_DECISIONS_META.title}</h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-tertiary">
          The {tree.decisions.length} decisions that shape the report, from its foundations to the details, drawn as
          one tree. {PGR2_DECISIONS_META.rule} Select a decision to read what it says and what depends on it.
        </p>
        <p className="mt-3 max-w-3xl rounded-sm border border-accent-orange/50 bg-surface-orange px-3 py-2 text-xs leading-relaxed text-tertiary-dark">
          <strong>{PGR2_DECISIONS_META.provenance}</strong> The statuses are those of the document on that date. The
          tab is rebuilt from the document and cannot be edited here.
        </p>
      </header>

      {/* Controls */}
      <div className="space-y-3">
        <FilterPillRow>
          <FilterPill
            label="All decisions"
            count={tree.decisions.length}
            active={!status}
            onClick={() => update({ dm_status: '' })}
          />
          {PGR2_DECISION_STATUSES.map((s) => (
            <FilterPill
              key={s}
              label={s}
              count={countByStatus(s)}
              icon={<StatusDot status={s} />}
              active={status === s}
              onClick={() => update({ dm_status: status === s ? '' : s.toLowerCase() })}
              onClear={() => update({ dm_status: '' })}
              ariaLabel={`Highlight ${s.toLowerCase()} decisions`}
            />
          ))}
        </FilterPillRow>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-tertiary">
          <div className="flex items-center gap-2" role="group" aria-label="Deepest level shown">
            <span className="font-semibold text-tertiary-dark">Show down to level</span>
            <div className="inline-flex overflow-hidden rounded-md border border-grey-300">
              {PGR2_DECISION_LEVELS.map((l) => (
                <button
                  key={l.n}
                  type="button"
                  aria-pressed={depth === l.n}
                  title={`${l.n} ${l.name}`}
                  onClick={() => update({ dm_depth: l.n })}
                  className={cx(
                    'mh-focus border-l border-grey-300 px-2.5 py-1 font-mono tabular-nums first:border-l-0',
                    depth === l.n ? 'bg-primary font-semibold text-white' : 'bg-white text-tertiary-dark hover:bg-grey-50',
                  )}
                >
                  {l.n}
                </button>
              ))}
            </div>
            <span>{PGR2_DECISION_LEVELS.find((l) => l.n === depth)?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(new Set(tree.decisions.map((d) => d.id)))}
              disabled={allOpen}
              className="mh-focus rounded-md border border-grey-300 bg-white px-2.5 py-1 font-semibold text-primary hover:border-primary disabled:cursor-default disabled:text-tertiary disabled:opacity-50 disabled:hover:border-grey-300"
            >
              Open all details
            </button>
            <button
              type="button"
              onClick={() => setOpen(new Set())}
              disabled={openIds.size === 0}
              className="mh-focus rounded-md border border-grey-300 bg-white px-2.5 py-1 font-semibold text-primary hover:border-primary disabled:cursor-default disabled:text-tertiary disabled:opacity-50 disabled:hover:border-grey-300"
            >
              Close all
            </button>
          </div>
        </div>

        {/* Says what the dimming means whenever some cards are dimmed. */}
        <p aria-live="polite" className="min-h-[1.25rem] text-xs leading-relaxed text-tertiary">
          {traced && (
            <>
              Highlighting <span className="font-mono tabular-nums">{traced.id}</span>{' '}
              <span className="font-semibold text-tertiary-dark">{traced.title}</span>: it builds on{' '}
              {plural(tree.ancestorsOf(traced.id).length, 'decision')}, and{' '}
              {plural(tree.descendantsOf(traced.id).length, 'decision')} sit under it.{' '}
              <button
                type="button"
                onClick={() => update({ dm_trace: '' })}
                className="mh-focus font-semibold text-primary underline-offset-2 hover:underline"
              >
                Clear
              </button>
              {status && ' '}
            </>
          )}
          {status && (
            <>
              {traced ? 'Within that line, only ' : 'Only '}
              {status.toLowerCase()} decisions are at full strength; the others are dimmed so the tree keeps its shape.
            </>
          )}
          {depth < MAX_LEVEL && (
            <>
              {(traced || status) && ' '}
              Showing {drawn.length} of {tree.decisions.length} decisions (levels 1–{depth}).
            </>
          )}
        </p>
      </div>

      {/* The diagram */}
      <div
        className="overflow-x-auto pb-1 [container-type:inline-size]"
        style={{ ['--dm-col' as string]: columnWidth }}
      >
        {/* Column headings (xl) — one per level, over the column it names. */}
        <div className="mb-3 hidden gap-7 xl:flex" aria-hidden>
          {PGR2_DECISION_LEVELS.map((l) => (
            <div
              key={l.n}
              className={cx(
                'w-[var(--dm-col)] shrink-0 border-b-2 pb-1.5',
                l.n <= depth ? 'border-tertiary-dark' : 'border-grey-200 opacity-50',
              )}
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-tertiary">
                Level {l.n} · {plural(tree.decisions.filter((d) => d.level === l.n).length, 'decision')}
              </div>
              <div className="text-[13px] font-bold text-tertiary-dark">{l.name}</div>
            </div>
          ))}
        </div>
        {/* Below xl the levels are the indentation steps of the outline. */}
        <p className="mb-3 text-xs leading-relaxed text-tertiary xl:hidden">
          <span className="font-semibold text-tertiary-dark">Levels, by indentation: </span>
          {PGR2_DECISION_LEVELS.map((l) => `${l.n} ${l.name}`).join(' · ')}
        </p>

        <ul aria-label={PGR2_DECISIONS_META.title} className="space-y-4 xl:space-y-5">
          {tree.roots.map((root) => (
            <DecisionNode key={root.id} d={root} ctx={ctx} isRoot />
          ))}
        </ul>
      </div>

      {/* Caveats & sources */}
      <section className="border border-grey-200 bg-grey-50 p-4 text-xs leading-relaxed text-tertiary">
        <h2 className="mb-2 text-sm font-bold text-tertiary-dark">Caveats &amp; sources</h2>
        <ul className="list-disc space-y-1.5 pl-4">
          <li>
            <span className="font-semibold text-tertiary-dark">Source.</span> {PGR2_DECISIONS_META.title}.{' '}
            {PGR2_DECISIONS_META.provenance} Kept in the repository at <code>{PGR2_DECISIONS_META.sourceFile}</code>.
          </li>
          <li>
            <span className="font-semibold text-tertiary-dark">Transcribed, not interpreted.</span> Each title, status
            and detail text is a cell of the document&rsquo;s decision table, unchanged. The document states the tree
            twice, as an indented outline and as a Parent column; the build stops if the two disagree.
          </li>
          <li>
            <span className="font-semibold text-tertiary-dark">What &ldquo;builds on&rdquo; and &ldquo;affects&rdquo; mean.</span>{' '}
            They list a decision&rsquo;s position in the tree, following the document&rsquo;s rule quoted above. They
            do not say how strongly a decision would be affected, which the document does not assess.
          </li>
          <li>
            <span className="font-semibold text-tertiary-dark">Updating.</span> When a status changes or a decision is
            added, edit the document and run <code>npm run build:pgr2-decisions</code>.
          </li>
        </ul>
      </section>
    </div>
  );
}
