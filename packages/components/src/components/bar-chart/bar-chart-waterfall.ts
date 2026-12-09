import type { BarShape } from './bar-chart-layout.js';
import { readPath } from './bar-chart-layout.js';

export interface WarBarChartWaterfall {
  increaseColor?: string;
  decreaseColor?: string;
  totalColor?: string;
  connectors?: boolean;
  /** SVG dash pattern of the connectors, such as `4 3`. */
  connectorDash?: string;
  /** Field marking a point as a subtotal. Defaults to `isSubtotal`. */
  subtotalKey?: string;
  /** Field marking a point as a total. Defaults to `isTotal`. */
  totalKey?: string;
}

/** Role of one datum: a step, or a bar drawn from the baseline. */
export function waterfallRole(
  datum: unknown,
  options: WarBarChartWaterfall,
): 'delta' | 'subtotal' | 'total' {
  if (readPath(datum, options.totalKey ?? 'isTotal')) return 'total';
  if (readPath(datum, options.subtotalKey ?? 'isSubtotal')) return 'subtotal';
  return 'delta';
}

/** Fill of a waterfall bar, from the options or the theme tokens. */
export function waterfallColor(
  kind: NonNullable<BarShape['kind']>,
  options: WarBarChartWaterfall,
): string {
  if (kind === 'increase')
    return (
      options.increaseColor ??
      'var(--war-barchart-waterfall-increase, var(--war-color-success))'
    );
  if (kind === 'decrease')
    return (
      options.decreaseColor ??
      'var(--war-barchart-waterfall-decrease, var(--war-color-danger))'
    );
  return (
    options.totalColor ??
    'var(--war-barchart-waterfall-total, var(--war-color-primary))'
  );
}

/** Line from the end of each bar to the start of the next. */
export function waterfallConnectors(
  shapes: readonly BarShape[],
  horizontal: boolean,
): { x1: number; y1: number; x2: number; y2: number }[] {
  const sorted = [...shapes].sort((a, b) => a.category - b.category);
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i + 1 < sorted.length; i++) {
    const a = sorted[i]!;
    const b = sorted[i + 1]!;
    // The running total ends at the top of a rise and the bottom of a fall.
    const rose = a.kind === 'decrease' ? false : true;
    if (horizontal) {
      const at = rose ? a.x + a.width : a.x;
      lines.push({
        x1: at,
        y1: a.y + a.height,
        x2: at,
        y2: b.y,
      });
    } else {
      const at = rose ? a.y : a.y + a.height;
      lines.push({
        x1: a.x + a.width,
        y1: at,
        x2: b.x,
        y2: at,
      });
    }
  }
  return lines;
}
