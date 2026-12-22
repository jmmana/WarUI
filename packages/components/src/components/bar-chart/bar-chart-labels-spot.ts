/** Label anchor points of `war-bar-chart`. */
import type { BarShape } from './bar-chart-layout.js';
import type {
  WarBarChartDataLabels,
  WarBarChartLabelStyle,
} from './bar-chart-types.js';

export type Position = 'outside' | 'inside-end' | 'center' | 'inside-base';

export interface LabelOptions extends Omit<WarBarChartDataLabels, 'style'> {
  style?: WarBarChartLabelStyle;
  horizontal: boolean;
  /** Position used when none is given. */
  fallback: 'outside' | 'center';
  /** The value axis grows the other way. */
  reversed?: boolean;
  plot?: { x: number; y: number; width: number; height: number };
}

export interface LabelBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedLabel {
  shape: BarShape;
  lines: string[];
  position: Position;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  baseline: 'auto' | 'middle' | 'hanging';
  inside: boolean;
  box: LabelBox;
  visible: boolean;
  options: LabelOptions;
}

/** Anchor point and alignment of the label of one bar. */
export function computeSpot(
  shape: BarShape,
  options: LabelOptions,
): Pick<PlacedLabel, 'x' | 'y' | 'anchor' | 'baseline' | 'inside'> {
  const negative = shape.value < 0;
  const wanted =
    (negative ? options.negativePosition : undefined) ??
    options.position ??
    options.fallback;
  const position = wanted === 'auto' ? options.fallback : wanted;
  const gap = options.offset ?? 4;
  const inside = position !== 'outside';
  const { x, y, width, height } = shape;
  // Direction the bar grows in: +1 towards larger screen coordinates.
  const sign =
    (options.horizontal === negative ? -1 : 1) * (options.reversed ? -1 : 1);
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
