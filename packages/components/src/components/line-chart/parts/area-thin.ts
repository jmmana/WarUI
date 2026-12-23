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
