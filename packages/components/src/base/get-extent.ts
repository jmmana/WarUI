/**
 * The smallest and largest of a list too long to spread into `Math.min`, which
 * overflows the stack near 100 000 items. Empty gives `[Infinity, -Infinity]`,
 * as `Math.min()` and `Math.max()` do.
 */
export function getExtent(values: Iterable<number>): [number, number] {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return [low, high];
}
