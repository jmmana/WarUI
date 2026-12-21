import { rectPath, shapePath } from './sparkline-core.js';
import type { Shape, Series } from './sparkline-types.js';
import type { CartesianContext } from './sparkline-cartesian-scale.js';

/** One plotted point of a run: pixel position, scaled value and source index. */
export interface RunPoint {
  x: number;
  y: number;
  v: number;
  i: number;
}

/** Draws one win/loss bar (win, loss or draw) and its optional encoding marker. */
function renderWinLossBar(
  ctx: CartesianContext,
  shapes: Shape[],
  point: RunPoint,
  left: number,
): void {
  const { host, height, pad, barWidth } = ctx;
  const { x, y, v, i } = point;
  const middle = height / 2;
  const draw = y === middle;
  const win = v > (host.threshold ?? 0);
  shapes.push({
    part: draw ? 'bar draw' : win ? 'bar win' : 'bar loss',
    d: draw
      ? rectPath(left, middle - 1, barWidth, 2)
      : rectPath(left, Math.min(y, middle), barWidth, Math.abs(middle - y)),
    fill: draw
      ? 'var(--war-color-secondary)'
      : win
        ? host.positiveColor || 'var(--war-color-success)'
        : host.negativeColor || 'var(--war-color-danger)',
    index: i,
  });
  if (host.encodings && !draw)
    shapes.push({
      part: 'marker',
      d: shapePath(
        win ? 'triangle' : 'square',
        x,
        win ? pad + 3 : height - pad - 3,
        2,
      ),
      fill: 'var(--war-color-on-surface)',
    });
}

/** Draws the bars of one run; `order` offsets the bars of overlaid series. */
export function renderBarRun(
  ctx: CartesianContext,
  shapes: Shape[],
  series: Series,
  run: RunPoint[],
  order: number,
  color: string,
): void {
  const { host, barWidth, zero } = ctx;
  for (const point of run) {
    const left = point.x - barWidth / 2 + (host.model.length > 1 ? order * 2 : 0);
    if (series.type === 'winLoss') {
      renderWinLossBar(ctx, shapes, point, left);
      continue;
    }
    shapes.push({
      part: 'bar',
      d: rectPath(
        left,
        Math.min(point.y, zero),
        barWidth,
        Math.max(1, Math.abs(zero - point.y)),
      ),
      fill: ctx.signed(point.v, host.fill || color),
      index: point.i,
    });
  }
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
