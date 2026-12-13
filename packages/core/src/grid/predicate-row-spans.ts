/** Computes row spans for a column: consecutive rows merge when canSpan(prev, next) is true; null spans are optional. */
export function computeGridRowSpans<T>(
  rows: readonly T[],
  canSpan: (anchor: T, next: T) => boolean,
  allowNullSpans = false,
  isNull: (row: T) => boolean = () => false,
) {
  const spans: { anchor: number; span: number }[] = [];
  let i = 0;
  while (i < rows.length) {
    let n = 1;
    while (
      i + n < rows.length &&
      ((allowNullSpans && isNull(rows[i + n]!)) ||
        canSpan(rows[i]!, rows[i + n]!))
    )
      n++;
    spans.push({ anchor: i, span: n });
    i += n;
  }
  return spans;
}

/** Anchor row index of a given row. */
export function getGridSpanAnchor(
  spans: readonly { anchor: number; span: number }[],
  rowIndex: number,
): number | undefined {
  return spans.find((s) => rowIndex >= s.anchor && rowIndex < s.anchor + s.span)
    ?.anchor;
}
