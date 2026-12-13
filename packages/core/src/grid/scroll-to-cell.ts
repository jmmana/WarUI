import { gridScrollTopForRow } from './scroll-to-row.js';
import {
  gridScrollLeftForColumn,
  type GridScrollColumn,
} from './scroll-to-column.js';

export interface GridCellScrollResult {
  readonly scrollTop: number;
  readonly scrollLeft: number;
  readonly rect: { top: number; left: number; width: number; height: number };
  readonly focused: boolean;
}

/** Computes both offsets in one step so they apply in the same frame, then optionally focuses. */
export function gridScrollToCell(args: {
  rowTop: number;
  rowHeight: number;
  col: GridScrollColumn;
  scrollTop: number;
  scrollLeft: number;
  viewportHeight: number;
  centerWidth: number;
  headerHeight?: number;
  pinnedTop?: number;
  pinnedBottom?: number;
  footerHeight?: number;
  focus?: boolean;
  onCellFocused?: (rect: GridCellScrollResult['rect']) => void;
}): GridCellScrollResult {
  const obscuredTop = (args.headerHeight ?? 0) + (args.pinnedTop ?? 0);
  const scrollTop = gridScrollTopForRow({
    rowTop: args.rowTop,
    rowHeight: args.rowHeight,
    scrollTop: args.scrollTop,
    viewportHeight:
      args.viewportHeight - (args.headerHeight ?? 0) - (args.footerHeight ?? 0),
    pinnedTop: args.pinnedTop,
    pinnedBottom: args.pinnedBottom,
    align: 'auto',
  });
  const scrollLeft = gridScrollLeftForColumn(args.col, {
    scrollLeft: args.scrollLeft,
    centerWidth: args.centerWidth,
  });
  const rect = {
    top: obscuredTop + args.rowTop - scrollTop,
    left: args.col.left - scrollLeft,
    width: args.col.width,
    height: args.rowHeight,
  };
  if (args.focus) args.onCellFocused?.(rect);
  return { scrollTop, scrollLeft, rect, focused: !!args.focus };
}
