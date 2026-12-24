import { getStylePart } from './line-chart-records.js';
import type { Domain, ResolvedSeries } from './line-chart-core-types.js';
import { dashArray } from './line-chart-paths.js';
import {
  isMarkerStyled,
  renderCircleMarker,
} from './line-chart-marker-core.js';
import { getLinePart } from './line-chart-parts.js';
import type { LineChartHost } from './line-chart-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import { applySeriesMove } from './line-chart-point-data.js';
import { getValueText } from './line-chart-label-text.js';
import { toggleGroup, toggleSeries } from './line-chart-visibility.js';

/** Series in legend order, preceded by a heading string where a group starts. */
export function getLegendEntries(
  chart: LineChartHost,
): (string | ResolvedSeries)[] {
  const out: (string | ResolvedSeries)[] = [];
  const seen = new Set<string>();
  const grouped = chart.resolved.series.some((s) => s.group);
  for (const s of chart.resolved.series) {
    if (s.isLinked) continue;
    if (grouped && s.group && !seen.has(s.group)) {
      seen.add(s.group);
      out.push(s.group);
      for (const t of chart.resolved.series)
        if (t.group === s.group && !t.isLinked) out.push(t);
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

/** The marker drawn on the legend swatch of a series: nothing until its code is here. */
function getLegendMarker(
  chart: LineChartHost,
  rs: ResolvedSeries,
  color: string,
): TemplateResult | typeof nothing {
  const mk = rs.markers;
  const isStyled = isMarkerStyled(mk);
  const marks = isStyled ? getLinePart(chart, 'marks') : undefined;
  if (isStyled && !marks && !chart.failedParts.has('marks')) return nothing;
  const input = {
    shape: 'circle',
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
    seriesId: rs.id,
    index: -1,
    selected: false,
    anim: undefined,
  };
  return marks
    ? marks.renderLegendMarker(rs, input)
    : renderCircleMarker(input);
}

/** Legend icon: the series line with its marker shape, fill and stroke. */
export function renderLegendIcon(
  chart: LineChartHost,
  id: string,
  color: string,
): TemplateResult {
  const rs = chart.resolved.series.find((x) => x.id === id);
  if (rs && (rs.area || rs.bands.length)) {
    const area = getLinePart(chart, 'area');
    if (area) return area.renderFillSwatch(chart, rs, color);
  }
  const mk = rs?.markers;
  const plain =
    !mk ||
    !mk.visible ||
    mk.mode === 'never' ||
    (mk.shape === 'circle' &&
      !mk.symbols &&
      !mk.fill &&
      !mk.stroke &&
      !mk.highContrast &&
      !mk.cycle);
  const dash = dashArray(rs?.stroke.dash);
  if (!rs || !mk || (plain && !dash))
    return html`<span
      class="swatch"
      style="background:${color}"
      aria-hidden="true"
    ></span>`;
  const marker = plain ? nothing : getLegendMarker(chart, rs, color);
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

/** Emphasises a series and reports it. */
function applyLegendState(chart: LineChartHost, id?: string): void {
  const seriesId = id ?? chart.emphasized;
  if (chart.emphasized === id) return;
  chart.emphasized = id;
  chart.emit('series-state-change', {
    seriesId,
    state: id ? 'emphasis' : 'normal',
  });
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
              @click=${() =>
                (chart.legend as { itemToggle?: boolean })?.itemToggle ===
                  false || toggleSeries(chart, e.id)}
              @mouseenter=${() => applyLegendState(chart, e.id)}
              @mouseleave=${() => applyLegendState(chart)}
              @focus=${() => applyLegendState(chart, e.id)}
              @blur=${() => applyLegendState(chart)}
              @keydown=${(ev: KeyboardEvent) => getLegendKey(chart, ev, e.id)}
            >
              ${renderLegendIcon(chart, e.id, e.color)}${e.name}
            </button>
          </li>`,
    )}${getStylePart(chart)?.renderBandKeys(chart)}
  </ul>`;
}

/** The column of a series: with two axes, its name says which one by title. */
function getColumnName(chart: LineChartHost, s: ResolvedSeries): string {
  const hasTwo = chart.resolved.series.some((x) => x.axis === 'y2');
  const title = (s.axis === 'y2' ? chart.y2Axis : chart.yAxis)?.title;
  const text = typeof title === 'object' ? title.text : title;
  return hasTwo && text ? `${s.name} (${text})` : s.name;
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
      ${getStylePart(chart)?.getStyleSummary(chart)}
    </caption>
    <thead>
      <tr>
        <th scope="col">${chart.localize.message('lineChartCategory')}</th>
        ${visible.map((s) => html`<th scope="col">${getColumnName(chart, s)}</th>`)}
      </tr>
    </thead>
    <tbody>
      ${chart.resolved.categories.slice(0, chart.resolved.tableEnd).map(
        (c, i) =>
          html`<tr>
            <th scope="row">${c}</th>
            ${visible.map((s) => html`<td>${getValueText(chart, s.points[i], s, domain)}</td>`)}
          </tr>`,
      )}
    </tbody>
  </table>`;
}
