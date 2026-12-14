export interface GridPredefinedGroupOptions {
  readonly groupValues: readonly string[] | (() => readonly string[]);
  readonly otherGroup?: 'show' | 'hide';
  readonly otherGroupLabel?: string;
}

export interface GridPredefinedGroup {
  readonly key: string;
  readonly count: number;
  readonly sum: number | null;
}

/** Groups follow the predefined order; empty groups stay with zero/blank aggregates; unlisted values go to the other group. */
export function gridPredefinedGroups(
  rows: readonly Record<string, unknown>[],
  field: string,
  valueField: string,
  opts: GridPredefinedGroupOptions,
): GridPredefinedGroup[] {
  const order =
    typeof opts.groupValues === 'function'
      ? opts.groupValues()
      : opts.groupValues;
  const buckets = new Map<string, number[]>(order.map((k) => [k, []]));
  const other: number[] = [];
  for (const r of rows) {
    const k = String(r[field]);
    const v = Number(r[valueField] ?? 0);
    const list = buckets.get(k);
    if (list) list.push(v);
    else other.push(v);
  }
  const out = [...buckets.entries()].map(([key, list]) => ({
    key,
    count: list.length,
    sum: list.length ? list.reduce((a, b) => a + b, 0) : null,
  }));
  if (opts.otherGroup !== 'hide' && other.length)
    out.push({
      key: opts.otherGroupLabel ?? 'Other',
      count: other.length,
      sum: other.reduce((a, b) => a + b, 0),
    });
  return out;
}
