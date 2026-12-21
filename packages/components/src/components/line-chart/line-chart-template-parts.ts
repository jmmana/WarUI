import { nothing, svg, type TemplateResult } from 'lit';
import { LEGEND_HEIGHT } from './line-chart-constants.js';
import type { LineChartHost } from './line-chart-host.js';
import type { ResolvedSeries } from './line-chart-core.js';
import { getXLabel, getYLabel } from './line-chart-labels.js';
import { getDomain, getStackTops } from './line-chart-points.js';
import {
  renderGridLines,
  resolvePlotBox,
  resolveSecondAxis,
} from './line-chart-plot.js';
import { renderHover } from './line-chart-selection.js';

/** Geometry and series lists shared by the parts of one line chart render. */
export type LineScene = ReturnType<typeof createScene>;

/** True when markers are drawn on a canvas instead of SVG. */
function isCanvasRenderer(
  chart: LineChartHost,
  visible: ResolvedSeries[],
): boolean {
  const root = chart.markers ?? {};
  const total = visible.reduce((a, s) => a + s.points.length, 0);
  return (
    root.renderer === 'canvas' ||
    (root.renderer === 'auto' && total > (root.canvasThreshold ?? 2000))
  );
}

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
  const xLen = Math.max(0, ...xTexts.map((t) => t.length));
  const yLen = Math.max(0, ...yTexts.map((t) => t.length));
  const box = resolvePlotBox(chart, { W: width, H: height, yLen, xLen, rot });
  return { rot, xLen, xTexts, yTexts, ...box };
}

/** Computes the plot box, scales and series lists of one render. */
export function createScene(chart: LineChartHost) {
  const width = chart.chartWidth;
  const showLegend = chart.legendVisible && chart.resolved.series.length > 0;
  const height = chart.chartHeight - (showLegend ? LEGEND_HEIGHT : 0);
  const domain = getDomain(chart);
  const cats = chart.resolved.categories;
  const plot = measurePlot(chart, domain, width, height);
  const { left, top, pw, ph } = plot;
  const xAt = createXScale(
    cats.length,
    chart.xAxis?.placement === 'edge',
    left,
    pw,
  );
  const yAt = (v: number) =>
    top + ((domain.max - v) / (domain.max - domain.min)) * ph;
  const { domain2, yAt2 } = resolveSecondAxis(chart, { top, ph, yAt });
  const visible = chart.resolved.series.filter((s) => s.visible);
  const painted = [...chart.resolved.series].sort(
    (a, b) => a.zIndex - b.zIndex,
  );
  return {
    ...plot,
    chart,
    width,
    height,
    showLegend,
    domain,
    domain2,
    cats,
    xAt,
    yAt,
    yAt2,
    tops: getStackTops(chart),
    painted,
    visible,
    isCanvas: isCanvasRenderer(chart, visible),
  };
}

/** Grid lines of both axes and whether any grid is drawn above the series. */
export function renderGrids(scene: LineScene): {
  gridY: TemplateResult | typeof nothing;
  gridX: TemplateResult | typeof nothing;
} {
  const { chart, domain, cats, xAt, yAt } = scene;
  const yGrid = { visible: true, ...chart.yAxis?.grid };
  const xGrid = { visible: false, ...chart.xAxis?.grid };
  const gridY = yGrid.visible
    ? renderGridLines(chart, 'y', domain.ticks.map(yAt), yGrid, chart.plot)
    : nothing;
  const gridX = xGrid.visible
    ? renderGridLines(
        chart,
        'x',
        cats.map((_, i) => xAt(i)),
        xGrid,
        chart.plot,
      )
    : nothing;
  return { gridY, gridX };
}

/** Left value axis, with its tick labels. */
function renderYAxis(scene: LineScene) {
  const { domain, visible, left, top, ph, yAt, yTexts } = scene;
  if (visible.length && !visible.some((s) => s.axis === 'y')) return nothing;
  return svg`<g class="axis axis-y" part="axis" aria-hidden="true">
  <line class="axis-line" x1=${left} x2=${left} y1=${top} y2=${top + ph}></line>
      ${domain.ticks.map((t, i) => svg`<text x=${left - 8} y=${yAt(t)} dy="0.35em" text-anchor="end">${yTexts[i]}</text>`)}</g>`;
}

/** Right value axis of the series on `y2`. */
function renderSecondYAxis(scene: LineScene) {
  const { chart, domain2, left, top, pw, ph, yAt2 } = scene;
  if (!domain2) return nothing;
  return svg`<g class="axis axis-y2" part="axis" aria-hidden="true" data-axis="y2">
  <line class="axis-line" x1=${left + pw} x2=${left + pw} y1=${top} y2=${top + ph}></line>
      ${domain2.ticks.map((t, i) => svg`<text x=${left + pw + 6} y=${yAt2(t)} dy="0.35em" text-anchor="start">${getYLabel(chart, t, i, domain2)}</text>`)}</g>`;
}

/** Bottom category axis, skipping labels that would overlap. */
function renderXAxis(scene: LineScene) {
  const { cats, rot, xLen, xTexts, left, top, pw, ph, xAt } = scene;
  const slot = cats.length ? pw / cats.length : pw;
  const skip = rot === 0 ? Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot)) : 1;
  const base = top + ph;
  return svg`<g class="axis axis-x" part="axis" aria-hidden="true">
  <line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>
      ${cats.map((_, i) => {
        if (i % skip) return nothing;
        const x = xAt(i);
        const text = xTexts[i];
        if (!rot)
          return svg`<text x=${x} y=${base + 16} text-anchor="middle">${text}</text>`;
        const anchor = rot < 0 ? 'end' : 'start';
        return svg`<text x=${x} y=${base + 10} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${x} ${base + 10})`} data-rotation=${rot}>${text}</text>`;
      })}</g>`;
}

/** Both value axes and the category axis. */
export function renderAxes(scene: LineScene) {
  return [renderYAxis(scene), renderSecondYAxis(scene), renderXAxis(scene)];
}

/** Crosshair and hover dots of the active category. */
export function renderActiveMarks(
  scene: LineScene,
  activeIdx: number | undefined,
) {
  if (activeIdx === undefined) return nothing;
  const { chart, visible, top, ph, xAt, yAt, yAt2, tops } = scene;
  return svg`<g class="active" aria-hidden="true"><line class="crosshair" x1=${xAt(activeIdx)} x2=${xAt(activeIdx)} y1=${top} y2=${top + ph}></line>
          ${visible.map((s) => {
            const p = s.points[activeIdx];
            return p && p.value !== null
              ? renderHover(
                  chart,
                  s,
                  xAt(activeIdx),
                  (s.axis === 'y2' ? yAt2 : yAt)(
                    tops.get(s.id)?.[activeIdx] ?? p.value,
                  ),
                  activeIdx,
                )
              : nothing;
          })}</g>`;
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
      v === null || v === undefined ? null : { x: xAt(i), y: at(v) },
    );
  const topPts = mk(s.points.map((p, i) => (topV ? topV[i] : p?.value)));
  const dim = chart.emphasized !== undefined && chart.emphasized !== s.id;
  const gid = getSeriesGradientId(scene, s);
  const parts: unknown[] = chart.areaFeature
    ? chart.areaFeature.renderFills(chart, s, layer, {
        mk,
        topPts,
        tops,
        gid,
        dom,
        at,
        top,
        ph,
      })
    : [];
  return parts.length
    ? svg`<g class="fill-group ${dim ? 'dimmed' : ''}" data-fill=${s.id} aria-hidden="true">${parts}</g>`
    : nothing;
}
