/** Thins a line for drawing without moving it further than a tolerance in pixels. */
import type { ResolvedSeries, XY } from '../line-chart-core-types.js';

type Point = XY | null;

export interface SimplifyOptions {
  /** How far, in pixels, a left out point may lie from the drawn line. */
  tolerance: number;
  /** Where a threshold is drawn: both points around each crossing stay. */
  thresholdY?: number | undefined;
  /** The curve of a step line: only points inside a level stretch may go. */
  step?: string | undefined;
}

/** Marks the ends, the local extrema and the points around a threshold crossing. */
function getAnchors(run: XY[], thresholdY: number | undefined): Uint8Array {
  const kept = new Uint8Array(run.length);
  kept[0] = kept[run.length - 1] = 1;
  for (let i = 1; i < run.length; i++) {
    const { y } = run[i]!;
    const before = run[i - 1]!.y;
    const after = run[i + 1]?.y ?? y;
    if ((y - before) * (after - y) < 0) kept[i] = 1;
    if (thresholdY !== undefined && before > thresholdY !== y > thresholdY)
      kept[i] = kept[i - 1] = 1;
  }
  return kept;
}

/** The point between two kept ones that lies furthest from their chord, if too far. */
function getFurthest(
  run: XY[],
  from: number,
  to: number,
  tolerance: number,
): number | undefined {
  const a = run[from]!;
  const dx = run[to]!.x - a.x;
  const dy = run[to]!.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  let found: number | undefined;
  let worst = tolerance;
  for (let i = from + 1; i < to; i++) {
    const distance =
      Math.abs(dx * (run[i]!.y - a.y) - dy * (run[i]!.x - a.x)) / length;
    if (distance > worst) {
      worst = distance;
      found = i;
    }
  }
  return found;
}

/** Douglas-Peucker between the anchors, with its own stack: long lines cannot overflow. */
function applyTolerance(run: XY[], kept: Uint8Array, tolerance: number): void {
  const spans: [number, number][] = [];
  let last = 0;
  for (let i = 1; i < run.length; i++)
    if (kept[i]) {
      spans.push([last, i]);
      last = i;
    }
  while (spans.length) {
    const [from, to] = spans.pop()!;
    const middle = getFurthest(run, from, to, tolerance);
    if (middle === undefined) continue;
    kept[middle] = 1;
    spans.push([from, middle], [middle, to]);
  }
}

/**
 * The points of a step line that are needed. Between two kept points `a` and
 * `b` the drawing holds the level of `a` (`stepAfter`), of `b` (`stepBefore`)
 * or one and then the other (`stepMiddle`, which changes half way), so every
 * point left out between them must lie within the tolerance of those levels.
 */
function getStepPoints(run: XY[], step: string, tolerance: number): XY[] {
  const out = [run[0]!];
  let from = 0;
  // The lowest and highest level left out since the last kept point.
  let low = Infinity;
  let high = -Infinity;
  const isNear = (level: number) =>
    high <= level + tolerance && low >= level - tolerance;
  for (let to = 2; to < run.length; to++) {
    const { y } = run[to - 1]!;
    low = Math.min(low, y);
    high = Math.max(high, y);
    if (
      (step === 'stepBefore' || isNear(run[from]!.y)) &&
      (step === 'stepAfter' || isNear(run[to]!.y))
    )
      continue;
    from = to - 1;
    out.push(run[from]!);
    low = Infinity;
    high = -Infinity;
  }
  out.push(run[run.length - 1]!);
  return out;
}

/** One unbroken stretch of the line, thinned. */
function getSimplifiedRun(run: XY[], options: SimplifyOptions): XY[] {
  if (run.length < 3) return run;
  if (options.step) return getStepPoints(run, options.step, options.tolerance);
  const kept = getAnchors(run, options.thresholdY);
  applyTolerance(run, kept, options.tolerance);
  return run.filter((_, i) => kept[i]);
}

/** The line with fewer points; gaps stay where they are. */
export function getSimplifiedPoints(
  points: readonly Point[],
  options: SimplifyOptions,
): Point[] {
  const out: Point[] = [];
  let run: XY[] = [];
  const close = () => {
    for (const p of getSimplifiedRun(run, options)) out.push(p);
    run = [];
  };
  for (const p of points)
    if (p) run.push(p);
    else {
      close();
      out.push(null);
    }
  close();
  return out;
}

/** The line with `simplify`; a curve that lost points is drawn straight, to stay in tolerance. */
export function getSimplifiedLine(
  s: ResolvedSeries,
  shown: Point[],
  thresholdY: number | undefined,
): { shown: Point[]; curve: ResolvedSeries['curve'] } {
  const step = s.curve.startsWith('step') ? s.curve : undefined;
  const tolerance = s.simplify!;
  const kept = getSimplifiedPoints(shown, { tolerance, thresholdY, step });
  const isStraight = !step && kept.length < shown.length;
  return { shown: kept, curve: isStraight ? 'linear' : s.curve };
}
