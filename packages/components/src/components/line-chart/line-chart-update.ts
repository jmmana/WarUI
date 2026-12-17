import { DATA_KEYS } from './line-chart-constants.js';
import type { LineChartHost } from './line-chart-host.js';
import type { PropertyValues } from 'lit';
import { lineChartChanged, lineChartShape } from './line-chart-data.js';
import { resolveSeries } from './line-chart-core.js';

const RESOLVE_KEYS = [
  'series',
  'categoryKey',
  'valueKey',
  'xField',
  'yField',
  'missing',
  'curve',
  'markers',
  'palette',
  'colorAssignment',
  'xAxis',
  'dataOptions',
  'hiddenIds',
];

/** True when the data inputs did not change in a way that needs the series resolved again. */
function isDataStale(chart: LineChartHost, changed: PropertyValues): boolean {
  const prev = chart.lastInput;
  return (
    Boolean(chart.hasUpdated) &&
    Boolean(prev) &&
    !chart.isResolveForced &&
    !RESOLVE_KEYS.some((k) => changed.has(k)) &&
    !lineChartChanged(
      { data: prev, version: chart.lastVersion },
      {
        data: chart.data,
        version: chart.dataVersion ?? chart.dataOptions?.version,
      },
      chart.dataOptions?.changeDetection,
    )
  );
}

/** Shapes the input data and resolves the series, markers and categories. */
function resolveChartData(chart: LineChartHost): void {
  const m = chart.markers ?? {};
  const shaped = lineChartShape(
    {
      data: chart.data,
      series: Array.isArray(chart.series) ? chart.series : [],
      categoryKey: chart.xField ?? chart.categoryKey,
      valueKey: chart.yField ?? chart.valueKey,
    },
    chart.dataOptions,
  );
  chart.shaped = shaped;
  chart.resolved = resolveSeries({
    data: shaped.data,
    series: shaped.series,
    categoryKey: shaped.categoryKey,
    valueKey: shaped.valueKey,
    missing: chart.missing,
    curve: chart.curve,
    markers: { visible: m.visible !== false, size: m.size ?? 6 },
    markerOptions: m,
    palette: chart.palette,
    colorAssignment: chart.colorAssignment,
    categoryOrder: chart.xAxis?.categoryOrder ?? 'data',
    hidden: chart.hiddenIds,
    seriesName: (n) => chart.localize.message('lineChartSeriesN', { n }),
  });
  chart.resolved.issues.unshift(...shaped.issues);
}

/** Will update for the line chart. */
export function applyUpdateChanges(
  chart: LineChartHost,
  changed: PropertyValues,
): void {
  if (!chart.hasUpdated || DATA_KEYS.some((k) => changed.has(k))) {
    const isStale = isDataStale(chart, changed);
    chart.lastInput = chart.data;
    chart.lastVersion = chart.dataVersion ?? chart.dataOptions?.version;
    if (isStale) return;
    chart.isResolveForced = false;
    resolveChartData(chart);
    chart.version++;
    chart.active = undefined;
  }
  if (
    !chart.areaLoad &&
    chart.resolved.series.some((s) => s.area || s.bands.length)
  )
    chart.areaLoad = import('./features/area.js').then((module) => {
      chart.areaFeature = module;
      chart.requestUpdate('areaFeature');
    });
}
