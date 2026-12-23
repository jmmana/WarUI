/** Every curve other than `linear`; downloaded when a series asks for one. */
import type { LineCurve, XY } from './line-chart-core-types.js';
import { formatNumber, getLinearPath } from './line-chart-paths.js';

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

/** Where a step path reaches beyond its first and last points. */
export interface StepEnds {
  /** Distance between two categories. */
  slot: number;
  left: number;
  right: number;
  first?: boolean | undefined;
  last?: boolean | undefined;
}

/**
 * The runs with the outer plateaus of a step curve: half an interval for
 * `stepMiddle`, a whole one when the first or last step is extended.
 */
function getExtendedRuns(
  runList: readonly XY[][],
  curve: LineCurve,
  ends: StepEnds,
): readonly XY[][] {
  const isMiddle = curve === 'stepMiddle';
  const reach = isMiddle ? ends.slot / 2 : ends.slot;
  const list = runList.map((r) => [...r]);
  const head = list[0];
  const tail = list[list.length - 1];
  if (head && (isMiddle || (curve === 'stepBefore' && ends.first)))
    head.unshift({ x: Math.max(ends.left, head[0]!.x - reach), y: head[0]!.y });
  if (tail && (isMiddle || (curve === 'stepAfter' && ends.last))) {
    const p = tail[tail.length - 1]!;
    const x = Math.min(ends.right, p.x + reach);
    // A plateau of its own: the step must not jump halfway to it.
    tail.push({ x, y: p.y });
  }
  return list;
}

/** Builds the SVG path of a series for its curve type. */
export function getSeriesPath(
  runList: readonly XY[][],
  curve: LineCurve,
  options: { tension?: number; clamp?: boolean; ends?: StepEnds } = {},
): string {
  const list = options.ends
    ? getExtendedRuns(runList, curve, options.ends)
    : runList;
  return list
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

export { getMonotonePath as monotonePath };
export { getCardinalPath as cardinalPath };
export { getNaturalPath as naturalPath };
export { getStepPath as stepPath };
export { getSeriesPath as seriesPath };
