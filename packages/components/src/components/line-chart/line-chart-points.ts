import {
  type Domain,
  type LineBand,
  type ResolvedSeries,
  niceDomain,
  readField,
  stackTops,
} from './line-chart-core.js';
import type { LineChartHost } from './line-chart-host.js';
import type {
  WarLineChartAxis,
  WarLineChartSeries,
} from './line-chart-types.js';
import { lineChartToCsv } from './line-chart-data.js';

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

/** Runs the `source` again (retry after an error, or a new view). */
export async function loadChartData(chart: LineChartHost): Promise<void> {
  const token = ++chart.sourceToken;
  chart.unsubscribe?.();
  chart.unsubscribe = undefined;
  const src = chart.source;
  if (src === undefined || src === null) {
    chart.sourceState = { status: 'idle' };
    return;
  }
  const mode = chart.dataOptions?.sourceMode ?? 'replace';
  const apply = (rows: unknown) => {
    if (token !== chart.sourceToken) return;
    const list = Array.isArray(rows) ? rows : rows === undefined ? [] : [rows];
    if (mode === 'append') applyAppendedPoints(chart, list);
    else chart.data = rows as unknown[];
  };
  chart.sourceState = { status: 'loading' };
  try {
    const value =
      typeof src === 'function'
        ? (src as (c: { resolution: number; signal: AbortSignal }) => unknown)({
            resolution: chart.chartWidth,
            signal: new AbortController().signal,
          })
        : src;
    const sub = value as {
      subscribe?: (cb: (v: unknown) => void) => unknown;
      [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
      then?: unknown;
    };
    if (typeof sub?.then === 'function') {
      const rows = await (value as Promise<unknown>);
      apply(rows);
    } else if (typeof sub?.subscribe === 'function') {
      const off = sub.subscribe((v) => apply(v));
      chart.unsubscribe = () => {
        if (typeof off === 'function') (off as () => void)();
        else (off as { unsubscribe?: () => void } | undefined)?.unsubscribe?.();
      };
    } else if (typeof sub?.[Symbol.asyncIterator] === 'function') {
      chart.sourceState = { status: 'ready' };
      for await (const v of value as AsyncIterable<unknown>) apply(v);
      return;
    } else apply(value);
    if (token === chart.sourceToken) chart.sourceState = { status: 'ready' };
  } catch (error) {
    if (token === chart.sourceToken)
      chart.sourceState = { status: 'error', error };
  }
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
  return id === 'x'
    ? { id, type: 'category', getDomain: () => [...chart.resolved.categories] }
    : {
        id,
        type: 'linear',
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
  return chart.areaFeature?.bandOf(chart, s, b) ?? { low: [], high: [] };
}

/** Domain for the line chart. */
export function getDomain(
  chart: LineChartHost,
  axis: 'y' | 'y2' = 'y',
): Domain {
  const values: number[] = [];
  const tops = getStackTops(chart);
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
      chart.areaFeature?.domainValues(chart, s, values);
    }
  const y = (axis === 'y2' ? chart.y2Axis : chart.yAxis) ?? {};
  return niceDomain(values, {
    min: y.min,
    max: y.max,
    includeZero: y.includeZero,
    tickCount:
      y.tickCount ?? Math.max(2, Math.round((chart.chartHeight - 80) / 48)),
  });
}
