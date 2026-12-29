import type { WarFeatureController } from '../../../base/features.js';
import { LiveRegionController } from '../../../controllers/live-region.js';
import { getKanbanHost, type KanbanHost } from '../kanban-host.js';
import type { WarKanban } from '../war-kanban.js';
import {
  handleClick,
  handleFocusOut,
  handleInput,
} from '../interact-actions.js';
import { applyHistoryStep } from '../interact-commit.js';
import { focusCard, getCardElement, syncTabStop } from '../interact-focus.js';
import { syncColumnStops } from '../interact-column-stops.js';
import { applyCommand } from '../interact-commands.js';
import { getKeymap } from '../interact-keymap.js';
import { closeMenu, syncMenu } from '../interact-menu.js';
import { setColumnCollapsed } from '../column-actions.js';
import { getColumnId } from '../interact-move.js';
import { syncMenuButtons } from '../interact-menu-button.js';
import { getBoardUi } from '../board-state.js';
import type { KanbanCardPlacement, KanbanCommandId } from '../kanban-types.js';
import { handleKeydown } from '../interact-keyboard.js';
import {
  applyFocusReturn,
  getCardMemory,
  getFocusMemory,
  handleFocusRestore,
  type FocusMemory,
} from '../interact-restore.js';
import { handleCardFocus } from '../interact-navigation.js';
import { handleLiftEnd } from '../interact-lift.js';
import { createDragListeners } from '../interact-pointer.js';
import { createSession, setAnnouncement } from '../interact-session.js';

/** Says a message of the board's own `announce`. */
export function handleAnnounce(element: WarKanban, message: string): void {
  setAnnouncement(getKanbanHost(element), message);
}

/** Runs a command for a board's `executeCommand` and `focusCard`. */
export async function handleCommand(
  element: WarKanban,
  commandId: KanbanCommandId,
  cardId?: string,
  place?: KanbanCardPlacement,
): Promise<boolean> {
  const host = getKanbanHost(element);
  await host.updateComplete;
  const id = cardId ?? getBoardUi(host).activeId ?? '';
  const isKnown = host.viewCards.some((card) => card.id === id);
  if (cardId !== undefined && !isKnown)
    throw Object.assign(new Error(`WarKanban: no card "${cardId}"`), {
      name: 'KanbanCommandError',
      code: 'CARD_NOT_FOUND',
      cardId,
    });
  if (commandId === 'focus.card') await handleFocusTarget(host, id);
  const isDone = applyCommand(host, commandId, id, 'api', place);
  if (commandId !== 'focus.card') return isDone;
  await host.updateComplete;
  const card = getCardElement(host, id);
  // A board without keyboard controls has no tab stops yet.
  if (card && !card.hasAttribute('tabindex')) card.tabIndex = -1;
  card?.focus({ preventScroll: place?.preventScroll ?? false });
  return Boolean(card);
}

/** Ends a move and opens the column of a card that is about to take focus. */
async function handleFocusTarget(
  host: KanbanHost,
  cardId: string,
): Promise<void> {
  handleLiftEnd(host, false, false);
  const card = host.viewCards.find((item) => item.id === cardId);
  if (!card) return;
  const columnId = getColumnId(host, card);
  if (!host.collapsedColumnIds?.includes(columnId)) return;
  setColumnCollapsed(host, columnId, false);
  await host.updateComplete;
}

/** Undoes or redoes one change of a board, for its `undo` and `redo` methods. */
export function handleHistoryStep(
  element: WarKanban,
  action: 'undo' | 'redo',
): boolean {
  return applyHistoryStep(element as unknown as KanbanHost, action);
}

/** Keeps one card as the tab stop: the one that has focus. */
function handleFocusIn(host: KanbanHost, event: Event): void {
  const target = event.target as HTMLElement;
  const id = target.dataset?.['cardId'];
  if (id === undefined) return;
  handleCardFocus(host, id);
  (host as { activeItem?: string }).activeItem = id;
  if (host.keyboard?.navigation === false) return;
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-card-id][tabindex="0"]',
  ))
    card.tabIndex = -1;
  target.tabIndex = 0;
}

/** Creates the listeners of the board's controls, keyboard and drag. */
export function createController(host: KanbanHost): WarFeatureController {
  createSession(
    host,
    new LiveRegionController(host, { debounce: 60 }),
    new LiveRegionController(host, { politeness: 'assertive', debounce: 60 }),
  );
  const listeners: [string, (event: Event) => void][] = [
    ['click', (event) => handleClick(host, event as MouseEvent)],
    ['keydown', (event) => handleKeydown(host, event as KeyboardEvent)],
    ['input', (event) => handleInput(host, event)],
    ['change', (event) => handleInput(host, event)],
    ['focusout', (event) => handleFocusOut(host, event as FocusEvent)],
    ['focusin', (event) => handleFocusIn(host, event)],
  ];
  let unlisten: (() => void) | undefined;
  let memory: FocusMemory | undefined;
  return {
    willUpdate() {
      memory = getFocusMemory(host);
    },
    hostConnected() {
      for (const [type, listener] of listeners)
        host.renderRoot.addEventListener(type, listener);
      unlisten = createDragListeners(host);
    },
    hostDisconnected() {
      handleLiftEnd(host, false);
      closeMenu(host);
      for (const [type, listener] of listeners)
        host.renderRoot.removeEventListener(type, listener);
      unlisten?.();
    },
    updated() {
      getKeymap(host);
      handleFocusRestore(host, memory);
      memory = undefined;
      syncTabStop(host);
      syncColumnStops(host);
      syncMenu(host);
      syncMenuButtons(host);
    },
  };
}

/** Runs the app's own overlay and gives the board its focus back afterwards. */
export async function handleOverlay<T>(
  element: WarKanban,
  open: () => T | Promise<T>,
): Promise<T> {
  const host = getKanbanHost(element);
  const card = getCardElement(host, element.activeItem ?? '');
  const memory = card && getCardMemory(card);
  const before = new Set(host.viewCards.map((item) => item.id));
  try {
    return await open();
  } finally {
    await host.updateComplete;
    // A card made meanwhile, such as a copy, takes the focus.
    const added = host.viewCards.find((item) => !before.has(item.id));
    if (added && host.keyboard?.restoreFocusOnClose !== false)
      await focusCard(host, added.id);
    else await applyFocusReturn(host, memory);
  }
}
