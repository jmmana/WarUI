// Pipeline from the raw input to chart rows.
import { processData } from './bar-chart-data.js';
import { toMs } from './bar-chart-time.js';
import { runTransforms, thinRecords, typeCategories, validateRows } from './bar-chart-pipeline.js';
import { getShareMode } from './bar-chart-series-style.js';
import { computeFitTopN } from './bar-chart-data-window.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Series with `valueStart` and `valueEnd` read as floating range bars. */
export function getTimedSeries(chart: BarChartHost): NonNullable<BarChartHost['series']> {
  return (chart.series ?? []).map((item) =>
    item.valueEnd
      ? {
          ...item,
          key: item.valueEnd,
          lowKey: item.valueStart ?? item.lowKey,
        }
      : item,
  );
}

/** Returns the drill level of the chart. */
export function getDrillLevel(chart: BarChartHost) {
  return chart.driller.depth
    ? chart.drilldown?.levels?.[chart.driller.depth - 1]
    : undefined;
}

/** Computes the processed data of the chart. */
export function computeProcessedData(chart: BarChartHost) {
  let data = applyInputCap(chart, chart.perf.prepare(chart.driller.data));
  data = applyDataTransforms(chart, data);
  data = parseTimeValues(chart, data);
  data = applyThinning(chart, data);
  data = parseTypedData(chart, data);
  emitDataIssues(chart);
  return processData({
    data,
    categoryKey: getDrillLevel(chart)?.categoryKey ?? chart.categoryKey,
    valueKey: getDrillLevel(chart)?.valueKey ?? chart.valueKey,
    series: getTimedSeries(chart),
    seriesField: chart.seriesField,
    valueFields: chart.valueFields,
    categories: chart.categories,
    categoryOrder: chart.categoryOrder,
    filter: chart.filter,
    aggregate: chart.aggregate,
    nullPolicy: chart.fillMissing === 'zero' ? 'zero' : chart.nullPolicy,
    invalidValueMode: chart.invalidValueMode,
    coerce: chart.coerce,
    sort: chart.sort,
    topN: computeFitTopN(chart) ?? chart.topN,
    normalize: getShareMode(chart),
  });
}

/** Applies the input cap of the chart. */
export function applyInputCap(chart: BarChartHost, input: BarChartHost['data']): unknown {
  const cap = chart.limits?.maxDataPoints;
  chart.inputRows = Array.isArray(input) ? input.length : 0;
  // Hostile input is cut before the pipeline reads it.
  return cap !== undefined && Array.isArray(input) && input.length > cap
    ? input.slice(0, Math.max(0, cap))
    : input;
}

/** Applies the data transforms of the chart. */
export function applyDataTransforms(chart: BarChartHost, input: unknown): unknown {
  let data = input;
  chart.transformed = undefined;
  if (chart.transforms?.length && Array.isArray(data)) {
    chart.transformed = runTransforms(
      data as Record<string, unknown>[],
      chart.transforms,
    );
    data = chart.transformed.data;
    const failure = chart.transformed.error;
    const key = failure
      ? `${failure.stage}:${failure.type}:${failure.message}`
      : '';
    if (key !== chart.transformError) {
      chart.transformError = key;
      if (failure) chart.emit('transform-error', failure);
    }
  }
  return data;
}

/** Parses the time values of the chart. */
export function parseTimeValues(chart: BarChartHost, input: unknown): unknown {
  let data = input;
  if (
    Array.isArray(data) &&
    (chart.valueAxis?.type === 'time' || chart.valueAxis?.type === 'duration')
  ) {
    const fields = getTimedSeries(chart).flatMap((item) =>
      [item.key, item.lowKey].filter(
        (k): k is string => typeof k === 'string',
      ),
    );
    const keys = fields.length ? fields : [String(chart.valueKey)];
    data = (data as Record<string, unknown>[]).map((record) => ({
      ...record,
      ...Object.fromEntries(keys.map((key) => [key, toMs(record[key])])),
    }));
  }
  return data;
}

/** Applies the thinning of the chart. */
export function applyThinning(chart: BarChartHost, input: unknown): unknown {
  let data = input;
  if (
    chart.thinning &&
    Array.isArray(data) &&
    (chart.series?.length ?? 0) < 2
  ) {
    const px = chart.measured || chart.width || 600;
    const min =
      typeof chart.thinning === 'object' ? (chart.thinning.minBarPx ?? 1) : 1;
    data = thinRecords(
      data as Record<string, unknown>[],
      String(chart.categoryKey),
      String(chart.valueKey),
      px,
      min,
      chart.thinningStrategy,
    );
  }
  return data;
}

/** Parses the typed data of the chart. */
export function parseTypedData(chart: BarChartHost, input: unknown): unknown {
  let data = input;
  chart.dataIssues = [];
  if (Array.isArray(data)) {
    const field = String(getDrillLevel(chart)?.categoryKey ?? chart.categoryKey);
    const typed = typeCategories(
      data as Record<string, unknown>[],
      field,
      chart,
    );
    data = typed.data;
    chart.dataIssues.push(...typed.issues);
    if (chart.validation && chart.validation !== 'off')
      chart.dataIssues.push(
        ...validateRows(data as Record<string, unknown>[], chart.schema),
      );
    if (chart.validation === 'strict' && chart.dataIssues.length) data = [];
  }
  return data;
}

/** Reports the data issues of the chart. */
export function emitDataIssues(chart: BarChartHost): void {
  const issuesKey = JSON.stringify(chart.dataIssues);
  if (issuesKey !== chart.issuesKey) {
    chart.issuesKey = issuesKey;
    if (chart.dataIssues.length)
      chart.emit('data-warning', { issues: chart.dataIssues });
  }
}
