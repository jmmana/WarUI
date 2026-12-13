export interface GridGroupNode {
  readonly key: string;
  readonly children: readonly GridGroupNode[];
  readonly rows?: readonly unknown[];
}

export type GridHideSingleChild = boolean | 'leafGroupsOnly';

/** Flattens the group tree, skipping group headers that have exactly one child when the option applies. */
export function gridVisibleGroupKeys(
  nodes: readonly GridGroupNode[],
  mode: GridHideSingleChild,
  out: string[] = [],
): string[] {
  for (const n of nodes) {
    const count =
      n.children.length > 0 ? n.children.length : (n.rows?.length ?? 0);
    const isLeafGroup = n.children.length === 0;
    const hide =
      mode !== false && count === 1 && (mode === true || isLeafGroup);
    if (!hide) out.push(n.key);
    gridVisibleGroupKeys(n.children, mode, out);
  }
  return out;
}
