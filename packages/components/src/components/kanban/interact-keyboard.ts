import { getAxisKey } from './board-axis.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardUi } from './board-state.js';
import { setSearch } from './interact-actions.js';
import { applyCommand } from './interact-commands.js';
import { closeEditor } from './interact-edit.js';
import {
  handleColumnKey,
  handleColumnShift,
  handleHandleKey,
} from './interact-header.js';
import { handleInteriorKey } from './interact-interior.js';
import { getEventBinding, getKeymap } from './interact-keymap.js';
import { handleLiftEnd, handleLiftStep } from './interact-lift.js';
import { getSession } from './interact-session.js';
import { handleTypeahead } from './interact-typeahead.js';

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

/** Runs the command of the app that has this key; false when none has. */
function applyCustomCommand(
  host: KanbanHost,
  binding: string,
  cardId: string,
): boolean {
  const command = host.keyboard?.commands?.find((item) =>
    [item.keys].flat().includes(binding),
  );
  command?.run(cardId);
  return command !== undefined;
}

/** Runs the command bound to a key of a focused card, or jumps by typing. */
function handleCardKey(
  host: KanbanHost,
  event: KeyboardEvent,
  cardId: string,
): void {
  const key = getAxisKey(host, event.key);
  const command = getKeymap(host).commands.get(getEventBinding(event, key));
  const isDone = command
    ? applyCommand(host, command, cardId, 'keyboard')
    : applyCustomCommand(host, getEventBinding(event, key), cardId) ||
      handleTypeahead(host, event, cardId);
  if (isDone) event.preventDefault();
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

/** Undoes or redoes from anywhere on the board; true when the key was bound to it. */
function handleHistoryKey(host: KanbanHost, event: KeyboardEvent): boolean {
  const binding = getEventBinding(event, event.key);
  const command = getKeymap(host).commands.get(binding);
  if (command !== 'history.undo' && command !== 'history.redo') return false;
  const id = getBoardUi(host).activeId ?? '';
  if (applyCommand(host, command, id, 'keyboard')) event.preventDefault();
  return true;
}

/** Routes a key to the editor, the lifted cards, the column handle, a card or a column. */
export function handleKeydown(host: KanbanHost, event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  if (handleInteriorKey(event)) return;
  if (target.matches('input:not([type="checkbox"]), textarea, select'))
    return handleFieldKey(host, event, target as HTMLInputElement);
  if (getSession(host).lifted) return handleLiftedKey(host, event);
  if (handleHistoryKey(host, event)) return;
  const column =
    target.closest<HTMLElement>('.war-kanban-column')?.dataset['columnId'];
  const step = getInlineStep(host, getAxisKey(host, event.key));
  const isColumnChord = event.ctrlKey && event.shiftKey && step !== 0;
  if (
    isColumnChord &&
    column !== undefined &&
    host.reorderable &&
    target.matches('.war-kanban-column, [data-handle]')
  ) {
    event.preventDefault();
    return handleColumnShift(host, column, step);
  }
  if (target.matches('[data-handle]') && column !== undefined)
    return handleHandleKey(host, event, column, step);
  const cardId = target.dataset['cardId'];
  if (cardId !== undefined) return handleCardKey(host, event, cardId);
  if (
    column !== undefined &&
    target.matches('.war-kanban-column, .war-kanban-none')
  )
    handleColumnKey(host, event, column, step);
}
