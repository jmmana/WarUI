import { canMoveCards } from './interact-position.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardText } from './kanban-text.js';

const BUTTON = '[data-action="move-menu"]';

/** Returns a new button that opens the move menu of a card. */
function createButton(host: KanbanHost): HTMLButtonElement {
  const button = host.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = 'war-kanban-icon';
  button.tabIndex = -1;
  button.dataset['action'] = 'move-menu';
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  button.textContent = '\u22ef';
  return button;
}

/** Keeps the menu button of each card as `keyboard.moveMenu.button` asks. */
export function syncMenuButtons(host: KanbanHost): void {
  const isShown = Boolean(
    host.keyboard?.moveMenu?.button && canMoveCards(host),
  );
  const text = getBoardText(host);
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-cards > [data-card-id]',
  )) {
    let button = card.querySelector<HTMLElement>(`:scope > ${BUTTON}`);
    if (!isShown) {
      button?.remove();
      continue;
    }
    if (!button) card.append((button = createButton(host)));
    const title = host.viewCards.find(
      (item) => item.id === card.dataset['cardId'],
    )?.title;
    button.setAttribute(
      'aria-label',
      text('kanbanMoveMenu', { title: title ?? '' }),
    );
  }
}

/** Marks the menu button of a card as open or closed. */
export function setExpanded(
  host: KanbanHost,
  cardId: string,
  isOpen: boolean,
): void {
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-cards > [data-card-id]',
  ))
    if (card.dataset['cardId'] === cardId)
      card
        .querySelector(BUTTON)
        ?.setAttribute('aria-expanded', String(isOpen));
}
