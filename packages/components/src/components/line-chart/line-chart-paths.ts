import {
  type LineCurve,
  type LineDash,
  type XY,
} from './line-chart-core-types.js';

/** Formats a coordinate with at most two decimals. */
export const formatNumber = (n: number): string =>
  String(Math.round(n * 100) / 100);

/** Splits points into runs; `connect` bridges missing points, otherwise they break the line. */
export function getRuns(
  points: readonly (XY | null)[],
  connect: boolean,
): XY[][] {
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

/** Builds the straight-segment path of a run of points. */
export function getLinearPath(run: readonly XY[]): string {
  return run
    .map((p, i) => `${i ? 'L' : 'M'}${formatNumber(p.x)} ${formatNumber(p.y)}`)
    .join('');
}

/** Monotone cubic (Fritsch-Carlson) in x: never overshoots between adjacent points. */
export function getMonotonePath(run: readonly XY[]): string {
  const n = run.length;
  if (n < 3) return getLinearPath(run);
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
  let d = `M${formatNumber(run[0]!.x)} ${formatNumber(run[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = run[i]!;
    const q = run[i + 1]!;
    const w = dx[i]! / 3;
    d += `C${formatNumber(p.x + w)} ${formatNumber(p.y + m[i]! * w)} ${formatNumber(q.x - w)} ${formatNumber(q.y - m[i + 1]! * w)} ${formatNumber(q.x)} ${formatNumber(q.y)}`;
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
export function formatDashArray(dash: LineDash | undefined): string {
  const list = Array.isArray(dash) ? dash : (DASHES[dash ?? 'solid'] ?? []);
  return list.join(' ');
}

/** Cardinal spline through the run; tension 0 is Catmull-Rom. */
export function getCardinalPath(
  run: readonly XY[],
  tension = 0,
  clamp = false,
): string {
  if (run.length < 3) return getLinearPath(run);
  const lo = Math.min(...run.map((p) => p.y));
  const hi = Math.max(...run.map((p) => p.y));
  const cy = (y: number) => (clamp ? Math.min(hi, Math.max(lo, y)) : y);
  const k = (1 - tension) / 6;
  let d = `M${formatNumber(run[0]!.x)} ${formatNumber(run[0]!.y)}`;
  for (let i = 0; i < run.length - 1; i++) {
    const p0 = run[Math.max(0, i - 1)]!;
    const p1 = run[i]!;
    const p2 = run[i + 1]!;
    const p3 = run[Math.min(run.length - 1, i + 2)]!;
    d += `C${formatNumber(p1.x + (p2.x - p0.x) * k)} ${formatNumber(cy(p1.y + (p2.y - p0.y) * k))} ${formatNumber(p2.x - (p3.x - p1.x) * k)} ${formatNumber(cy(p2.y - (p3.y - p1.y) * k))} ${formatNumber(p2.x)} ${formatNumber(p2.y)}`;
  }
  return d;
}

/** Natural cubic spline (zero curvature at both ends). */
export function getNaturalPath(run: readonly XY[], clamp = false): string {
  const n = run.length;
  if (n < 3) return getLinearPath(run);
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
  let d = `M${formatNumber(run[0]!.x)} ${formatNumber(run[0]!.y)}`;
  for (let i = 0; i < n - 1; i++)
    d += `C${formatNumber(x1[i]!)} ${formatNumber(cy(y1[i]!))} ${formatNumber(x2[i]!)} ${formatNumber(cy(y2[i]!))} ${formatNumber(run[i + 1]!.x)} ${formatNumber(run[i + 1]!.y)}`;
  return d;
}

/** Step path: hold before, after, or jump halfway. */
export function getStepPath(
  run: readonly XY[],
  mode: 'stepBefore' | 'stepAfter' | 'stepMiddle',
): string {
  let d = `M${formatNumber(run[0]!.x)} ${formatNumber(run[0]!.y)}`;
  for (let i = 1; i < run.length; i++) {
    const p = run[i - 1]!;
    const q = run[i]!;
    if (mode === 'stepAfter') d += `H${formatNumber(q.x)}V${formatNumber(q.y)}`;
    else if (mode === 'stepBefore')
      d += `V${formatNumber(q.y)}H${formatNumber(q.x)}`;
    else {
      const mid = (p.x + q.x) / 2;
      d += `H${formatNumber(mid)}V${formatNumber(q.y)}H${formatNumber(q.x)}`;
    }
  }
  return d;
}

/** Builds the SVG path of a series for its curve type. */
export function getSeriesPath(
  runList: readonly XY[][],
  curve: LineCurve,
  options: { tension?: number; clamp?: boolean } = {},
): string {
  return runList
    .map((r) =>
      r.length === 1
        ? `M${formatNumber(r[0]!.x)} ${formatNumber(r[0]!.y)}`
        : curve === 'monotoneX'
          ? getMonotonePath(r)
          : curve === 'cardinal'
            ? getCardinalPath(r, options.tension, options.clamp)
            : curve === 'natural'
              ? getNaturalPath(r, options.clamp)
              : curve === 'stepBefore' ||
                  curve === 'stepAfter' ||
                  curve === 'stepMiddle'
                ? getStepPath(r, curve)
                : getLinearPath(r),
    )
    .join('');
}

/**
 * Cumulative tops per series. Stacks are keyed by `stack.id`; with `percent` every column sums to 100.
 * A missing point counts as 0 in the stack; negatives either stack on their own baseline or together.
 */
/** SVG path text of a marker shape centred on x, y. */
export function getMarkerPath(
  shape: string,
  x: number,
  y: number,
  r: number,
): string {
  if (shape === 'cross')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}L${formatNumber(x + r)} ${formatNumber(y + r)}M${formatNumber(x - r)} ${formatNumber(y + r)}L${formatNumber(x + r)} ${formatNumber(y - r)}`;
  if (shape === 'triangleDown')
    return `M${formatNumber(x)} ${formatNumber(y + r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y - r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y - r * 0.9)}z`;
  if (shape === 'square')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}h${formatNumber(2 * r)}v${formatNumber(2 * r)}h${formatNumber(-2 * r)}z`;
  if (shape === 'diamond')
    return `M${formatNumber(x)} ${formatNumber(y - r * 1.3)}L${formatNumber(x + r * 1.3)} ${formatNumber(y)}L${formatNumber(x)} ${formatNumber(y + r * 1.3)}L${formatNumber(x - r * 1.3)} ${formatNumber(y)}z`;
  return `M${formatNumber(x)} ${formatNumber(y - r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y + r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y + r * 0.9)}z`;
}

export { getRuns as runs };

export { getLinearPath as linearPath };

export { getMonotonePath as monotonePath };

export { formatDashArray as dashArray };

export { getCardinalPath as cardinalPath };

export { getNaturalPath as naturalPath };

export { getStepPath as stepPath };

export { getSeriesPath as seriesPath };

export { getMarkerPath as markerPath };
