import {
  type Domain,
  type ResolvedSeries,
  dashArray,
} from './line-chart-core.js';
import {
  LINE_CHART_HC_SHAPES,
  lineChartRenderMarker,
} from './line-chart-markers.js';
import type { LineChartHost } from './line-chart-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import { applySeriesMove } from './line-chart-points.js';
import { getValueText } from './line-chart-labels.js';
import { toggleGroup, toggleSeries } from './line-chart-visibility.js';

/** Series in legend order, preceded by a heading string where a group starts. */
export function getLegendEntries(
  chart: LineChartHost,
): (string | ResolvedSeries)[] {
  const out: (string | ResolvedSeries)[] = [];
  const seen = new Set<string>();
  const grouped = chart.resolved.series.some((s) => s.group);
  for (const s of chart.resolved.series) {
    if (grouped && s.group && !seen.has(s.group)) {
      seen.add(s.group);
      out.push(s.group);
      for (const t of chart.resolved.series)
        if (t.group === s.group) out.push(t);
    } else if (!s.group) out.push(s);
  }
  return out;
}

/** Legend key for the line chart. */
export function getLegendKey(
  chart: LineChartHost,
  ev: KeyboardEvent,
  id: string,
): void {
  if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
  ev.preventDefault();
  const at = chart.resolved.series.findIndex((s) => s.id === id);
  applySeriesMove(chart, id, at + (ev.key === 'ArrowUp' ? -1 : 1));
}

/** Builds the marker drawn on the legend swatch of a series. */
function getLegendMarker(
  rs: ResolvedSeries,
  mk: ResolvedSeries['markers'],
  id: string,
  color: string,
): ReturnType<typeof lineChartRenderMarker> {
  const hc = mk.highContrast && mk.shape === 'circle' && !mk.cycle;
  const shape = hc
    ? LINE_CHART_HC_SHAPES[rs.slot % LINE_CHART_HC_SHAPES.length]!
    : mk.shape;
  return lineChartRenderMarker({
    shape,
    symbols: mk.symbols,
    custom: undefined,
    cx: 12,
    cy: 6,
    size: Math.min(10, Math.max(6, mk.size)),
    fill: mk.fill ?? color,
    stroke: mk.stroke,
    strokeWidth: mk.strokeWidth,
    opacity: mk.opacity,
    kind: 'legend',
    cls: 'legend-marker',
    mode: 'always',
    seriesId: id,
    index: -1,
    selected: false,
    anim: undefined,
  });
}

/** Legend icon: the series line with its marker shape, fill and stroke. */
export function renderLegendIcon(
  chart: LineChartHost,
  id: string,
  color: string,
): TemplateResult {
  const rs = chart.resolved.series.find((x) => x.id === id);
  const mk = rs?.markers;
  const plain =
    !mk ||
    (mk.shape === 'circle' &&
      !mk.symbols &&
      !mk.fill &&
      !mk.stroke &&
      !mk.highContrast &&
      !mk.cycle);
  if (!rs || !mk?.visible || mk.mode === 'never' || plain)
    return html`<span
      class="swatch"
      style="background:${color}"
      aria-hidden="true"
    ></span>`;
  const marker = getLegendMarker(rs, mk, id, color);
  const dash = dashArray(rs.stroke.dash);
  return html`<svg
    class="swatch swatch-marker"
    part="legend-icon"
    width="24"
    height="12"
    viewBox="0 0 24 12"
    aria-hidden="true"
  >
    <line
      x1="0"
      x2="24"
      y1="6"
      y2="6"
      stroke=${color}
      stroke-width="2"
      stroke-dasharray=${dash || nothing}
    ></line>
    ${marker}
  </svg>`;
}

/** Render legend for the line chart. */
export function renderLegend(chart: LineChartHost): TemplateResult {
  return html`<ul
    class="legend"
    part="legend"
    aria-label=${chart.localize.message('lineChartLegend')}
  >
    ${getLegendEntries(chart).map((e) =>
      typeof e === 'string'
        ? html`<li class="legend-group" role="presentation" data-group=${e}>
            <button
              type="button"
              class="legend-group-button"
              @click=${() => toggleGroup(chart, e)}
            >
              ${e}
            </button>
          </li>`
        : html`<li ?data-hidden=${!e.visible} data-series=${e.id}>
            <button
              type="button"
              class="legend-item"
              aria-pressed=${e.visible ? 'true' : 'false'}
              @click=${() => toggleSeries(chart, e.id)}
              @mouseenter=${() => (chart.emphasized = e.id)}
              @mouseleave=${() => (chart.emphasized = undefined)}
              @focus=${() => (chart.emphasized = e.id)}
              @blur=${() => (chart.emphasized = undefined)}
              @keydown=${(ev: KeyboardEvent) => getLegendKey(chart, ev, e.id)}
            >
              ${renderLegendIcon(chart, e.id, e.color)}${e.name}
            </button>
          </li>`,
    )}
  </ul>`;
}

/** Render tooltip for the line chart. */
export function renderTooltip(
  chart: LineChartHost,
  index: number,
  domain: Domain,
  x: number,
  width: number,
): TemplateResult {
  const cat = chart.resolved.categories[index] ?? '';
  const first = chart.resolved.series.find(
    (s) => s.points[index]?.datum !== undefined,
  )?.points[index];
  let header = cat;
  const xf = chart.tooltip?.xFormatter;
  if (xf) {
    try {
      header = String(xf(cat, first));
    } catch {
      /* keep the category */
    }
  }
  const flip = x > width / 2;
  const style = flip
    ? `right:${width - x + 12}px;top:12px`
    : `left:${x + 12}px;top:12px`;
  return html`<div
    class="tooltip"
    part="tooltip"
    style=${style}
    data-index=${index}
  >
    <b>${header}</b>
    ${chart.resolved.series
      .filter((s) => s.visible)
      .map(
        (s) =>
          html`<div class="row" data-series=${s.id}>
            <span class="name"
              ><i class="dot" style="background:${s.color}"></i>${s.name}</span
            >
            <span class="value"
              >${getValueText(chart, s.points[index], s, domain)}</span
            >
          </div>`,
      )}
  </div>`;
}

/** Render table for the line chart. */
export function renderTable(
  chart: LineChartHost,
  domain: Domain,
): TemplateResult {
  const visible = chart.resolved.series.filter((s) => s.visible);
  return html`<table class="sr-only">
    <caption>
      ${chart.localize.message('lineChartTable')}
    </caption>
    <thead>
      <tr>
        <th scope="col">${chart.localize.message('lineChartCategory')}</th>
        ${visible.map((s) => html`<th scope="col">${s.name}</th>`)}
      </tr>
    </thead>
    <tbody>
      ${chart.resolved.categories.map(
        (c, i) =>
          html`<tr>
            <th scope="row">${c}</th>
            ${visible.map((s) => html`<td>${getValueText(chart, s.points[i], s, domain)}</td>`)}
          </tr>`,
      )}
    </tbody>
  </table>`;
}
