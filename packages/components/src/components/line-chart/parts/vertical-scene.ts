/** Scales, paths and unsupported options of a line chart with `orientation: 'horizontal'`. */
import { devWarn } from '../../../base/dev-warn.js';
import type {
  Domain,
  LineCurve,
  ResolvedSeries,
  XY,
} from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { getXLabel, getYLabel } from '../line-chart-label-text.js';
import { getLinePart } from '../line-chart-parts.js';
import { getLinearPath, getRuns } from '../line-chart-path-text.js';
import { getDomain } from '../line-chart-point-data.js';
import { getTimePart } from '../line-chart-parts.js';

/** The room the legend takes under the drawing, as in the upright chart. */
const LEGEND_HEIGHT = 28;

export interface VerticalScene {
  width: number;
  height: number;
  left: number;
  top: number;
  pw: number;
  ph: number;
  domain: Domain;
  /** Across the plot, from a value. */
  xOf: (value: number) => number;
  /** Down the plot, from a category index. */
  yOf: (index: number) => number;
  valueTexts: string[];
  /** The names down the side: a category each, or the ticks of a time axis. */
  sideLabels: { y: number; text: string }[];
  title: string;
}

/** The title of the value axis, which runs along the bottom. */
function getTitle(chart: LineChartHost): string {
  const title = chart.yAxis?.title;
  return (typeof title === 'object' ? title.text : title) ?? '';
}

/** The plot box: room for the category names on the left and the values below. */
export function createVerticalScene(chart: LineChartHost): VerticalScene {
  const width = chart.chartWidth;
  const showLegend = chart.legendVisible && chart.resolved.series.length > 0;
  const height = chart.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
  const domain = getDomain(chart);
  const title = getTitle(chart);
  const top = 8;
  const ph = Math.max(0, height - top - (title ? 40 : 24));
  // A time axis runs down the side too: places and ticks by instant.
  const time = getTimePart(chart)?.createTimeScale(chart, top, ph);
  const count = chart.resolved.categories.length;
  const isEdge = chart.xAxis?.placement === 'edge' && count > 1;
  const yOf =
    time?.xAt ??
    ((i: number) =>
      top +
      (isEdge ? (i * ph) / (count - 1) : ((i + 0.5) * ph) / (count || 1)));
  const sideLabels =
    time?.ticks?.map(({ x, text }) => ({ y: x, text })) ??
    chart.resolved.categories.map((c, i) => ({
      y: yOf(i),
      text: getXLabel(chart, c, i),
    }));
  const longest = sideLabels.reduce(
    (n, { text }) => Math.max(n, text.length),
    0,
  );
  const left = Math.min(width / 3, 12 + longest * 7);
  const pw = Math.max(0, width - left - 24);
  const map = domain.map ?? ((v: number) => v);
  const [low, high] = [map(domain.min), map(domain.max)];
  const xOf = (value: number) => {
    const share = (map(value) - low) / (high - low);
    return left + pw * (domain.reverse ? 1 - share : share);
  };
  const valueTexts = domain.ticks.map((t, i) => getYLabel(chart, t, i, domain));
  const box = { width, height, left, top, pw, ph };
  return { ...box, domain, xOf, yOf, valueTexts, sideLabels, title };
}

/** Says what this orientation leaves out, once per option in development. */
export function handleUnsupported(chart: LineChartHost): void {
  const series = chart.resolved.series;
  const axis = chart.yAxis;
  const found = [
    series.some((s) => s.area || s.bands.length) && 'area and band fills',
    series.some((s) => s.axis === 'y2') && 'the y2 axis',
    series.some((s) => s.stack) && 'stacking',
    series.some(
      (s) =>
        s.stroke.ranges ??
        s.stroke.threshold ??
        s.stroke.bands ??
        s.stroke.gradient ??
        s.stroke.valueGradient ??
        s.stroke.segment,
    ) && 'ranges, threshold, bands, gradients and segment()',
    series.some((s) => s.markers.visible && s.markers.shape !== 'circle') &&
      'marker shapes',
    chart.xAxis?.labels?.rotation && 'label layout',
    (chart.xAxis?.position || chart.yAxis?.position) && 'axis positions',
    axis?.type === 'log' && 'log scales',
  ].filter(Boolean);
  for (const what of found)
    devWarn(
      'war-line-chart',
      `orientation "horizontal" does not draw ${String(what)}.`,
    );
}

/** Exchanges x and y in a path: pairs swap, and `H` and `V` trade places. */
export function formatSwappedPath(d: string): string {
  return d
    .replace(/(-?[\d.]+) (-?[\d.]+)/g, '$2 $1')
    .replace(/[HV]/g, (command) => (command === 'H' ? 'V' : 'H'));
}

/**
 * The path of one series. The curve builders run along x, so they get the
 * points swapped and the result is swapped back: `monotoneY` is `monotoneX`
 * turned on its side. Undefined while the curve code downloads.
 */
export function getVerticalPath(
  chart: LineChartHost,
  s: ResolvedSeries,
  points: (XY | null)[],
): string | undefined {
  const connect = s.missing === 'connect';
  const turned = points.map((p) => (p ? { x: p.y, y: p.x } : null));
  const runs = getRuns(turned, connect);
  if (s.curve === 'linear')
    return formatSwappedPath(runs.map(getLinearPath).join(''));
  const curves = getLinePart(chart, 'curves');
  if (!curves)
    return chart.failedParts.has('curves')
      ? formatSwappedPath(runs.map(getLinearPath).join(''))
      : undefined;
  const curve: LineCurve = s.curve === 'monotoneY' ? 'monotoneX' : s.curve;
  const look = { tension: s.tension, clamp: s.clamp };
  return formatSwappedPath(curves.getSeriesPath(runs, curve, look));
}
