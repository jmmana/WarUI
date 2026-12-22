/** The window of page buttons of a long range; only the variants feature draws it. */
/**
 * At most `max` page numbers out of `count`: a window around `current` that
 * always keeps the first and last page, and says how many were left out.
 */
export function getDataPageWindow(
  count: number,
  current: number,
  max: number,
  base = 1,
): { pages: number[]; omitted: number } {
  const last = count - 1 + base;
  if (max <= 0 || count <= max)
    return {
      pages: Array.from({ length: count }, (_, i) => i + base),
      omitted: 0,
    };
  const inner = Math.max(1, max - 2);
  const start = Math.max(
    base + 1,
    Math.min(current - Math.floor(inner / 2), last - inner),
  );
  const pages = [
    base,
    ...Array.from({ length: inner }, (_, i) => start + i).filter(
      (page) => page > base && page < last,
    ),
    last,
  ];
  return { pages, omitted: count - pages.length };
}
