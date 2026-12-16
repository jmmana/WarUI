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
