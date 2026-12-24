import { getStylePart } from './line-chart-records.js';
import type { LineChartHost } from './line-chart-host.js';
import { type TemplateResult, html, nothing, svg } from 'lit';
import { getAccessibleName } from './line-chart-label-text.js';
import { keyed } from 'lit/directives/keyed.js';
import {
  createScene,
  getAxisPart,
  type LineScene,
  renderGrids,
  renderSeriesFills,
} from './line-chart-scene.js';
import { renderAxes } from './line-chart-axes.js';
import { handleDomainChange } from './line-chart-domain-events.js';
import { renderSeries } from './line-chart-template-series.js';
import { renderLegend, renderTable } from './line-chart-legend-list.js';
import { getLinePart } from './line-chart-parts.js';
import { renderSourceState } from './line-chart-plot.js';

/** The `<svg>` element with its accessibility attributes and event handlers. */
function renderSvg(scene: LineScene, content: unknown): TemplateResult {
  const { chart, width, height, left, top, pw, ph } = scene;
  const interactive = chart.tooltipMode !== 'none' || chart.keyboard;
  const isA11yOn = chart.accessibility?.enabled !== false;
  const name =
    getAccessibleName(chart) || chart.localize.message('lineChartNoName');
  const role = chart.accessibility?.role ?? (interactive ? 'group' : 'img');
  return html`<svg
    part="svg"
    width=${width}
    height=${height}
    viewBox="0 0 ${width} ${height}"
    role=${isA11yOn ? role : 'presentation'}
    aria-label=${isA11yOn ? name : nothing}
    aria-describedby=${(isA11yOn && getAxisPart(chart)?.getAxisDescriptionId(chart)) || nothing}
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

/** The grid lines drawn under the series, and those asked to go above them. */
function getGridLayers(chart: LineChartHost, y: unknown, x: unknown) {
  const isY = chart.yAxis?.grid?.layer === 'above';
  const isX = chart.xAxis?.grid?.layer === 'above';
  return [
    [isY ? nothing : y, isX ? nothing : x],
    [isY ? y : nothing, isX ? x : nothing],
  ];
}

/** The chart with its categories down the side; undefined draws it upright. */
function renderTurned(chart: LineChartHost): TemplateResult | undefined {
  if (chart.orientation !== 'horizontal') return undefined;
  const part = getLinePart(chart, 'vertical');
  // Handed over, so that the part pulls nothing out of the first load.
  if (part)
    return part.renderVertical(chart, {
      renderLegend,
      renderTable,
      renderSourceState,
    });
  // Nothing until its code arrives; a failed download draws the upright chart.
  return chart.failedParts.has('vertical') ? undefined : html``;
}

/** The canvas of the chart and, over it, the fills asked to be above the lines. */
function renderCanvas(scene: LineScene, cover: unknown) {
  const { chart, width, height } = scene;
  if (!scene.isCanvas) return nothing;
  return html`<canvas
      class="marker-canvas"
      part="marker-canvas"
      data-width=${width}
      data-height=${height}
      aria-hidden="true"
    ></canvas
    >${cover && getLinePart(chart, 'area')?.renderCover(width, height, cover)}`;
}

/** The drawing: grids, axes, fills and lines, on SVG and on the canvas over it. */
function renderPlot(
  scene: LineScene,
  ui: ReturnType<typeof getLinePart<'interaction'>>,
  activeIdx: number | undefined,
) {
  const { chart, painted } = scene;
  const { gridY, gridX } = renderGrids(scene);
  const fillsBelow = painted.map((s) => renderSeriesFills(scene, s, 'below'));
  const fillsAbove = painted.map((s) => renderSeriesFills(scene, s, 'above'));
  chart.markPos = [];
  const lines = painted.map((s) => renderSeries(scene, s));
  const activeMarks = ui ? ui.renderActiveMarks(scene, activeIdx) : nothing;
  const axes = renderAxes(scene);
  const axis = getAxisPart(chart);
  const [under, over] = getGridLayers(chart, gridY, gridX);
  // Under the grid, the grid lines cross the fills.
  const low = chart.plot?.fillLayer === 'belowGrid';
  const content = svg`${axis?.renderAxisUnder(scene)}${low ? fillsBelow : under}${axis?.renderAxisRules(scene)}${axes}${axis?.renderAxisOver(scene)}${low ? under : fillsBelow}${lines}`;
  const top = svg`${fillsAbove}${over}${axis?.renderClampedMarks(scene)}${activeMarks}`;
  // A canvas lies over the drawing: fills asked above the lines go over it.
  const isCovered = scene.isCanvas && fillsAbove.some((f) => f !== nothing);
  const drawing = renderSvg(scene, [content, isCovered ? '' : top]);
  return [
    keyed(chart.version, drawing),
    renderCanvas(scene, isCovered ? top : ''),
  ];
}

/** Render for the line chart. */
export function render(chart: LineChartHost): TemplateResult {
  return renderTurned(chart) ?? renderUpright(chart);
}

/** The chart with its values going up. */
function renderUpright(chart: LineChartHost): TemplateResult {
  const scene = createScene(chart);
  handleDomainChange(chart, scene);
  const { domain, cats, width, xAt } = scene;
  const activeIdx =
    chart.active !== undefined && chart.active < cats.length
      ? chart.active
      : undefined;
  const ui =
    activeIdx === undefined ? undefined : getLinePart(chart, 'interaction');
  const live = ui ? ui.getLiveText(chart, activeIdx!, domain) : '';
  const plot = renderPlot(scene, ui, activeIdx);
  const tip =
    ui && chart.tooltipMode === 'shared'
      ? ui.renderTooltip(chart, activeIdx!, domain, xAt(activeIdx!), width)
      : nothing;
  const axis = getAxisPart(chart);
  return html`<div class="frame">
    ${plot} ${axis?.renderAxisDescription(chart)}
    ${axis?.renderAxisError(chart)} ${renderSourceState(chart)} ${tip}
    ${scene.showLegend ? renderLegend(chart) : nothing}
    ${getStylePart(chart)?.renderFlowControl(chart)}
    ${renderTable(chart, domain)}
    <div class="sr-only" role="status" aria-live="polite">
      ${chart.keySeries ? chart.announcement : live}
    </div>
  </div>`;
}
