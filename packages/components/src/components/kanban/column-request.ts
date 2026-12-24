import { handleColumnForced } from './board-view.js';
import { handleScrollTo } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanScrollToOptions } from './kanban-types.js';

/** Scrolls a column into view, drawing it first when the columns are virtual. */
export async function handleColumnRequest(
  element: unknown,
  columnId: string,
  options: KanbanScrollToOptions = {},
): Promise<void> {
  await handleColumnForced(element as KanbanHost, columnId);
  return handleScrollTo(element, columnId, options);
}
