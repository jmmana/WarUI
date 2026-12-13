export interface GridHierarchyNode {
  readonly name: string;
  readonly size: number;
  readonly children: readonly GridHierarchyNode[];
}

/** Hierarchy of groups with sizes from the chosen aggregate; parents sum their children. */
export function gridBuildHierarchy(
  rows: readonly Readonly<Record<string, unknown>>[],
  levels: readonly string[],
  sizeField: string,
): GridHierarchyNode[] {
  const build = (
    subset: readonly Readonly<Record<string, unknown>>[],
    depth: number,
  ): GridHierarchyNode[] => {
    const field = levels[depth];
    if (field === undefined) return [];
    const groups = new Map<string, Readonly<Record<string, unknown>>[]>();
    for (const r of subset) {
      const v = r[field];
      const k = typeof v === 'string' || typeof v === 'number' ? String(v) : '';
      groups.set(k, [...(groups.get(k) ?? []), r]);
    }
    return [...groups.entries()].map(([name, list]) => {
      const children = build(list, depth + 1);
      const size = list.reduce(
        (s, r) => s + (typeof r[sizeField] === 'number' ? r[sizeField] : 0),
        0,
      );
      return { name, size, children };
    });
  };
  return build(rows, 0);
}

/** Treemap rectangles (slice and dice) sized by node size. */
export function gridTreemapRects(
  nodes: readonly GridHierarchyNode[],
  width: number,
  height: number,
  vertical = true,
): { name: string; w: number; h: number }[] {
  const total = nodes.reduce((s, n) => s + n.size, 0) || 1;
  return nodes.map((n) => ({
    name: n.name,
    w: vertical ? Math.round((n.size / total) * width) : width,
    h: vertical ? height : Math.round((n.size / total) * height),
  }));
}

/** Drill-down linked to the grid filter. */
export function gridHierarchyFilter(
  path: readonly string[],
  levels: readonly string[],
): Record<string, string> {
  return Object.fromEntries(path.map((p, i) => [levels[i] ?? `level${i}`, p]));
}
