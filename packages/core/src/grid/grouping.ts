export interface GridGroupingOptions {
  readonly groupBy: readonly string[];
  readonly showChildCount?: boolean;
}

export interface GridRowGroup<TRow> {
  readonly key: unknown;
  readonly rows: readonly TRow[];
  readonly childCount: number;
}

/** @internal */
export function createGroupReader<TRow>(
  getKey: (row: TRow, columnId: string) => unknown,
  groupBy: readonly string[],
) {
  const column = groupBy[0];
  let previous: readonly TRow[] | undefined;
  let groups: readonly GridRowGroup<TRow>[] = Object.freeze([]);
  return (rows: readonly TRow[]) => {
    if (column === undefined || rows === previous) return groups;
    const buckets = new Map<unknown, TRow[]>();
    for (const row of rows) {
      const key = getKey(row, column);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(row);
      else buckets.set(key, [row]);
    }
    groups = Object.freeze(
      Array.from(buckets, ([key, members]) =>
        Object.freeze({
          key,
          rows: Object.freeze(members),
          childCount: members.length,
        }),
      ),
    );
    previous = rows;
    return groups;
  };
}
