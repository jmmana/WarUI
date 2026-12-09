/** Framework-free scales, fits and groupings of `war-scatter-chart`. */

export type XY = [number, number];
export type WarScatterScale = 'linear' | 'log' | 'sqrt' | 'time' | 'category';
export type WarScatterTrend = 'linear' | 'polynomial' | 'exponential' | 'loess';

const forward = (kind: WarScatterScale) =>
  kind === 'log'
    ? Math.log10
    : kind === 'sqrt'
      ? (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v))
      : (v: number) => v;

/** Maps a domain onto a pixel range, and back. */
export function scale(
  kind: WarScatterScale,
  [d0, d1]: XY,
  [r0, r1]: XY,
): { to: (value: number) => number; from: (pixel: number) => number } {
  const f = forward(kind);
  const a = f(d0);
  const span = f(d1) - a || 1;
  const back = (v: number) =>
    kind === 'log' ? 10 ** v : kind === 'sqrt' ? Math.sign(v) * v * v : v;
  return {
    to: (value) => r0 + ((f(value) - a) / span) * (r1 - r0),
    from: (pixel) => back(a + ((pixel - r0) / (r1 - r0)) * span),
  };
}

export interface WarScatterBreak {
  axis: 'x' | 'y';
  /** First skipped value. */
  from: number;
  /** Last skipped value. */
  to: number;
}

type Mapper = {
  to: (value: number) => number;
  from: (pixel: number) => number;
};

/**
 * Wraps a linear scale so the skipped ranges take no room: values inside a
 * break sit on its edge, later values move up by the width of the cut.
 */
export function withBreaks(
  kind: WarScatterScale,
  domain: XY,
  range: XY,
  breaks: readonly WarScatterBreak[],
): Mapper {
  const cuts = breaks
    .filter((b) => b.to > b.from)
    .sort((a, b) => a.from - b.from);
  if (!cuts.length || kind !== 'linear') return scale(kind, domain, range);
  const squash = (v: number) =>
    cuts.reduce(
      (sum, b) => sum - (Math.min(Math.max(v, b.from), b.to) - b.from),
      v,
    );
  const inner = scale(kind, [squash(domain[0]), squash(domain[1])], range);
  return {
    to: (value) => inner.to(squash(value)),
    from: (pixel) => {
      let v = inner.from(pixel);
      for (const b of cuts) if (v >= squash(b.from)) v += b.to - b.from;
      return v;
    },
  };
}

export const mean = (values: readonly number[]): number =>
  values.reduce((a, b) => a + b, 0) / (values.length || 1);

export function correlation(points: readonly XY[]): number {
  const mx = mean(points.map((p) => p[0]));
  const my = mean(points.map((p) => p[1]));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of points) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

/** Least squares polynomial coefficients, lowest power first. */
function polynomial(points: readonly XY[], degree: number): number[] {
  const size = degree + 1;
  const rows = Array.from({ length: size }, (_, i) => [
    ...Array.from({ length: size }, (_, j) =>
      points.reduce((s, [x]) => s + x ** (i + j), 0),
    ),
    points.reduce((s, [x, y]) => s + y * x ** i, 0),
  ]);
  for (let col = 0; col < size; col++) {
    let pivot = col;
    for (let r = col + 1; r < size; r++)
      if (Math.abs(rows[r]![col]!) > Math.abs(rows[pivot]![col]!)) pivot = r;
    [rows[col], rows[pivot]] = [rows[pivot]!, rows[col]!];
    for (let r = 0; r < size; r++) {
      if (r === col || !rows[col]![col]) continue;
      const k = rows[r]![col]! / rows[col]![col]!;
      rows[r] = rows[r]!.map((v, c) => v - k * rows[col]![c]!);
    }
  }
  return rows.map((row, i) => (row[i] ? row[size]! / row[i] : 0));
}

export interface WarScatterFit {
  predict: (x: number) => number;
  equation: string;
  r2: number;
}

const short = (v: number) => Number(v.toPrecision(3));

/** Fits a trend, or `null` when there are too few usable points. */
export function fit(
  points: readonly XY[],
  kind: WarScatterTrend,
): WarScatterFit | null {
  const usable =
    kind === 'exponential' ? points.filter((p) => p[1] > 0) : points;
  if (usable.length < 3) return null;
  let predict: (x: number) => number;
  let equation: string;
  if (kind === 'loess') {
    const window = Math.max(3, Math.round(usable.length * 0.4));
    predict = (x) => {
      const near = [...usable]
        .sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))
        .slice(0, window);
      const far = Math.abs(near.at(-1)![0] - x) * 1.01 || 1;
      let sum = 0;
      let weights = 0;
      for (const [px, py] of near) {
        const w = (1 - (Math.abs(px - x) / far) ** 3) ** 3;
        sum += w * py;
        weights += w;
      }
      return sum / (weights || 1);
    };
    equation = 'local';
  } else if (kind === 'exponential') {
    const [a, b] = polynomial(
      usable.map(([x, y]) => [x, Math.log(y)]),
      1,
    ) as XY;
    predict = (x) => Math.exp(a + b * x);
    equation = `y = ${short(Math.exp(a))}·e^(${short(b)}x)`;
  } else {
    const c = polynomial(usable, kind === 'linear' ? 1 : 2);
    predict = (x) => c.reduce((s, k, i) => s + k * x ** i, 0);
    equation = `y = ${c
      .map((k, i) => `${short(k)}${['', 'x', 'x²'][i]}`)
      .reverse()
      .join(' + ')}`;
  }
  const my = mean(usable.map((p) => p[1]));
  const total = usable.reduce((s, [, y]) => s + (y - my) ** 2, 0);
  const left = usable.reduce((s, [x, y]) => s + (y - predict(x)) ** 2, 0);
  return { predict, equation, r2: total ? 1 - left / total : 1 };
}

/** Convex hull in drawing order. */
export function hull(points: readonly XY[]): XY[] {
  if (points.length < 3) return [...points];
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: XY[]) => {
    const out: XY[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2) as [XY, XY];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0)
          break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/** Covariance ellipse containing about `level` of a normal cloud. */
export function ellipse(points: readonly XY[], level = 0.95): XY[] {
  if (points.length < 3) return [];
  const mx = mean(points.map((p) => p[0]));
  const my = mean(points.map((p) => p[1]));
  const n = points.length - 1;
  const sxx = points.reduce((s, p) => s + (p[0] - mx) ** 2, 0) / n;
  const syy = points.reduce((s, p) => s + (p[1] - my) ** 2, 0) / n;
  const sxy = points.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / n;
  const k = Math.sqrt(-2 * Math.log(1 - level));
  // Cholesky factor of the covariance applied to a circle.
  const a = Math.sqrt(sxx);
  const b = a ? sxy / a : 0;
  const c = Math.sqrt(Math.max(0, syy - b * b));
  return Array.from({ length: 48 }, (_, i) => {
    const t = (i / 48) * 2 * Math.PI;
    return [
      mx + k * a * Math.cos(t),
      my + k * (b * Math.cos(t) + c * Math.sin(t)),
    ];
  });
}

/** Deterministic k-means on points scaled to the unit square; returns a cluster per point. */
export function cluster(points: readonly XY[], k: number): number[] {
  const range = (i: 0 | 1) => {
    const values = points.map((p) => p[i]);
    const low = Math.min(...values);
    return [low, Math.max(...values) - low || 1] as const;
  };
  const [x0, xs] = range(0);
  const [y0, ys] = range(1);
  const unit = points.map(([x, y]): XY => [(x - x0) / xs, (y - y0) / ys]);
  const order = [...unit].sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  let centres = Array.from(
    { length: Math.min(k, unit.length) },
    (_, i) => order[Math.floor(((i + 0.5) * order.length) / k)]!,
  );
  let own: number[] = [];
  for (let round = 0; round < 20; round++) {
    own = unit.map((p) => {
      const d = centres.map((c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2);
      return d.indexOf(Math.min(...d));
    });
    centres = centres.map((c, i) => {
      const members = unit.filter((_, j) => own[j] === i);
      return members.length
        ? [mean(members.map((p) => p[0])), mean(members.map((p) => p[1]))]
        : c;
    });
  }
  return own;
}

export function inside([x, y]: XY, polygon: readonly XY[]): boolean {
  let within = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      within = !within;
  }
  return within;
}
