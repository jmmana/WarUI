/** Bar lookup by position, for every render mode. */
import type { BarShape } from './bar-chart-layout.js';

/** Binary search by category band, then the bar under the point. */
export function getBarAt(
  shapes: BarShape[],
  x: number,
  y: number,
  horizontal: boolean,
): BarShape | undefined {
  const along = (s: BarShape) => (horizontal ? s.y : s.x);
  const size = (s: BarShape) => (horizontal ? s.height : s.width);
  const at = horizontal ? y : x;
  const sorted = [...shapes].sort((a, b) => along(a) - along(b));
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (along(sorted[middle]!) <= at) low = middle + 1;
    else high = middle;
  }
  for (let i = low - 1; i >= 0 && i >= low - 8; i--) {
    const s = sorted[i]!;
    if (
      at <= along(s) + size(s) &&
      x >= s.x &&
      x <= s.x + s.width &&
      y >= s.y &&
      y <= s.y + s.height
    )
      return s;
  }
  return undefined;
}
