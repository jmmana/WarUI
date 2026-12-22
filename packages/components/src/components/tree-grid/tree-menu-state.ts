import type { WarTreeGrid } from './war-tree-grid.js';

/** True when the column options menu (not the filter menu) is configured. */
export function isColumnMenuEnabled(grid: WarTreeGrid): boolean {
  const g = grid as unknown as {
    columnMenu?: unknown;
    getColumnMenuItems?: unknown;
  };
  return (
    !!g.getColumnMenuItems ||
    (typeof g.columnMenu === 'object' && g.columnMenu !== null)
  );
}

/** True when a column opts out of the column options menu. */
export function isColumnMenuSuppressed(grid: WarTreeGrid, id: string): boolean {
  const def = grid.colsUi.cols.leaves(true).find((l) => l.id === id)?.def;
  return !!def?.suppressColumnMenu;
}
