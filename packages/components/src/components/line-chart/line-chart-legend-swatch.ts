/** The legend swatch of a series with a dash or its own marker. */
import { html, nothing, type TemplateResult } from 'lit';
import {
  isMarkerStyled,
  renderCircleMarker,
} from './line-chart-marker-core.js';
import type { ResolvedSeries } from './line-chart-core-types.js';
import type { LineChartHost } from './line-chart-host.js';
import { getLinePart } from './line-chart-parts.js';
import { dashArray } from './line-chart-path-text.js';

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

/** A short line in the dash of the series, with its marker unless that is a plain circle. */
export function renderStyledSwatch(
  chart: LineChartHost,
  rs: ResolvedSeries,
  color: string,
  plain: boolean,
): TemplateResult {
  const dash = dashArray(rs.stroke.dash);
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
