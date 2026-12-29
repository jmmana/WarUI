import { html, render, type TemplateResult } from 'lit';
import type { KanbanHost } from './kanban-host.js';
import { getLeafColumns } from './board-groups.js';
import { applyCardMove, getColumnId } from './interact-move.js';
import { focusCard } from './interact-focus.js';
import { applyCardPlace, getCardPlace } from './interact-position.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanMenuItem } from './kanban-types.js';
import { setExpanded } from './interact-menu-button.js';

const menus = new WeakMap<KanbanHost, { box: HTMLElement; cardId: string }>();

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
  // A card that is gone leaves focus to the first one left.
  const id = getCardPlace(host, cardId) ? cardId : host.viewCards[0]?.id;
  if (id !== undefined) void focusCard(host, id);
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
function openDialog(
  host: KanbanHost,
  cardId: string,
  label: string,
  body: TemplateResult,
): void {
  closeMenu(host);
  const box = document.createElement('div');
  menus.set(host, { box, cardId });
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
    .querySelector<HTMLElement>('input, button:not([aria-disabled="true"])')
    ?.focus();
}

/** Moves the card to the position typed, or says why the number is wrong. */
function handlePositionSubmit(
  host: KanbanHost,
  cardId: string,
  total: number,
  event: Event,
): void {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const input = form.querySelector('input')!;
  const value = Number(input.value);
  if (!Number.isInteger(value) || value < 1 || value > total) {
    input.setAttribute('aria-invalid', 'true');
    form.querySelector('[role="alert"]')!.textContent = getBoardText(host)(
      'kanbanPositionError',
      { total },
    );
    return input.focus();
  }
  closeMenu(host, cardId);
  applyCardPlace(host, cardId, value - 1, 'menu');
}

/** Asks for a position of the column and moves the card there. */
function openPositionDialog(host: KanbanHost, cardId: string): void {
  const place = getCardPlace(host, cardId);
  if (!place) return;
  const text = getBoardText(host);
  const total = place.stack.length;
  openDialog(
    host,
    cardId,
    text('kanbanMoveToPosition'),
    html`<form
      novalidate
      @submit=${(event: Event) =>
        handlePositionSubmit(host, cardId, total, event)}
    >
      <label
        >${text('kanbanPosition')}
        <input
          type="number"
          min="1"
          max=${total}
          value=${place.at + 1}
          aria-describedby="war-kanban-position-error"
      /></label>
      <p id="war-kanban-position-error" role="alert"></p>
      <button type="submit">${text('kanbanMove')}</button>
      <button type="button" @click=${() => closeMenu(host, cardId)}>
        ${text('kanbanCancel')}
      </button>
    </form>`,
  );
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
