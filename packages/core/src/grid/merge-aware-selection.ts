export interface NavRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

const touches = (a: NavRect, b: NavRect) =>
  a.top <= b.bottom &&
  b.top <= a.bottom &&
  a.left <= b.right &&
  b.left <= a.right;

/** Repeats until stable, because enclosing one merge can touch another. */
export function expandRangeForMerges(
  range: NavRect,
  merges: readonly NavRect[],
): NavRect {
  let current = range;
  for (;;) {
    let next = current;
    for (const m of merges)
      if (touches(next, m))
        next = {
          top: Math.min(next.top, m.top),
          left: Math.min(next.left, m.left),
          bottom: Math.max(next.bottom, m.bottom),
          right: Math.max(next.right, m.right),
        };
    if (
      next.top === current.top &&
      next.left === current.left &&
      next.bottom === current.bottom &&
      next.right === current.right
    )
      return next;
    current = next;
  }
}

/** Subtracting any part of a merge deselects the whole merge. */
export const expandCutForMerges = expandRangeForMerges;

/**
 * Arrow navigation where a merge is one stop. Leaving a merge continues from the row or column the
 * user entered on, so entering and leaving keep their line.
 */
export function nextNavigationStop(
  from: { row: number; column: number },
  direction: 'up' | 'down' | 'left' | 'right',
  merges: readonly NavRect[],
  bounds: { rows: number; columns: number },
  entered?: { row: number; column: number },
): { row: number; column: number } {
  const at = (row: number, column: number) =>
    merges.find(
      (m) =>
        row >= m.top &&
        row <= m.bottom &&
        column >= m.left &&
        column <= m.right,
    );
  const here = at(from.row, from.column);
  const line = entered ?? from;
  let { row, column } = from;
  if (direction === 'down') {
    row = (here ? here.bottom : row) + 1;
    column = line.column;
  } else if (direction === 'up') {
    row = (here ? here.top : row) - 1;
    column = line.column;
  } else if (direction === 'right') {
    column = (here ? here.right : column) + 1;
    row = line.row;
  } else {
    column = (here ? here.left : column) - 1;
    row = line.row;
  }
  if (row < 0 || column < 0 || row >= bounds.rows || column >= bounds.columns)
    return from;
  const target = at(row, column);
  return target ? { row: target.top, column: target.left } : { row, column };
}
