import { getLinePart, getTimePart } from './line-chart-parts.js';
import { isAxisStyled, isScalePending } from './line-chart-records.js';
import type { Domain, ResolvedSeries } from './line-chart-core-types.js';
import type { LineBand } from './line-chart-core.js';
import { niceDomain, stackTops } from './line-chart-scale-math.js';
import { readField } from './line-chart-fields.js';
import type { LineChartHost } from './line-chart-host.js';
import type {
  WarLineChartAxis,
  WarLineChartSeries,
} from './line-chart-types.js';
import { lineParts } from './line-chart-parts.js';
import { lineChartToCsv } from './line-chart-csv.js';

/** Adds records at the end (or the start) and caps the length with `dataOptions.maxPoints`. Never mutates the old array. */
export function applyAppendedPoints(
  chart: LineChartHost,
  rows: unknown[],
  where: 'end' | 'start' = 'end',
): void {
  const base = Array.isArray(chart.data) ? chart.data : [];
  let next = where === 'end' ? [...base, ...rows] : [...rows, ...base];
  const max = chart.dataOptions?.maxPoints;
  if (max !== undefined && next.length > max)
    next = where === 'end' ? next.slice(next.length - max) : next.slice(0, max);
  chart.data = next;
}

/** Prepend points for the line chart. */
export function applyPrependedPoints(
  chart: LineChartHost,
  rows: unknown[],
): void {
  applyAppendedPoints(chart, rows, 'start');
}

/** Queues records and applies them together once per `interval` ms (default: next frame, 16 ms). `dataOptions.maxPoints` drops the oldest. */
export function applyBatchedPush(
  chart: LineChartHost,
  rows: unknown[],
  interval: number = 16,
): void {
  chart.pending = [...(chart.pending ?? []), ...rows];
  if (chart.pendingTimer !== undefined) return;
  chart.pendingTimer = setTimeout(() => {
    chart.pendingTimer = undefined;
    const batch = chart.pending ?? [];
    chart.pending = undefined;
    applyAppendedPoints(chart, batch);
  }, interval);
}

/** Add series for the line chart. */
export function applySeriesAdd(
  chart: LineChartHost,
  def: WarLineChartSeries,
): void {
  chart.series = [...(chart.series ?? []), def];
}

/** Remove series for the line chart. */
export function applySeriesRemove(chart: LineChartHost, id: string): void {
  const at = chart.resolved.series.findIndex((s) => s.id === id);
  if (at >= 0) chart.series = chart.series.filter((_, i) => i !== at);
}

/** Changes options of one series; its id, visibility and slot stay. */
export function updateSeries(
  chart: LineChartHost,
  id: string,
  patch: Partial<WarLineChartSeries>,
): void {
  const at = chart.resolved.series.findIndex((s) => s.id === id);
  if (at >= 0)
    chart.series = chart.series.map((d, i) =>
      i === at ? { ...d, ...patch } : d,
    );
}

/** Move series for the line chart. */
export function applySeriesMove(
  chart: LineChartHost,
  id: string,
  to: number,
): void {
  const at = chart.resolved.series.findIndex((s) => s.id === id);
  if (at < 0 || !chart.series?.length) return;
  const list = [...chart.series];
  const [def] = list.splice(at, 1);
  list.splice(Math.max(0, Math.min(list.length, to)), 0, def!);
  chart.series = list;
}

/** Forces a re-read of the data, for `changeDetection: 'manual'` and mutable buffers. */
export function applyInvalidation(chart: LineChartHost): void {
  chart.isResolveForced = true;
  chart.requestUpdate('data');
}

/** The normalized model after parsing, ordering and transforms; a copy. */
export function getModel(chart: LineChartHost): {
  categories: string[];
  series: { id: string; name: string; values: (number | null)[] }[];
  offsets: Record<string, string>;
} {
  return {
    categories: [...chart.resolved.categories],
    series: chart.resolved.series.map((s) => ({
      id: s.id,
      name: s.name,
      values: s.points.map((p) => p?.value ?? null),
    })),
    offsets: Object.fromEntries(
      Object.entries(chart.shaped?.offsets ?? {}).map(([k, v]) => [
        k,
        String(v),
      ]),
    ),
  };
}

/** To json for the line chart. */
export function formatChartJson(chart: LineChartHost): string {
  return JSON.stringify(getModel(chart));
}

/** To csv for the line chart. */
export function formatChartCsv(chart: LineChartHost): string {
  const m = getModel(chart);
  return lineChartToCsv(
    ['category', ...m.series.map((s) => s.name)],
    m.categories.map((c, i) => [c, ...m.series.map((s) => s.values[i])]),
  );
}

/** The source record, its index and parsed values for one point. */
export function getPoint(
  chart: LineChartHost,
  seriesId: string,
  index: number,
):
  | { datum: unknown; index: number; category: string; value: number | null }
  | undefined {
  const p = chart.resolved.series.find((s) => s.id === seriesId)?.points[index];
  return p?.datum === undefined
    ? undefined
    : {
        datum: p.datum,
        index: p.index,
        category: p.category,
        value: p.value,
      };
}

/** Looks up a record by `dataOptions.pointKey`. */
export function getPointByKey(chart: LineChartHost, key: unknown): unknown {
  const field = chart.dataOptions?.pointKey;
  return field && Array.isArray(chart.data)
    ? chart.data.find((r) => readField(r, field) === key)
    : undefined;
}

/** The axis `x` (categories) or `y` (the rendered domain). */
export function getAxis(chart: LineChartHost, id: 'x' | 'y'): WarLineChartAxis {
  const time = id === 'x' && getTimePart(chart);
  if (time) return time.getTimeAxis(chart);
  const hold = (domain?: readonly [number, number]) => {
    chart.domainHeld = domain;
    chart.requestUpdate();
  };
  return id === 'x'
    ? { id, type: 'category', getDomain: () => [...chart.resolved.categories] }
    : {
        id,
        type: 'linear',
        setDomain: hold,
        // An event handler passes its event: it is not a domain.
        resetDomain: () => hold(),
        getDomain: () => {
          const d = getDomain(chart);
          return [d.min, d.max];
        },
      };
}

/** Tops for the line chart. */
export function getStackTops(
  chart: LineChartHost,
): Map<string, (number | null)[]> {
  return stackTops(chart.resolved.series, chart.resolved.categories.length);
}

/** Band of for the line chart. */
export function getBand(chart: LineChartHost, s: ResolvedSeries, b: LineBand) {
  return lineParts.area?.bandOf(chart, s, b) ?? { low: [], high: [] };
}

/** Domain for the line chart. */
export function getDomain(
  chart: LineChartHost,
  axis: 'y' | 'y2' = 'y',
): Domain {
  const values: number[] = [];
  const tops = getStackTops(chart);
  const axisType = (axis === 'y2' ? chart.y2Axis : chart.yAxis)?.type;
  for (const s of chart.resolved.series)
    if (s.visible && s.axis === axis) {
      const t = tops.get(s.id);
      if (t) {
        for (const v of t) if (v !== null) values.push(v);
        if (!s.stack?.negatives || s.stack.negatives === 'separate')
          values.push(0);
      } else
        for (const p of s.points)
          if (p && p.value !== null) values.push(p.value);
      lineParts.area?.applyDomainValues(chart, s, values, axisType === 'log');
    }
  const y = (axis === 'y2' ? chart.y2Axis : chart.yAxis) ?? {};
  const count =
    y.tickCount ?? Math.max(2, Math.round((chart.chartHeight - 80) / 48));
  if (isAxisStyled(chart)) {
    const part = getLinePart(chart, 'axis');
    if (part) return part.getChartDomain(chart, axis, values, count);
    // No labels on the wrong scale while the code is on its way.
    if (isScalePending(chart)) return { min: 0, max: 1, step: 1, ticks: [] };
  }
  return niceDomain(values, {
    min: y.min,
    max: y.max,
    includeZero: y.includeZero,
    tickCount: count,
  });
}
