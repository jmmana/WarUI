/** The legend swatch of a series with fills. */
import { html } from 'lit';
import type { Domain, ResolvedSeries } from '../line-chart-core.js';
import type { LineArea } from '../features/line-chart-area.js';
import type { LineChartHost } from '../line-chart-host.js';
import { resolveAreaPaint } from './area-paint.js';
import { getThemedArea } from './area-theme.js';

/** What a swatch shows, in words: its pattern, a gradient or a filled area. */
function getFillName(chart: LineChartHost, a: LineArea): string {
  const type = typeof a.pattern === 'string' ? a.pattern : a.pattern?.type;
  const name = type && `${type[0]!.toUpperCase()}${type.slice(1)}`;
  return chart.localize.message(
    name
      ? `lineChart${name}`
      : a.gradient
        ? 'lineChartGradient'
        : 'lineChartFilledArea',
  );
}

/** The legend swatch of a series with fills: its area or band paint under its line. */
export function renderFillSwatch(
  chart: LineChartHost,
  s: ResolvedSeries,
  color: string,
) {
  const style = typeof chart.legend === 'object' && chart.legend.swatchStyle;
  if (style === 'line')
    return html`<span
      class="swatch"
      style="background:${color}"
      aria-hidden="true"
    ></span>`;
  const given = style === 'area' ? {} : (s.area ?? s.bands[0]?.paint ?? {});
  const themed = getThemedArea(chart, s, given);
  const a: LineArea = { ...themed, color: themed.color ?? color };
  const value = typeof a.threshold === 'object' ? a.threshold.value : 0;
  const dom = { min: value - 1, max: value + 1 } as Domain;
  const c = { gid: `swatch-${s.slot}`, dom, top: 0, ph: 12, pw: 24 };
  const paint = resolveAreaPaint(s, a, { ...c, at: () => 0 });
  const opacity = given.opacity ?? (a.gradient || a.pattern ? 1 : 0.35);
  return html`<svg
    class="swatch swatch-marker"
    part="legend-icon"
    width="24"
    height="12"
    viewBox="0 0 24 12"
    role="img"
    aria-label=${getFillName(chart, a)}
  >
    ${paint.defs}
    <rect
      class="fill"
      width="24"
      height="12"
      fill=${paint.fill}
      fill-opacity=${opacity}
    ></rect>
    <line x1="0" x2="24" y1="1" y2="1" stroke=${color} stroke-width="2"></line>
  </svg>`;
}
