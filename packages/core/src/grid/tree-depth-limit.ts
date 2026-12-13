export interface DepthNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly value?: number;
}

export interface DepthLimitOptions {
  readonly maxVisibleDepth: number | null;
  /** Reveal rows deeper than the limit when they match a search. */
  readonly revealMatches?: boolean;
  readonly onChange?: (limit: number | null) => void;
}

export interface TreeDepthLimit {
  setLimit(limit: number | null): void;
  /** Rows to render. Expansion state is left alone. */
  visible(
    expanded: ReadonlySet<string>,
    matches?: ReadonlySet<string>,
  ): readonly string[];
  hiddenCount(id: string): number;
  /** Sum of a node's value and all descendants, hidden ones included. */
  aggregate(id: string): number;
  readonly limit: () => number | null;
}

export function createTreeDepthLimit(
  nodes: readonly DepthNode[],
  options: DepthLimitOptions,
): TreeDepthLimit {
  let limit = options.maxVisibleDepth;
  const kids = new Map<string | null, DepthNode[]>();
  for (const n of nodes)
    kids.set(n.parentId, [...(kids.get(n.parentId) ?? []), n]);
  const depthOf = new Map<string, number>();
  const walk = (parent: string | null, d: number) => {
    for (const n of kids.get(parent) ?? []) {
      depthOf.set(n.id, d);
      walk(n.id, d + 1);
    }
  };
  walk(null, 0);
  const descendants = (id: string): DepthNode[] =>
    (kids.get(id) ?? []).flatMap((c) => [c, ...descendants(c.id)]);
  return {
    limit: () => limit,
    setLimit(next) {
      limit = next;
      options.onChange?.(next);
    },
    visible(expanded, matches) {
      const out: string[] = [];
      const visit = (parent: string | null) => {
        for (const n of kids.get(parent) ?? []) {
          const d = depthOf.get(n.id)!;
          const allowed =
            limit === null ||
            d <= limit ||
            (options.revealMatches && matches?.has(n.id));
          if (!allowed) continue;
          out.push(n.id);
          if (expanded.has(n.id)) visit(n.id);
        }
      };
      visit(null);
      return out;
    },
    hiddenCount(id) {
      if (limit === null || depthOf.get(id) !== limit) return 0;
      return descendants(id).length;
    },
    aggregate(id) {
      const self = nodes.find((n) => n.id === id)?.value ?? 0;
      return self + descendants(id).reduce((s, n) => s + (n.value ?? 0), 0);
    },
  };
}
