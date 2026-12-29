import { isEntered } from './interact-interior.js';
import type { KanbanHost } from './kanban-host.js';

const CONTROLS = [
  '.war-kanban-column button',
  '.war-kanban-group button',
  '.war-kanban-resizer',
].join(',');

/**
 * With `headerFocusable`, the controls of the columns leave the Tab order: the
 * arrows reach a header and Enter or F2 goes into it, so the board is one stop.
 */
export function syncColumnStops(host: KanbanHost): void {
  const isSingle = Boolean(
    host.keyboard?.headerFocusable && host.keyboard.navigation !== false,
  );
  for (const item of host.renderRoot.querySelectorAll<HTMLElement>(CONTROLS)) {
    if (item.closest('.war-kanban-card') || isEntered(item)) continue;
    if (isSingle) {
      item.dataset['stop'] ??= item.getAttribute('tabindex') ?? '';
      item.tabIndex = -1;
    } else if (item.dataset['stop'] !== undefined) {
      if (item.dataset['stop']) item.tabIndex = Number(item.dataset['stop']);
      else item.removeAttribute('tabindex');
      delete item.dataset['stop'];
    }
  }
}
