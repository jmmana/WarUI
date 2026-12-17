import {
  type Domain,
  type LinePoint,
  type ResolvedSeries,
  formatTick,
} from './line-chart-core.js';
import type { LineChartHost } from './line-chart-host.js';
import { getBand } from './line-chart-points.js';

/** Y label for the line chart. */
export function getYLabel(
  chart: LineChartHost,
  value: number,
  index: number,
  domain: Domain,
): string {
  return formatTick(
    value,
    index,
    domain.ticks,
    domain.step,
    chart.locale ?? chart.localize.locale,
    chart.yAxis?.labels,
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

/** Value text for the line chart. */
export function getValueText(
  chart: LineChartHost,
  point: LinePoint | undefined,
  s: ResolvedSeries,
  domain: Domain,
): string {
  const placeholder = chart.tooltip?.placeholder ?? '—';
  if (!point || point.raw === null) return placeholder;
  if (s.bands.length && !s.format) {
    const e = getBand(chart, s, s.bands[0]!);
    const lo = e.low[point.index];
    const hi = e.high[point.index];
    const mid = getYLabel(chart, point.raw, 0, {
      ...domain,
      ticks: [point.raw],
    });
    return lo !== null && lo !== undefined && hi !== null && hi !== undefined
      ? `${mid} (${getYLabel(chart, lo, 0, { ...domain, ticks: [lo] })} – ${getYLabel(chart, hi, 0, { ...domain, ticks: [hi] })})`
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
  return getYLabel(chart, point.raw, 0, { ...domain, ticks: [point.raw] });
}

/** Live text for the line chart. */
export function getLiveText(
  chart: LineChartHost,
  index: number,
  domain: Domain,
): string {
  const values = chart.resolved.series
    .filter((s) => s.visible)
    .map((s) => `${s.name} ${getValueText(chart, s.points[index], s, domain)}`)
    .join(', ');
  return chart.localize.message('lineChartPoint', {
    category: chart.resolved.categories[index] ?? '',
    values,
  });
}
