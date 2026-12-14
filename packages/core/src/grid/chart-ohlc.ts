export interface GridOhlcMapping {
  readonly open: string;
  readonly high: string;
  readonly low: string;
  readonly close: string;
}

export interface GridOhlcBar {
  readonly bucket: string;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly direction: 'up' | 'down';
}

/** Buckets rows by key: open = first, high = max, low = min, close = last; up/down is distinct per period. */
export function gridOhlcBars(
  rows: readonly Readonly<Record<string, unknown>>[],
  bucketOf: (row: Readonly<Record<string, unknown>>) => string,
  map: GridOhlcMapping,
): GridOhlcBar[] {
  const groups = new Map<string, Readonly<Record<string, unknown>>[]>();
  for (const r of rows) {
    const k = bucketOf(r);
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const num = (r: Readonly<Record<string, unknown>>, f: string): number =>
    typeof r[f] === 'number' ? r[f] : 0;
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucket, list]) => {
      const first = list[0] as Readonly<Record<string, unknown>>;
      const last = list[list.length - 1] as Readonly<Record<string, unknown>>;
      const open = num(first, map.open);
      const close = num(last, map.close);
      return {
        bucket,
        open,
        close,
        high: Math.max(...list.map((r) => num(r, map.high))),
        low: Math.min(...list.map((r) => num(r, map.low))),
        direction: close >= open ? 'up' : 'down',
      };
    });
}

export function gridOhlcClass(bar: GridOhlcBar): string {
  return bar.direction === 'up' ? 'ohlc-up' : 'ohlc-down';
}
