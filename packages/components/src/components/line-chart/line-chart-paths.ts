import {
  type LineCurve,
  type LineDash,
  type XY,
} from './line-chart-core-types.js';

export const f = (n: number): string => String(Math.round(n * 100) / 100);

/** Splits points into runs; `connect` bridges missing points, otherwise they break the line. */
export function runs(points: readonly (XY | null)[], connect: boolean): XY[][] {
  const out: XY[][] = [];
  let run: XY[] = [];
  for (const p of points) {
    if (p) run.push(p);
    else if (!connect && run.length) {
      out.push(run);
      run = [];
    }
  }
  if (run.length) out.push(run);
  return out;
}

export function linearPath(run: readonly XY[]): string {
  return run.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('');
}

/** Monotone cubic (Fritsch-Carlson) in x: never overshoots between adjacent points. */
export function monotonePath(run: readonly XY[]): string {
  const n = run.length;
  if (n < 3) return linearPath(run);
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(run[i + 1]!.x - run[i]!.x);
    slope.push(dx[i]! === 0 ? 0 : (run[i + 1]!.y - run[i]!.y) / dx[i]!);
  }
  const m: number[] = [slope[0]!];
  for (let i = 1; i < n - 1; i++) {
    const a = slope[i - 1]!;
    const b = slope[i]!;
    m.push(a * b <= 0 ? 0 : (2 * a * b) / (a + b));
  }
  m.push(slope[n - 2]!);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i]! / slope[i]!;
    const b = m[i + 1]! / slope[i]!;
    const h = Math.hypot(a, b);
    if (h > 3) {
      const t = 3 / h;
      m[i] = t * a * slope[i]!;
      m[i + 1] = t * b * slope[i]!;
    }
  }
  let d = `M${f(run[0]!.x)} ${f(run[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = run[i]!;
    const q = run[i + 1]!;
    const w = dx[i]! / 3;
    d += `C${f(p.x + w)} ${f(p.y + m[i]! * w)} ${f(q.x - w)} ${f(q.y - m[i + 1]! * w)} ${f(q.x)} ${f(q.y)}`;
  }
  return d;
}

export const DASHES: Record<string, number[]> = {
  solid: [],
  dashed: [6, 4],
  dotted: [1, 4],
  dashDot: [8, 4, 1, 4],
};

/** Dash array text of a preset or custom pattern; empty for solid. */
export function dashArray(dash: LineDash | undefined): string {
  const list = Array.isArray(dash) ? dash : (DASHES[dash ?? 'solid'] ?? []);
  return list.join(' ');
}

/** Cardinal spline through the run; tension 0 is Catmull-Rom. */
export function cardinalPath(
  run: readonly XY[],
  tension = 0,
  clamp = false,
): string {
  if (run.length < 3) return linearPath(run);
  const lo = Math.min(...run.map((p) => p.y));
  const hi = Math.max(...run.map((p) => p.y));
  const cy = (y: number) => (clamp ? Math.min(hi, Math.max(lo, y)) : y);
  const k = (1 - tension) / 6;
  let d = `M${f(run[0]!.x)} ${f(run[0]!.y)}`;
  for (let i = 0; i < run.length - 1; i++) {
    const p0 = run[Math.max(0, i - 1)]!;
    const p1 = run[i]!;
    const p2 = run[i + 1]!;
    const p3 = run[Math.min(run.length - 1, i + 2)]!;
    d += `C${f(p1.x + (p2.x - p0.x) * k)} ${f(cy(p1.y + (p2.y - p0.y) * k))} ${f(p2.x - (p3.x - p1.x) * k)} ${f(cy(p2.y - (p3.y - p1.y) * k))} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** Natural cubic spline (zero curvature at both ends). */
export function naturalPath(run: readonly XY[], clamp = false): string {
  const n = run.length;
  if (n < 3) return linearPath(run);
  const bez = (get: (p: XY) => number): [number[], number[]] => {
    const a: number[] = [];
    const b: number[] = [];
    const r: number[] = [];
    const m = n - 1;
    a[0] = 0;
    b[0] = 2;
    r[0] = get(run[0]!) + 2 * get(run[1]!);
    for (let i = 1; i < m - 1; i++) {
      a[i] = 1;
      b[i] = 4;
      r[i] = 4 * get(run[i]!) + 2 * get(run[i + 1]!);
    }
    a[m - 1] = 2;
    b[m - 1] = 7;
    r[m - 1] = 8 * get(run[m - 1]!) + get(run[m]!);
    for (let i = 1; i < m; i++) {
      const w = a[i]! / b[i - 1]!;
      b[i] = b[i]! - w;
      r[i] = r[i]! - w * r[i - 1]!;
    }
    const c1: number[] = [];
    c1[m - 1] = r[m - 1]! / b[m - 1]!;
    for (let i = m - 2; i >= 0; i--) c1[i] = (r[i]! - c1[i + 1]!) / b[i]!;
    const c2: number[] = [];
    for (let i = 0; i < m - 1; i++) c2[i] = 2 * get(run[i + 1]!) - c1[i + 1]!;
    c2[m - 1] = (get(run[m]!) + c1[m - 1]!) / 2;
    return [c1, c2];
  };
  const [x1, x2] = bez((p) => p.x);
  const [y1, y2] = bez((p) => p.y);
  const lo = Math.min(...run.map((p) => p.y));
  const hi = Math.max(...run.map((p) => p.y));
  const cy = (y: number) => (clamp ? Math.min(hi, Math.max(lo, y)) : y);
  let d = `M${f(run[0]!.x)} ${f(run[0]!.y)}`;
  for (let i = 0; i < n - 1; i++)
    d += `C${f(x1[i]!)} ${f(cy(y1[i]!))} ${f(x2[i]!)} ${f(cy(y2[i]!))} ${f(run[i + 1]!.x)} ${f(run[i + 1]!.y)}`;
  return d;
}

/** Step path: hold before, after, or jump halfway. */
export function stepPath(
  run: readonly XY[],
  mode: 'stepBefore' | 'stepAfter' | 'stepMiddle',
): string {
  let d = `M${f(run[0]!.x)} ${f(run[0]!.y)}`;
  for (let i = 1; i < run.length; i++) {
    const p = run[i - 1]!;
    const q = run[i]!;
    if (mode === 'stepAfter') d += `H${f(q.x)}V${f(q.y)}`;
    else if (mode === 'stepBefore') d += `V${f(q.y)}H${f(q.x)}`;
    else {
      const mid = (p.x + q.x) / 2;
      d += `H${f(mid)}V${f(q.y)}H${f(q.x)}`;
    }
  }
  return d;
}

export function seriesPath(
  runList: readonly XY[][],
  curve: LineCurve,
  options: { tension?: number; clamp?: boolean } = {},
): string {
  return runList
    .map((r) =>
      r.length === 1
        ? `M${f(r[0]!.x)} ${f(r[0]!.y)}`
        : curve === 'monotoneX'
          ? monotonePath(r)
          : curve === 'cardinal'
            ? cardinalPath(r, options.tension, options.clamp)
            : curve === 'natural'
              ? naturalPath(r, options.clamp)
              : curve === 'stepBefore' ||
                  curve === 'stepAfter' ||
                  curve === 'stepMiddle'
                ? stepPath(r, curve)
                : linearPath(r),
    )
    .join('');
}

/**
 * Cumulative tops per series. Stacks are keyed by `stack.id`; with `percent` every column sums to 100.
 * A missing point counts as 0 in the stack; negatives either stack on their own baseline or together.
 */
/** SVG path text of a marker shape centred on x, y. */
export function markerPath(
  shape: string,
  x: number,
  y: number,
  r: number,
): string {
  if (shape === 'cross')
    return `M${f(x - r)} ${f(y - r)}L${f(x + r)} ${f(y + r)}M${f(x - r)} ${f(y + r)}L${f(x + r)} ${f(y - r)}`;
  if (shape === 'triangleDown')
    return `M${f(x)} ${f(y + r * 1.2)}L${f(x + r * 1.1)} ${f(y - r * 0.9)}L${f(x - r * 1.1)} ${f(y - r * 0.9)}z`;
  if (shape === 'square')
    return `M${f(x - r)} ${f(y - r)}h${f(2 * r)}v${f(2 * r)}h${f(-2 * r)}z`;
  if (shape === 'diamond')
    return `M${f(x)} ${f(y - r * 1.3)}L${f(x + r * 1.3)} ${f(y)}L${f(x)} ${f(y + r * 1.3)}L${f(x - r * 1.3)} ${f(y)}z`;
  return `M${f(x)} ${f(y - r * 1.2)}L${f(x + r * 1.1)} ${f(y + r * 0.9)}L${f(x - r * 1.1)} ${f(y + r * 0.9)}z`;
}
