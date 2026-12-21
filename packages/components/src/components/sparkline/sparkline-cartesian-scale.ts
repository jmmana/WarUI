import { extent, type WarSparklinePoint } from './sparkline-core.js';
import type { Series } from './sparkline-types.js';
import type { SparklineHost } from './sparkline-host.js';

/** Scales, positions and colours the cartesian drawing functions share. */
export interface CartesianContext {
  host: SparklineHost;
  width: number;
  height: number;
  pad: number;
  base: number | undefined;
  origin: number;
  zero: number;
  barWidth: number;
  scaled: (number | null)[][];
  sy: (value: number) => number;
  sx: (point: WarSparklinePoint) => number;
  signed: (value: number, fallback: string) => string;
}

/** Tells whether a series type is drawn as bars. */
export function isBarType(type: string): boolean {
  return ['bar', 'column', 'winLoss'].includes(type);
}

/** Computes the padding that keeps markers inside the drawing area. */
function computePadding(host: SparklineHost): number {
  const wantsMarkers =
    host.showStart ||
    host.showEnd ||
    host.showMin ||
    host.showMax ||
    host.highlightSpots ||
    host.markers?.length ||
    host.rules?.length;
  if (host.type === 'points' || (wantsMarkers && host.clipMarkers)) return 4;
  return host.clipMarkers ? 1 : 0;
}

/** Normalises every series to 0..1 (or 0..100) when requested, keeping nulls. */
function computeScaledValues(host: SparklineHost): (number | null)[][] {
  const normal = (series: Series) => {
    if (!host.normalise) return (v: number) => v;
    const [a, b] = extent(series.all.map((p) => p.y));
    const top = host.normaliseMode === 'percent' ? 100 : 1;
    return (v: number) => ((v - a) / (b - a || 1)) * top;
  };
  return host.model.map((s) => {
    const f = normal(s);
    return s.points.map((p) => (p.y === null ? null : f(p.y)));
  });
}

/** Computes the value domain [lo, hi] from the data, the baseline and the host limits. */
function computeDomain(
  host: SparklineHost,
  scaled: (number | null)[][],
  base: number | undefined,
): [number, number] {
  let [low, high] = extent(scaled.flat());
  if (isBarType(host.type) || host.type === 'area' || base !== undefined) {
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
  return [lo, hi];
}

/** Builds the shared scales and positions for one cartesian drawing pass. */
export function createCartesianContext(
  host: SparklineHost,
  width: number,
  height: number,
): CartesianContext {
  const bars = isBarType(host.type);
  const pad = computePadding(host);
  const base = host.baselineValue ?? host.baseline;
  const scaled = computeScaledValues(host);
  const [lo, hi] = computeDomain(host, scaled, base);
  const sy = (v: number) =>
    height -
    pad -
    ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (height - pad * 2);
  const origin = base ?? Math.min(hi, Math.max(lo, 0));
  const xs = extent(
    (function* (model: Series[]) {
      for (const s of model) for (const p of s.points) yield p.x;
    })(host.model),
  );
  const gap = host.barGap ?? 1;
  const slot = width / Math.max(1, host.count);
  const barWidth =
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
  const signed = (value: number, fallback: string) =>
    value >= origin
      ? host.positiveColor || fallback
      : host.negativeColor || fallback;
  return { host, width, height, pad, base, origin, zero: sy(origin), barWidth, scaled, sy, sx, signed };
}
