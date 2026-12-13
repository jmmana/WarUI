/** Running total (or count, max) per partition in the chosen order; display sorting never changes it. */
export function cumulativeColumn(
  rows: readonly Record<string, unknown>[],
  options: {
    fn: 'sum' | 'count' | 'max';
    field: string;
    partitionBy?: string;
    orderBy: string;
    resetOn?: string;
  },
): number[] {
  const out = new Array<number>(rows.length).fill(0);
  const order = rows
    .map((_, i) => i)
    .sort(
      (a, b) =>
        Number(rows[a]?.[options.orderBy]) - Number(rows[b]?.[options.orderBy]),
    );
  const acc = new Map<string, number>();
  const lastReset = new Map<string, unknown>();
  for (const i of order) {
    const r = rows[i]!;
    const part = options.partitionBy
      ? `${r[options.partitionBy] as string}`
      : '';
    const reset = options.resetOn ? r[options.resetOn] : undefined;
    if (options.resetOn && lastReset.has(part) && lastReset.get(part) !== reset)
      acc.delete(part);
    lastReset.set(part, reset);
    const v = Number(r[options.field]) || 0;
    const prev = acc.get(part);
    const next =
      options.fn === 'count'
        ? (prev ?? 0) + 1
        : options.fn === 'max'
          ? Math.max(prev ?? -Infinity, v)
          : (prev ?? 0) + v;
    acc.set(part, next);
    out[i] = next;
  }
  return out;
}
