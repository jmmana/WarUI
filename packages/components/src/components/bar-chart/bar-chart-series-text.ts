// Category names, summaries and translated text.
import { dateLabel, isRtl, pseudo, translate } from './bar-chart-i18n.js';
import { type BarShape } from './bar-chart-layout.js';
import { isStacked, getDirection, formatSeries, formatValue, getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Locale from the property, else the closest `lang`. */
export function getTongue(chart: BarChartHost): string {
  return chart.locale || chart.closest('[lang]')?.getAttribute('lang') || '';
}

/** Whether the chart state is mirrored. */
export function isMirrored(chart: BarChartHost): boolean {
  if (chart.textDirection === 'auto')
    return getTongue(chart) ? isRtl(getTongue(chart)) : chart.direction === 'rtl';
  return (chart.textDirection ?? chart.direction) === 'rtl';
}

/** Text of a built-in string. */
export function formatText(chart: BarChartHost, key: string, values: Record<string, unknown> = {}): string {
  // `messages['export.<key>']` overrides the export strings.
  const scoped = chart.messages?.[`export.${key}`];
  const overrides =
    scoped === undefined
      ? chart.messages
      : { ...chart.messages, [key]: scoped };
  resolveCatalog(chart, key);
  const text = translate(key, values, getTongue(chart), chart.catalogs, overrides);
  return chart.pseudoLocale ? pseudo(text) : text;
}

/** A locale without a message falls back to English; this says so once per key. */
export function resolveCatalog(chart: BarChartHost, key: string): void {
  const locale = getTongue(chart);
  const language = locale.split('-')[0]!;
  if (!locale || language === 'en' || language === 'es') return;
  const tag = `${locale}:${key}`;
  const catalog = chart.catalogs?.[locale] ?? chart.catalogs?.[language];
  if (chart.missingKeys.has(tag) || catalog?.[key] !== undefined) return;
  if (
    chart.messages?.[key] !== undefined ||
    chart.messages?.[`export.${key}`] !== undefined
  )
    return;
  chart.missingKeys.add(tag);
  chart.emit('message-missing', { key, locale });
}

/** Reports the announcement of the chart. */
export function emitAnnouncement(chart: BarChartHost, key: string, values?: Record<string, unknown>): void {
  chart.notice = formatText(chart, key, values);
}

/** Formats the axis summary of the chart. */
export function formatAxisSummary(chart: BarChartHost): string {
  if (!chart.rows.length) return '';
  const title = chart.categoryAxis?.title;
  const levels = chart.categoryAxis?.levels
    ?.map((level) => String(level.field))
    .join(', ');
  return `${title ? `${title}: ` : ''}${chart.rows.length} categories, from ${formatCategory(chart, 0)} to ${formatCategory(chart, chart.rows.length - 1)}.${levels ? ` Grouped by ${levels}.` : ''}`;
}

/** Returns the raw category of the chart. */
export function getRawCategory(chart: BarChartHost, index: number): string {
  return chart.rows[index]?.category ?? '';
}

/** Formats the category of the chart. */
export function formatCategory(chart: BarChartHost, index: number): string {
  const raw = getRawCategory(chart, index);
  return (
    chart.categoryFormatter?.(raw, index) ??
    (chart.dateOptions ? dateLabel(raw, getTongue(chart), chart.dateOptions) : raw)
  );
}

/** Formats the tooltip value of the chart. */
export function formatTooltipValue(chart: BarChartHost, shape: BarShape): string {
  const name = getSeriesLabel(chart, shape.series);
  return (
    chart.tooltipFormatter?.(shape.value, name, shape.datum) ??
    (shape.low === undefined
      ? formatSeries(chart, shape.series, shape.value)
      : `${formatSeries(chart, shape.series, shape.low)} – ${formatSeries(chart, shape.series, shape.value)}`)
  );
}

/** Formats the heading of the chart. */
export function formatHeading(chart: BarChartHost, index: number): string {
  const raw = getRawCategory(chart, index);
  return chart.tooltipLabelFormatter?.(raw) ?? formatCategory(chart, index);
}

/** Text summary read by screen readers. */
export function formatSummary(chart: BarChartHost): string {
  if (!chart.shapes.length) return 'No data.';
  const byValue = [...chart.shapes].sort((a, b) => a.value - b.value);
  const describe = (shape: BarShape) =>
    `${formatValue(chart, shape.value)} (${formatCategory(chart, shape.category)}, ${getSeriesLabel(chart, shape.series)})`;
  const names = getSeriesList(chart).map((_, i) => getSeriesLabel(chart, i)).join(', ');
  const text = formatText(chart, 'chartSummary', {
    kind: formatText(chart, isStacked(chart) ? 'stacked' : 'grouped'),
    direction: formatText(chart, getDirection(chart)),
    categories: String(chart.rows.length),
    series: names,
    highest: describe(byValue.at(-1)!),
    lowest: describe(byValue[0]!),
  });
  return `${text}${formatEncodingSummary(chart)}`;
}

/** Plain-language summary of the active encoding, e.g. `4 color classes, top 3 highlighted`. */
export function formatEncodingSummary(chart: BarChartHost): string {
  const mode = chart.ariaEncodingSummary;
  if (!mode || !chart.encoding) return '';
  if (chart.encodingDescription)
    return ` ${typeof chart.encodingDescription === 'function' ? chart.encodingDescription() : chart.encodingDescription}`;
  const classes = [
    ...new Set(
      [...chart.styles_.values()].flatMap((s) => (s.label ? [s.label] : [])),
    ),
  ];
  const parts: string[] = [];
  if (classes.length)
    parts.push(
      `${classes.length} color classes${mode === 'verbose' ? `: ${classes.join(', ')}` : ''}`,
    );
  const { top, bottom } = chart.encoding;
  if (top) parts.push(`top ${top.count} highlighted`);
  if (bottom) parts.push(`bottom ${bottom.count} highlighted`);
  if (chart.encoding.threshold)
    parts.push(`threshold at ${formatValue(chart, chart.encoding.threshold.value)}`);
  return parts.length ? ` Encoding: ${parts.join(', ')}.` : '';
}
