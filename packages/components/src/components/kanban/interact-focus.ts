import type { KanbanHost } from './kanban-host.js';
import { createBoardModel } from './board-model.js';
import { getBoardUi } from './board-state.js';
import { getCardOffset } from './board-window.js';

/** Returns the mounted element of a card. */
export function getCardElement(
  host: KanbanHost,
  id: string,
): HTMLElement | undefined {
  const cards = host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-cards > [data-card-id]',
  );
  return Array.from(cards).find((card) => card.dataset['cardId'] === id);
}

/** Returns the mounted element of a column, the first when lanes repeat it. */
export function getColumnElement(
  host: KanbanHost,
  id: string,
): HTMLElement | undefined {
  const columns =
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column');
  return Array.from(columns).find(
    (column) => column.dataset['columnId'] === id,
  );
}

/** Scrolls a long cell so that the card with `id` gets mounted. */
export function syncCardScroll(host: KanbanHost, id: string): void {
  if (getCardElement(host, id)) return;
  for (const [key, cards] of createBoardModel(host).cells) {
    const index = cards.findIndex((card) => card.id === id);
    if (index < 0) continue;
    const top = Math.max(
      0,
      getCardOffset(getBoardUi(host), cards, index) - 120,
    );
    getBoardUi(host).scroll.set(key, top);
    const cell = Array.from(
      host.renderRoot.querySelectorAll<HTMLElement>('[data-cell]'),
    ).find((item) => item.dataset['cell'] === key);
    if (cell) cell.scrollTop = top;
    host.requestUpdate();
    return;
  }
}

/** Gives a card the tab stop and focus once it is drawn. */
export async function focusCard(host: KanbanHost, id: string): Promise<void> {
  getBoardUi(host).activeId = id;
  syncCardScroll(host, id);
  host.requestUpdate();
  await host.updateComplete;
  const card = getCardElement(host, id);
  card?.focus({ preventScroll: true });
  card?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}

/** Keeps one card in the tab order, so Tab reaches the cards. */
export function syncTabStop(host: KanbanHost): void {
  const cards = host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-cards > [data-card-id][tabindex]',
  );
  if (host.keyboard?.navigation === false) return;
  if (!cards.length || Array.from(cards).some((card) => card.tabIndex === 0))
    return;
  cards[0]!.tabIndex = 0;
  getBoardUi(host).activeId = cards[0]!.dataset['cardId'];
}
