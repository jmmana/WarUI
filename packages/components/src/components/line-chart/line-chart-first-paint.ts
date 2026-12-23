/** First paint over server markup: a chart that uses parts is redrawn once they are here. */
import { applyServerMarkupDrop } from '../../base/apply-server-markup-drop.js';
import type { LineChartHost } from './line-chart-host.js';
import { hasRecordMarker, isMarkerStyled } from './line-chart-marker-core.js';
import {
  applyLinePart,
  type LineChartParts,
  lineParts,
} from './line-chart-parts.js';
import { isAxisStyled, isShapingNeeded } from './line-chart-records.js';
import type { LineSeriesOptions } from './line-chart-core-types.js';

const RICH_KEYS = [
  'gradient',
  'valueGradient',
  'threshold',
  'bands',
  'ranges',
  'segment',
] as const;

/** Whether the chart, a series or a record asks for more than plain circles. */
function isAnyMarkerStyled(
  chart: LineChartHost,
  list: LineSeriesOptions[],
): boolean {
  return (
    [chart.markers, ...list.map((s) => s.markers)].some(
      (mk) => mk && isMarkerStyled(mk),
    ) ||
    [chart.data, ...list.map((s) => s.data)].some(
      (rows) => Array.isArray(rows) && rows.some(hasRecordMarker),
    )
  );
}

/** The parts the picture of this chart is drawn with, told from its options alone. */
function getDrawnParts(chart: LineChartHost): (keyof LineChartParts)[] {
  const list: LineSeriesOptions[] = Array.isArray(chart.series)
    ? chart.series
    : [];
  const strokes = [chart.stroke, ...list.map((s) => s.stroke)];
  const uses: [keyof LineChartParts, unknown][] = [
    ['data', isShapingNeeded(chart.data, chart.dataOptions ?? {})],
    ['curves', chart.curve !== 'linear' || list.some((s) => s.curve)],
    ['area', list.some((s) => s.area || s.band)],
    ['axis', isAxisStyled(chart)],
    ['time', chart.xAxis?.type === 'time'],
    ['marks', isAnyMarkerStyled(chart, list)],
    ['stroke', strokes.some((st) => RICH_KEYS.some((key) => st?.[key]))],
    [
      'style',
      strokes.some(Boolean) ||
        chart.accessibility?.autoDashPatterns ||
        chart.markers?.visible === false ||
        list.some(
          (s) => s.tension !== undefined || s.markers?.visible === false,
        ),
    ],
  ];
  return uses.filter(([, isUsed]) => isUsed).map(([name]) => name);
}

/**
 * Whether an update may draw. Server markup of a chart that uses parts stays on
 * screen until they arrive (or fail), then is replaced in one go: hydrating it
 * could not match, as the server may have drawn with other code. Called from
 * `shouldUpdate`, where properties set before the element was defined are in place.
 */
export function handleFirstPaint(chart: LineChartHost): boolean {
  const isServerDrawn =
    !chart.isPainted && !!chart.shadowRoot?.querySelector('.frame');
  const names = isServerDrawn ? getDrawnParts(chart) : [];
  const missing = names.filter(
    (name) => !lineParts[name] && !chart.failedParts.has(name),
  );
  if (missing.length) {
    const run: Promise<void> = Promise.all(
      missing.map((name) => applyLinePart(chart, name, () => {})),
    ).then(() => {
      chart.partLoads.delete(run);
      // Nothing was drawn yet, so the first draw still reports the data and reads the source.
      chart.requestUpdate('data', 0);
      if (chart.source !== undefined) chart.requestUpdate('source', 0);
    });
    chart.partLoads.add(run);
    return false;
  }
  if (names.length) {
    applyServerMarkupDrop(chart);
    // The reader has seen the lines: they must not draw themselves again.
    chart.toggleAttribute('data-server-drawn', true);
  }
  chart.isPainted = true;
  return true;
}
