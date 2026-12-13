import { gridPivotKeyOf } from './pivot-value-zone.js';

export interface GridSparkPoint {
  readonly key: string;
  readonly value: number | null;
}

/** Series points ordered by the series key using the column key comparator; missing keys appear as gaps (null). */
export function gridSeriesFor(
  rows: readonly Record<string, unknown>[],
  group: { field: string; key: string },
  seriesKey: string,
  valueField: string,
  allKeys: readonly string[],
  comparator: (a: string, b: string) => number = (a, b) => a.localeCompare(b),
): GridSparkPoint[] {
  const sums = new Map<string, number>();
  for (const r of rows) {
    if (gridPivotKeyOf(r[group.field]) !== group.key) continue;
    const k = gridPivotKeyOf(r[seriesKey]);
    const v = r[valueField];
    if (typeof v === 'number') sums.set(k, (sums.get(k) ?? 0) + v);
  }
  return [...allKeys].sort(comparator).map((k) => ({
    key: k,
    value: sums.has(k) ? (sums.get(k) ?? null) : null,
  }));
}

/** Text rendering of a sparkline using block glyphs; gaps render as a space. */
export function gridSparklineText(points: readonly GridSparkPoint[]): string {
  const vals = points
    .map((p) => p.value)
    .filter((v): v is number => v !== null);
  if (vals.length === 0) return '';
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const glyphs = '▁▂▃▄▅▆▇█';
  return points
    .map((p) =>
      p.value === null
        ? ' '
        : (glyphs[
            hi === lo ? 3 : Math.round(((p.value - lo) / (hi - lo)) * 7)
          ] ?? ''),
    )
    .join('');
}

/** Point-level drill-down: rows matching both the group and the point key. */
export function gridSparkPointRows(
  rows: readonly Record<string, unknown>[],
  group: { field: string; key: string },
  seriesKey: string,
  pointKey: string,
): Record<string, unknown>[] {
  return rows.filter(
    (r) =>
      gridPivotKeyOf(r[group.field]) === group.key &&
      gridPivotKeyOf(r[seriesKey]) === pointKey,
  );
}
