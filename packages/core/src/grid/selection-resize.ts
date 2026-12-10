export interface SelectionRange {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export type SelectionHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);

/**
 * Moves the edges that `handle` controls to `to`. An edge that crosses its opposite edge flips, so
 * the result is always a normalised range. Rows and columns are clamped to the grid bounds.
 */
export function resizeSelectionRange(
  range: SelectionRange,
  handle: SelectionHandle,
  to: { row: number; column: number },
  bounds: { rows: number; columns: number },
): SelectionRange {
  const row = clamp(to.row, bounds.rows - 1);
  const column = clamp(to.column, bounds.columns - 1);
  let { top, bottom, left, right } = range;
  if (handle.includes('n')) top = row;
  if (handle.includes('s')) bottom = row;
  if (handle.includes('w')) left = column;
  if (handle.includes('e')) right = column;
  return {
    top: Math.min(top, bottom),
    bottom: Math.max(top, bottom),
    left: Math.min(left, right),
    right: Math.max(left, right),
  };
}

export function selectionHandlePositions(
  range: SelectionRange,
): Record<SelectionHandle, { row: number; column: number }> {
  const midRow = Math.floor((range.top + range.bottom) / 2);
  const midColumn = Math.floor((range.left + range.right) / 2);
  return {
    n: { row: range.top, column: midColumn },
    s: { row: range.bottom, column: midColumn },
    e: { row: midRow, column: range.right },
    w: { row: midRow, column: range.left },
    ne: { row: range.top, column: range.right },
    nw: { row: range.top, column: range.left },
    se: { row: range.bottom, column: range.right },
    sw: { row: range.bottom, column: range.left },
  };
}
