import type { WarKanban } from './war-kanban.js';

/** Private and protected members of the board that its template functions use. */
export interface KanbanInternals {
  scrollable: boolean;
  readonly moveColumnFocus: (event: KeyboardEvent) => void;
}

export type KanbanHost = Pick<WarKanban, keyof WarKanban> & KanbanInternals;

/** Returns the board typed with the members its template functions use. */
export function getKanbanHost(element: WarKanban): KanbanHost {
  return element as unknown as KanbanHost;
}
