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

/** Cascading columns: the root list, then the children of each id on the path. */
export function multiSelectColumns(
  nodes: readonly MultiSelectNode[],
  path: readonly unknown[],
): MultiSelectNode[][] {
  const cols: MultiSelectNode[][] = [[...nodes]];
  let level: readonly MultiSelectNode[] = nodes;
  for (const id of path) {
    const next = level.find((n) => Object.is(n.id, id));
    if (!next?.children?.length) break;
    cols.push([...next.children]);
    level = next.children;
  }
  return cols;
}

export type MultiSelectExpandTrigger = 'click' | 'hover';

/** Keys the group jump moves with, in order previous then next. */
export const MULTISELECT_GROUP_JUMP_KEYS: readonly [string, string] = [
  'PageUp',
  'PageDown',
];

/** Index of the header to jump to from a row, or -1 at the ends. */
export function multiSelectGroupJump(
  headerIndexes: readonly number[],
  from: number,
  direction: 1 | -1,
): number {
  if (direction === 1) return headerIndexes.find((i) => i > from) ?? -1;
  const before = headerIndexes.filter((i) => i < from);
  return before.at(-1) ?? -1;
}

export interface MultiSelectGroupLayoutRow {
  type: 'header' | 'option';
  key: string;
}

/** Top offset of every group header for variable header and option heights. */
export function multiSelectGroupOffsets(
  rows: readonly MultiSelectGroupLayoutRow[],
  itemHeight: number,
  headerHeight: number,
): Map<string, number> {
  const out = new Map<string, number>();
  let top = 0;
  for (const r of rows) {
    if (r.type === 'header') {
      out.set(r.key, top);
      top += headerHeight;
    } else top += itemHeight;
  }
  return out;
}
