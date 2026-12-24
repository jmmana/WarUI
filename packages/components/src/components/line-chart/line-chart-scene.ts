import { nothing, svg, type TemplateResult } from 'lit';
import { LEGEND_HEIGHT } from './line-chart-constants.js';
import type { LineChartHost } from './line-chart-host.js';
import type { ResolvedSeries } from './line-chart-core-types.js';
import {
  getXLabel,
  getYLabel,
  secondDomains,
} from './line-chart-label-text.js';
import { getDomain, getStackTops } from './line-chart-point-data.js';
import {
  renderGridLines,
  createValueScale,
  resolvePlotBox,
  resolveSecondAxis,
} from './line-chart-plot.js';
import { getLinePart, getTimePart, lineParts } from './line-chart-parts.js';
import { registerMessages } from '../../base/messages.js';
import type { TimeScale } from './line-chart-core-types.js';
import { isAxisStyled, isScalePending } from './line-chart-records.js';

/** Geometry and series lists shared by the parts of one line chart render. */
export type LineScene = ReturnType<typeof createScene>;

/** True when no visible series is on the first axis and it may be left out. */
export function isFirstAxisUnused(chart: LineChartHost): boolean {
  const visible = chart.resolved.series.filter((s) => s.visible);
  return (
    !chart.yAxis?.keepWhenEmpty &&
    visible.length > 0 &&
    !visible.some((s) => s.axis === 'y')
  );
}

/** True when markers are drawn on a canvas instead of SVG. */
function isCanvasRenderer(
  chart: LineChartHost,
  visible: ResolvedSeries[],
): boolean {
  const root = chart.markers ?? {};
  const total = visible.reduce((a, s) => a + s.points.length, 0);
  return (
    chart.renderer === 'canvas' ||
    root.renderer === 'canvas' ||
    (root.renderer === 'auto' && total > (root.canvasThreshold ?? 2000))
  );
}

export { renderAxes } from './line-chart-axes.js';

/** Maps a category index to its x position; `edge` puts the first and last on the plot edges. */
function createXScale(
  count: number,
  isEdge: boolean,
  left: number,
  width: number,
): (i: number) => number {
  return (i) =>
    isEdge
      ? count > 1
        ? left + (i * width) / (count - 1)
        : left + width / 2
      : left + ((i + 0.5) * width) / Math.max(1, count);
}

/** The category labels laid out by the axis part, when its options ask for it. */
function getLaidOutLabels(
  chart: LineChartHost,
  part: ReturnType<typeof getAxisPart>,
  texts: readonly string[],
  room: { width: number; box: { left: number; pw: number } },
) {
  const labels = chart.xAxis?.labels;
  if (!part || !labels || !part.isCategoryLaidOut(labels)) return undefined;
  const { width, box } = room;
  return part.getCategoryLayout(
    texts,
    { width, left: box.left, plot: box.pw },
    labels,
  );
}

/** Label texts and plot box of one render. */
function measurePlot(
  chart: LineChartHost,
  domain: ReturnType<typeof getDomain>,
  width: number,
  height: number,
) {
  const rot = chart.xAxis?.labels?.rotation ?? 0;
  const yTexts = domain.ticks.map((t, i) => getYLabel(chart, t, i, domain));
  const xTexts = chart.resolved.categories.map((c, i) =>
    getXLabel(chart, c, i),
  );
  const xLen = xTexts.reduce((n, t) => Math.max(n, t.length), 0);
  const yLen = yTexts.reduce((n, t) => Math.max(n, t.length), 0);
  const part = getAxisPart(chart);
  const room = part?.getAxisRoom(chart, width, height);
  const size = { W: width, H: height, yLen, xLen, rot };
  let box = resolvePlotBox(chart, size, room);
  const gaps = room ?? { x: 0, y: 0, y2: 0 };
  const layout = getLaidOutLabels(chart, part, xTexts, { width, box });
  if (layout) {
    // The labels take the place of the single straight row.
    const bottom = (room?.bottom ?? 0) + layout.height - 14;
    const sides = { left: 0, right: 0, top: 0, ...room, bottom };
    box = resolvePlotBox(chart, { ...size, rot: 0 }, sides);
  }
  return { rot, xLen, xTexts, yTexts, gaps, layout, ...box };
}

/** The value domain and plot box; pixel padding and tick spacing need a second pass. */
function measureSizedPlot(chart: LineChartHost, width: number, height: number) {
  let domain = getDomain(chart);
  let plot = measurePlot(chart, domain, width, height);
  if (getAxisPart(chart)?.isPlotSized(chart.yAxis)) {
    domain = getDomain(chart);
    plot = measurePlot(chart, domain, width, height);
  }
  return { domain, plot };
}

/** True when another series is emphasised, or this one was dimmed by `setSeriesState`. */
export function isDimmed(chart: LineChartHost, id: string): boolean {
  return (
    Boolean(chart.dimmedIds?.has(id)) ||
    (chart.emphasized !== undefined && chart.emphasized !== id)
  );
}

/** How far the outer steps of a series may reach. */
export function getStepEnds(scene: LineScene, s: ResolvedSeries) {
  const { cats, xAt, left, pw } = scene;
  return {
    slot: cats.length > 1 ? xAt(1) - xAt(0) : pw,
    left,
    right: left + pw,
    first: s.extendFirstStep,
    last: s.extendLastStep,
  };
}

/** The series in drawing order; none on a scale that is still to come. */
function getPaintedSeries(chart: LineChartHost): ResolvedSeries[] {
  // The emphasised series paints last, so it is on top.
  return (isScalePending(chart) ? [] : [...chart.resolved.series]).sort(
    (a, b) =>
      Number(a.id === chart.emphasized) - Number(b.id === chart.emphasized) ||
      a.zIndex - b.zIndex,
  );
}

/** Lets the zoom change the scene to its window. */
function applyZoomView(chart: LineChartHost, scene: LineScene): void {
  const part = getLinePart(chart, 'zoom');
  if (part) part.applyView(chart, scene, registerMessages);
  // No full drawing that jumps to the window later.
  else if (chart.viewport && !chart.failedParts.has('zoom')) scene.painted = [];
}

/** Computes the plot box, scales and series lists of one render. */
export function createScene(chart: LineChartHost) {
  const width = chart.chartWidth;
  const showLegend = chart.legendVisible && chart.resolved.series.length > 0;
  const height = chart.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
  const cats = chart.resolved.categories;
  const { domain, plot } = measureSizedPlot(chart, width, height);
  const { left, top, pw, ph } = plot;
  const time: TimeScale | undefined = getTimePart(chart)?.createTimeScale(
    chart,
    left,
    pw,
  );
  const isEdge = chart.xAxis?.placement === 'edge';
  const xAt = time?.xAt ?? createXScale(cats.length, isEdge, left, pw);
  const yAt = createValueScale(domain, top, ph);
  const { domain2, yAt2 } = resolveSecondAxis(chart, { top, ph, yAt });
  // For the table and tooltip.
  if (domain2) secondDomains.set(chart, domain2);
  const isFirstUnused = isFirstAxisUnused(chart);
  const visible = chart.resolved.series.filter((s) => s.visible);
  const painted = getPaintedSeries(chart);
  const scene = {
    ...plot,
    chart,
    width,
    height,
    showLegend,
    domain,
    domain2,
    isFirstUnused,
    cats,
    time,
    xAt,
    yAt,
    yAt2,
    tops: getStackTops(chart),
    painted,
    visible,
    isCanvas: isCanvasRenderer(chart, visible),
    isLineCanvas: chart.renderer === 'canvas',
  };
  if (chart.zoom || chart.viewport || lineParts.zoom)
    applyZoomView(chart, scene);
  return scene;
}

/** The axis part, for a chart whose axis options use it. */
export function getAxisPart(chart: LineChartHost) {
  return isAxisStyled(chart) ? getLinePart(chart, 'axis') : undefined;
}

/** Grid lines of both axes and whether any grid is drawn above the series. */
export function renderGrids(scene: LineScene): {
  gridY: TemplateResult | typeof nothing;
  gridX: TemplateResult | typeof nothing;
} {
  const { chart, domain, cats, xAt, yAt } = scene;
  const yGrid = { visible: true, ...chart.yAxis?.grid };
  const xGrid = { visible: false, ...chart.xAxis?.grid };
  // With every series on the second axis, the grid follows that one.
  const { domain2, yAt2, isFirstUnused } = scene;
  const rows =
    isFirstUnused && domain2 ? domain2.ticks.map(yAt2) : domain.ticks.map(yAt);
  const gridY = yGrid.visible
    ? renderGridLines(chart, 'y', rows, yGrid, chart.plotBox)
    : nothing;
  const gridX = xGrid.visible
    ? renderGridLines(
        chart,
        'x',
        scene.time?.grid ?? cats.map((_, i) => xAt(i)),
        xGrid,
        chart.plotBox,
      )
    : nothing;
  return { gridY, gridX };
}

/** Gradient and clip id of one series, safe to use in an SVG reference. */
export function getSeriesGradientId(
  scene: LineScene,
  s: ResolvedSeries,
): string {
  return `${scene.chart.uid}-${s.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

/** Fill groups (area, band, threshold) drawn below or above one series. */
export function renderSeriesFills(
  scene: LineScene,
  s: ResolvedSeries,
  layer: 'below' | 'above',
) {
  const { chart, xAt, yAt, yAt2, domain, domain2, tops, top, ph } = scene;
  if (!s.visible) return nothing;
  const at = s.axis === 'y2' ? yAt2 : yAt;
  const dom = s.axis === 'y2' && domain2 ? domain2 : domain;
  const topV = tops.get(s.id);
  const mk = (vals: readonly (number | null | undefined)[]) =>
    vals.map((v, i) =>
      v === null || v === undefined || dom.isGap?.(v)
        ? null
        : { x: xAt(i), y: at(v) },
    );
  const topPts = mk(s.points.map((p, i) => (topV ? topV[i] : p?.value)));
  const dim = isDimmed(chart, s.id);
  const gid = getSeriesGradientId(scene, s);
  const area =
    s.area || s.bands.length ? getLinePart(chart, 'area') : undefined;
  const parts: unknown[] = area
    ? area.renderFills(chart, s, layer, {
        mk,
        topPts,
        tops,
        gid,
        dom,
        at,
        xAt,
        top,
        ph,
      })
    : [];
  return parts.length
    ? svg`<g class="fill-group ${dim ? 'dimmed' : ''}" data-fill=${s.id} aria-hidden="true">${parts}</g>`
    : nothing;
}
