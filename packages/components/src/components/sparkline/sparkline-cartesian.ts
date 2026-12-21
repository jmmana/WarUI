import { rectPath, shapePath, stats, type WarSparklinePoint } from './sparkline-core.js';
import type { WarSparklineVerticalMarker, Shape, Series, Scene } from './sparkline-types.js';
import { PALETTE } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';
import { renderBarRun, renderPointRun, type RunPoint } from './sparkline-cartesian-bars.js';
import { renderLineRun } from './sparkline-cartesian-lines.js';
import {
  createCartesianContext,
  isBarType,
  type CartesianContext,
} from './sparkline-cartesian-scale.js';

/** Draws the horizontal bands behind the series. */
function renderBands(ctx: CartesianContext, shapes: Shape[]): void {
  (ctx.host.bands ?? []).forEach((band, i) => {
    const a = ctx.sy(band.from);
    const b = ctx.sy(band.to);
    shapes.push({
      part: 'band',
      d: rectPath(0, Math.min(a, b), ctx.width, Math.abs(a - b)),
      fill: band.color ?? PALETTE[(i + 2) % PALETTE.length]!,
    });
  });
}

/** Maps a series to runs of plotted points, breaking a run at each gap and recording positions. */
function createRuns(
  ctx: CartesianContext,
  series: Series,
  values: (number | null)[],
  map: Map<number, { x: number; y: number }>,
): RunPoint[][] {
  const { host, height, pad } = ctx;
  const runs: RunPoint[][] = [[]];
  series.points.forEach((p, i) => {
    const v = values[i];
    if (v === null || v === undefined) {
      if (runs.at(-1)!.length) runs.push([]);
      return;
    }
    const x = ctx.sx(p);
    let y = ctx.sy(v);
    if (series.type === 'winLoss') {
      const cut = host.threshold ?? 0;
      y =
        Math.abs(v - cut) <= host.drawBand && (host.drawBand || v === cut)
          ? height / 2
          : v > cut
            ? pad
            : height - pad;
    }
    map.set(i, { x, y });
    runs.at(-1)!.push({ x, y, v, i });
  });
  return runs;
}

/** Draws one series: its runs as bars, dots or lines, plus line markers. */
function renderSeries(
  ctx: CartesianContext,
  shapes: Shape[],
  series: Series,
  order: number,
  color: string,
  map: Map<number, { x: number; y: number }>,
): void {
  const runs = createRuns(ctx, series, ctx.scaled[order]!, map);
  for (const run of runs) {
    if (!run.length) continue;
    if (isBarType(series.type)) renderBarRun(ctx, shapes, series, run, order, color);
    else if (series.type === 'points') renderPointRun(ctx, shapes, series, run, color);
    else renderLineRun(ctx, shapes, series, run, color);
  }
  if (series.shape && series.type === 'line')
    for (const [i, { x, y }] of map)
      shapes.push({
        part: 'marker',
        d: shapePath(series.shape, x, y, 2),
        fill: color,
        index: i,
      });
}

/** Draws the baseline, threshold lines and vertical markers. */
function renderReferenceLines(ctx: CartesianContext, shapes: Shape[], main: Series): void {
  const { host, width, height, zero } = ctx;
  if (ctx.base !== undefined)
    shapes.push({
      part: 'baseline',
      d: `M0 ${zero}H${width}`,
      stroke: 'var(--war-color-border)',
      width: 1,
    });
  for (const item of host.thresholdList()) {
    shapes.push({
      part: 'threshold',
      d: `M0 ${ctx.sy(item.value)}H${width}`,
      stroke: item.color ?? 'var(--war-color-warning)',
      width: 1,
      dash: item.dash ?? '3 2',
    });
  }
  const vertical: WarSparklineVerticalMarker[] = [
    ...(host.verticalMarkers ?? []),
    ...(host.xMarkers ?? []).map((x) => ({ x })),
  ];
  for (const item of vertical) {
    const point =
      item.index !== undefined
        ? main.points[item.index]
        : { x: item.x ?? 0, index: item.x ?? 0 };
    if (!point) continue;
    shapes.push({
      part: 'vertical',
      d: `M${ctx.sx(point as WarSparklinePoint)} ${(item.from ?? 0) * height}V${(item.to ?? 1) * height}`,
      stroke: item.color ?? 'var(--war-color-info)',
      width: 1,
      ...(item.dash ? { dash: item.dash } : {}),
    });
  }
}

/** Executes drawCartesian for WarSparkline. */
export function renderCartesian(host: SparklineHost, shapes: Shape[], positions: Scene['positions'], width: number, height: number,): void {
  const ctx = createCartesianContext(host, width, height);
  renderBands(ctx, shapes);
  const main = host.model[0]!;
  const info = stats(main.all, host.trendFrom);
  const trend = host.trendColors && info ? host.trendColor(info.delta) : '';
  host.model.forEach((series, order) => {
    const map = new Map<number, { x: number; y: number }>();
    positions.push(map);
    renderSeries(ctx, shapes, series, order, order === 0 && trend ? trend : series.color, map);
  });
  renderReferenceLines(ctx, shapes, main);
  host.drawMarkers(shapes, positions[0]!, main, ctx.scaled[0]!);
}

export { renderCartesian as drawCartesian };
