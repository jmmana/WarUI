/** The cells a panel asks for while one of its handles is dragged. */
import {
  itemPixelRect,
  snapToCell,
  type GridGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import type { DashboardItem } from './dashboard-layout-types.js';

type Cells = Pick<DashboardItem, 'x' | 'y' | 'w' | 'h'>;

/**
 * `edge` names the sides that move (`n`, `e`, `s`, `w` or a corner); the
 * others stay. `mirrored` is true when the columns run from right to left, so
 * `e` and `w` follow the reading direction. Without `edge`, the corner `se`.
 */
export function getResizeRect(
  geometry: GridGeometry,
  origin: Cells,
  delta: { dx: number; dy: number },
  mirrored: boolean,
  edge = 'se',
): Cells {
  const rect = itemPixelRect(geometry, origin);
  const left = rect.left + delta.dx;
  const top = rect.top + delta.dy;
  const last = left + rect.width - 1;
  // One pixel inside the dragged side, in the column and row it is over.
  const startCell = snapToCell(geometry, mirrored ? last : left + 1, top + 1);
  const endCell = snapToCell(
    geometry,
    mirrored ? left + 1 : last,
    top + rect.height - 1,
  );
  let { x, y, w, h } = origin;
  if (edge.includes('w')) {
    x = Math.min(startCell.x, origin.x + origin.w - 1);
    w = origin.x + origin.w - x;
  } else if (edge.includes('e')) w = endCell.x - origin.x + 1;
  if (edge.includes('n')) {
    y = Math.min(startCell.y, origin.y + origin.h - 1);
    h = origin.y + origin.h - y;
  } else if (edge.includes('s')) h = endCell.y - origin.y + 1;
  return { x, y, w, h };
}
