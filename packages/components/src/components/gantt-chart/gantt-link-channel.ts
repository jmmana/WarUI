/** The free place nearest to where an upright stretch would like to be. */
export type Span = readonly [number, number];

/** `wanted` itself when nothing covers it, else the nearer edge of what does. */
export function computeChannel(
  blocked: readonly Span[],
  wanted: number,
): number {
  let [low, high] = [-Infinity, -Infinity];
  for (const [from, to] of [...blocked].sort((a, b) => a[0] - b[0])) {
    if (from <= high) high = Math.max(high, to);
    // A block is closed: it either held `wanted` or did not.
    else if (wanted > low && wanted < high) break;
    else [low, high] = [from, to];
  }
  if (!(wanted > low && wanted < high)) return wanted;
  return wanted - low <= high - wanted ? low : high;
}
