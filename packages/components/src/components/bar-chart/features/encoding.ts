/** Conditional styles of `war-bar-chart`: the rule engine and the encoding legend. */
import { html, nothing } from 'lit';
import { color, type Encoded } from '../bar-chart-conditional.js';
import type { BarChartHost } from '../bar-chart-host.js';
import { formatValue } from '../bar-chart-series-style.js';

export { encodeBars, classPatterns } from '../bar-chart-conditional.js';

/** Draws the encoding legend of the chart. */
export function renderEncodingLegend(chart: BarChartHost) {
  const encoding = chart.encoding;
  if (!encoding?.legend) return nothing;
  if (encoding.scale) {
    const values = chart.shapes.map((s) => s.value);
    const [low, high] = encoding.scale.domain ?? [
      Math.min(...values),
      Math.max(...values),
    ];
    const stops = (
      encoding.scale.colors ?? ['token:surface', 'token:primary']
    ).map(color);
    return html`<div class="scale-key">
      <i style="background:linear-gradient(to right,${stops.join(',')})"></i>
      <span
        >${[low, (low + high) / 2, high].map(
          (v) => html`<b>${formatValue(chart, v)}</b>`,
        )}</span
      >
    </div>`;
  }
  const classes = new Map<string, Encoded>();
  for (const style of chart.styles_.values())
    if (style.label) classes.set(style.label, style);
  return html`<ul class="class-key">
    ${[...classes].map(
      ([label, style]) =>
        html`<li>
          <span class="swatch" style="background:${style.color}"></span
          >${label}
        </li>`,
    )}
  </ul>`;
}
