import { openMoveMenu } from './interact-menu.js';
import { isApplePlatform } from '../../controllers/platform.js';
import { handleHandleFocusOut } from './interact-header.js';
import { handleInteriorFocusOut } from './interact-interior.js';
import type { KanbanHost } from './kanban-host.js';
import { setColumnCollapsed } from './column-actions.js';
import { createBoardModel } from './board-model.js';
import { getBoardUi } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import {
  applyCardDelete,
  applyColumnDelete,
  closeEditor,
  openEditor,
} from './interact-edit.js';
import { focusCard } from './interact-focus.js';
import { applyCardMove } from './interact-move.js';
import { getSession, setAnnouncement } from './interact-session.js';
import { handleLiftEnd } from './interact-lift.js';
import { setSelection, toggleSelection } from './interact-selection.js';

interface Origin {
  readonly button: HTMLElement;
  readonly cardId: string;
  readonly columnId: string;
  readonly laneId: string | undefined;
}

/** Announces how many cards the search and filters now show. */
function emitMatchCount(host: KanbanHost): void {
  const model = createBoardModel(host);
  const sum = (counts: ReadonlyMap<string, number>): number =>
    [...counts.values()].reduce((a, b) => a + b, 0);
  setAnnouncement(
    host,
    getBoardText(host)('kanbanMatches', {
      shown: sum(model.shown),
      total: sum(model.totals),
    }),
  );
}

/** Sets the search text and tells the app. */
export function setSearch(host: KanbanHost, searchText: string): void {
  host.searchText = searchText;
  host.emit('search-change', { searchText });
  emitMatchCount(host);
}

/** Switches a label filter, or clears every filter when no label is given. */
function toggleLabel(host: KanbanHost, label: string | undefined): void {
  const { labels } = getBoardUi(host);
  if (label === undefined) {
    labels.clear();
    setSearch(host, '');
  } else {
    if (!labels.delete(label)) labels.add(label);
    emitMatchCount(host);
  }
  host.requestUpdate();
}

const actions: Record<string, (host: KanbanHost, origin: Origin) => void> = {
  'add-card': (host, { columnId, laneId }) =>
    void openEditor(host, { kind: 'new-card', id: columnId, laneId }),
  'add-column': (host) => void openEditor(host, { kind: 'new-column', id: '' }),
  'edit-card': (host, { cardId }) =>
    void openEditor(host, { kind: 'card', id: cardId }),
  'edit-column': (host, { columnId }) =>
    void openEditor(host, { kind: 'column', id: columnId }),
  'delete-card': (host, { cardId }) => applyCardDelete(host, [cardId]),
  'delete-column': (host, { columnId }) => applyColumnDelete(host, columnId),
  'delete-selected': (host) => applyCardDelete(host, host.selectedIds ?? []),
  'clear-selection': (host) => setSelection(host, []),
  'toggle-column': (host, { columnId }) =>
    setColumnCollapsed(
      host,
      columnId,
      !host.collapsedColumnIds?.includes(columnId),
    ),
  'toggle-label': (host, { button }) =>
    toggleLabel(host, button.dataset['label']),
  'clear-filters': (host) => toggleLabel(host, undefined),
  'move-menu': (host, { cardId }) => openMoveMenu(host, cardId),
};

/** Runs a button of the board, or opens or selects the clicked card. */
export function handleClick(host: KanbanHost, event: MouseEvent): void {
  const target = event.target as HTMLElement;
  const card = target.closest<HTMLElement>('.war-kanban-card');
  const button = target.closest<HTMLElement>('[data-action]');
  const cardId = card?.dataset['cardId'] ?? '';
  if (button?.dataset['action'] === 'select-card')
    return toggleSelection(host, cardId, event.shiftKey);
  if (button) {
    const column = button.closest<HTMLElement>(
      '.war-kanban-column, .war-kanban-group',
    );
    const cell = column?.querySelector<HTMLElement>('[data-cell]');
    actions[button.dataset['action']!]?.(host, {
      button,
      cardId,
      columnId: column?.dataset['columnId'] ?? '',
      laneId: cell?.dataset['lane'],
    });
    return;
  }
  if (!card || target.closest('input, button, a, select, textarea')) return;
  handleCardClick(host, cardId, event);
}

/** Selects the clicked card, or opens it, following the toggle modifier. */
function handleCardClick(
  host: KanbanHost,
  cardId: string,
  event: MouseEvent,
): void {
  const modifier = host.toggleModifier ?? 'auto';
  const isApple = isApplePlatform(navigator.platform || navigator.userAgent);
  // Ctrl+click on macOS asks for the context menu.
  if (isApple && event.ctrlKey && modifier === 'auto') return;
  const isToggle =
    modifier === 'auto'
      ? event.metaKey || (!isApple && event.ctrlKey)
      : modifier !== 'none' && event[`${modifier}Key`];
  if (isToggle || event.shiftKey)
    return toggleSelection(host, cardId, event.shiftKey);
  if (host.selectionMode === 'multiple') {
    if (modifier === 'none') return toggleSelection(host, cardId);
    getSession(host).anchorId = cardId;
    setSelection(host, [cardId]);
  }
  getBoardUi(host).activeId = cardId;
  openCard(host, cardId);
}

/** Tells the app that a card was opened. */
export function openCard(host: KanbanHost, cardId: string): void {
  const card = host.viewCards.find((item) => item.id === cardId);
  if (card) host.emit('card-open', { card });
}

/** Handles typing in the search box and the choice of the move-to list. */
export function handleInput(host: KanbanHost, event: Event): void {
  const target = event.target as HTMLInputElement;
  if (event.type === 'input' && target.matches('[data-search]'))
    setSearch(host, target.value);
  if (
    event.type !== 'change' ||
    !target.matches('[data-move-to]') ||
    !target.value
  )
    return;
  const ids = host.selectedIds ?? [];
  if (
    applyCardMove(host, ids, {
      columnId: target.value,
      laneId: undefined,
      beforeId: null,
    }) &&
    ids[0]
  )
    void focusCard(host, ids[0]);
  target.value = '';
}

/** Saves the open editor when focus leaves it. */
export function handleFocusOut(host: KanbanHost, event: FocusEvent): void {
  const target = event.target as HTMLInputElement;
  handleInteriorFocusOut(event);
  handleHandleFocusOut(host, event);
  const session = getSession(host);
  if (target.isConnected && session.lifted && !session.isCommitting)
    // Leaving the board cancels a keyboard move.
    queueMicrotask(() => {
      if (!(host.renderRoot as ShadowRoot).activeElement)
        handleLiftEnd(host, false, false);
    });
  if (target.matches('[data-editor]') && target.isConnected)
    closeEditor(host, target, true);
}
