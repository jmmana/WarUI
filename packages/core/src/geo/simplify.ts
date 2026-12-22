/** Squared distance of the point at `i` from the segment `a`–`b`. */
function getSegmentDistance(
  line: ArrayLike<number>,
  i: number,
  a: number,
  b: number,
): number {
  let x = line[a * 2]!;
  let y = line[a * 2 + 1]!;
  let dx = line[b * 2]! - x;
  let dy = line[b * 2 + 1]! - y;
  const px = line[i * 2]!;
  const py = line[i * 2 + 1]!;
  if (dx || dy) {
    const t = Math.max(
      0,
      Math.min(1, ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy)),
    );
    x += dx * t;
    y += dy * t;
  }
  dx = px - x;
  dy = py - y;
  return dx * dx + dy * dy;
}

/**
 * The importance of every vertex of a flat `[x, y, …]` line: the largest
 * Douglas–Peucker tolerance that still keeps it. Computed once, it gives any
 * level of detail by filtering. The ends are kept at every tolerance.
 */
export function rankVertices(line: ArrayLike<number>): Float32Array {
  const count = line.length / 2;
  const rank = new Float32Array(count);
  if (!count) return rank;
  rank[0] = rank[count - 1] = Infinity;
  const stack: [number, number, number][] = [[0, count - 1, Infinity]];
  while (stack.length) {
    const [a, b, cap] = stack.pop()!;
    let far = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const distance = getSegmentDistance(line, i, a, b);
      if (distance >= far) {
        far = distance;
        at = i;
      }
    }
    if (at < 0) continue;
    const value = Math.min(cap, Math.sqrt(far));
    rank[at] = value;
    stack.push([a, at, value], [at, b, value]);
  }
  return rank;
}

/**
 * SVG path text of one ring at a tolerance, or `''` when fewer than three
 * corners are left (the ring is smaller than the tolerance).
 */
export function writeRingPath(
  ring: ArrayLike<number>,
  rank: ArrayLike<number>,
  tolerance: number,
): string {
  let path = '';
  let kept = 0;
  for (let i = 0; i < rank.length; i++) {
    if (rank[i]! < tolerance) continue;
    const x = Math.round(ring[i * 2]! * 100) / 100;
    const y = Math.round(ring[i * 2 + 1]! * 100) / 100;
    path += `${kept ? 'L' : 'M'}${x},${y}`;
    kept++;
  }
  return kept < 3 ? '' : `${path}Z`;
}
