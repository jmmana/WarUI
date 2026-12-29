import type { KanbanApi, KanbanApiOptions } from './api-types.js';
import type { WarKanban } from './war-kanban.js';

/**
 * The programmatic API of a board: events with one envelope, mutation methods
 * that honour the `before` handlers, batches and snapshots. It loads on the
 * first call; calls made before the board is ready wait for it.
 */
export function getKanbanApi(
  board: WarKanban,
  options?: KanbanApiOptions,
): Promise<KanbanApi> {
  return import('./api-board.js').then((api) =>
    api.createKanbanApi(board, options),
  );
}
