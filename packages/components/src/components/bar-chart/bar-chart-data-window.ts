// Limits, order, window and hidden series of the rows.
import { type PropertyValues } from 'lit';
import { processData } from './bar-chart-data.js';
import { aggregateRows } from './bar-chart-aggregate.js';
import { collapseRows } from './bar-chart-axis.js';
import { applyLimits } from './bar-chart-safety.js';
import { readPath } from './bar-chart-layout.js';
import { getDirection, getSeriesLabel } from './bar-chart-series-style.js';
import { getTongue } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Returns the keyed data of the chart. */
export function getKeyedData(chart: BarChartHost, key: string, change: (rows: unknown[], at: number) => void) {
  const rows = [...(chart.data as unknown[])];
  const at = rows.findIndex(
    (row) => `${readPath(row, chart.categoryKey) as string}` === key,
  );
  if (at < 0) return false;
  change(rows, at);
  chart.data = rows;
  chart.emit('data-change', { key });
  return true;
}

/** Returns the changed aspects of the chart. */
export function getChangedAspects(chart: BarChartHost, scope = ['zoom']): string[] {
  const changed: Record<string, boolean> = {
    zoom: chart.zoomer.enabled && chart.zoomer.changed,
    orientation: chart.orientation !== chart.startOrientation,
    table: chart.showDataTable !== chart.startTable,
    series: chart.hiddenSeries.length > 0,
    selection: chart.selectedKeys.length > 0,
  };
  return scope.filter((aspect) => changed[aspect]);
}

/** Applies the data limits of the chart. */
export function applyDataLimits(chart: BarChartHost, processed: ReturnType<typeof processData>) {
  const { warnings, diagnostics } = processed;
  let { rows, series } = processed;
  chart.limitHits = [];
  if (chart.limits) {
    const limited = applyLimits(rows, series.length, chart.limits);
    rows = limited.rows;
    series = series.slice(0, limited.series);
    chart.limitHits = limited.hits;
    const cap = chart.limits.maxDataPoints;
    if (cap !== undefined && chart.inputRows > cap)
      chart.limitHits.unshift({
        limit: 'maxDataPoints',
        max: cap,
        actual: chart.inputRows,
      });
  }
  return { rows, series, warnings, diagnostics };
}

/** Applies the row order of the chart. */
export function applyRowOrder(chart: BarChartHost, rows: ReturnType<typeof processData>['rows']): void {
  if (chart.localeSort) {
    const collator = new Intl.Collator(getTongue(chart) || undefined, {
      numeric: true,
    });
    const sign = chart.localeSort === 'desc' ? -1 : 1;
    rows.sort((a, b) => sign * collator.compare(a.category, b.category));
  }
  const filtered = chart.interaction?.externalFilter;
  if (filtered?.mode === 'hide')
    rows.splice(
      0,
      rows.length,
      ...rows.filter((r) => filtered.categories.includes(r.category)),
    );
}

/** Applies the row window of the chart. */
export function applyRowWindow(chart: BarChartHost, rows: ReturnType<typeof processData>['rows']): void {
  const levels = chart.categoryAxis?.levels;
  chart.allRows = levels
    ? collapseRows(rows, levels, chart.collapsedGroups)
    : rows;
  const { start, end } = chart.zoomer.view;
  chart.rows = chart.zoomer.enabled
    ? chart.allRows.slice(Math.floor(start), Math.ceil(end))
    : chart.allRows;
  const merged = aggregateRows(
    chart.rows,
    chart.measured || chart.width || 600,
    chart.aggregation,
  );
  chart.rows = merged.rows;
  const stateKey = `${merged.aggregated}|${merged.size}|${merged.method}`;
  if (stateKey !== chart.aggregation_state) {
    const first = chart.aggregation_state === '';
    chart.aggregation_state = stateKey;
    if (!first || merged.aggregated)
      chart.emit('aggregation-change', {
        aggregated: merged.aggregated,
        bucketSize: merged.size,
        method: merged.method,
        rows: merged.rows.length,
      });
  }
}

/** Applies the hidden defaults of the chart. */
export function applyHiddenDefaults(chart: BarChartHost, series: ReturnType<typeof processData>['series'], changed: PropertyValues): void {
  // A `hiddenSeries` set together with `series` wins over `visible: false`.
  if (
    changed.has('series') &&
    !(changed.has('hiddenSeries') && chart.hiddenSeries.length)
  )
    chart.hiddenSeries = series.flatMap((item, i) =>
      (item as { visible?: boolean }).visible === false
        ? [getSeriesLabel(chart, i)]
        : [],
    );
}

/** Applies the sort of the chart. */
export function applySort(chart: BarChartHost, column: number): void {
  const sign =
    chart.tableSort?.column === column && chart.tableSort.sign === 1 ? -1 : 1;
  chart.tableSort = { column, sign };
}

/** Computes the fit top n of the chart. */
export function computeFitTopN(chart: BarChartHost) {
  const options = chart.responsive?.aggregate;
  if (!options) return undefined;
  const width = chart.width || chart.measured || 600;
  const length = getDirection(chart) === 'horizontal' ? getBoxHeight(chart) : width;
  const fit = Math.max(1, Math.floor((length - 48) / options.minBand) - 1);
  return { count: fit, otherLabel: options.label ?? 'Other' };
}

/** Returns the box height of the chart. */
export function getBoxHeight(chart: BarChartHost): number {
  if (chart.hasAttribute('data-fullscreen'))
    return Math.max(200, window.innerHeight - 96);
  if (!chart.aspectRatio) return chart.height || 300;
  const wanted = (chart.width || chart.measured || 600) / chart.aspectRatio;
  return Math.round(
    Math.min(
      chart.maxHeight ?? Infinity,
      Math.max(chart.minHeight ?? 0, wanted),
    ),
  );
}
