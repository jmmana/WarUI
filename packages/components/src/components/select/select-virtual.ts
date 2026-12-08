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
