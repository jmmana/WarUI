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

/** Builds the flat rows of a grouped list: headers, items and footers. */
export function virtualScrollerBuildGroups(
  items: unknown[],
  options: {
    levels: WarVirtualScrollerGroupBy[];
    order: 'asc' | 'desc' | 'none';
    itemSort: ((a: unknown, b: unknown) => number) | null;
    collapsed: Set<unknown>;
    footers: boolean;
  },
): { rows: WarVirtualScrollerRow[]; groups: WarVirtualScrollerGroup[] } {
  const root: Bucket = { key: undefined, items: [], children: new Map() };
  items.forEach((item, source) => {
    let bucket = root;
    for (let l = 0; l < options.levels.length; l++) {
      const key = options.levels[l]!(item, source);
      let next = bucket.children.get(key);
      if (!next) {
        next = { key, items: [], children: new Map() };
        bucket.children.set(key, next);
      }
      bucket = next;
    }
    bucket.items.push({ item, source });
  });
  const rows: WarVirtualScrollerRow[] = [];
  const groups: WarVirtualScrollerGroup[] = [];
  const total = (b: Bucket): number =>
    b.items.length + [...b.children.values()].reduce((n, c) => n + total(c), 0);
  const walk = (bucket: Bucket, path: unknown[]) => {
    const list = options.itemSort
      ? [...bucket.items].sort((a, b) => options.itemSort!(a.item, b.item))
      : bucket.items;
    if (path.length === 0 && !options.levels.length)
      for (const entry of list)
        rows.push({
          kind: 'item',
          key: entry.source,
          item: entry.item,
          source: entry.source,
          level: 0,
          path,
        });
    const kids = sorted(
      [...bucket.children.values()],
      (c) => c.key,
      options.order,
    );
    for (const child of kids) {
      const next = [...path, child.key];
      const id = virtualScrollerGroupId(next);
      const collapsed = options.collapsed.has(id);
      const count = total(child);
      groups.push({
        key: id,
        path: next,
        count,
        collapsed,
        start: rows.length,
      });
      rows.push({
        kind: 'header',
        key: `h:${String(id)}`,
        level: path.length,
        path: next,
        count,
        expanded: !collapsed,
      });
      if (!collapsed) {
        for (const entry of options.itemSort
          ? [...child.items].sort((a, b) => options.itemSort!(a.item, b.item))
          : child.items)
          rows.push({
            kind: 'item',
            key: entry.source,
            item: entry.item,
            source: entry.source,
            level: next.length,
            path: next,
          });
        walk(child, next);
        if (options.footers && child.items.length)
          rows.push({
            kind: 'footer',
            key: `f:${String(id)}`,
            level: path.length,
            path: next,
            count,
          });
      }
    }
  };
  walk(root, []);
  return { rows, groups };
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
