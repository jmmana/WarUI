import { shapePath } from './sparkline-core.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';
import type { Shape, Series } from './sparkline-types.js';
import type { CartesianContext } from './sparkline-cartesian-scale.js';
import type * as Shapes from './features/shapes.js';

/** One plotted point of a run: pixel position, scaled value and source index. */
export interface RunPoint {
  x: number;
  y: number;
  v: number;
  i: number;
}

/** Draws the bars of one run: nothing until the shapes feature loads. */
export function renderBarRun(
  ctx: CartesianContext,
  shapes: Shape[],
  series: Series,
  run: RunPoint[],
  order: number,
  color: string,
): void {
  // Without the shapes chunk the values still show, as points.
  if (hasFeatureFailed(ctx.host, 'shapes'))
    renderPointRun(ctx, shapes, series, run, color);
  else ctx.host.feature<typeof Shapes>('shapes')?.renderBarRun(ctx, shapes, series, run, order, color);
}

/** Draws the dots of a points series. */
export function renderPointRun(
  ctx: CartesianContext,
  shapes: Shape[],
  series: Series,
  run: RunPoint[],
  color: string,
): void {
  for (const { x, y, v, i } of run)
    shapes.push({
      part: 'marker point',
      d: shapePath(series.shape ?? ctx.host.markerShape, x, y, 2),
      fill: ctx.signed(v, color),
      index: i,
    });
}
