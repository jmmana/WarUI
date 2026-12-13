/** Nested group, lazy tree, column and virtual-window helpers for WarMultiSelect (pure). */
import type { MultiSelectNode } from './ms-tree.js';

export interface MultiSelectTreeRow {
  id: unknown;
  label: string;
  depth: number;
  /** Left padding in px: depth times indentSize. */
  indent: number;
  hasChildren: boolean;
  /** True when children exist below maxDepth and were cut off. */
  truncated: boolean;
}

/** Flattens a tree to indented rows, cutting levels deeper than maxDepth. */
export function multiSelectFlattenTree(
  nodes: readonly MultiSelectNode[],
  opts: { indentSize?: number; maxDepth?: number } = {},
): MultiSelectTreeRow[] {
  const indentSize = opts.indentSize ?? 16;
  const maxDepth = opts.maxDepth ?? Infinity;
  const rows: MultiSelectTreeRow[] = [];
  const walk = (list: readonly MultiSelectNode[], depth: number): void => {
    for (const n of list) {
      const kids = n.children?.length ?? 0;
      rows.push({
        id: n.id,
        label: n.label ?? String(n.id),
        depth,
        indent: depth * indentSize,
        hasChildren: kids > 0 && depth < maxDepth,
        truncated: kids > 0 && depth >= maxDepth,
      });
      if (n.children && depth < maxDepth) walk(n.children, depth + 1);
    }
  };
  walk(nodes, 0);
  return rows;
}

/** Returns a copy of the tree with the children of node `id` replaced. */
export function multiSelectSetChildren(
  nodes: readonly MultiSelectNode[],
  id: unknown,
  children: readonly MultiSelectNode[],
): MultiSelectNode[] {
  return nodes.map((n) =>
    Object.is(n.id, id)
      ? { ...n, children }
      : n.children
        ? { ...n, children: multiSelectSetChildren(n.children, id, children) }
        : n,
  );
}
