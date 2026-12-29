import type { WarKanban } from './war-kanban.js';

/**
 * Wraps your own overlay, such as a confirmation or a card dialog: when `open`
 * settles, focus returns to the card that had it, to a new card when one
 * appeared, or to a neighbour when it is gone.
 */
export function handleKanbanFocusReturn<T>(
  board: WarKanban,
  open: () => T | Promise<T>,
): Promise<T> {
  return import('./features/interact.js').then((interact) =>
    interact.handleOverlay(board, open),
  );
}
