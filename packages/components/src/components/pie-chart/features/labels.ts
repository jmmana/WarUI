/** Slice label text, inside labels and outside labels with leader lines. */
import { svg, type SVGTemplateResult } from 'lit';
import { getSpread } from '../label-spacing.js';
import { polar } from '../pie-chart-geometry.js';
import type { DrawContext } from '../pie-chart-marks.js';
import type { PieChartHost } from '../pie-chart-host.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';

/** Renders the outside labels with their leader lines. */
export function renderOutsideLabels(context: DrawContext): SVGTemplateResult[] {
  const { chart, box, cx, cy, radius, ranked, outside } = context;
  const drawn: SVGTemplateResult[] = [];
  for (const side of [1, -1]) {
    const own = outside.filter(
      (o) => (polar(0, 0, 1, o.mid)[0] >= 0 ? 1 : -1) === side,
    );
    const ys = getSpread(
      own.map((o) => o.y),
      15,
      8,
      box.height - 8,
    );
    own.forEach((o, i) => {
      const [ax, ay] = polar(cx, cy, o.slice.outer, o.mid);
      const [bx] = polar(cx, cy, radius + 10, o.mid);
      const x = cx + side * (radius + 14);
      const rank = ranked.indexOf(o.slice.mark) + 1;
      drawn.push(svg`<g aria-hidden="true" part="slice-label">
          <polyline class="grid-line" points="${ax},${ay} ${bx},${ys[i]} ${x},${ys[i]}"></polyline>
          <text x=${x + side * 3} y=${ys[i]!} dominant-baseline="middle" text-anchor=${side > 0 === (chart.direction === 'ltr') ? 'start' : 'end'}>${getLabelText(chart, o.slice.mark, rank)}</text></g>`);
    });
  }
  return drawn;
}

/** Label text for the pie chart. */
export function getLabelText(
  chart: PieChartHost,
  mark: WarChartMark,
  rank: number,
): string {
  if (chart.labelFormat) return chart.labelFormat(mark);
  const value = chart.formatValue(mark.value);
  const percent = chart.formatPercent(
    mark.percent ?? 0,
    chart.percentPrecision,
  );
  return {
    label: mark.label,
    value,
    percent,
    'label-percent': `${mark.label} ${percent}`,
    'label-value': `${mark.label} ${value}`,
    rank: `#${rank} ${mark.label}`,
  }[chart.labelContent];
}

/** Renders the label inside a slice. */
export function renderInsideLabel(
  chart: PieChartHost,
  mark: WarChartMark,
  rank: number,
  x: number,
  y: number,
): SVGTemplateResult {
  return svg`<text part="slice-label" aria-hidden="true" x=${x} y=${y} text-anchor="middle" dominant-baseline="middle"
    fill="var(--war-chart-label-color, var(--war-color-on-surface))" paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3">${getLabelText(chart, mark, rank)}</text>`;
}
