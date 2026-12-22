/** One row of a grouped or tree list. */
export interface WarVirtualScrollerRow {
  kind: 'item' | 'header' | 'footer';
  key: unknown;
  /** The item, for item rows. */
  item?: unknown;
  /** Where the item is in the source array. */
  source?: number;
  /** 0 for a root group or node, 1 for the next level; tree nodes start at 1. */
  level: number;
  /** The identity of the group this row belongs to, outermost first. */
  path: unknown[];
  /** The number of items in the group, for headers and footers. */
  count?: number;
  expanded?: boolean;
  hasChildren?: boolean;
}

export type WarVirtualScrollerGroupBy = (
  item: unknown,
  index: number,
) => unknown;

/** A group with its key, size and place in the flat list. */
export interface WarVirtualScrollerGroup {
  key: unknown;
  path: unknown[];
  count: number;
  collapsed: boolean;
  /** Index of the header row. */
  start: number;
}

/** The identity of a group path, usable in a collapsed set. */
export function virtualScrollerGroupId(path: unknown[]): unknown {
  return path.length === 1 ? path[0] : path.join('\u0000');
}

interface Bucket {
  key: unknown;
  items: { item: unknown; source: number }[];
  children: Map<unknown, Bucket>;
}

function sorted<T>(list: T[], key: (entry: T) => unknown, order: string): T[] {
  if (order === 'none') return list;
  const sign = order === 'desc' ? -1 : 1;
  return [...list].sort((a, b) => {
    const x = key(a);
    const y = key(b);
    if (typeof x === 'number' && typeof y === 'number') return sign * (x - y);
    return sign * String(x).localeCompare(String(y));
  });
}

/** What the grouping reads from its owner. */
interface GroupBuildOptions {
  levels: WarVirtualScrollerGroupBy[];
  order: 'asc' | 'desc' | 'none';
  itemSort: ((a: unknown, b: unknown) => number) | null;
  collapsed: Set<unknown>;
  footers: boolean;
}

/** The rows and groups being built, with the options that shape them. */
interface GroupBuildState {
  rows: WarVirtualScrollerRow[];
  groups: WarVirtualScrollerGroup[];
  options: GroupBuildOptions;
}

/** Puts every item in the bucket of its group path. */
function createItemBuckets(
  items: unknown[],
  levels: WarVirtualScrollerGroupBy[],
): Bucket {
  const root: Bucket = { key: undefined, items: [], children: new Map() };
  items.forEach((item, source) => {
    let bucket = root;
    for (let l = 0; l < levels.length; l++) {
      const key = levels[l]!(item, source);
      let next = bucket.children.get(key);
      if (!next) {
        next = { key, items: [], children: new Map() };
        bucket.children.set(key, next);
      }
      bucket = next;
    }
    bucket.items.push({ item, source });
  });
  return root;
}

/** The number of items in a bucket and all of its children. */
function getBucketCount(bucket: Bucket): number {
  return (
    bucket.items.length +
    [...bucket.children.values()].reduce((n, c) => n + getBucketCount(c), 0)
  );
}

/** Appends the item rows of a bucket, sorted when an item sort is set. */
function applyItemRows(
  state: GroupBuildState,
  bucket: Bucket,
  level: number,
  path: unknown[],
): void {
  const { itemSort } = state.options;
  const list = itemSort
    ? [...bucket.items].sort((a, b) => itemSort(a.item, b.item))
    : bucket.items;
  for (const entry of list)
    state.rows.push({
      kind: 'item',
      key: entry.source,
      item: entry.item,
      source: entry.source,
      level,
      path,
    });
}

/** Appends one group: its header, its items, its children and its footer. */
function applyGroup(
  state: GroupBuildState,
  child: Bucket,
  path: unknown[],
): void {
  const { rows, groups, options } = state;
  const next = [...path, child.key];
  const id = virtualScrollerGroupId(next);
  const collapsed = options.collapsed.has(id);
  const count = getBucketCount(child);
  groups.push({ key: id, path: next, count, collapsed, start: rows.length });
  rows.push({
    kind: 'header',
    key: `h:${String(id)}`,
    level: path.length,
    path: next,
    count,
    expanded: !collapsed,
  });
  if (collapsed) return;
  applyItemRows(state, child, next.length, next);
  applyBucketGroups(state, child, next);
  if (options.footers && child.items.length)
    rows.push({
      kind: 'footer',
      key: `f:${String(id)}`,
      level: path.length,
      path: next,
      count,
    });
}

/** Walks the child buckets in order, appending their groups. */
function applyBucketGroups(
  state: GroupBuildState,
  bucket: Bucket,
  path: unknown[],
): void {
  const { options } = state;
  if (path.length === 0 && !options.levels.length)
    applyItemRows(state, bucket, 0, path);
  const kids = sorted(
    [...bucket.children.values()],
    (c) => c.key,
    options.order,
  );
  for (const child of kids) applyGroup(state, child, path);
}

/** Builds the flat rows of a grouped list: headers, items and footers. */
export function createVirtualScrollerGroups(
  items: unknown[],
  options: GroupBuildOptions,
): { rows: WarVirtualScrollerRow[]; groups: WarVirtualScrollerGroup[] } {
  const state: GroupBuildState = { rows: [], groups: [], options };
  applyBucketGroups(state, createItemBuckets(items, options.levels), []);
  return { rows: state.rows, groups: state.groups };
}

/** Flattens a tree depth first; the root nodes are level 1. */
export function virtualScrollerFlattenTree(
  roots: unknown[],
  options: {
    children: (node: unknown) => unknown[] | null | undefined;
    hasChildren: (node: unknown) => boolean;
    key: (node: unknown) => unknown;
    expanded: Set<unknown>;
  },
): WarVirtualScrollerRow[] {
  const rows: WarVirtualScrollerRow[] = [];
  const stack: { node: unknown; level: number; path: unknown[] }[] = [];
  for (let i = roots.length - 1; i >= 0; i--)
    stack.push({ node: roots[i], level: 1, path: [] });
  while (stack.length) {
    const { node, level, path } = stack.pop()!;
    const key = options.key(node);
    const kids = options.children(node);
    const has = options.hasChildren(node) || !!kids?.length;
    const open = has && options.expanded.has(key);
    rows.push({
      kind: 'item',
      key,
      item: node,
      level,
      path,
      hasChildren: has,
      expanded: open,
    });
    if (open && kids)
      for (let i = kids.length - 1; i >= 0; i--)
        stack.push({ node: kids[i], level: level + 1, path: [...path, key] });
  }
  return rows;
}

export { createVirtualScrollerGroups as virtualScrollerBuildGroups };
