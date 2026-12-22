/** Rows to mount for a fixed row height: the visible range plus overscan, and the padding heights around it. */
export function fixedRowWindow(
  count: number,
  rowHeight: number,
  overscan: number,
  scrollTop: number,
  viewport: number,
): { start: number; end: number; before: number; after: number } {
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    count,
    Math.ceil((scrollTop + viewport) / rowHeight) + overscan,
  );
  return {
    start,
    end,
    before: start * rowHeight,
    after: Math.max(0, count - end) * rowHeight,
  };
}

/** A row to draw, or the height of the rows left out before the next one. */
export type RowPart = { index: number } | { gap: number };

/** The rows around the viewport, plus the focused one, with the gaps between them. */
export function getRowParts(
  count: number,
  rowHeight: number,
  overscan: number,
  scrollTop: number,
  viewport: number,
  focused: number,
): RowPart[] {
  const { start, end } = fixedRowWindow(
    count,
    rowHeight,
    overscan,
    scrollTop,
    viewport,
  );
  const from = Math.min(start, Math.max(0, count - overscan * 2));
  const shown: number[] = [];
  for (let index = from; index < end; index++) shown.push(index);
  // The focused row stays in the page, or scrolling would drop the focus.
  if (focused >= 0 && focused < from) shown.unshift(focused);
  if (focused >= end && focused < count) shown.push(focused);
  const parts: RowPart[] = [];
  let next = 0;
  for (const index of [...shown, count]) {
    if (index > next) parts.push({ gap: (index - next) * rowHeight });
    if (index < count) parts.push({ index });
    next = index + 1;
  }
  return parts;
}
