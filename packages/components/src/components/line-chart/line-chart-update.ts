import { registerMessages } from '../../base/messages.js';
import { isServer } from 'lit';
import { DATA_KEYS } from './line-chart-constants.js';
import type { LineChartHost } from './line-chart-host.js';
import type { PropertyValues } from 'lit';
import { lineChartChanged } from './line-chart-data-changes.js';
import { getRecordShape, isLineStyled } from './line-chart-records.js';
import {
  applyDrawPart,
  getLinePart,
  getTimePart,
  lineParts,
} from './line-chart-parts.js';
import { resolveSeries } from './line-chart-resolve.js';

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
  'legend',
  'stroke',
];

/**
 * Above this a thinned series waits for its code. Drawing twice cost 82 ms more
 * than waiting at 5,000 band points, 165 at 10,000 and 357 at 20,000.
 */
const WAIT_ROWS = 5000;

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
  const shaped = getRecordShape(chart);
  chart.shaped = shaped;
  const time = getTimePart(chart);
  // A time axis draws nothing until the code that reads instants is here.
  // Many thinned rows wait too: writing them all, then again, is slow.
  const isWaiting =
    !isServer &&
    ((chart.xAxis?.type === 'time' &&
      !time &&
      !chart.failedParts.has('time')) ||
      (!chart.failedParts.has('area') &&
        WAIT_ROWS in shaped.data &&
        shaped.series.some((s) => s.decimation) &&
        !getLinePart(chart, 'area')));
  chart.isDataPending ||= isWaiting;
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
    isReversed: chart.xAxis?.reverse === true,
    hidden: chart.hiddenIds,
    seriesName: (n) => chart.localize.message('lineChartSeriesN', { n }),
    ...time?.getTimeShape(chart, shaped),
    ...(isWaiting && { data: [], series: [] }),
  });
  chart.resolved.issues.unshift(...shaped.issues);
  time?.setAppRecords(chart);
  if (!isLineStyled(chart)) return;
  const style = getLinePart(chart, 'style');
  // Lines wait for the part; after a failed download they draw unchecked.
  // A server render draws them unchecked rather than leaving them out.
  chart.isDataPending ||=
    !isServer && !style && !chart.failedParts.has('style');
  style?.applyLineStyle(chart);
}

/** Will update for the line chart. */
export function applyUpdateChanges(
  chart: LineChartHost,
  changed: PropertyValues,
): void {
  // Only this accessibility option changes how the series are resolved.
  const before = changed.get('accessibility') as typeof chart.accessibility;
  if (
    changed.has('accessibility') &&
    chart.hasUpdated &&
    before?.autoDashPatterns !== chart.accessibility?.autoDashPatterns
  )
    chart.isResolveForced = true;
  if (
    !chart.hasUpdated ||
    chart.isResolveForced ||
    DATA_KEYS.some((k) => changed.has(k)) ||
    changed.has('legend') // linked bands are joined again
  ) {
    const isStale = isDataStale(chart, changed);
    chart.lastInput = chart.data;
    chart.lastVersion = chart.dataVersion ?? chart.dataOptions?.version;
    if (isStale) return;
    // New data draws itself as usual, even on a server-rendered chart.
    if (chart.hasUpdated) chart.removeAttribute('data-server-drawn');
    chart.isResolveForced = false;
    resolveChartData(chart);
    chart.version++;
    chart.active = undefined;
  }
  // The domain covers the bands, so the area code is asked for before the first draw.
  if (chart.resolved.series.some((s) => s.area || s.bands.length))
    applyDrawPart(chart, 'area', () => chart.requestUpdate('linePart', 0));
  // Runs again when the part arrives; a second pass changes nothing.
  lineParts.area?.applyFillSeries(chart, registerMessages);
}
