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
    const { label } = band;
    if (low !== null && high !== null)
      intervals.push({ low, high, ...(label && { label }) });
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

/** `mean ± 2σ`, for a band computed or spread around a centre. */
function getFormula(s: ResolvedSeries): string {
  const band = s.bands.find((b) => b.compute || b.spread);
  if (!band || band.compute?.lowerSpreadKey) return '';
  const k = band.compute?.multiplier ?? band.k ?? 1;
  return ` [${band.compute?.centerKey ?? s.name} ± ${k === 1 ? '' : k}σ]`;
}

/** The value as the series writes it, and on which side of a threshold it is. */
function getOwnText(
  chart: LineChartHost,
  s: ResolvedSeries,
  value: number,
  write: (value: number) => string,
): string {
  const text = s.format
    ? s.format(value)
    : s.precision !== undefined || s.unit
      ? `${value.toFixed(s.precision ?? 0)}${s.unit ? ` ${s.unit}` : ''}`
      : write(value);
  const threshold = s.area?.threshold;
  if (typeof threshold !== 'object' || value === threshold.value) return text;
  const key = value > threshold.value ? 'lineChartAbove' : 'lineChartBelow';
  return chart.localize.message(key, { value: text });
}

/** The text of one point of a filled series: the value and its bounds. */
export function getBandText(
  chart: LineChartHost,
  s: ResolvedSeries,
  point: LinePoint,
  write: (value: number) => string,
  placeholder: string,
): string {
  const gap =
    chart.tooltip?.placeholder ?? chart.localize.message('lineChartNoData');
  if (!s.bands.length)
    return point.raw === null ? gap : getOwnText(chart, s, point.raw, write);
  const payload = getBandPayload(s, point.index, point.category);
  const format = chart.tooltip?.bandFormat;
  if (format) {
    try {
      return String(format(payload));
    } catch {
      /* fall back to the default text */
    }
  }
  const isNamed = s.bands.some((band) => band.label);
  const count = (chart.tooltip?.showIntervals ?? isNamed) ? undefined : 1;
  const isRange = s.def?.type === 'range';
  const bounds = payload.intervals.slice(0, count).map((i) => {
    const values = { low: write(i.low), high: write(i.high) };
    const range = isRange
      ? chart.localize.message('lineChartRange', values)
      : `${values.low} – ${values.high}`;
    return i.label ? `${i.label}: ${range}` : range;
  });
  // A range has no line: its bounds are the value.
  if (point.raw === null || (s.noLine && isRange))
    return bounds.join(', ') || placeholder;
  const value = getOwnText(chart, s, point.raw, write);
  const first = payload.intervals[0];
  if (first && s.bands[0]!.isLinked && bounds.length === 1)
    return chart.localize.message('lineChartLinkedRange', {
      value,
      low: write(first.low),
      high: write(first.high),
    });
  return (
    [value, ...bounds.map((range) => `(${range})`)].join(' ') + getFormula(s)
  );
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
