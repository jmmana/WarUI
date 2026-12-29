import { getBoardUi } from './board-state.js';
import { isTempId } from './data-temp.js';
import type { KanbanHost } from './kanban-host.js';

/** True while a card waits for an answer; one being created still takes changes. */
export function isCardLocked(host: KanbanHost, id: string): boolean {
  return getBoardUi(host).pending.has(id) && !isTempId(host, id);
}
