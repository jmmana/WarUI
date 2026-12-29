/** F2 and double click on a row, and the rows while the editor stays open. */
import type { TreeViewHost } from './tree-view-host.js';

export interface TriggerActions {
  start(key: string, trigger: 'f2' | 'dblclick'): void;
  /** The key being edited, if any. */
  getKey(): string | undefined;
  /** `true` while a click elsewhere must change nothing. */
  isLocked(): boolean;
  refocus(): void;
}

const CONTROLS = '[part="expander"], [part="checkbox"], [part="retry"], a';

function getRowKey(event: Event): string | undefined {
  return (event.target as Element).closest<HTMLElement>('.row')?.dataset.key;
}

const isInEditor = (event: Event) =>
  !!(event.target as Element).closest('[part="editor"]');

function isEditByDoubleClick(host: TreeViewHost, key: string): boolean {
  const triggers = host.editTriggers;
  if (!host.editable || !triggers.includes('dblclick')) return false;
  const row = host.visibleRows().find((entry) => entry.key === key);
  if (!row) return false;
  if (host.doubleClickAction === 'edit') return true;
  return !row.expandable;
}

/** The listeners, by event type, for the shadow root (capture phase). */
export function createTriggers(
  host: TreeViewHost,
  actions: TriggerActions,
): Record<string, (event: Event) => void> {
  /** The row of the first click of a double click. */
  let first: string | undefined;
  const guard = (event: Event) => {
    if (!actions.isLocked() || isInEditor(event) || !getRowKey(event)) return;
    event.stopPropagation();
    event.preventDefault();
    actions.refocus();
  };
  return {
    pointerdown: guard,
    click: (event) => {
      if ((event as MouseEvent).detail === 1) first = getRowKey(event);
      guard(event);
    },
    keydown: (event) => {
      const { key, repeat, target } = event as KeyboardEvent;
      if (key !== 'F2' || !(target as Element).classList.contains('row'))
        return;
      if (!host.editable || !host.editTriggers.includes('f2')) return;
      event.preventDefault();
      if (!repeat) actions.start(getRowKey(event)!, 'f2');
    },
    dblclick: (event) => {
      const key = getRowKey(event);
      if (!key || isInEditor(event)) return;
      if ((event.target as Element).closest(CONTROLS)) return;
      // The two clicks fell on different rows.
      if (first !== undefined && first !== key) return;
      if (!isEditByDoubleClick(host, key)) return;
      event.stopPropagation();
      actions.start(key, 'dblclick');
    },
  };
}
