// Series list, colors and number formats.
import { formatDuration, formatTime } from './bar-chart-time.js';
import { palettes, ruleFor } from './bar-chart-encoding.js';
import { waterfallColor } from './bar-chart-waterfall.js';
import { barFormatters } from './bar-chart-registry.js';
import { readPath, type BarShape } from './bar-chart-layout.js';
import { getTongue } from './bar-chart-series-text.js';
import { getDrillLevel } from './bar-chart-data-process.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Whether the chart state is stacked. */
export function isStacked(chart: BarChartHost): boolean {
  return (
    chart.stacked || chart.layout === 'stacked' || chart.layout === 'percent'
  );
}

/** Returns the share mode of the chart. */
export function getShareMode(chart: BarChartHost): 'none' | 'percentOfTotal' | 'percentOfCategory' {
  return chart.layout === 'percent' ? 'percentOfCategory' : chart.normalizeTo;
}

/** Whether the chart state is compact. */
export function isCompact(chart: BarChartHost): boolean {
  const width = chart.width || chart.measured || 600;
  return chart.compactBelow !== undefined && width < chart.compactBelow;
}

/** Returns the direction of the chart. */
export function getDirection(chart: BarChartHost): 'vertical' | 'horizontal' {
  const width = chart.width || chart.measured || 600;
  const match = [...(chart.breakpoints ?? [])]
    .sort((a, b) => a.maxWidth - b.maxWidth)
    .find((point) => width <= point.maxWidth);
  return match?.orientation ?? getDrillLevel(chart)?.orientation ?? chart.orientation;
}

/** Formats with the options of the axis the series is bound to. */
export function formatSeries(chart: BarChartHost, series: number | undefined, value: number): string {
  const id =
    series === undefined ? undefined : getSeriesList(chart)[series]?.valueAxisId;
  const spec =
    id === undefined ? undefined : chart.valueAxes?.find((a) => a.id === id);
  return spec ? formatFor(chart, spec, value) : formatValue(chart, value);
}

/** Formats a value with the number options of a bound axis, else as usual. */
export function formatFor(chart: BarChartHost, spec: { numberFormat?: string; currency?: string } | undefined, value: number): string {
  if (!spec?.numberFormat && !spec?.currency) return formatValue(chart, value);
  const options: Intl.NumberFormatOptions =
    spec.numberFormat === 'compact'
      ? { notation: 'compact' }
      : spec.numberFormat === 'percent'
        ? { style: 'percent', maximumFractionDigits: 1 }
        : spec.numberFormat === 'currency' || spec.currency
          ? { style: 'currency', currency: spec.currency ?? 'USD' }
          : {};
  return new Intl.NumberFormat(getTongue(chart) || undefined, options).format(
    value,
  );
}

/** Formats the value of the chart. */
export function formatValue(chart: BarChartHost, value: number): string {
  const kind = chart.valueAxis?.type;
  if (!chart.valueFormatter && kind === 'time')
    return formatTime(
      value,
      chart.valueAxis?.timeZone ?? 'UTC',
      chart.valueAxis?.timeFormat === 'date'
        ? undefined
        : (chart.valueAxis?.timeFormat ?? 'datetime'),
    );
  if (!chart.valueFormatter && kind === 'duration')
    return formatDuration(value);
  if (chart.valueFormatter)
    return chart.valueFormatter(value, { locale: getTongue(chart) });
  const named = barFormatters.get(chart.numberFormat);
  if (named) return named(value, { locale: getTongue(chart) });
  const normalized = getShareMode(chart) !== 'none';
  const options: Intl.NumberFormatOptions =
    (chart.numberFormat === 'compact' || isCompact(chart)) && !normalized
      ? { notation: 'compact' }
      : chart.numberFormat === 'percent' || normalized
        ? { style: 'percent', maximumFractionDigits: 1 }
        : chart.numberFormat === 'currency'
          ? { style: 'currency', currency: chart.currency }
          : {};
  return new Intl.NumberFormat(getTongue(chart) || undefined, {
    ...options,
    ...(normalized ? {} : chart.numberOptions),
    numberingSystem: chart.numberingSystem,
  }).format(value);
}

/** Returns the series list of the chart. */
export function getSeriesList(chart: BarChartHost): BarChartHost['series'] {
  return chart.items;
}

/** Returns the series label of the chart. */
export function getSeriesLabel(chart: BarChartHost, index: number): string {
  const item = getSeriesList(chart)[index]!;
  return (
    item.label ??
    (typeof item.key === 'string' ? item.key : `Series ${index + 1}`)
  );
}

/** Returns the series color of the chart. */
export function getSeriesColor(chart: BarChartHost, index: number): string {
  return getSeriesList(chart)[index]?.color ?? getPaletteColor(chart, index);
}

/** Returns the palette color of the chart. */
export function getPaletteColor(chart: BarChartHost, index: number): string {
  const themed = chart.look?.color(index);
  if (themed) return themed;
  const colors = palettes[chart.palette] ?? palettes.default;
  const own = colors[index % colors.length]!;
  const fallback = index ? own : `var(--war-barchart-bar-fill, ${own})`;
  return `var(--war-bar-chart-color-${(index % 6) + 1}, ${fallback})`;
}

/** Returns the shape color of the chart. */
export function getShapeColor(chart: BarChartHost, shape: BarShape): string {
  if (shape.kind) return waterfallColor(shape.kind, chart.waterfall ?? {});
  const encoded = chart.styles_.get(shape.id)?.color;
  if (encoded) return encoded;
  const own =
    chart.barColor?.(
      shape.datum,
      shape.category,
      getSeriesLabel(chart, shape.series),
    ) ?? (chart.colorKey ? readPath(shape.datum, chart.colorKey) : undefined);
  if (typeof own === 'string' && own) return own;
  const rule = ruleFor(shape.value, chart.colorRules ?? []);
  if (rule) return rule.color;
  const series = getSeriesColor(chart, chart.driller.path.at(-1)?.series?.index ?? shape.series,
  );
  if (shape.value >= 0) return series;
  return (
    chart.valueAxis?.negativeColor ??
    `var(--war-barchart-bar-fill-negative, ${series})`
  );
}

/** Whether the chart state is forced colors. */
export function isForcedColors(chart: BarChartHost): boolean {
  return (
    chart.forcedColors?.simulate === true ||
    Boolean(globalThis.matchMedia?.('(forced-colors: active)').matches)
  );
}
