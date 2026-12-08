/** Value labels of `war-bar-chart`. */
import { nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { BarShape } from './bar-chart-layout.js';
import type { WarBarChartDataLabels } from './bar-chart-types.js';

export interface LabelOptions extends WarBarChartDataLabels {
  horizontal: boolean;
  /** Position used when none is given. */
  fallback: 'outside' | 'center';
}

/** Anchor point and alignment of the label of one bar. */
export function labelSpot(
  shape: BarShape,
  options: LabelOptions,
): {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  baseline: 'auto' | 'middle' | 'hanging';
  inside: boolean;
} {
  const negative = shape.value < 0;
  const position =
    (negative ? options.negativePosition : undefined) ??
    options.position ??
    options.fallback;
  const gap = options.offset ?? 4;
  const inside = position !== 'outside';
  const { x, y, width, height } = shape;
  // Direction the bar grows in: +1 towards larger screen coordinates.
  const sign = options.horizontal === negative ? -1 : 1;
  const length = options.horizontal ? width : height;
  const low = options.horizontal ? x : y;
  const end = sign > 0 ? low + length : low;
  const base = sign > 0 ? low : low + length;
  const along =
    position === 'center'
      ? low + length / 2
      : position === 'inside-base'
        ? base + sign * gap
        : end + (position === 'outside' ? sign * gap : -sign * gap);
  const forward =
    position === 'outside' || position === 'inside-base' ? sign : -sign;
  const centered = position === 'center';
  if (options.horizontal)
    return {
      x: along,
      y: y + height / 2,
      anchor: centered ? 'middle' : forward > 0 ? 'start' : 'end',
      baseline: 'middle',
      inside,
    };
  return {
    x: x + width / 2,
    y: along,
    anchor: 'middle',
    baseline: centered ? 'middle' : forward > 0 ? 'hanging' : 'auto',
    inside,
  };
}

export function renderLabels(
  shapes: readonly BarShape[],
  options: LabelOptions,
  text: (shape: BarShape) => string | string[],
) {
  const style = options.style ?? {};
  return svg`<g aria-hidden="true">${shapes.map((shape) => {
    const length = options.horizontal ? shape.width : shape.height;
    if (length < (options.minBarLength ?? 0)) return nothing;
    const spot = labelSpot(shape, options);
    const content = text(shape);
    const lines = Array.isArray(content) ? content : [content];
    const turn = options.rotation;
    const size = parseFloat(style.fontSize ?? '') || 12;
    const wide = Math.max(...lines.map((l) => l.length)) * size * 0.6 + 8;
    const boxX =
      spot.x -
      (spot.anchor === 'middle' ? wide / 2 : spot.anchor === 'end' ? wide : 0);
    const tall = lines.length * size * 1.2 + 2;
    const boxY =
      spot.y -
      (spot.baseline === 'middle'
        ? tall / 2
        : spot.baseline === 'auto'
          ? tall - 2
          : 0);
    return svg`<g transform=${turn ? `rotate(${turn} ${spot.x} ${spot.y})` : nothing} pointer-events="none">${
      style.background
        ? svg`<rect class="label-box" x=${boxX} y=${boxY} width=${wide} height=${tall} rx="3"
            style=${styleMap({ fill: style.background })}></rect>`
        : nothing
    }<text class="value-label ${spot.inside && !style.color && !style.background ? 'inside' : ''}" part="value-label"
      x=${spot.x} y=${spot.y} text-anchor=${spot.anchor} dominant-baseline=${spot.baseline}
      style=${styleMap({
        fill: style.color ?? '',
        'font-size': style.fontSize ?? '',
        'font-weight': style.fontWeight ?? '',
      })}>${lines.map((line, i) =>
        i
          ? svg`<tspan x=${spot.x} dy="1.2em">${line}</tspan>`
          : svg`<tspan>${line}</tspan>`,
      )}</text></g>`;
  })}</g>`;
}
