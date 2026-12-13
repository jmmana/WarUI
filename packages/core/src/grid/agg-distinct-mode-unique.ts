export type GridDistinctAggFunc =
  'distinctCount' | 'mode' | 'unique' | 'uniqueValues';

export interface GridDistinctAggOptions {
  readonly includeNulls?: boolean;
}

/** Distinct count, mode (ties go to the first value seen), unique (blank when values differ) and unique values. */
export function gridDistinctAggregate(
  values: readonly unknown[],
  fn: GridDistinctAggFunc,
  opts: GridDistinctAggOptions = {},
): unknown {
  const list = opts.includeNulls
    ? values
    : values.filter((v) => v !== null && v !== undefined);
  if (fn === 'distinctCount') return new Set(list).size;
  if (fn === 'uniqueValues') return [...new Set(list)];
  if (fn === 'unique') {
    const s = new Set(list);
    return s.size === 1 ? [...s][0] : '';
  }
  const counts = new Map<unknown, number>();
  for (const v of list) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: unknown;
  let bestN = 0;
  for (const [v, n] of counts) {
    if (n > bestN) {
      best = v;
      bestN = n;
    }
  }
  return best;
}
