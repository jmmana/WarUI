/** Pie slices, bullet graph, and the bars of bar and win/loss series. */
import { rectPath, shapePath, slicePath } from '../sparkline-core.js';
import type { CartesianContext } from '../sparkline-cartesian-scale.js';
import type { RunPoint } from '../sparkline-cartesian-bars.js';
import { PALETTE } from '../sparkline-constants.js';
import type { SparklineHost } from '../sparkline-host.js';
import type { Scene, Series, Shape } from '../sparkline-types.js';

/** Executes drawPie for WarSparkline. */
export function renderPie(host: SparklineHost, shapes: Shape[], positions: Scene['positions']): void {
  const points = host.model[0]!.points;
  const values = points.map((p) => Math.max(0, p.y ?? 0));
  const total = values.reduce((a, b) => a + b, 0);
  if (!total) return;
  const r = Math.min(host.boxWidth, host.boxHeight) / 2 - 1;
  const cx = host.boxWidth / 2;
  const cy = host.boxHeight / 2;
  const map = new Map<number, { x: number; y: number }>();
  let from = 0;
  values.forEach((value, i) => {
    const to = from + value / total;
    const mid = ((from + to) / 2) * 2 * Math.PI;
    map.set(i, {
      x: cx + r * 0.6 * Math.sin(mid),
      y: cy - r * 0.6 * Math.cos(mid),
    });
    shapes.push({
      part: 'slice',
      d: slicePath(cx, cy, r, from, to),
      fill: PALETTE[(i + 1) % PALETTE.length]!,
      stroke: 'var(--war-color-surface)',
      width: 1,
      index: i,
    });
    from = to;
  });
  positions.push(map);
}

/** Executes drawBullet for WarSparkline. */
export function renderBullet(host: SparklineHost, shapes: Shape[], positions: Scene['positions']): void {
  const points = host.model[0]!.points;
  const value = points.at(-1)?.y ?? 0;
  const width = host.boxWidth;
  const height = host.boxHeight;
  const top = Math.max(
    host.max ?? 0,
    value,
    host.target ?? 0,
    host.comparative ?? 0,
    ...(host.bands ?? []).map((b) => b.to),
  );
  const low = host.min ?? 0;
  const sx = (v: number) => {
    const x =
      ((Math.min(top, Math.max(low, v)) - low) / (top - low || 1)) * width;
    return host.mirrored ? width - x : x;
  };
  const bar = (from: number, to: number, y: number, h: number) =>
    rectPath(Math.min(sx(from), sx(to)), y, Math.abs(sx(to) - sx(from)), h);
  (host.bands ?? []).forEach((band, i) =>
    shapes.push({
      part: 'band',
      d: bar(band.from, band.to, 0, height),
      fill: band.color ?? PALETTE[(i + 2) % PALETTE.length]!,
    }),
  );
  if (host.comparative !== undefined)
    shapes.push({
      part: 'comparative',
      d: bar(low, host.comparative, height * 0.7, height * 0.15),
      fill: 'var(--war-color-secondary)',
    });
  shapes.push({
    part: 'bar',
    d: bar(low, value, height * 0.3, height * 0.35),
    fill: host.model[0]!.color,
    index: points.length - 1,
  });
  if (host.target !== undefined)
    shapes.push({
      part: 'target',
      d: `M${sx(host.target)} ${height * 0.15}V${height * 0.85}`,
      stroke: 'var(--war-color-on-surface)',
      width: 3,
    });
  positions.push(
    new Map([[points.length - 1, { x: sx(value), y: height / 2 }]]),
  );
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
