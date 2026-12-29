import type { KanbanHost } from './kanban-host.js';
import type { KanbanCardPlacement, KanbanCommandId } from './kanban-types.js';
import { openPositionDialog } from './interact-position-dialog.js';
import { canChange } from './data-access.js';
import { getBoardUi } from './board-state.js';
import { openCard } from './interact-actions.js';
import { applyHistoryStep } from './interact-commit.js';
import { applyCardDelete, openEditor } from './interact-edit.js';
import {
  focusCard,
  getCardElement,
  getColumnElement,
} from './interact-focus.js';
import { getSession } from './interact-session.js';
import { handleEnterCard } from './interact-interior.js';
import { handleLift, handleLiftEnd } from './interact-lift.js';
import { openMoveMenu } from './interact-menu.js';
import { handleNavigationKey } from './interact-navigation.js';
import {
  applyCardPlace,
  canMoveCards,
  getCardPlace,
} from './interact-position.js';
import {
  getActionIds,
  getColumnCardIds,
  handleRangeKey,
  setSelection,
  toggleSelection,
} from './interact-selection.js';

type Command = (
  host: KanbanHost,
  cardId: string,
  place?: KanbanCardPlacement,
) => boolean | void;

/** A command that moves focus as the navigation key it stands for would. */
const createNavigation =
  (key: string, isModified = false, step = 0): Command =>
  (host, cardId) => {
    const side = host.direction === 'ltr' ? step : -step;
    return handleNavigationKey(host, cardId, key, side, isModified);
  };

/** A command that moves the card to a place counted from where it stands. */
const createPlacement =
  (getIndex: (at: number, last: number) => number): Command =>
  (host, cardId) => {
    const found = getCardPlace(host, cardId);
    if (!found || !canMoveCards(host)) return false;
    applyCardPlace(host, cardId, getIndex(found.at, found.stack.length - 1));
  };

/** A command that undoes or redoes and keeps focus on the card that had it. */
const createHistoryStep =
  (action: 'undo' | 'redo'): Command =>
  (host) => {
    if (!applyHistoryStep(host, action)) return false;
    const id = getBoardUi(host).activeId;
    if (id && host.viewCards.some((card) => card.id === id))
      void focusCard(host, id);
  };

const commands: Readonly<Record<KanbanCommandId, Command>> = {
  'card.open': openCard,
  'card.edit': (host, id) => void openEditor(host, { kind: 'card', id }),
  'card.delete': (host, id) => {
    if (!host.editable) return false;
    applyCardDelete(host, getActionIds(host, id));
  },
  'card.enter': (host, id) => {
    const card = getCardElement(host, id);
    if (card) handleEnterCard(host, card);
  },
  'card.lift': (host, id) => {
    if (host.reorderable && canChange(host, 'move')) handleLift(host, id);
    else toggleSelection(host, id, false);
  },
  'card.select': (host, id) => toggleSelection(host, id, false),
  'card.selectRange': (host, id) => toggleSelection(host, id, true),
  'card.selectColumn': (host, id) => {
    if (host.selectionMode !== 'multiple') return false;
    setSelection(host, getColumnCardIds(host, id));
  },
  'card.moveToTop': createPlacement(() => 0),
  'card.moveToBottom': createPlacement((_, last) => last),
  'card.moveUp': createPlacement((at) => at - 1),
  'card.moveDown': createPlacement((at) => at + 1),
  'card.moveMenu': (host, id) => {
    if (!canMoveCards(host)) return false;
    openMoveMenu(host, id);
  },
  'card.move': (host, id, place) =>
    applyCardPlace(
      host,
      id,
      place?.index ?? Number.MAX_SAFE_INTEGER,
      undefined,
      place?.columnId,
    ),
  'focus.column': (host, _, place) => {
    const column = getColumnElement(host, place?.columnId ?? '');
    if (!column) return false;
    column.focus();
  },
  'move.start': (host, id) => {
    if (!canMoveCards(host)) return false;
    handleLift(host, id);
    return getSession(host).lifted;
  },
  'move.cancel': (host) => {
    if (!getSession(host).lifted) return false;
    handleLiftEnd(host, false);
  },
  'card.positionDialog': (host, id) => {
    if (!canMoveCards(host)) return false;
    openPositionDialog(host, id);
  },
  'selection.clear': (host) => {
    if (!host.selectedIds?.length) return false;
    setSelection(host, []);
  },
  'selection.up': (host, id) => handleRangeKey(host, id, -1),
  'selection.down': (host, id) => handleRangeKey(host, id, 1),
  'focus.card': (host, id) => void focusCard(host, id),
  'focus.up': createNavigation('ArrowUp'),
  'focus.down': createNavigation('ArrowDown'),
  'focus.left': createNavigation('ArrowLeft', false, -1),
  'focus.right': createNavigation('ArrowRight', false, 1),
  'focus.first': createNavigation('Home'),
  'focus.last': createNavigation('End'),
  'focus.pageUp': createNavigation('PageUp'),
  'focus.pageDown': createNavigation('PageDown'),
  'focus.boardStart': createNavigation('Home', true),
  'focus.boardEnd': createNavigation('End', true),
  'focus.laneUp': createNavigation('ArrowUp', true),
  'focus.laneDown': createNavigation('ArrowDown', true),
  'history.undo': createHistoryStep('undo'),
  'history.redo': createHistoryStep('redo'),
};

/** Runs one command and tells the app; false when it did not apply. */
export function applyCommand(
  host: KanbanHost,
  commandId: KanbanCommandId,
  cardId: string,
  source: 'keyboard' | 'api',
  place?: KanbanCardPlacement,
): boolean {
  if (commands[commandId]?.(host, cardId, place) === false) return false;
  if (!commands[commandId])
    return false;
  host.emit('command', { commandId, cardId, source });
  return true;
}
