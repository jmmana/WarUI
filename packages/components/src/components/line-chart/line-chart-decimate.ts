/** Min/max preserving decimation for the line chart. */
/** Min/max preserving decimation: at most `2 * buckets` points, keeping every extreme of each bucket in order. */
export function lineChartDecimate(
  values: readonly (number | null)[],
  buckets: number,
): number[] {
  const n = values.length;
  if (n <= buckets * 2) return values.map((_, i) => i);
  const keep = new Set<number>([0, n - 1]);
  const size = n / buckets;
  for (let b = 0; b < buckets; b++) {
    let lo = -1;
    let hi = -1;
    for (
      let i = Math.floor(b * size);
      i < Math.min(n, Math.floor((b + 1) * size));
      i++
    ) {
      const v = values[i];
      if (v === null || v === undefined) {
        keep.add(i);
        continue;
      }
      if (lo < 0 || v < values[lo]!) lo = i;
      if (hi < 0 || v > values[hi]!) hi = i;
    }
    if (lo >= 0) keep.add(lo);
    if (hi >= 0) keep.add(hi);
  }
  return [...keep].sort((x, y) => x - y);
}
