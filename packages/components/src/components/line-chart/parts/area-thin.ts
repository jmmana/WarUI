import type { XY } from '../line-chart-core.js';

type Pt = XY | null;

/** Indexes to draw: per pixel column the ends and both edges' extremes, and every gap. */
function getColumnIndexes(top: readonly Pt[], bottom: readonly Pt[]): number[] {
  const kept = new Set<number>();
  let column: number | undefined;
  // Lowest and highest of the top edge, then of the bottom edge, then the last.
  let edge: number[] = [];
  const flush = () => {
    for (const i of edge) kept.add(i);
    edge = [];
  };
  for (let i = 0; i < top.length; i++) {
    const t = top[i];
    const b = bottom[i];
    if (!t || !b) {
      flush();
      column = undefined;
      kept.add(i);
      continue;
    }
    const at = Math.floor(t.x);
    if (at !== column) {
      flush();
      column = at;
      edge = [i, i, i, i, i];
      kept.add(i);
      continue;
    }
    if (t.y < top[edge[0]!]!.y) edge[0] = i;
    if (t.y > top[edge[1]!]!.y) edge[1] = i;
    if (b.y < bottom[edge[2]!]!.y) edge[2] = i;
    if (b.y > bottom[edge[3]!]!.y) edge[3] = i;
    edge[4] = i;
  }
  flush();
  return [...kept].sort((a, b) => a - b);
}

/** Both edges of a fill, thinned to what its pixel columns can show. */
export function getThinnedEdges(
  top: Pt[],
  bottom: Pt[],
): [top: Pt[], bottom: Pt[]] {
  const kept = getColumnIndexes(top, bottom);
  return [kept.map((i) => top[i]!), kept.map((i) => bottom[i]!)];
}

/** The indexes largest-triangle-three-buckets keeps of one unbroken stretch. */
function getTriangleIndexes(run: XY[], count: number): number[] {
  if (run.length <= count) return run.map((_, i) => i);
  const size = (run.length - 2) / (count - 2);
  const out = [0];
  for (let b = 0; b < count - 2; b++) {
    const a = run[out[out.length - 1]!]!;
    const from = Math.floor((b + 1) * size) + 1;
    const to = Math.min(run.length, Math.floor((b + 2) * size) + 1);
    const next = run.slice(from, to);
    const cx = next.reduce((sum, p) => sum + p.x, 0) / (next.length || 1);
    const cy = next.reduce((sum, p) => sum + p.y, 0) / (next.length || 1);
    let best = Math.floor(b * size) + 1;
    let area = -1;
    for (let i = best; i < from; i++) {
      const p = run[i]!;
      const found = Math.abs(
        (a.x - cx) * (p.y - a.y) - (a.x - p.x) * (cy - a.y),
      );
      if (found > area) [area, best] = [found, i];
    }
    out.push(best);
  }
  return [...out, run.length - 1];
}

/** Both edges thinned by the shape of the top one, to about a point per pixel. */
export function getLargestTriangles(
  top: Pt[],
  bottom: Pt[],
): [top: Pt[], bottom: Pt[]] {
  const kept: number[] = [];
  let from = 0;
  for (let i = 0; i <= top.length; i++) {
    if (i < top.length && top[i] && bottom[i]) continue;
    const run = top.slice(from, i) as XY[];
    const width = run.length ? run.at(-1)!.x - run[0]!.x : 0;
    const count = Math.max(3, Math.ceil(width));
    for (const at of getTriangleIndexes(run, count)) kept.push(from + at);
    if (i < top.length) kept.push(i);
    from = i + 1;
  }
  return [kept.map((i) => top[i]!), kept.map((i) => bottom[i]!)];
}
