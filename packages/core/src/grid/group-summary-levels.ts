export type GridSummaryLevels = 'root' | 'children' | 'all';

export interface GridSummaryLevelNode {
  readonly key: string;
  readonly level: number;
  readonly expanded: boolean;
}

/** Whether a group at this level shows a summary row, including collapsed groups when enabled. */
export function gridShowsSummary(
  node: GridSummaryLevelNode,
  levels: GridSummaryLevels,
  showWhenCollapsed: boolean,
): boolean {
  const onLevel =
    levels === 'all' || (levels === 'root' ? node.level === 0 : node.level > 0);
  if (!onLevel) return false;
  return node.expanded || showWhenCollapsed;
}

/** Keys of summary rows that keyboard navigation must include. */
export function gridNavigableSummaries(
  nodes: readonly GridSummaryLevelNode[],
  levels: GridSummaryLevels,
  showWhenCollapsed: boolean,
): string[] {
  return nodes
    .filter((n) => gridShowsSummary(n, levels, showWhenCollapsed))
    .map((n) => n.key);
}
