/**
 * Decision map — tree helpers for the Policy Gap 2.0 "Report decisions" tab.
 * ---------------------------------------------------------------------------
 * The decisions themselves come from
 * `src/data/pgr2-decisions.generated.ts`, which
 * `scripts/build-pgr2-decisions.mjs` transcribes from the Secretariat's
 * working document. This file adds nothing to them: it only answers the
 * structural questions the diagram asks of the parent links —
 *
 *   • which decisions sit directly under one        (`childrenOf`)
 *   • which decisions one builds on, nearest first  (`ancestorsOf`)
 *   • which decisions are affected if it is reopened (`descendantsOf`)
 *
 * The last two are the working document's own rule ("Each decision builds on
 * the one above it, so reopening a decision affects everything indented under
 * it") applied to the tree; they are counts and lists of ids, not assessments.
 */
import type { Decision } from '@/data/pgr2-decisions.generated';

export interface DecisionTree {
  decisions: Decision[];
  byId: Map<string, Decision>;
  roots: Decision[];
  childrenOf: (id: string) => Decision[];
  /** The chain of parents, nearest first (the parent, then its parent, …). */
  ancestorsOf: (id: string) => Decision[];
  /** Everything under a decision, in the diagram's reading order. */
  descendantsOf: (id: string) => Decision[];
  /**
   * Structural problems that would make the diagram misleading. Empty for
   * any dataset the build script wrote; the tab refuses to draw otherwise.
   */
  problems: string[];
}

export function buildDecisionTree(decisions: Decision[]): DecisionTree {
  const byId = new Map<string, Decision>();
  const children = new Map<string, Decision[]>();
  const problems: string[] = [];

  for (const d of decisions) {
    if (byId.has(d.id)) problems.push(`${d.id} is listed twice.`);
    byId.set(d.id, d);
  }
  for (const d of decisions) {
    if (d.parent === null) {
      if (d.level !== 1) problems.push(`${d.id} has no parent but is at level ${d.level}.`);
      continue;
    }
    const parent = byId.get(d.parent);
    if (!parent) {
      problems.push(`${d.id} builds on ${d.parent}, which is not in the list.`);
      continue;
    }
    if (d.level !== parent.level + 1) {
      problems.push(`${d.id} is at level ${d.level}, not one below its parent ${parent.id} (level ${parent.level}).`);
    }
    const list = children.get(d.parent);
    if (list) list.push(d);
    else children.set(d.parent, [d]);
  }

  const childrenOf = (id: string) => children.get(id) ?? [];

  const ancestorsOf = (id: string) => {
    const chain: Decision[] = [];
    const seen = new Set<string>([id]);
    let current = byId.get(id);
    while (current?.parent) {
      // A cycle cannot come out of the build script; the guard keeps a
      // hand-edited dataset from hanging the page.
      if (seen.has(current.parent)) break;
      seen.add(current.parent);
      const parent = byId.get(current.parent);
      if (!parent) break;
      chain.push(parent);
      current = parent;
    }
    return chain;
  };

  const descendantsOf = (id: string) => {
    const out: Decision[] = [];
    const seen = new Set<string>([id]);
    const walk = (parentId: string) => {
      for (const child of childrenOf(parentId)) {
        if (seen.has(child.id)) continue;
        seen.add(child.id);
        out.push(child);
        walk(child.id);
      }
    };
    walk(id);
    return out;
  };

  return {
    decisions,
    byId,
    roots: decisions.filter((d) => d.parent === null),
    childrenOf,
    ancestorsOf,
    descendantsOf,
    problems,
  };
}
