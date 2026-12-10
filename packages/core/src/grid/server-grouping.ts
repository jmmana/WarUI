export interface ServerGroupRequest {
  readonly groupBy: readonly string[];
  /** Group keys from the top level down to the group being loaded. */
  readonly groupKeys: readonly string[];
  readonly start: number;
  readonly end: number;
  /** True when the children are groups, false when they are leaf rows. */
  readonly childrenAreGroups: boolean;
}

export type ServerGroupRow<TRow> =
  | {
      readonly kind: 'group';
      readonly path: readonly string[];
      readonly key: string;
      readonly count: number;
      readonly level: number;
      readonly expanded: boolean;
    }
  | {
      readonly kind: 'row';
      readonly path: readonly string[];
      readonly row: TRow;
      readonly level: number;
    }
  | {
      readonly kind: 'placeholder';
      readonly path: readonly string[];
      readonly level: number;
    };

export interface ServerGrouping<TRow> {
  requestFor(
    path: readonly string[],
    start: number,
    end: number,
  ): ServerGroupRequest;
  /** Server groups for a path: children of the root for [], or sub-groups of a group. */
  setGroups(
    path: readonly string[],
    groups: readonly { key: string; count: number }[],
  ): void;
  /** Server rows of a leaf group, starting at `start`. */
  setRows(path: readonly string[], start: number, rows: readonly TRow[]): void;
  expand(path: readonly string[]): ServerGroupRequest | undefined;
  collapse(path: readonly string[]): void;
  /** Flattened rows for the viewport model. */
  visibleRows(): ServerGroupRow<TRow>[];
}

interface Node<TRow> {
  key: string;
  count: number;
  expanded: boolean;
  groups?: Map<string, Node<TRow>>;
  rows: (TRow | undefined)[];
}

export function createServerGrouping<TRow>(
  groupBy: readonly string[],
): ServerGrouping<TRow> {
  const root: Node<TRow> = {
    key: '',
    count: 0,
    expanded: true,
    groups: new Map(),
    rows: [],
  };
  const find = (path: readonly string[]): Node<TRow> | undefined => {
    let node: Node<TRow> | undefined = root;
    for (const key of path) node = node?.groups?.get(key);
    return node;
  };
  const request = (
    path: readonly string[],
    start: number,
    end: number,
  ): ServerGroupRequest => ({
    groupBy,
    groupKeys: path,
    start,
    end,
    childrenAreGroups: path.length < groupBy.length,
  });
  const walk = (
    node: Node<TRow>,
    path: string[],
    out: ServerGroupRow<TRow>[],
  ) => {
    const level = path.length;
    if (level < groupBy.length) {
      for (const child of node.groups?.values() ?? []) {
        const childPath = [...path, child.key];
        out.push({
          kind: 'group',
          path: childPath,
          key: child.key,
          count: child.count,
          level,
          expanded: child.expanded,
        });
        if (child.expanded) walk(child, childPath, out);
      }
      return;
    }
    for (let i = 0; i < node.count; i++) {
      const row = node.rows[i];
      out.push(
        row === undefined
          ? { kind: 'placeholder', path, level }
          : { kind: 'row', path, row, level },
      );
    }
  };
  return {
    requestFor: request,
    setGroups(path, groups) {
      const node = find(path);
      if (!node) return;
      const next = new Map<string, Node<TRow>>();
      for (const g of groups) {
        const old = node.groups?.get(g.key);
        next.set(g.key, {
          key: g.key,
          count: g.count,
          expanded: old?.expanded ?? false,
          groups: old?.groups ?? new Map(),
          rows: old?.rows ?? [],
        });
      }
      node.groups = next;
      node.count = groups.length;
    },
    setRows(path, start, rows) {
      const node = find(path);
      if (!node) return;
      rows.forEach((r, i) => (node.rows[start + i] = r));
    },
    expand(path) {
      const node = find(path);
      if (!node) return undefined;
      node.expanded = true;
      const loaded =
        path.length < groupBy.length
          ? (node.groups?.size ?? 0) > 0
          : node.rows.length > 0;
      return loaded ? undefined : request(path, 0, Math.min(node.count, 100));
    },
    collapse(path) {
      const node = find(path);
      if (node) node.expanded = false;
    },
    visibleRows() {
      const out: ServerGroupRow<TRow>[] = [];
      walk(root, [], out);
      return out;
    },
  };
}
