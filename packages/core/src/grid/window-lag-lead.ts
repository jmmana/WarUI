export type WarGridWindowFn = 'lag' | 'lead' | 'diff' | 'rate' | 'ema';

/** Lag, lead, diff, rate and EMA columns within partitions ordered by a field. */
export function windowSeries(
  rows: readonly Record<string, unknown>[],
  o: {
    fn: WarGridWindowFn;
    field: string;
    orderBy: string;
    partitionBy?: string;
    offset?: number;
    alpha?: number;
    default?: number;
  },
): (number | undefined)[] {
  const out = new Array<number | undefined>(rows.length).fill(undefined);
  const parts = new Map<string, number[]>();
  rows.forEach((r, i) => {
    const k = o.partitionBy ? `${r[o.partitionBy] as string}` : '';
    parts.set(k, [...(parts.get(k) ?? []), i]);
  });
  const off = o.offset ?? 1;
  for (const idx of parts.values()) {
    const ord = [...idx].sort(
      (a, b) => Number(rows[a]?.[o.orderBy]) - Number(rows[b]?.[o.orderBy]),
    );
    const val = (p: number) =>
      ord[p] === undefined ? undefined : Number(rows[ord[p]]?.[o.field]);
    let ema: number | undefined;
    ord.forEach((rowIdx, p) => {
      const cur = val(p)!;
      if (o.fn === 'lag') out[rowIdx] = val(p - off) ?? o.default;
      else if (o.fn === 'lead') out[rowIdx] = val(p + off) ?? o.default;
      else if (o.fn === 'diff')
        out[rowIdx] =
          val(p - off) === undefined ? o.default : cur - val(p - off)!;
      else if (o.fn === 'rate') {
        const prev = val(p - off);
        out[rowIdx] =
          prev === undefined || prev === 0 ? o.default : (cur - prev) / prev;
      } else {
        ema =
          ema === undefined
            ? cur
            : (o.alpha ?? 0.5) * cur + (1 - (o.alpha ?? 0.5)) * ema;
        out[rowIdx] = ema;
      }
    });
  }
  return out;
}
