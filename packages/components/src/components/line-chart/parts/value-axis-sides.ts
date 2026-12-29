/** Which side of the plot each axis stands on, and how far out. */
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';

/** True for an axis on the right; `start` and `end` follow the writing direction. */
function isRightSide(
  chart: LineChartHost,
  position: WarLineChartYAxis['position'],
  fallback: 'left' | 'right',
): boolean {
  const side = position ?? fallback;
  if (side === 'left' || side === 'right') return side === 'right';
  return (side === 'end') !== (chart.direction === 'rtl');
}

/** True when the first (`y`) or second (`y2`) value axis stands on the right. */
export function isAxisOnRight(chart: LineChartHost, axis: 'y' | 'y2'): boolean {
  return axis === 'y'
    ? isRightSide(chart, chart.yAxis?.position, 'left')
    : isRightSide(chart, chart.y2Axis?.position, 'right');
}

/** Pixels an axis is moved away from the plot. */
export function getAxisOffset(offset: number | undefined): number {
  return Number.isFinite(offset) ? offset! : 0;
}

/** True when an option moves an axis from where a plain chart draws it. */
export function isAxisMoved(chart: LineChartHost): boolean {
  return (
    chart.xAxis?.position === 'top' ||
    isAxisOnRight(chart, 'y') ||
    !isAxisOnRight(chart, 'y2') ||
    [chart.xAxis, chart.yAxis, chart.y2Axis].some((axis) =>
      getAxisOffset(axis?.offset),
    )
  );
}
