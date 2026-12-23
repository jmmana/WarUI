/** Area, band and decimation geometry for `war-line-chart`. No DOM. */
import { seriesPath, type LineCurve, type XY } from '../line-chart-core.js';

const f = (n: number): string => String(Math.round(n * 100) / 100);

export interface LineArea {
  opacity?: number;
  color?: string;
  baseline?: 'zero' | 'min' | 'max' | number;
  gradient?:
    boolean | { stops?: { offset: number; color: string }[]; angle?: number };
  pattern?: 'hatch' | 'cross' | 'dots' | 'lines';
  /** Fill down to another series instead of the baseline. */
  between?: string;
  /** Colours of the parts above and below one value. */
  threshold?: { value: number; above: string; below: string };
  /** With `between`: colours where this series is above or below the other. */
  signed?: { above: string; below: string };
  /** Category index range the fill covers. */
  range?: [number, number];
  layer?: 'below' | 'above';
  /** What the fill does where values are missing; the series `missing` by default. */
  gapMode?: 'break' | 'connect' | 'zero';
}
export interface LineBand {
  low?: string;
  high?: string;
  /** Centre value plus or minus `k` times this field. */
  spread?: string;
  k?: number;
  opacity?: number;
  color?: string;
}

type Pt = XY | null;

/** Closed path between a top and a bottom edge; edges follow the same curve. Gaps split or bridge. */
export function areaPath(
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
      const down = seriesPath([b], curve, options).replace(/^M/, 'L');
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

/** Band edges per category from a datum reader; entries are null when a bound is missing. */
export function bandEdges(
  band: LineBand,
  rows: readonly unknown[],
  read: (datum: unknown, field: string) => number | null,
  center: readonly (number | null)[],
): { low: (number | null)[]; high: (number | null)[] } {
  const low: (number | null)[] = [];
  const high: (number | null)[] = [];
  rows.forEach((datum, i) => {
    if (band.spread) {
      const c = center[i] ?? null;
      const s = datum === undefined ? null : read(datum, band.spread);
      const k = band.k ?? 1;
      low.push(c === null || s === null ? null : c - k * s);
      high.push(c === null || s === null ? null : c + k * s);
    } else {
      low.push(datum === undefined || !band.low ? null : read(datum, band.low));
      high.push(
        datum === undefined || !band.high ? null : read(datum, band.high),
      );
    }
  });
  return { low, high };
}

export { lineChartDecimate } from '../line-chart-decimate.js';
