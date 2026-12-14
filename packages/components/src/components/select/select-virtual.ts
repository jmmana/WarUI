/** Rows to render for a scroll position. */
export function windowOf(
  count: number,
  scroll: number,
  height: number,
  row: number,
  overscan: number,
): { start: number; end: number } {
  const visible = Math.ceil(height / row);
  const first = Math.min(
    Math.max(0, Math.floor(scroll / row)),
    Math.max(0, count - visible),
  );
  return {
    start: Math.max(0, first - overscan),
    end: Math.min(count, first + visible + overscan),
  };
}

/** Scroll position that shows row `index`, moving as little as possible. */
export function reveal(
  index: number,
  scroll: number,
  height: number,
  row: number,
): number {
  if (index * row < scroll) return index * row;
  if ((index + 1) * row > scroll + height) return (index + 1) * row - height;
  return scroll;
}

/** Rows to render when heights differ: `heights` holds each row's known or estimated height. */
export function variableWindow(
  heights: readonly number[],
  scroll: number,
  height: number,
  overscan: number,
): { start: number; end: number; before: number; after: number } {
  let offset = 0;
  let first = 0;
  while (first < heights.length - 1 && offset + heights[first]! <= scroll) {
    offset += heights[first]!;
    first++;
  }
  let last = first;
  let reach = offset;
  while (last < heights.length && reach < scroll + height) {
    reach += heights[last]!;
    last++;
  }
  const start = Math.max(0, first - overscan);
  const end = Math.min(heights.length, last + overscan);
  const sum = (from: number, to: number) =>
    heights.slice(from, to).reduce((a, b) => a + b, 0);
  return { start, end, before: sum(0, start), after: sum(end, heights.length) };
}
