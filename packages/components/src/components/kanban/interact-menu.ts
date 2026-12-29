import { html, render, type TemplateResult } from 'lit';
import type { KanbanHost } from './kanban-host.js';
import { getLeafColumns } from './board-groups.js';
import { applyCardMove, getColumnId } from './interact-move.js';
import { focusCard, getCardElement } from './interact-focus.js';
import {
  applyFocusReturn,
  getCardMemory,
  type FocusMemory,
} from './interact-restore.js';
import { applyCardPlace, getCardPlace } from './interact-position.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanMenuItem } from './kanban-types.js';
import { setExpanded } from './interact-menu-button.js';
import { openPositionDialog } from './interact-position-dialog.js';

interface OpenMenu {
  readonly box: HTMLElement;
  readonly cardId: string;
  readonly memory: FocusMemory | undefined;
}

const menus = new WeakMap<KanbanHost, OpenMenu>();

/** Closes the menu or dialog of a board and gives focus back to its card. */
export function closeMenu(host: KanbanHost, cardId?: string): void {
  const open = menus.get(host);
  if (!open) return;
  const { box } = open;
  menus.delete(host);
  setExpanded(host, open.cardId, false);
  host.emit('move-menu-close', { cardId: open.cardId });
  box.querySelector('dialog')?.close?.();
  box.remove();
  if (cardId === undefined) return;
  void applyFocusReturn(host, open.memory);
}

/** Closes the menu of a card that is gone. */
export function syncMenu(host: KanbanHost): void {
  const cardId = menus.get(host)?.cardId;
  if (cardId !== undefined && !getCardPlace(host, cardId))
    closeMenu(host, cardId);
}

/** Returns the item a key moves to in a menu of `count` items. */
function getNextItem(
  key: string,
  at: number,
  count: number,
): number | undefined {
  if (key === 'ArrowDown') return (at + 1) % count;
  if (key === 'ArrowUp') return (at + count - 1) % count;
  if (key === 'Home') return 0;
  return key === 'End' ? count - 1 : undefined;
}

/** Moves through the items with the arrows and closes on Escape or Tab. */
function handleMenuKey(
  host: KanbanHost,
  cardId: string,
  event: KeyboardEvent,
): void {
  // The keys of the menu are not keys of the board.
  event.stopPropagation();
  const dialog = event.currentTarget as HTMLElement;
  const isForm = dialog.querySelector('form') !== null;
  if (event.key === 'Escape' || (event.key === 'Tab' && !isForm)) {
    event.preventDefault();
    return closeMenu(host, cardId);
  }
  const items = Array.from(
    dialog.querySelectorAll<HTMLElement>('[role="menuitem"]'),
  );
  if (!items.length) return;
  const at = items.indexOf(event.target as HTMLElement);
  const next = getNextItem(event.key, at, items.length);
  if (next === undefined) return;
  event.preventDefault();
  items[next]!.focus();
}

/** Shows a dialog of the board for one card and focuses its first control. */
export function openDialog(
  host: KanbanHost,
  cardId: string,
  label: string,
  body: TemplateResult,
): void {
  closeMenu(host);
  const box = document.createElement('div');
  const card = getCardElement(host, cardId);
  const memory = card && getCardMemory(card);
  menus.set(host, { box, cardId, memory });
  host.renderRoot.appendChild(box);
  render(
    html`<dialog
      class="war-kanban-menu"
      aria-label=${label}
      @keydown=${(event: KeyboardEvent) => handleMenuKey(host, cardId, event)}
      @click=${(event: Event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) closeMenu(host, cardId);
      }}
      @cancel=${(event: Event) => {
        event.preventDefault();
        closeMenu(host, cardId);
      }}
    >
      ${body}
    </dialog>`,
    box,
  );
  const dialog = box.querySelector('dialog')!;
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute('open', '');
  dialog
    .querySelector<HTMLElement>(
      'select, input, button:not([aria-disabled="true"])',
    )
    ?.focus();
}

/** Renders one item of the menu. */
const renderItem = (item: KanbanMenuItem): TemplateResult =>
  html`<button
    type="button"
    role="menuitem"
    data-item=${item.id}
    style="display:block;inline-size:100%;text-align:start"
    aria-disabled=${item.disabled ? 'true' : 'false'}
    @click=${item.disabled ? undefined : item.action}
  >
    ${item.label}
  </button>`;

/** Returns the card a move to a column goes before, by `insertPosition`. */
function getTopCard(host: KanbanHost, columnId: string): string | null {
  if (host.keyboard?.moveMenu?.insertPosition !== 'top') return null;
  const first = host.viewCards.find(
    (card) => getColumnId(host, card) === columnId,
  );
  return first?.id ?? null;
}

/** Returns the items of the menu of a card: the columns, then the places. */
function getMenuItems(host: KanbanHost, cardId: string): KanbanMenuItem[] {
  const place = getCardPlace(host, cardId)!;
  const text = getBoardText(host);
  const current = getColumnId(host, place.card);
  const move = (columnId: string): void => {
    closeMenu(host);
    const beforeId = getTopCard(host, columnId);
    const target = { columnId, laneId: undefined, beforeId };
    applyCardMove(host, [cardId], target, 'menu');
    void focusCard(host, cardId);
  };
  const placeAt = (id: string, label: string, index: number) => ({
    id,
    label,
    action: () => {
      closeMenu(host, cardId);
      applyCardPlace(host, cardId, index, 'menu');
    },
  });
  const options = host.keyboard?.moveMenu;
  return [
    ...getLeafColumns(host)
      .filter(
        (column) => options?.includeCurrent !== false || column.id !== current,
      )
      .map((column) => ({
        id: `column:${column.id}`,
        label: column.title,
        disabled: column.id === current,
        action: () => move(column.id),
      })),
    placeAt('top', text('kanbanMoveToTop'), 0),
    placeAt('up', text('kanbanMoveUp'), place.at - 1),
    placeAt('down', text('kanbanMoveDown'), place.at + 1),
    placeAt('bottom', text('kanbanMoveToBottom'), place.stack.length - 1),
    {
      id: 'position',
      label: text('kanbanMoveToPosition'),
      action: () => openPositionDialog(host, cardId),
    },
  ];
}

/** Opens the menu that moves a card to a column or a position. */
export function openMoveMenu(host: KanbanHost, cardId: string): void {
  const place = getCardPlace(host, cardId);
  if (!place) return;
  const text = getBoardText(host);
  const all = getMenuItems(host, cardId);
  const items = host.keyboard?.moveMenu?.items?.(place.card, all) ?? all;
  openDialog(
    host,
    cardId,
    text('kanbanMoveTo'),
    html`<div role="menu" aria-label=${text('kanbanMoveTo')}>
      ${items.map(renderItem)}
    </div>`,
  );
  setExpanded(host, cardId, true);
  host.emit('move-menu-open', { cardId });
}
