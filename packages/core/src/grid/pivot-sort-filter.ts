export interface GridPivotNode {
  readonly key: string;
  readonly value: number;
  readonly type: 'data' | 'total';
  readonly children: readonly GridPivotNode[];
}

export interface GridPivotSortState {
  readonly by: 'key' | 'value';
  readonly direction: 'asc' | 'desc';
}

/** Sorting orders siblings only, keeps the hierarchy and never moves total rows among data rows. */
export function gridSortPivotNodes(
  nodes: readonly GridPivotNode[],
  sort: GridPivotSortState,
): GridPivotNode[] {
  const dir = sort.direction === 'desc' ? -1 : 1;
  const data = nodes.filter((n) => n.type === 'data');
  const totals = nodes.filter((n) => n.type === 'total');
  const sorted = [...data]
    .sort(
      (a, b) =>
        (sort.by === 'key' ? a.key.localeCompare(b.key) : a.value - b.value) *
        dir,
    )
    .map((n) => ({ ...n, children: gridSortPivotNodes(n.children, sort) }));
  return [...sorted, ...totals];
}

/** Source filter applies to leaf rows before aggregation. */
export function gridPivotSourceFilter(
  rows: readonly Record<string, unknown>[],
  predicate: (row: Record<string, unknown>) => boolean,
): Record<string, unknown>[] {
  return rows.filter(predicate);
}

/** Value filter applies after aggregation at the configured level (depth 0 = top). */
export function gridPivotValueFilter(
  nodes: readonly GridPivotNode[],
  level: number,
  predicate: (value: number) => boolean,
  depth = 0,
): GridPivotNode[] {
  return nodes
    .filter((n) => n.type === 'total' || depth !== level || predicate(n.value))
    .map((n) => ({
      ...n,
      children: gridPivotValueFilter(n.children, level, predicate, depth + 1),
    }));
}

/** Sort state is part of the pivot state export. */
export function gridExportPivotSort(sort: GridPivotSortState): string {
  return JSON.stringify({ sortBy: sort });
}
