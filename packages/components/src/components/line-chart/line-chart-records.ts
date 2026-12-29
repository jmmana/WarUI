import { isServer } from 'lit';
import type { ResolvedSeries } from './line-chart-core-types.js';
import type { LineChartHost } from './line-chart-host.js';
import type { WarLineChartYAxis } from './line-chart-types.js';
import type { LineInput, LineShaped } from './line-chart-data-types.js';
import type { LineDataOptions } from './line-chart-data-types.js';
import { getDataIssues, isTyped } from './line-chart-data-issues.js';
import { getLinePart, lineParts } from './line-chart-parts.js';

/** True when the data is not a plain list of records, or an option reshapes it. */
export function isShapingNeeded(data: unknown, o: LineDataOptions): boolean {
  const first: unknown = Array.isArray(data) ? data[0] : undefined;
  const isRecords =
    !data ||
    (Array.isArray(data) &&
      (first === undefined ||
        (typeof first === 'object' &&
          !Array.isArray(first) &&
          !isTyped(first))));
  return Boolean(
    !isRecords ||
    o.groupBy ||
    o.transforms?.length ||
    o.rebase ||
    (o.numbers && o.numbers !== 'strict') ||
    o.time ||
    (o.xOrder && o.xOrder !== 'input') ||
    o.schema ||
    o.maxPoints !== undefined,
  );
}

/** True when a point has no neighbour to join, so only a marker would show it. */
function hasIsolatedPoint(s: ResolvedSeries): boolean {
  return s.points.some(
    (p, i) =>
      p?.value != null &&
      s.points[i - 1]?.value == null &&
      s.points[i + 1]?.value == null,
  );
}

/** True when an option needs the `style` part to check or draw the lines. */
export function isLineStyled(chart: LineChartHost): boolean {
  return Boolean(
    chart.stroke ||
    chart.accessibility?.autoDashPatterns ||
    (Array.isArray(chart.series) &&
      chart.series.some((s) => s.stroke || s.tension !== undefined)) ||
    chart.resolved.series.some(
      (s) =>
        (!s.markers.visible || s.markers.mode === 'never') &&
        hasIsolatedPoint(s),
    ),
  );
}

/** Axis options that move the points. */
const SCALE_KEYS =
  'nice padding softMin softMax tickInterval tickOffset maxTickCount tickValues extendToTicks reverse nonPositive minTickSpacing overflow baseline'.split(
    ' ',
  ) as (keyof WarLineChartYAxis)[];

/** Axis options that only add to the drawing. */
const DECORATION_KEYS =
  'tickStyle minorTicks minorGrid stripes zeroLine colorLink reverse animate domainHysteresis focusable unit description'.split(
    ' ',
  ) as (keyof WarLineChartYAxis)[];

/** True when a value axis option changes where the points go. */
function isScaleChanged(chart: LineChartHost): boolean {
  return [chart.yAxis, chart.y2Axis].some(
    (axis) =>
      axis !== undefined &&
      ((axis.type ?? 'linear') !== 'linear' ||
        (axis.min ?? -Infinity) > (axis.max ?? Infinity) ||
        SCALE_KEYS.some((key) => axis[key] !== undefined)),
  );
}

/** True when an axis option that takes room, or moves labels, needs the `axis` part. */
function isLayoutChanged(chart: LineChartHost): boolean {
  const axes = [chart.xAxis, chart.yAxis, chart.y2Axis];
  const labels = chart.xAxis?.labels ?? {};
  return (
    axes.some((axis) =>
      'title tickSize position offset bandPadding'
        .split(' ')
        .some((key) => (axis as Record<string, unknown>)?.[key] !== undefined),
    ) ||
    ['overflow', 'maxWidth', 'maxLines', 'autoSkip'].some(
      (key) => key in labels,
    ) ||
    Boolean(chart.yAxis?.labels?.padding)
  );
}

/** True when an axis option needs the `axis` part to scale or draw it. */
export function isAxisStyled(chart: LineChartHost): boolean {
  return (
    !!(chart.domainHeld || chart.domain2Held) ||
    isLayoutChanged(chart) ||
    isScaleChanged(chart) ||
    // The category axis shares `tickStyle`, `reverse` and `bandPadding`.
    [chart.yAxis, chart.y2Axis, chart.xAxis].some(
      (axis) =>
        (axis as WarLineChartYAxis | undefined)?.grid?.emphasize?.length ||
        DECORATION_KEYS.some(
          (key) => (axis as WarLineChartYAxis | undefined)?.[key] !== undefined,
        ),
    )
  );
}

/** True while the scale or the layout is unknown: nothing is drawn that would move. */
export function isScalePending(chart: LineChartHost): boolean {
  if (lineParts.axis || chart.failedParts.has('axis')) return false;
  // A server render keeps the plain lines.
  return isScaleChanged(chart) || (!isServer && isLayoutChanged(chart));
}

/** The `style` part, for a chart that uses it: a plain chart draws the same with or without it. */
export function getStylePart(chart: LineChartHost) {
  return isLineStyled(chart) ? lineParts.style : undefined;
}

/**
 * True when a download is running, or the inputs may need one. A plain chart
 * answers false, so its `updateComplete` settles as fast as without parts.
 */
export function hasPartsInUse(chart: LineChartHost): boolean {
  return Boolean(
    chart.partLoads.size ||
    chart.active !== undefined ||
    (chart.source ?? chart.markers) ||
    chart.curve !== 'linear' ||
    chart.orientation === 'horizontal' ||
    isLineStyled(chart) ||
    isAxisStyled(chart) ||
    isShapingNeeded(chart.data, chart.dataOptions ?? {}) ||
    (Array.isArray(chart.series) &&
      chart.series.some((s) => s.area || s.band || s.curve || s.stroke)),
  );
}

/**
 * The records, series and keys to draw. Plain records are used as they are;
 * anything else waits, with no points, for the data part.
 */
export function getRecordShape(chart: LineChartHost): LineShaped {
  const input: LineInput = {
    data: chart.data,
    series: Array.isArray(chart.series) ? chart.series : [],
    categoryKey: chart.xField ?? chart.categoryKey,
    valueKey: chart.yField ?? chart.valueKey,
  };
  const options = chart.dataOptions ?? {};
  chart.isDataPending = false;
  if (isShapingNeeded(input.data, options)) {
    const part = getLinePart(chart, 'data');
    if (part) return part.getLineChartShape(input, options);
    chart.isDataPending = true;
    return { ...input, data: [], issues: [], offsets: {} };
  }
  const shaped: LineShaped = {
    ...input,
    data: Array.isArray(input.data) ? input.data : [],
    issues: [],
    offsets: {},
  };
  getDataIssues(shaped, shaped.issues);
  return shaped;
}
