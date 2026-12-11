/** Pure heatmap helpers: aggregate counts per day, bucket into levels, build a legend. */

/** Counts events per ISO day (an event spanning days counts on each day it touches). */
export function calendarHeatmapAggregate(
  events: readonly { start: Date; end?: Date | null }[],
): Map<string, number> {
  const counts = new Map<string, number>();
  const iso = (d: Date) =>
    `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  for (const e of events) {
    const first = new Date(e.start.getFullYear(), e.start.getMonth(), e.start.getDate());
    const lastSrc = e.end && e.end > e.start ? new Date(e.end.getTime() - 1) : e.start;
    const last = new Date(lastSrc.getFullYear(), lastSrc.getMonth(), lastSrc.getDate());
    for (let d = first; d <= last; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      const key = iso(d);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

/** Level (0 = empty) for `value` given ascending thresholds; level n means value >= thresholds[n-1]. */
export function calendarHeatmapLevel(value: number, thresholds: readonly number[]): number {
  if (!(value > 0)) return 0;
  let level = 1;
  for (const t of thresholds) if (value >= t) level += 1;
  return Math.min(level, thresholds.length + 1);
}

/** Ascending thresholds splitting `1..max` into `levels` non-empty buckets (levels >= 2). */
export function calendarHeatmapThresholds(max: number, levels = 4): number[] {
  const n = Math.max(2, Math.trunc(levels));
  const out: number[] = [];
  for (let i = 1; i < n; i++) {
    const previous = out[out.length - 1] ?? 1;
    out.push(Math.max(previous + 1, Math.ceil((max * i) / n)));
  }
  return out;
}

export interface CalendarHeatmapLegendItem {
  level: number;
  min: number;
  /** `null` for the last, open-ended bucket. */
  max: number | null;
  label: string;
}

/** Legend entries describing each level's value range. */
export function calendarHeatmapLegend(thresholds: readonly number[]): CalendarHeatmapLegendItem[] {
  const items: CalendarHeatmapLegendItem[] = [{ level: 0, min: 0, max: 0, label: '0' }];
  const bounds = [1, ...thresholds];
  bounds.forEach((min, i) => {
    const next = bounds[i + 1];
    const max = next === undefined ? null : next - 1;
    items.push({
      level: i + 1,
      min,
      max,
      label: max === null ? `${min}+` : max === min ? String(min) : `${min}-${max}`,
    });
  });
  return items;
}

/** Maps day -> level from a count map (event aggregation or an external dataset). */
export function calendarHeatmapLevels(
  counts: ReadonlyMap<string, number> | Readonly<Record<string, number>>,
  thresholds: readonly number[],
): Map<string, number> {
  const entries: [string, number][] = [];
  if (counts instanceof Map) (counts as Map<string, number>).forEach((v, k) => entries.push([k, v]));
  else for (const k of Object.keys(counts)) entries.push([k, (counts as Record<string, number>)[k] ?? 0]);
  return new Map(entries.map(([k, v]) => [k, calendarHeatmapLevel(v, thresholds)]));
}
