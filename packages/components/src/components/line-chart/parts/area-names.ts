/** Reads the fill options of each series into the shapes the fill code draws. */
import { setFillMessages } from '../line-chart-fill-messages.js';
import type { registerMessages } from '../../../base/messages.js';
import { readField, toNumber } from '../line-chart-core.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineArea, LineBand } from '../features/line-chart-area.js';
import type { LineChartHost } from '../line-chart-host.js';
import { applyLinkedBands } from './area-linked.js';
import { setTablePage } from './area-table.js';
import { getIntervalBands } from './area-intervals.js';

const CURVES: Record<string, ResolvedSeries['curve']> = {
  monotone: 'monotoneX',
  step: 'stepMiddle',
};

/** An opacity between 0 and 1. */
function getOpacity(value: number | undefined, id: string) {
  if (value === undefined || (value >= 0 && value <= 1)) return value;
  devWarn(
    'war-line-chart',
    `Series "${id}": area opacity ${value} is clamped to 0..1.`,
  );
  return value < 0 ? 0 : value > 1 ? 1 : undefined;
}

/** The area of a series with the alias names read and the defaults in place. */
function getArea(
  chart: LineChartHost,
  s: ResolvedSeries,
): LineArea | undefined {
  if (!s.area || s.area.enabled === false) return undefined;
  const a: LineArea = { ...s.area };
  if (a.baseline === 'axisMin') a.baseline = 'min';
  if (a.baseline === 'axisMax') a.baseline = 'max';
  if (typeof a.baseline === 'number' && !Number.isFinite(a.baseline))
    delete a.baseline;
  const axis = s.axis === 'y2' ? chart.y2Axis : chart.yAxis;
  if (a.baseline === 'zero' && axis?.type === 'log')
    devWarn(
      'war-line-chart',
      `Series "${s.id}": a log axis has no zero; filled from its minimum.`,
    );
  if (a.color && globalThis.CSS?.supports?.('color', a.color) === false) {
    devWarn(
      'war-line-chart',
      `Series "${s.id}": "${a.color}" is not a colour.`,
    );
    delete a.color;
  }
  a.opacity = getOpacity(a.opacity ?? chart.defaults?.area?.opacity, s.id);
  a.between = a.fillTo ?? a.between;
  if (a.between === s.id) a.between = undefined;
  if (a.between && !chart.resolved.series.some((t) => t.id === a.between)) {
    devWarn(
      'war-line-chart',
      `Series "${s.id}": no series "${a.between}" to fill to.`,
    );
    a.between = undefined;
  }
  if (a.aboveColor || a.belowColor)
    a.signed = {
      above: a.aboveColor ?? 'var(--war-color-success)',
      below: a.belowColor ?? 'var(--war-color-danger)',
    };
  if (typeof a.threshold === 'number') {
    a.threshold = {
      value: a.threshold,
      above: a.positiveColor ?? 'var(--war-color-success)',
      below: a.negativeColor ?? 'var(--war-color-danger)',
    };
    // Each side of a number threshold closes at the threshold.
    a.baseline ??= a.threshold.value;
    a.isSided = true;
  }
  return a;
}

/** `gapMode` of the series: how its line and fills cross missing values. */
function applyGapMode(s: ResolvedSeries): void {
  const mode = s.def?.gapMode;
  if (!mode) return;
  s.missing = mode === 'break' ? 'gap' : mode;
  for (const p of s.points)
    if (p && p.raw === null) p.value = mode === 'zero' ? 0 : null;
}

/** The line changes colour where the fill does. */
function applyNegativeStroke(s: ResolvedSeries): void {
  const color = s.def?.negativeStrokeColor;
  if (!color) return;
  const threshold = s.area?.threshold;
  const value = typeof threshold === 'object' ? threshold.value : 0;
  s.stroke = {
    ...s.stroke,
    threshold: { value, above: s.color, below: color },
  };
}

/** `type: 'range'`: one band from the two keys, painted like an area, and no line. */
function applyRange(s: ResolvedSeries): void {
  const paint = s.area ?? {};
  const own = (s.def?.['band'] ?? {}) as LineBand;
  s.bands = [
    {
      isSwapping: true,
      low: s.def?.lowKey ?? 'low',
      high: s.def?.highKey ?? 'high',
      strokeLow: own.strokeLow,
      strokeHigh: own.strokeHigh,
      xRange: own.xRange,
      opacity: paint.opacity,
      color: paint.color,
      paint,
    },
  ];
  const { low, high } = s.bands[0]!;
  const read = (datum: unknown, key: unknown) =>
    toNumber(readField(datum, key as string));
  if (s.points.some((p) => read(p?.datum, low)! > read(p?.datum, high)!))
    devWarn('war-line-chart', `series "${s.id}" has low above high; swapped`);
  s.area = undefined;
  s.noLine = true;
  s.markers = { ...s.markers, visible: false };
}

/** Says what a negative spread does: `compute` takes its size, `spread` does not. */
function handleNegativeSpreads(s: ResolvedSeries): void {
  const isNegative = (key?: string) =>
    !!key && s.points.some((p) => toNumber(readField(p?.datum, key))! < 0);
  const computed = s.bands.flatMap((b) => [
    b.compute?.spreadKey,
    b.compute?.lowerSpreadKey,
    b.compute?.upperSpreadKey,
  ]);
  const prefix = `Series "${s.id}": a negative spread`;
  if (computed.some(isNegative))
    devWarn('war-line-chart', `${prefix} counts by its size.`);
  if (s.bands.some((b) => !b.compute && isNegative(b.spread)))
    devWarn(
      'war-line-chart',
      `${prefix} puts the lower bound above the upper one.`,
    );
}

/** Enough buckets for the line of a plot 2,000 pixels wide. */
const LINE_BUCKETS = 2000;

/** The fill options of one series, read once. */
function applySeriesFill(chart: LineChartHost, s: ResolvedSeries): void {
  s.isApplied = true;
  s.curve = CURVES[s.curve as string] ?? s.curve;
  applyGapMode(s);
  s.area = getArea(chart, s);
  handleNegativeSpreads(s);
  s.zIndex = s.area?.zIndex ?? s.zIndex;
  applyNegativeStroke(s);
  // The line between the bounds is thinned too, keeping every extreme.
  if (s.def?.decimation === 'minmax' && chart.xAxis?.type !== 'time')
    s.decimate ??= LINE_BUCKETS;
  if (s.def?.type === 'range') applyRange(s);
  else if (s.def?.intervals) s.bands = getIntervalBands(s);
}

/**
 * Applies the fill options of every series, then joins the linked bands.
 * Safe to call again on the same resolved series.
 */
export function applyFillSeries(
  chart: LineChartHost,
  register: typeof registerMessages,
): void {
  setFillMessages(register);
  for (const s of chart.resolved.series)
    if (!s.isApplied) applySeriesFill(chart, s);
  applyLinkedBands(chart);
  setTablePage(chart);
}
