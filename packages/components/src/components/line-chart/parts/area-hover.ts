import { readField, toNumber } from '../line-chart-core.js';
import type { LinePoint, ResolvedSeries } from '../line-chart-core-types.js';
import type {
  LineBandInterval,
  WarLineChartBandPayload,
} from '../line-chart-fill-types.js';
import { bandEdges } from '../features/line-chart-area.js';
import type { LineChartHost } from '../line-chart-host.js';

const told = new WeakMap<LineChartHost, number>();

/** The bounds of every band of a series at one category. */
function getBandPayload(
  s: ResolvedSeries,
  index: number,
  x: string,
): WarLineChartBandPayload {
  const point = s.points[index];
  const intervals: LineBandInterval[] = [];
  for (const band of s.bands) {
    const edges = bandEdges(
      band,
      [point?.datum],
      (d: unknown, field: string) => toNumber(readField(d, field)),
      [point?.value ?? null],
    );
    const low = edges.low[0] ?? null;
    const high = edges.high[0] ?? null;
    if (low !== null && high !== null) intervals.push({ low, high });
  }
  return {
    seriesId: s.id,
    x,
    center: point?.raw ?? null,
    low: intervals[0]?.low ?? null,
    high: intervals[0]?.high ?? null,
    intervals,
  };
}

/** The text of a banded series at one point: the value and its bounds. */
export function getBandText(
  chart: LineChartHost,
  s: ResolvedSeries,
  point: LinePoint,
  write: (value: number) => string,
): string {
  const payload = getBandPayload(s, point.index, point.category);
  const format = chart.tooltip?.bandFormat;
  if (format) {
    try {
      return String(format(payload));
    } catch {
      /* fall back to the default text */
    }
  }
  const count = chart.tooltip?.showIntervals ? undefined : 1;
  const bounds = payload.intervals
    .slice(0, count)
    .map((i) => `(${write(i.low)} – ${write(i.high)})`);
  return [write(point.raw!), ...bounds].join(' ');
}

/** After each render: reports the bands under the pointer or the keyboard. */
export function emitBandHover(chart: LineChartHost): void {
  const index = chart.active;
  if (index === told.get(chart)) return;
  if (index === undefined) {
    told.delete(chart);
    return;
  }
  told.set(chart, index);
  for (const s of chart.resolved.series)
    if (s.visible && s.bands.length)
      chart.emit(
        'band-hover',
        getBandPayload(s, index, chart.resolved.categories[index] ?? ''),
      );
}
