/** Area, band and decimation geometry for `war-line-chart`. No DOM. */
import type { LineXRange } from '../line-chart-fill-types.js';
import { seriesPath, type LineCurve, type XY } from '../line-chart-core.js';

const f = (n: number): string => String(Math.round(n * 100) / 100);

export interface LineArea {
  /** Set for a number `threshold`, whose points say which side they are on. */
  isSided?: boolean;
  opacity?: number;
  color?: string;
  /** `false` draws no fill. */
  enabled?: boolean;
  baseline?: 'zero' | 'min' | 'max' | 'axisMin' | 'axisMax' | number;
  gradient?: boolean | LineGradient;
  pattern?: LinePattern['type'] | LinePattern;
  /**
   * Fill down to another series instead of the baseline. While that series is
   * hidden or unknown, the fill goes down to the `baseline`.
   */
  between?: string;
  /** Colours of the parts above and below one value. */
  threshold?: number | { value: number; above: string; below: string };
  /** `threshold` as a number: the value and the two colours beside it. */
  positiveColor?: string;
  negativeColor?: string;
  /** The same as `between`, with the same fallback to the `baseline`. */
  fillTo?: string;
  /** The same as `signed`. */
  aboveColor?: string;
  belowColor?: string;
  zIndex?: number;
  /**
   * `multiply`, `screen`, `overlay`, `darken` or `lighten`; any other value
   * draws normally. Fills blend with the other SVG shapes: with the canvas
   * renderer they do not blend with the lines, which are on the canvas.
   */
  blendMode?: string;
  /** The x values the fill covers. */
  xRange?: LineXRange;
  /** With `between`: colours where this series is above or below the other. */
  signed?: { above: string; below: string };
  /** Category index range the fill covers. */
  range?: [number, number];
  layer?: 'below' | 'above';
  /** What the fill does where values are missing; the series `missing` by default. */
  gapMode?: 'break' | 'connect' | 'zero';
}
export interface LineBand {
  /** Set on range and interval bands: a low above its high changes places. */
  isSwapping?: boolean;
  /** Set on a band taken over from a linked series. */
  isLinked?: boolean;
  low?: string;
  high?: string;
  /** Centre value plus or minus `k` times this field. */
  spread?: string;
  k?: number;
  opacity?: number;
  color?: string;
  /** Bounds computed from a centre and a spread. */
  compute?: {
    centerKey?: string;
    spreadKey?: string;
    multiplier?: number;
    lowerSpreadKey?: string;
    upperSpreadKey?: string;
  };
  /** Outlines the lower and the upper bound. */
  strokeLow?: boolean;
  strokeHigh?: boolean;
  xRange?: LineXRange;
  /** Set by `type: 'range'`: the fill options of the series. */
  paint?: LineArea;
  /** Set by `intervals`: the name of the level. */
  label?: string;
}

export interface LinePattern {
  type?: 'hatch' | 'cross' | 'dots' | 'lines' | 'vertical';
  color?: string;
  background?: string;
  size?: number;
  strokeWidth?: number;
  angle?: number;
  /** SVG path data of one tile. */
  custom?: string;
}

export interface LineGradient {
  stops?: {
    offset?: number;
    value?: number;
    color: string;
    opacity?: number;
  }[];
  from?: string;
  to?: string;
  fromOpacity?: number;
  toOpacity?: number;
  /** Degrees. Without `units`: 90 (default) is top to bottom, as in 2.0.0; with `units`: clockwise, 0 is bottom to top, default 180. */
  angle?: number;
  units?: 'series' | 'plot' | 'value';
}

type Pt = XY | null;

/** Closed path between a top and a bottom edge; edges follow the same curve. Gaps split or bridge. */
export function getAreaPath(
  top: readonly Pt[],
  bottom: readonly Pt[],
  curve: LineCurve,
  connect: boolean,
  options: { tension?: number; clamp?: boolean } = {},
): string {
  const spans: number[][] = [];
  let cur: number[] = [];
  top.forEach((t, i) => {
    if (t && bottom[i]) cur.push(i);
    else if (!connect && cur.length) {
      spans.push(cur);
      cur = [];
    }
  });
  if (cur.length) spans.push(cur);
  return spans
    .map((idx) => {
      const t = idx.map((i) => top[i]!);
      const b = idx.map((i) => bottom[i]!).reverse();
      const up = seriesPath([t], curve, options);
      // Walked backwards, a step before is a step after.
      const back =
        curve === 'stepBefore'
          ? 'stepAfter'
          : curve === 'stepAfter'
            ? 'stepBefore'
            : curve;
      const down = seriesPath([b], back, options).replace(/^M/, 'L');
      return t.length < 2 ? '' : `${up}${down}Z`;
    })
    .join('');
}

/** Baseline y for the fill. */
export function areaBaseline(
  baseline: LineArea['baseline'],
  domain: { min: number; max: number },
): number {
  if (typeof baseline === 'number') return baseline;
  if (baseline === 'min') return domain.min;
  if (baseline === 'max') return domain.max;
  return Math.min(domain.max, Math.max(domain.min, 0));
}

/** Path of a closed polygon: along `top`, then back along `bot`. */
function getPolygonPath(top: XY[], bot: XY[]): string {
  const at = (p: XY) => `${f(p.x)} ${f(p.y)}`;
  return `M${top.map(at).join('L')}L${[...bot].reverse().map(at).join('L')}Z`;
}

/** Point where the second curve crosses the first between two samples. */
function getCrossing(pp: XY, pq: XY, pa: XY, pb: XY): XY {
  const d0 = pp.y - pq.y;
  const d1 = pa.y - pb.y;
  const t = d0 / (d0 - d1);
  return { x: pp.x + (pa.x - pp.x) * t, y: pp.y + (pa.y - pp.y) * t };
}

/** Polygons where a is above b and where it is below b, split at the exact crossings (straight segments). */
export function getSignedPolygons(
  a: readonly Pt[],
  b: readonly Pt[],
): { above: string; below: string } {
  const out = { above: '', below: '' };
  let poly: { side: 'above' | 'below'; top: XY[]; bot: XY[] } | undefined;
  const close = () => {
    // In screen space "above" means smaller y.
    if (poly && poly.top.length > 1)
      out[poly.side] += getPolygonPath(poly.top, poly.bot);
    poly = undefined;
  };
  const push = (side: 'above' | 'below', pa: XY, pb: XY) => {
    if (poly && poly.side !== side) close();
    poly ??= { side, top: [], bot: [] };
    poly.top.push(pa);
    poly.bot.push(pb);
  };
  const sideOf = (pa: XY, pb: XY) => (pa.y <= pb.y ? 'above' : 'below');
  for (let i = 0; i < a.length; i++) {
    const pa = a[i];
    const pb = b[i];
    if (!pa || !pb) {
      close();
      continue;
    }
    const pp = a[i - 1];
    const pq = b[i - 1];
    if (
      pp &&
      pq &&
      sideOf(pp, pq) !== sideOf(pa, pb) &&
      pp.y - pq.y !== pa.y - pb.y
    ) {
      const cross = getCrossing(pp, pq, pa, pb);
      push(sideOf(pp, pq), cross, cross);
      close();
      push(sideOf(pa, pb), cross, cross);
    }
    push(sideOf(pa, pb), pa, pb);
  }
  close();
  return out;
}

type Read = (datum: unknown, field: string) => number | null;

/** The centre and the two spreads of a computed band at one record. */
function getSpreads(band: LineBand, datum: unknown, read: Read) {
  const c = band.compute;
  const at = (key: string | undefined) =>
    datum === undefined || !key ? null : read(datum, key);
  const lower = at(c ? (c.lowerSpreadKey ?? c.spreadKey) : band.spread);
  const upper = at(c ? (c.upperSpreadKey ?? c.spreadKey) : band.spread);
  const k = c?.multiplier ?? band.k ?? 1;
  return {
    center: c?.centerKey ? at(c.centerKey) : undefined,
    // A negative spread of `compute` counts by its size; `spread` is as in 2.0.0.
    lower: lower === null ? null : k * (c ? Math.abs(lower) : lower),
    upper: upper === null ? null : k * (c ? Math.abs(upper) : upper),
  };
}

/**
 * Band edges per category from a datum reader; entries are null when a bound is
 * missing, and a low above its high changes places with it.
 */
export function getBandEdges(
  band: LineBand,
  rows: readonly unknown[],
  read: Read,
  center: readonly (number | null)[],
): { low: (number | null)[]; high: (number | null)[] } {
  const low: (number | null)[] = [];
  const high: (number | null)[] = [];
  const isSpread = Boolean(band.compute ?? band.spread);
  rows.forEach((datum, i) => {
    let lo: number | null = null;
    let hi: number | null = null;
    if (isSpread) {
      const found = getSpreads(band, datum, read);
      const c = found.center === undefined ? (center[i] ?? null) : found.center;
      if (c !== null && found.lower !== null) lo = c - found.lower;
      if (c !== null && found.upper !== null) hi = c + found.upper;
    } else if (datum !== undefined) {
      lo = band.low ? read(datum, band.low) : null;
      hi = band.high ? read(datum, band.high) : null;
    }
    const isSwapped =
      Boolean(band.isSwapping) && lo !== null && hi !== null && lo > hi;
    low.push(isSwapped ? hi : lo);
    high.push(isSwapped ? lo : hi);
  });
  return { low, high };
}

export { getAreaPath as areaPath, getBandEdges as bandEdges };
export { lineChartDecimate } from '../line-chart-decimate.js';
