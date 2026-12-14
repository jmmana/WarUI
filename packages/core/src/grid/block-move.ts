export interface BlockRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface BlockMovePlan {
  /** Cell writes in grid coordinates. Clears are writes of `emptyValue`. */
  readonly writes: {
    row: number;
    column: number;
    oldValue: unknown;
    newValue: unknown;
  }[];
  readonly rejected?: 'out-of-bounds' | 'no-move';
}

/**
 * Moves the block `source` so its top-left lands on `to`. Values are read before anything is
 * written, so overlapping moves are safe. `rewrite` adjusts formulas for the offset.
 */
export function planBlockMove(
  source: BlockRect,
  to: { row: number; column: number },
  getValue: (row: number, column: number) => unknown,
  bounds: { rows: number; columns: number },
  options: {
    emptyValue?: unknown;
    rewrite?: (
      value: unknown,
      rowOffset: number,
      columnOffset: number,
    ) => unknown;
  } = {},
): BlockMovePlan {
  const dRow = to.row - source.top;
  const dColumn = to.column - source.left;
  if (dRow === 0 && dColumn === 0) return { writes: [], rejected: 'no-move' };
  if (
    to.row < 0 ||
    to.column < 0 ||
    source.bottom + dRow >= bounds.rows ||
    source.right + dColumn >= bounds.columns
  )
    return { writes: [], rejected: 'out-of-bounds' };
  const empty = options.emptyValue ?? null;
  const snapshot = new Map<string, unknown>();
  const key = (r: number, c: number) => `${r}:${c}`;
  for (let r = source.top; r <= source.bottom; r++)
    for (let c = source.left; c <= source.right; c++)
      snapshot.set(key(r, c), getValue(r, c));
  const final = new Map<string, unknown>();
  for (let r = source.top; r <= source.bottom; r++)
    for (let c = source.left; c <= source.right; c++)
      final.set(key(r, c), empty);
  for (let r = source.top; r <= source.bottom; r++)
    for (let c = source.left; c <= source.right; c++) {
      const value = snapshot.get(key(r, c));
      final.set(
        key(r + dRow, c + dColumn),
        options.rewrite ? options.rewrite(value, dRow, dColumn) : value,
      );
    }
  const writes: BlockMovePlan['writes'] = [];
  for (const [k, newValue] of final) {
    const [r, c] = k.split(':').map(Number) as [number, number];
    const oldValue = getValue(r, c);
    if (!Object.is(oldValue, newValue))
      writes.push({ row: r, column: c, oldValue, newValue });
  }
  return { writes };
}
