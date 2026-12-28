import type { KanbanCard } from './kanban-types.js';
import type { WarKanban } from './war-kanban.js';

/** Private and protected members of the board that its template functions use. */
export interface KanbanInternals {
  /** `cards` as the board reads them: mapped when `fieldMap` is set. */
  viewCards: readonly KanbanCard[];
  scrollable: boolean;
  currentBreakpoint: string | undefined;
  renderFeature: (name: string, ...args: unknown[]) => unknown;
  emit: (
    name: string,
    detail: unknown,
    options?: { cancelable?: boolean },
  ) => boolean;
  readonly direction: 'ltr' | 'rtl';
}

export type KanbanHost = Pick<WarKanban, keyof WarKanban> & KanbanInternals;

/** Returns the board typed with the members its template functions use. @exception default-path */
export function getKanbanHost(element: WarKanban): KanbanHost {
  return element as unknown as KanbanHost;
}
