import { extent, linePath, rectPath, shapePath, stats, type WarSparklinePoint } from './sparkline-core.js';
import type { WarSparklineVerticalMarker, Shape, Series, Scene } from './sparkline-types.js';
import { PALETTE } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';
import type { WarSparkline } from './war-sparkline.js';

/** Executes drawCartesian for WarSparkline. */
export function drawCartesian(host: SparklineHost, shapes: Shape[], positions: Scene['positions'], width: number, height: number,): void {
  const bars = ['bar', 'column', 'winLoss'].includes(host.type);
  const wantsMarkers =
    host.showStart ||
    host.showEnd ||
    host.showMin ||
    host.showMax ||
    host.highlightSpots ||
    host.markers?.length ||
    host.rules?.length;
  const pad =
    host.type === 'points' || (wantsMarkers && host.clipMarkers)
      ? 4
      : host.clipMarkers
        ? 1
        : 0;
  const base = host.baselineValue ?? host.baseline;
  const normal = (series: Series) => {
    if (!host.normalise) return (v: number) => v;
    const [a, b] = extent(series.all.map((p) => p.y));
    const top = host.normaliseMode === 'percent' ? 100 : 1;
    return (v: number) => ((v - a) / (b - a || 1)) * top;
  };
  const scaled = host.model.map((s) => {
    const f = normal(s);
    return s.points.map((p) => (p.y === null ? null : f(p.y)));
  });
  let [low, high] = extent(scaled.flat());
  if (bars || host.type === 'area' || base !== undefined) {
    const origin = base ?? 0;
    low = Math.min(low, origin);
    high = Math.max(high, origin);
  }
  const room = (high - low) * host.domainPadding;
  low -= room;
  high += room;
  let lo = host.domain?.[0] ?? host.min ?? low;
  let hi = host.domain?.[1] ?? host.max ?? high;
  if (lo > hi) [lo, hi] = [hi, lo];
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const sy = (v: number) =>
    height -
    pad -
    ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (height - pad * 2);
  const origin = base ?? Math.min(hi, Math.max(lo, 0));
  const zero = sy(origin);
  const xs = extent(
    (function* (model: Series[]) {
      for (const s of model) for (const p of s.points) yield p.x;
    })(host.model),
  );
  const longest = host.count;
  const gap = host.barGap ?? 1;
  const slot = width / Math.max(1, longest);
  const bw =
    host.barWidth ??
    Math.max(1, slot * (host.type === 'column' ? 0.9 : 0.7) - gap);
  const flip = (x: number) => (host.mirrored ? width - x : x);
  const sx = (p: WarSparklinePoint) => {
    if (bars) return flip(slot * p.index + slot / 2);
    const span = xs[1] - xs[0];
    return flip(
      span ? pad + ((p.x - xs[0]) / span) * (width - pad * 2) : width / 2,
    );
  };

  (host.bands ?? []).forEach((band, i) => {
    const a = sy(band.from);
    const b = sy(band.to);
    shapes.push({
      part: 'band',
      d: rectPath(0, Math.min(a, b), width, Math.abs(a - b)),
      fill: band.color ?? PALETTE[(i + 2) % PALETTE.length]!,
    });
  });

  const signed = (value: number, fallback: string) =>
    value >= origin
      ? host.positiveColor || fallback
      : host.negativeColor || fallback;
  const main = host.model[0]!;
  const info = stats(main.all, host.trendFrom);
  const trend = host.trendColors && info ? host.trendColor(info.delta) : '';

  host.model.forEach((series, order) => {
    const values = scaled[order]!;
    const map = new Map<number, { x: number; y: number }>();
    positions.push(map);
    const color = order === 0 && trend ? trend : series.color;
    const type = series.type;
    const isBar = ['bar', 'column', 'winLoss'].includes(type);
    const runs: { x: number; y: number; v: number; i: number }[][] = [[]];
    series.points.forEach((p, i) => {
      const v = values[i];
      if (v === null || v === undefined) {
        if (runs.at(-1)!.length) runs.push([]);
        return;
      }
      const x = sx(p);
      let y = sy(v);
      if (type === 'winLoss') {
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
    for (const run of runs) {
      if (!run.length) continue;
      if (isBar) {
        for (const { x, y, v, i } of run) {
          const left = x - bw / 2 + (host.model.length > 1 ? order * 2 : 0);
          if (type === 'winLoss') {
            const middle = height / 2;
            const cut = host.threshold ?? 0;
            const draw = y === middle;
            const win = v > cut;
            shapes.push({
              part: draw ? 'bar draw' : win ? 'bar win' : 'bar loss',
              d: draw
                ? rectPath(left, middle - 1, bw, 2)
                : rectPath(
                    left,
                    Math.min(y, middle),
                    bw,
                    Math.abs(middle - y),
                  ),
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
            continue;
          }
          shapes.push({
            part: 'bar',
            d: rectPath(
              left,
              Math.min(y, zero),
              bw,
              Math.max(1, Math.abs(zero - y)),
            ),
            fill: signed(v, host.fill || color),
            index: i,
          });
        }
        continue;
      }
      if (type === 'points') {
        for (const { x, y, v, i } of run)
          shapes.push({
            part: 'marker point',
            d: shapePath(series.shape ?? host.markerShape, x, y, 2),
            fill: signed(v, color),
            index: i,
          });
        continue;
      }
      const curve = host.interpolation ?? host.curve;
      const d =
        run.length === 1
          ? `M${run[0]!.x - 1} ${run[0]!.y}h2`
          : linePath(
              run.map((p) => [p.x, p.y]),
              curve,
              host.tension,
            );
      const polar = Boolean(host.positiveColor || host.negativeColor);
      if (type === 'area')
        shapes.push({
          part: 'area',
          d: `${d}L${run.at(-1)!.x} ${zero}L${run[0]!.x} ${zero}Z`,
          fill: host.fill || color,
        });
      const line: Shape = {
        part: 'line',
        d,
        stroke: color,
        ...(host.strokeWidth === undefined
          ? {}
          : { width: host.strokeWidth }),
        ...(series.dash || host.strokeDasharray
          ? { dash: series.dash || host.strokeDasharray }
          : {}),
      };
      if (!polar) shapes.push(line);
      else
        for (let k = 1; k < run.length; k++) {
          // Split a segment where it crosses the baseline so each side keeps its colour.
          const a = run[k - 1]!;
          const b = run[k]!;
          const parts =
            a.v >= origin === b.v >= origin
              ? [[a, b] as const]
              : (() => {
                  const t = (origin - a.v) / (b.v - a.v);
                  const m = {
                    x: a.x + (b.x - a.x) * t,
                    y: zero,
                    v: origin,
                    i: a.i,
                  };
                  return [[a, m] as const, [m, b] as const];
                })();
          for (const [p, q] of parts)
            shapes.push({
              ...line,
              d: `M${p.x} ${p.y}L${q.x} ${q.y}`,
              stroke: signed((p.v + q.v) / 2, color),
            });
        }
    }
    if (series.shape && type === 'line')
      for (const [i, { x, y }] of map)
        shapes.push({
          part: 'marker',
          d: shapePath(series.shape, x, y, 2),
          fill: color,
          index: i,
        });
  });

  if (base !== undefined)
    shapes.push({
      part: 'baseline',
      d: `M0 ${zero}H${width}`,
      stroke: 'var(--war-color-border)',
      width: 1,
    });
  for (const item of host.thresholdList()) {
    shapes.push({
      part: 'threshold',
      d: `M0 ${sy(item.value)}H${width}`,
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
      d: `M${sx(point as WarSparklinePoint)} ${(item.from ?? 0) * height}V${(item.to ?? 1) * height}`,
      stroke: item.color ?? 'var(--war-color-info)',
      width: 1,
      ...(item.dash ? { dash: item.dash } : {}),
    });
  }
  host.drawMarkers(shapes, positions[0]!, main, scaled[0]!);
}
