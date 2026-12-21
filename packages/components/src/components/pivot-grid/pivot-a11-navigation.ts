/* ----------------------------- F04/F05 nav -------------------------- */

export interface WarPivotGridNavDims {
  rows: number;
  cols: number;
  /** First data row / column (the rows and columns before them are headers). */
  firstBodyRow: number;
  firstDataCol: number;
  navigableHeaders: boolean;
  pageRows: number;
  rtl?: boolean;
}


export interface WarPivotGridNavPos {
  row: number;
  col: number;
}


const getClampedValue = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));


/** Returns the cell a navigation key moves to, if any. */
export function getNavigationTarget(
  key: string,
  pos: WarPivotGridNavPos,
  d: WarPivotGridNavDims,
  mods: { ctrl?: boolean; meta?: boolean } = {},
): WarPivotGridNavPos | undefined {
  const minRow = d.navigableHeaders ? 0 : d.firstBodyRow;
  const minCol = d.navigableHeaders ? 0 : d.firstDataCol;
  const lastRow = d.rows - 1;
  const lastCol = d.cols - 1;
  const big = !!(mods.ctrl || mods.meta);
  const step = d.rtl ? -1 : 1;
  const mk = (row: number, col: number): WarPivotGridNavPos => ({
    row: getClampedValue(row, minRow, lastRow),
    col: getClampedValue(col, minCol, lastCol),
  });
  switch (key) {
    case 'ArrowUp':
      return big ? mk(minRow, pos.col) : mk(pos.row - 1, pos.col);
    case 'ArrowDown':
      return big ? mk(lastRow, pos.col) : mk(pos.row + 1, pos.col);
    case 'ArrowLeft':
      return mk(pos.row, pos.col - step);
    case 'ArrowRight':
      return mk(pos.row, pos.col + step);
    case 'Home':
      return big ? mk(minRow, minCol) : mk(pos.row, minCol);
    case 'End':
      return big ? mk(lastRow, lastCol) : mk(pos.row, lastCol);
    case 'PageDown':
      return mk(pos.row + Math.max(1, d.pageRows), pos.col);
    case 'PageUp':
      return mk(pos.row - Math.max(1, d.pageRows), pos.col);
    default:
      return undefined;
  }
}


/** Returns how many rows a page-up or page-down key moves. */
export function getPageRowCount(
  mode: 'viewport' | 'fixed' | undefined,
  pageSize: number | undefined,
  visibleRows: number,
): number {
  if (mode === 'fixed') return Math.max(1, Math.floor(pageSize ?? 10));
  return Math.max(1, Math.floor(visibleRows));
}


/**
 * Moving across a spanning header: the column the user came from is kept so
 * moving back out returns there.
 */
export class WarPivotGridFocusMemory {
  private col = 0;
  last: WarPivotGridNavPos | undefined;
  remember(pos: WarPivotGridNavPos, vertical: boolean): void {
    this.last = pos;
    if (!vertical) this.col = pos.col;
  }
  /** Column to use when moving vertically into a row. */
  columnFor(pos: WarPivotGridNavPos): number {
    return Math.max(this.col, pos.col);
  }
  setColumn(c: number): void {
    this.col = c;
  }
  get homeColumn(): number {
    return this.col;
  }
}


/** True when the cell box lies fully inside the visible area below sticky edges. */
export function isFullyVisible(
  cell: { top: number; bottom: number; left: number; right: number },
  view: { top: number; bottom: number; left: number; right: number },
  sticky: { top: number; left: number } = { top: 0, left: 0 },
): boolean {
  return (
    cell.top >= view.top + sticky.top &&
    cell.bottom <= view.bottom &&
    cell.left >= view.left + sticky.left &&
    cell.right <= view.right
  );
}


/** Scroll delta needed to reveal a cell below sticky headers. */
export function computeScrollDelta(
  cell: { top: number; bottom: number; left: number; right: number },
  view: { top: number; bottom: number; left: number; right: number },
  sticky: { top: number; left: number } = { top: 0, left: 0 },
): { dx: number; dy: number } {
  let dy = 0;
  let dx = 0;
  if (cell.top < view.top + sticky.top) dy = cell.top - (view.top + sticky.top);
  else if (cell.bottom > view.bottom) dy = cell.bottom - view.bottom;
  if (cell.left < view.left + sticky.left)
    dx = cell.left - (view.left + sticky.left);
  else if (cell.right > view.right) dx = cell.right - view.right;
  return { dx, dy };
}


/* ------------------------------ F06 expand -------------------------- */

export type WarPivotGridExpandAction =
  | { type: 'expand' }
  | { type: 'collapse' }
  | { type: 'toggle' }
  | { type: 'focusParent' }
  | { type: 'focusFirstChild' }
  | { type: 'expandSiblings' }
  | undefined;


/** Returns the expand or collapse action a key triggers on a row. */
export function getExpandKeyAction(
  key: string,
  state: { expandable: boolean; expanded: boolean; hasParent: boolean },
  mode: 'apg' | 'enter-only' = 'apg',
  rtl = false,
): WarPivotGridExpandAction {
  if (key === 'Enter') return state.expandable ? { type: 'toggle' } : undefined;
  if (mode === 'enter-only') return undefined;
  if (key === '*') return { type: 'expandSiblings' };
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === forward) {
    if (state.expandable && !state.expanded) return { type: 'expand' };
    if (state.expandable && state.expanded) return { type: 'focusFirstChild' };
    return undefined;
  }
  if (key === back) {
    if (state.expandable && state.expanded) return { type: 'collapse' };
    if (state.hasParent) return { type: 'focusParent' };
  }
  return undefined;
}
