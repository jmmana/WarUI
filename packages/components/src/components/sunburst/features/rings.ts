/** Icicle layout, weighted or equal-area rings, padded and rounded arcs and other label styles of the sunburst. */
import { svg, type SVGTemplateResult } from 'lit';
import { cssomText } from '../../../base/cssom-style.js';
import { getArcPath, getArcPoint } from '../sunburst-arc-path.js';
import { getCutLabel, getReadableTurn, renderArcText } from '../sunburst-label.js';
import type { WarSunburst } from '../war-sunburst.js';

export interface SunburstArc {
  cx: number;
  cy: number;
  mirrored: boolean;
  /** Start and size in degrees, or in pixels for an icicle. */
  from: number;
  part: number;
  r0: number;
  r1: number;
  /** Width of the plot, for the right to left icicle. */
  width: number;
  rtl: boolean;
}

/** Inner and outer position of every level, from `from` to `size`. */
export function getLevelStops(chart: WarSunburst, count: number, from: number, size: number): number[] {
  const weights = Array.from({ length: count }, (_, i) => chart.ringWeights?.[i] ?? 1);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let at = 0;
  const stops = [0, ...weights.map((w) => (at += w) / total)];
  return stops.map((s) =>
    chart.radialScale === 'area'
      ? Math.sqrt(from * from + s * (size * size - from * from))
      : from + s * (size - from),
  );
}

/** Ring segment with the gap between arcs and rounded corners. */
function getRoundedPath(chart: WarSunburst, arc: SunburstArc): string {
  const { cx, cy, mirrored, from, part, r0, r1 } = arc;
  const full = part >= 359.99;
  const pad = Math.min(chart.padAngle, part / 2) / 2;
  const b0 = from + (full ? 0 : pad);
  const b1 = from + part - (full ? 0.01 : pad);
  // Rounded corners: a short quadratic curve at each of the four ends.
  const c = Math.min(chart.cornerRadius, (r1 - r0) / 2);
  if (!c) return getArcPath(cx, cy, mirrored, b0, b1, r0, r1);
  const point = (angle: number, r: number) => getArcPoint(cx, cy, mirrored, angle, r);
  const inset = (r: number) => Math.min((c / (r || 1)) * (180 / Math.PI), (b1 - b0) / 2);
  const large = b1 - b0 > 180 ? 1 : 0;
  const turn = mirrored ? 0 : 1;
  const o = inset(r1);
  const i = inset(r0);
  return `M${point(b0 + o, r1)}A${r1} ${r1} 0 ${large} ${turn} ${point(b1 - o, r1)}Q${point(b1, r1)} ${point(b1, r1 - c)}L${point(b1, r0 + c)}Q${point(b1, r0)} ${point(b1 - i, r0)}A${r0} ${r0} 0 ${large} ${1 - turn} ${point(b0 + i, r0)}Q${point(b0, r0)} ${point(b0, r0 + c)}L${point(b0, r1 - c)}Q${point(b0, r1)} ${point(b0 + o, r1)}Z`;
}

/** The shape of one node: an icicle bar or a ring segment. */
export function renderArcShape(chart: WarSunburst, arc: SunburstArc, style: string): SVGTemplateResult {
  if (chart.variant !== 'icicle')
    return svg`<path class="shape" d=${getRoundedPath(chart, arc)} style=${cssomText(style)}></path>`;
  const { from, part, r0, r1, width, rtl } = arc;
  return svg`<rect class="shape" x=${rtl ? width - from - part : from} y=${r0} width=${part} height=${Math.max(0, r1 - r0)} rx=${chart.cornerRadius} style=${cssomText(style)}></rect>`;
}

/** Label of one node for an icicle, outside leaves or a chosen rotation. */
export function renderStyledLabel(
  chart: WarSunburst,
  text: string,
  arc: SunburstArc,
  { radius, isLeaf }: { radius: number; isLeaf: boolean },
): SVGTemplateResult | '' {
  const { cx, cy, from, part, r0, r1, width, rtl } = arc;
  const middle = from + part / 2;
  if (chart.variant === 'icicle') {
    const x = rtl ? width - middle : middle;
    return renderArcText(getCutLabel(text, Math.floor((part - 6) / 7)), x, (r0 + r1) / 2 + 4, '', 'auto');
  }
  const angle = arc.mirrored ? -middle : middle;
  const a = (angle - 90) * (Math.PI / 180);
  const isOutside = chart.labelPlacement === 'outside' && isLeaf;
  const r = isOutside ? radius + 6 : (r0 + r1) / 2;
  const x = cx + r * Math.cos(a);
  const y = cy + r * Math.sin(a);
  const length = (part * Math.PI * r) / 180;
  if (isOutside) {
    if (length < 11) return '';
    return svg`<text part="node-label" aria-hidden="true" x=${x} y=${y + 4} text-anchor=${Math.cos(a) >= 0 ? 'start' : 'end'}>${getCutLabel(text, 6)}</text>`;
  }
  const isRadial = chart.labelRotation === 'radial';
  const label = getCutLabel(text, Math.floor((isRadial ? r1 - r0 : length) / 7));
  if (!label || (isRadial ? length : r1 - r0) < 11) return '';
  const turn = `rotate(${getReadableTurn(angle, isRadial)} ${x} ${y})`;
  return renderArcText(label, x, y, chart.labelRotation === 'none' ? '' : turn);
}
