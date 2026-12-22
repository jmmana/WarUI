/** The value and label in the hole of the chart. */
import { svg, type SVGTemplateResult } from 'lit';
import type { PieChartHost } from '../pie-chart-host.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';

/** Center content for the pie chart. */
export function renderCenterContent(
  chart: PieChartHost,
  marks: WarChartMark[],
  cx: number,
  cy: number,
): SVGTemplateResult {
  if (!chart.centerValue && !chart.centerLabel) return svg``;
  const active =
    chart.centerValue === 'active'
      ? marks.find((m) => m.key === chart.active)
      : undefined;
  const computed =
    chart.centerValue === 'total' || chart.centerValue === 'active';
  const sum = marks.reduce((a, m) => a + chart.shownValue(m), 0);
  const value = computed
    ? chart.formatValue(active ? active.value : Math.round(sum * 100) / 100)
    : chart.centerValue;
  const label =
    active?.label ?? (chart.centerLabel || (computed ? chart.text.total : ''));
  const y = chart.type === 'semi' ? cy - 14 : cy;
  return svg`<g part="center" text-anchor="middle">
      <text x=${cx} y=${y} font-size="1.6em" font-weight="700">${value}</text>
      <text x=${cx} y=${y + 18}>${label}</text></g>`;
}
