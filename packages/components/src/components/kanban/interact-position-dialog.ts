import { html } from 'lit';
import type { KanbanHost } from './kanban-host.js';
import { getLeafColumns } from './board-groups.js';
import { getColumnId } from './interact-move.js';
import { closeMenu, openDialog } from './interact-menu.js';
import {
  applyCardPlace,
  getCardPlace,
  getPlaceCount,
} from './interact-position.js';
import { getBoardText } from './kanban-text.js';

/** Moves the card to the place typed, or says why the number is wrong. */
function handlePositionSubmit(
  host: KanbanHost,
  cardId: string,
  event: Event,
): void {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const input = form.querySelector('input')!;
  const columnId = form.querySelector('select')!.value;
  const place = getCardPlace(host, cardId);
  if (!place) return closeMenu(host, cardId);
  const total = getPlaceCount(host, place, columnId);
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
  applyCardPlace(host, cardId, value - 1, 'menu', columnId);
}

/** Asks for a column and a position, counted from 1, and moves the card there. */
export function openPositionDialog(host: KanbanHost, cardId: string): void {
  const place = getCardPlace(host, cardId);
  if (!place) return;
  const text = getBoardText(host);
  const current = getColumnId(host, place.card);
  openDialog(
    host,
    cardId,
    text('kanbanMoveToPosition'),
    html`<form
      novalidate
      @submit=${(event: Event) => handlePositionSubmit(host, cardId, event)}
    >
      <label
        >${text('kanbanColumn')}
        <select>
          ${getLeafColumns(host).map(
            (column) =>
              html`<option
                value=${column.id}
                ?selected=${column.id === current}
              >
                ${column.title}
              </option>`,
          )}
        </select></label
      >
      <label
        >${text('kanbanPosition')}
        <input
          type="number"
          min="1"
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
