import type {
  Domain,
  LinePoint,
  ResolvedSeries,
} from './line-chart-core-types.js';
import { formatTick } from './line-chart-scale.js';
import type { LineChartHost } from './line-chart-host.js';
import { getBand, getDomain } from './line-chart-point-data.js';

/** Y label for the line chart. */
export function getYLabel(
  chart: LineChartHost,
  value: number,
  index: number,
  domain: Domain,
  labels = chart.yAxis?.labels,
): string {
  // A scale with its own way of writing ticks, unless a formatter is given.
  const own = labels?.formatter ? undefined : domain.format?.(value);
  if (own !== undefined) return own;
  return formatTick(
    value,
    index,
    domain.ticks,
    domain.step,
    chart.locale ?? chart.localize.locale,
    labels,
  );
}

/** X label for the line chart. */
export function getXLabel(
  chart: LineChartHost,
  category: string,
  index: number,
): string {
  const f = chart.xAxis?.labels?.formatter;
  if (f) {
    try {
      return String(f(category, index));
    } catch {
      return category;
    }
  }
  return category;
}

/** Accessible name for the line chart. */
export function getAccessibleName(chart: LineChartHost): string {
  const a = chart.accessibility ?? {};
  if (a.label) return a.label;
  if (a.labelledBy) {
    const root = chart.getRootNode() as Document | ShadowRoot;
    const text = a.labelledBy
      .split(/\s+/)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return text;
  }
  return chart.title || chart.label || '';
}

/** The domain of the second axis, once per resolved data. */
const secondDomains = new WeakMap<object, Domain>();

function getSecondDomain(chart: LineChartHost): Domain {
  let domain = secondDomains.get(chart.resolved);
  if (!domain)
    secondDomains.set(chart.resolved, (domain = getDomain(chart, 'y2')));
  return domain;
}

/** Value text for the line chart. */
export function getValueText(
  chart: LineChartHost,
  point: LinePoint | undefined,
  s: ResolvedSeries,
  domain: Domain,
): string {
  const placeholder = chart.tooltip?.placeholder ?? '—';
  if (!point || point.raw === null) return placeholder;
  // Each series is written as its own axis writes numbers; values, not powers.
  const isSecond = s.axis === 'y2';
  const labels = isSecond ? chart.y2Axis?.labels : chart.yAxis?.labels;
  const scale = isSecond ? getSecondDomain(chart) : domain;
  const write = (value: number) =>
    getYLabel(
      chart,
      value,
      0,
      { ...scale, format: undefined, ticks: [value] },
      labels,
    );
  if (s.bands.length && !s.format) {
    const e = getBand(chart, s, s.bands[0]!);
    const lo = e.low[point.index];
    const hi = e.high[point.index];
    const mid = write(point.raw);
    return lo !== null && lo !== undefined && hi !== null && hi !== undefined
      ? `${mid} (${write(lo)} – ${write(hi)})`
      : mid;
  }
  if (s.format) return s.format(point.raw);
  if (s.precision !== undefined || s.unit)
    return `${point.raw.toFixed(s.precision ?? 0)}${s.unit ? ` ${s.unit}` : ''}`;
  const f = chart.tooltip?.valueFormatter;
  if (f) {
    try {
      return String(f(point.raw, point, s));
    } catch {
      /* fall back to the axis format */
    }
  }
  return write(point.raw);
}
