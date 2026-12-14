import type { Direction } from './rtl-pinning.js';

export type NavigationKey = string;
export type LogicalMove =
  | 'previous-column'
  | 'next-column'
  | 'previous-row'
  | 'next-row'
  | 'first-column'
  | 'last-column'
  | undefined;

/** Maps a key to a logical move. In RTL, ArrowLeft goes to the next column. */
export function mapNavigationKey(
  key: NavigationKey,
  direction: Direction,
): LogicalMove {
  const flip = direction === 'rtl';
  switch (key) {
    case 'ArrowLeft':
      return flip ? 'next-column' : 'previous-column';
    case 'ArrowRight':
      return flip ? 'previous-column' : 'next-column';
    case 'ArrowUp':
      return 'previous-row';
    case 'ArrowDown':
      return 'next-row';
    case 'Home':
      return 'first-column';
    case 'End':
      return 'last-column';
    default:
      return undefined;
  }
}

/** Next column index for a move, clamped to the grid. */
export function moveColumn(
  index: number,
  move: LogicalMove,
  columnCount: number,
): number {
  const last = Math.max(0, columnCount - 1);
  if (move === 'next-column') return Math.min(last, index + 1);
  if (move === 'previous-column') return Math.max(0, index - 1);
  if (move === 'first-column') return 0;
  if (move === 'last-column') return last;
  return index;
}
