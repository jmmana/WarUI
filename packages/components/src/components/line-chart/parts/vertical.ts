/** `war-line-chart` with `orientation: 'horizontal'`: categories run down the side. */
import { applyTooltipStyles } from './tooltip-styles.js';
import { html, nothing, svg, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import type { ResolvedSeries, XY } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { getAccessibleName } from '../line-chart-label-text.js';
import type { renderLegend, renderTable } from '../line-chart-legend-list.js';
import { getPointKey } from '../line-chart-marker-core.js';
import { dashArray } from '../line-chart-path-text.js';
import { getLinePart } from '../line-chart-parts.js';
import type { renderSourceState } from '../line-chart-plot.js';
import {
  createVerticalScene,
  getVerticalPath,
  handleUnsupported,
  type VerticalScene,
} from './vertical-scene.js';

/** What the upright chart draws too. */
export interface SharedRenderers {
  renderLegend: typeof renderLegend;
  renderTable: typeof renderTable;
  renderSourceState: typeof renderSourceState;
}

/** Grid lines, tick texts, category names and the title of the value axis. */
function renderAxes(chart: LineChartHost, scene: VerticalScene) {
  const { left, top, pw, ph, domain, xOf, yOf, title } = scene;
  const bottom = top + ph;
  const hasGrid = chart.yAxis?.grid?.visible !== false;
  return svg`<g class="axis" part="axis" aria-hidden="true">${domain.ticks.map(
    (t, i) =>
      svg`${hasGrid ? svg`<line class="grid-line" x1=${xOf(t)} x2=${xOf(t)} y1=${top} y2=${bottom}></line>` : nothing}<text x=${xOf(t)} y=${bottom + 16} text-anchor="middle">${scene.valueTexts[i]}</text>`,
  )}${scene.categoryTexts.map(
    (text, i) =>
      svg`<text x=${left - 8} y=${yOf(i)} dy="0.35em" text-anchor="end">${text}</text>`,
  )}${title ? svg`<text class="axis-title" x=${left + pw / 2} y=${bottom + 32} text-anchor="middle">${title}</text>` : nothing}</g>`;
}

/** The circles of a series, noted for the pointer and the canvas. */
function renderMarks(
  chart: LineChartHost,
  s: ResolvedSeries,
  points: (XY | null)[],
  isCanvas: boolean,
) {
  if (!s.markers.visible) return nothing;
  return points.map((p, index) => {
    if (!p) return nothing;
    const r = s.markers.size / 2;
    const fill = s.markers.fill ?? s.color;
    const place = { seriesId: s.id, index, x: p.x, y: p.y, r };
    const look = { color: s.color, shape: 'circle' as const, fill };
    const rest = { stroke: s.markers.stroke, strokeWidth: undefined };
    chart.markPos.push({ ...place, ...look, ...rest, visible: true });
    if (isCanvas) return nothing;
    const selected = chart.selectedKeys.has(getPointKey(s.id, index));
    return svg`<circle class="marker ${selected ? 'selected' : ''}" part="marker" data-series=${s.id} data-index=${index} cx=${p.x} cy=${p.y} r=${r} fill=${fill} stroke=${s.markers.stroke ?? nothing}></circle>`;
  });
}

/** The line and markers of one series. */
function renderSeries(
  chart: LineChartHost,
  scene: VerticalScene,
  s: ResolvedSeries,
) {
  const points = s.points.map((p) =>
    p && p.value !== null && !scene.domain.isGap?.(p.value)
      ? { x: scene.xOf(p.value), y: scene.yOf(p.index) }
      : null,
  );
  const d = getVerticalPath(chart, s, points);
  if (d === undefined) return nothing;
  const st = s.stroke;
  const onCanvas = chart.renderer === 'canvas';
  const dim = chart.emphasized !== undefined && chart.emphasized !== s.id;
  return svg`<g class="series ${dim ? 'dimmed' : ''}" data-series=${s.id} data-curve=${s.curve} visibility=${onCanvas ? 'hidden' : nothing} aria-hidden="true"><path class="line" part="line" d=${d} stroke=${s.color} stroke-width=${st.width ?? nothing} stroke-opacity=${st.opacity ?? nothing} stroke-dasharray=${dashArray(st.dash) || nothing} stroke-linecap=${st.cap ?? nothing} stroke-linejoin=${st.join ?? nothing}></path>${renderMarks(chart, s, points, onCanvas)}</g>`;
}

/** The crosshair across the active category, with a dot on every series. */
function renderActive(
  chart: LineChartHost,
  scene: VerticalScene,
  index: number,
) {
  const ui = getLinePart(chart, 'interaction');
  if (!ui) return nothing;
  const { left, pw, xOf, yOf } = scene;
  const y = yOf(index);
  const dots = chart.resolved.series.map((s) => {
    const value = s.visible ? s.points[index]?.value : null;
    return value === null || value === undefined
      ? nothing
      : ui.renderHover(chart, s, xOf(value), y, index);
  });
  applyTooltipStyles(chart.shadowRoot);
  return svg`<g class="active" aria-hidden="true"><line class="crosshair" visibility=${chart.crosshair?.enabled === false ? 'hidden' : nothing} x1=${left} x2=${left + pw} y1=${y} y2=${y}></line>${dots}</g>`;
}

/** The drawing with its name, focus and pointer handlers. */
function renderSvg(
  chart: LineChartHost,
  scene: VerticalScene,
  content: unknown,
) {
  const { width, height, left, top, pw, ph } = scene;
  const isA11yOn = chart.accessibility?.enabled !== false;
  const interactive = chart.tooltipMode !== 'none' || chart.keyboard;
  const role = chart.accessibility?.role ?? (interactive ? 'group' : 'img');
  const name =
    getAccessibleName(chart) || chart.localize.message('lineChartNoName');
  return html`<svg
    part="svg"
    width=${width}
    height=${height}
    viewBox="0 0 ${width} ${height}"
    data-orientation="horizontal"
    role=${isA11yOn ? role : 'presentation'}
    aria-label=${isA11yOn ? name : nothing}
    aria-hidden=${isA11yOn ? nothing : 'true'}
    tabindex=${isA11yOn && chart.keyboard ? '0' : nothing}
    @keydown=${chart.handleKey}
    @focus=${chart.handleEnter}
    @blur=${chart.handleLeave}
    @pointerenter=${chart.handleEnter}
    @pointermove=${chart.handleMove}
    @click=${chart.handleClick}
    @pointerleave=${chart.handleLeave}
  >
    ${content}
    <rect
      class="hit"
      x=${left}
      y=${top}
      width=${pw}
      height=${ph}
      aria-hidden="true"
    ></rect>
  </svg>`;
}

/** The whole chart turned on its side: drawing, tooltip, legend and table. */
export function renderVertical(
  chart: LineChartHost,
  shared: SharedRenderers,
): TemplateResult {
  handleUnsupported(chart);
  const scene = createVerticalScene(chart);
  const { domain, width, height, left, pw, ph, top } = scene;
  // The pointer code reads the plot box.
  chart.plotBox = { left, width: pw, top, height: ph };
  chart.markPos = [];
  const count = chart.resolved.categories.length;
  const index =
    chart.active !== undefined && chart.active < count
      ? chart.active
      : undefined;
  const ui =
    index === undefined ? undefined : getLinePart(chart, 'interaction');
  const lines = chart.resolved.series
    .filter((s) => s.visible)
    .map((s) => renderSeries(chart, scene, s));
  const active =
    index === undefined ? nothing : renderActive(chart, scene, index);
  const content = svg`${renderAxes(chart, scene)}${lines}${active}`;
  const isShared = ui && chart.tooltipMode === 'shared';
  const tip = isShared
    ? ui.renderTooltip(chart, index!, domain, left + pw / 2, width)
    : nothing;
  const live = ui ? ui.getLiveText(chart, index!, domain) : '';
  return html`<div class="frame">
    ${keyed(chart.version, renderSvg(chart, scene, content))}
    ${
      chart.renderer === 'canvas'
        ? html`<canvas
            class="marker-canvas"
            part="marker-canvas"
            data-width=${width}
            data-height=${height}
            aria-hidden="true"
          ></canvas>`
        : nothing
    }
    ${shared.renderSourceState(chart)} ${tip}
    ${chart.legendVisible ? shared.renderLegend(chart) : nothing}
    ${shared.renderTable(chart, domain)}
    <div class="sr-only" role="status" aria-live="polite">
      ${chart.keySeries ? chart.announcement : live}
    </div>
  </div>`;
}
