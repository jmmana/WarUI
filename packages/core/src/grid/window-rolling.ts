/** Rolling window aggregate over previous rows within each partition, in the given order. */
export function rollingWindow(
  rows: readonly Record<string, unknown>[],
  options: {
    fn: 'sum' | 'avg' | 'min' | 'max' | 'count';
    field: string;
    window: number;
    partitionBy?: string;
    orderBy?: string;
  },
): number[] {
  const out = new Array<number>(rows.length).fill(NaN);
  const parts = new Map<string, number[]>();
  rows.forEach((r, i) => {
    const k = options.partitionBy ? `${r[options.partitionBy] as string}` : '';
    parts.set(k, [...(parts.get(k) ?? []), i]);
  });
  for (const idx of parts.values()) {
    const ord = options.orderBy
      ? [...idx].sort(
          (a, b) =>
            Number(rows[a]?.[options.orderBy!]) -
            Number(rows[b]?.[options.orderBy!]),
        )
      : idx;
    ord.forEach((rowIdx, p) => {
      const vals = ord
        .slice(Math.max(0, p - options.window + 1), p + 1)
        .map((j) => Number(rows[j]?.[options.field]));
      const sum = vals.reduce((a, b) => a + b, 0);
      out[rowIdx] = {
        sum,
        avg: sum / vals.length,
        min: Math.min(...vals),
        max: Math.max(...vals),
        count: vals.length,
      }[options.fn];
    });
  }
  return out;
}

/** Indexes whose window includes the changed row, so only they recompute. */
export function affectedWindowRows(
  changedPosition: number,
  window: number,
  partitionLength: number,
): number[] {
  return Array.from(
    { length: Math.min(window, partitionLength - changedPosition) },
    (_, i) => changedPosition + i,
  );
}
