/** Tracks which rows need re-measuring after a wrapped column is resized. */
export class GridWrapMeasure {
  private readonly stale = new Set<string>();
  measured = 0;
  constructor(private readonly measure: (rowId: string) => number) {}
  /** Column resized: invalidate all rows, re-measure rendered ones now. */
  onColumnResized(
    allRowIds: readonly string[],
    renderedIds: readonly string[],
  ): number {
    for (const id of allRowIds) this.stale.add(id);
    for (const id of renderedIds) this.remeasure(id);
    return this.stale.size;
  }
  /** Row enters the rendered range; lazily re-measure if stale. */
  onRowRendered(id: string): number | undefined {
    return this.stale.has(id) ? this.remeasure(id) : undefined;
  }
  private remeasure(id: string): number {
    this.stale.delete(id);
    this.measured++;
    return this.measure(id);
  }
  get staleCount(): number {
    return this.stale.size;
  }
}

/** Header height grows independently: max of wrapped header line counts. */
export function gridWrappedHeaderHeight(
  headerLines: readonly number[],
  lineHeight: number,
  padding: number,
): number {
  return Math.max(1, ...headerLines) * lineHeight + padding;
}

/** Clamp text to a number of lines, returning the display text and a full-text title. */
export function gridClampLines(
  text: string,
  charsPerLine: number,
  maxLines: number,
): { text: string; title?: string } {
  const cap = charsPerLine * maxLines;
  return text.length <= cap
    ? { text }
    : { text: text.slice(0, Math.max(0, cap - 1)) + '…', title: text };
}
