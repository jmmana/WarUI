import { getAxisKey } from './board-axis.js';
import type { KanbanHost } from './kanban-host.js';
import { createBoardModel, getCardLane, getCellKey } from './board-model.js';
import { getBoardUi } from './board-state.js';
import { openCard, setSearch } from './interact-actions.js';
import { applyHistoryStep } from './interact-commit.js';
import { applyCardDelete, closeEditor, openEditor } from './interact-edit.js';
import { getColumnElement, focusCard } from './interact-focus.js';
import { handleLiftEnd, handleLift, handleLiftStep } from './interact-lift.js';
import { getColumnId, applyColumnMove } from './interact-move.js';
import {
  getActionIds,
  getColumnCardIds,
  setSelection,
  toggleSelection,
} from './interact-selection.js';
import { getSession } from './interact-session.js';
import { canChange } from './data-access.js';

/** Returns -1, 1 or 0 for the horizontal arrow keys, following the text direction. */
function getInlineStep(host: KanbanHost, key: string): number {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  return (key === 'ArrowRight') === (host.direction === 'ltr') ? 1 : -1;
}

/** Handles the keys of a keyboard move; every key is kept while cards are lifted. */
function handleLiftedKey(host: KanbanHost, event: KeyboardEvent): void {
  const key = getAxisKey(host, event.key);
  if (key === 'Tab') return handleLiftEnd(host, false);
  event.preventDefault();
  if (key === 'Escape') handleLiftEnd(host, false);
  else if (key === ' ' || key === 'Enter') handleLiftEnd(host, true);
  else if (key === 'ArrowUp') handleLiftStep(host, 0, -1);
  else if (key === 'ArrowDown') handleLiftStep(host, 0, 1);
  else handleLiftStep(host, getInlineStep(host, key), 0);
}

/** Moves focus from a card to a neighbour in its column or in the next column. */
function handleArrowFocus(
  host: KanbanHost,
  cardId: string,
  key: string,
): boolean {
  const card = host.viewCards.find((item) => item.id === cardId)!;
  const model = createBoardModel(host);
  const laneId = getCardLane(host, card);
  const cell =
    model.cells.get(getCellKey(getColumnId(host, card), laneId)) ?? [];
  const at = cell.findIndex((item) => item.id === cardId);
  const step = getInlineStep(host, key);
  let next =
    key === 'ArrowUp'
      ? cell[at - 1]
      : key === 'ArrowDown'
        ? cell[at + 1]
        : key === 'Home'
          ? cell[0]
          : key === 'End'
            ? cell.at(-1)
            : undefined;
  if (step) {
    const from = model.columns.findIndex(
      (column) => column.id === getColumnId(host, card),
    );
    for (
      let column = from + step;
      model.columns[column] && !next;
      column += step
    ) {
      const other =
        model.cells.get(getCellKey(model.columns[column]!.id, laneId)) ?? [];
      if (!host.collapsedColumnIds?.includes(model.columns[column]!.id))
        next = other[Math.min(at, other.length - 1)];
    }
  }
  if (next) void focusCard(host, next.id);
  return step !== 0 || ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key);
}

/** Handles the keys of a focused card. */
function handleCardKey(
  host: KanbanHost,
  event: KeyboardEvent,
  cardId: string,
): void {
  const { key } = event;
  const arrow = getAxisKey(host, key);
  const modified = event.ctrlKey || event.metaKey;
  if (key === ' ') {
    if (
      host.reorderable &&
      canChange(host, 'move') &&
      !modified &&
      !event.shiftKey
    )
      handleLift(host, cardId);
    else toggleSelection(host, cardId, event.shiftKey);
  } else if (key === 'Enter') openCard(host, cardId);
  else if (key === 'F2') void openEditor(host, { kind: 'card', id: cardId });
  else if ((key === 'Delete' || key === 'Backspace') && host.editable)
    applyCardDelete(host, getActionIds(host, cardId));
  else if (key === 'Escape' && host.selectedIds?.length) setSelection(host, []);
  else if (
    modified &&
    key.toLowerCase() === 'a' &&
    host.selectionMode === 'multiple'
  )
    setSelection(host, getColumnCardIds(host, cardId));
  else if (modified || !handleArrowFocus(host, cardId, arrow)) return;
  event.preventDefault();
}

/** Handles Enter and Escape in the inline editor and Escape in the search box. */
function handleFieldKey(
  host: KanbanHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
): void {
  if (input.matches('[data-search]') && event.key === 'Escape' && input.value) {
    input.value = '';
    setSearch(host, '');
    return;
  }
  if (!input.matches('[data-editor]') || event.isComposing) return;
  if (event.key !== 'Enter' && event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  closeEditor(host, input, event.key === 'Enter', true);
}

/** Undoes or redoes with Ctrl or Cmd and Z or Y; true when the key was one of them. */
function handleHistoryKey(host: KanbanHost, event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase();
  if (!(event.ctrlKey || event.metaKey) || (key !== 'z' && key !== 'y'))
    return false;
  const action = key === 'y' || event.shiftKey ? 'redo' : 'undo';
  if (applyHistoryStep(host, action)) {
    event.preventDefault();
    const id = getBoardUi(host).activeId;
    if (id && host.viewCards.some((card) => card.id === id))
      void focusCard(host, id);
  }
  return true;
}

/** Routes a key to the editor, the lifted cards, the column handle, a card or a column. */
export function handleKeydown(host: KanbanHost, event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  if (target.matches('input:not([type="checkbox"]), textarea, select'))
    return handleFieldKey(host, event, target as HTMLInputElement);
  if (getSession(host).lifted) return handleLiftedKey(host, event);
  if (handleHistoryKey(host, event)) return;
  const column =
    target.closest<HTMLElement>('.war-kanban-column')?.dataset['columnId'];
  if (target.matches('[data-handle]') && column !== undefined) {
    const step = getInlineStep(host, getAxisKey(host, event.key));
    if (!step) return;
    event.preventDefault();
    const at = host.columns.findIndex((item) => item.id === column);
    if (applyColumnMove(host, column, at + step))
      void host.updateComplete.then(() =>
        getColumnElement(host, column)
          ?.querySelector<HTMLElement>('[data-handle]')
          ?.focus(),
      );
    return;
  }
  const cardId = target.dataset['cardId'];
  if (cardId !== undefined) return handleCardKey(host, event, cardId);
  if (
    target.matches('.war-kanban-column') &&
    getAxisKey(host, event.key) === 'ArrowDown'
  ) {
    const first =
      target.querySelector<HTMLElement>('[data-card-id]')?.dataset['cardId'];
    if (first === undefined) return;
    event.preventDefault();
    void focusCard(host, first);
  }
}
