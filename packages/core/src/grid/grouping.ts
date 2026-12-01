export interface GridGroupingOptions {
  readonly groupBy: readonly string[];
  readonly showChildCount?: boolean;
  readonly indentPerLevel?: number;
  readonly defaultExpanded?: boolean | number;
  readonly panel?: {
    readonly visible?: boolean;
    readonly placeholderText?: string;
  };
}

export interface GridRowGroup<TRow> {
  readonly key: unknown;
  readonly rows: readonly TRow[];
  readonly childCount: number;
  readonly children?: readonly GridRowGroup<TRow>[];
}

/** @internal */
export function createGroupReader<TRow>(
  getKey: (row: TRow, columnId: string) => unknown,
) {
  const empty: readonly GridRowGroup<TRow>[] = Object.freeze([]);
  let cache:
    | {
        rows: readonly TRow[];
        columns: readonly string[];
        groups: readonly GridRowGroup<TRow>[];
      }
    | undefined;
  function group(
    rows: readonly TRow[],
    columns: readonly string[],
    level: number,
  ): readonly GridRowGroup<TRow>[] {
    const column = columns[level];
    if (column === undefined) return empty;
    const buckets = new Map<unknown, TRow[]>();
    for (const row of rows) {
      const key = getKey(row, column);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(row);
      else buckets.set(key, [row]);
    }
    return Object.freeze(
      Array.from(buckets, ([key, members]) =>
        Object.freeze({
          key,
          rows: Object.freeze(members),
          childCount: members.length,
          ...(level + 1 < columns.length && {
            children: group(members, columns, level + 1),
          }),
        }),
      ),
    );
  }
  return {
    read(rows: readonly TRow[], columns: readonly string[]) {
      if (cache?.rows === rows && cache.columns === columns)
        return cache.groups;
      const groups = group(rows, columns, 0);
      cache = { rows, columns, groups };
      return groups;
    },
    clear() {
      cache = undefined;
    },
  };
}

/** Ordered grouping keys from the root to a group. */
export type GridGroupPath = readonly unknown[];

export interface GridGroupExpansion {
  readonly path: GridGroupPath;
  readonly expanded: boolean;
}

/** @internal */
export function sameGroupPath(
  left: GridGroupPath,
  right: GridGroupPath,
): boolean {
  return (
    left.length === right.length &&
    left.every(
      (key, index) => key === right[index] || Object.is(key, right[index]),
    )
  );
}

/** @internal */
export function hasGroupPath<TRow>(
  groups: readonly GridRowGroup<TRow>[],
  path: GridGroupPath,
): boolean {
  if (!path.length) return false;
  let siblings = groups;
  for (let index = 0; index < path.length; index++) {
    const key = path[index];
    const group = siblings.find(
      (entry) => entry.key === key || Object.is(entry.key, key),
    );
    if (!group) return false;
    siblings = group.children ?? [];
  }
  return true;
}
