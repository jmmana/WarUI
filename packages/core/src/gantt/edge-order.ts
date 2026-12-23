/**
 * A directed graph that refuses the edge that would close a circle. It keeps
 * its vertices in dependency order (Pearce and Kelly), so that only an edge
 * going against that order searches, and only between its two ends.
 */
type Edges = number[][];

/** Reverse postorder of a depth first walk, the starting order of the vertices. */
function rankVertices(all: Edges, step?: () => void): Int32Array {
  const rank = new Int32Array(all.length);
  const seen = new Uint8Array(all.length);
  let left = all.length;
  for (let root = 0; root < all.length; root++) {
    if (seen[root]) continue;
    seen[root] = 1;
    const stack: [number, number][] = [[root, 0]];
    while (stack.length) {
      const top = stack[stack.length - 1]!;
      const next = all[top[0]]![top[1]++];
      if (next === undefined) {
        rank[top[0]] = --left;
        stack.pop();
      } else if (!seen[next]) {
        seen[next] = 1;
        step?.();
        stack.push([next, 0]);
      }
    }
  }
  return rank;
}

/** The vertices reached from `start` without leaving the `inside` ones. */
function collectReached(
  edges: Edges,
  start: number,
  inside: (vertex: number) => boolean,
  step?: () => void,
): Set<number> {
  const seen = new Set([start]);
  for (const at of seen)
    for (const next of edges[at]!)
      if (!seen.has(next) && inside(next)) {
        step?.();
        seen.add(next);
      }
  return seen;
}

/** An empty graph ordered after `all`, the edges that will be offered to it. */
export function createEdgeOrder(all: Edges, step?: () => void) {
  const rank = rankVertices(all, step);
  const edges: Edges = all.map(() => []);
  const back: Edges = all.map(() => []);
  const byRank = (a: number, b: number) => rank[a]! - rank[b]!;

  /** Moves what leads to `from` before what follows `to`; false on a circle. */
  const applyOrder = (from: number, to: number): boolean => {
    const [low, high] = [rank[to]!, rank[from]!];
    const ahead = collectReached(edges, to, (v) => rank[v]! <= high, step);
    if (ahead.has(from)) return false;
    const behind = collectReached(back, from, (v) => rank[v]! >= low, step);
    const moved = [...[...behind].sort(byRank), ...[...ahead].sort(byRank)];
    const slots = moved.map((v) => rank[v]!).sort((a, b) => a - b);
    moved.forEach((v, i) => (rank[v] = slots[i]!));
    return true;
  };

  return {
    edges,
    /** Adds an edge unless it closes a circle. */
    add(from: number, to: number): boolean {
      if (rank[from]! > rank[to]! && !applyOrder(from, to)) return false;
      edges[from]!.push(to);
      back[to]!.push(from);
      return true;
    },
  };
}
