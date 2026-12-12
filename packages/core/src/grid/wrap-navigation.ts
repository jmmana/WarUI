export type ArrowWrapMode = 'none' | 'row' | 'column';
export type TabTraversalMode = 'row-major' | 'column-major' | 'exit';

export interface WrapGrid {
  readonly rows: number;
  readonly cols: number;
  /** Hidden or skipped cells are not valid targets. */
  readonly isValid?: (row: number, col: number) => boolean;
  readonly rtl?: boolean;
}

export interface WrapOptions {
  readonly arrowWrapMode?: ArrowWrapMode;
  readonly tabTraversalMode?: TabTraversalMode;
}

export type NavTarget =
  { readonly row: number; readonly col: number } | 'exit' | null;
export type Arrow = 'left' | 'right' | 'up' | 'down';

const valid = (g: WrapGrid, r: number, c: number) =>
  r >= 0 && c >= 0 && r < g.rows && c < g.cols && (g.isValid?.(r, c) ?? true);

/** Next cell for an arrow key. null means stay. */
export function arrowTarget(
  grid: WrapGrid,
  at: { row: number; col: number },
  key: Arrow,
  options: WrapOptions = {},
): NavTarget {
  const horizontal = key === 'left' || key === 'right';
  const forward = key === 'down' || (key === 'right') !== !!grid.rtl;
  const mode = options.arrowWrapMode ?? 'none';
  const dir = forward ? 1 : -1;
  let { row, col } = at;
  for (let guard = 0; guard < grid.rows * grid.cols; guard++) {
    if (horizontal) col += dir;
    else row += dir;
    if (horizontal && (col < 0 || col >= grid.cols)) {
      if (mode !== 'row') return null;
      col = (col + grid.cols) % grid.cols;
    }
    if (!horizontal && (row < 0 || row >= grid.rows)) {
      if (mode !== 'column') return null;
      row = (row + grid.rows) % grid.rows;
    }
    if (row === at.row && col === at.col) return null;
    if (valid(grid, row, col)) return { row, col };
  }
  return null;
}

/** Next cell for Tab or Shift+Tab. 'exit' hands focus to the next page element. */
export function tabTarget(
  grid: WrapGrid,
  at: { row: number; col: number },
  shift: boolean,
  options: WrapOptions = {},
): NavTarget {
  const mode = options.tabTraversalMode ?? 'row-major';
  if (mode === 'exit') return 'exit';
  const total = grid.rows * grid.cols;
  const index =
    mode === 'row-major'
      ? at.row * grid.cols + at.col
      : at.col * grid.rows + at.row;
  for (
    let i = index + (shift ? -1 : 1);
    i >= 0 && i < total;
    i += shift ? -1 : 1
  ) {
    const row =
      mode === 'row-major' ? Math.floor(i / grid.cols) : i % grid.rows;
    const col =
      mode === 'row-major' ? i % grid.cols : Math.floor(i / grid.rows);
    if (valid(grid, row, col)) return { row, col };
  }
  return 'exit';
}
