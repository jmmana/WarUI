import type { KanbanCommandId } from './keyboard-types.js';

/**
 * The keys of each command; `Mod` is Cmd on macOS and Ctrl elsewhere. Those of
 * `card.moveMenu` work once `keyboard.moveMenu.button` is on.
 */
export const KANBAN_DEFAULT_KEYS: Readonly<
  Record<KanbanCommandId, readonly string[]>
> = {
  'card.open': ['Enter'],
  'card.edit': ['F2'],
  'card.delete': ['Delete', 'Backspace'],
  'card.enter': [],
  'card.lift': ['Space'],
  'card.select': ['Mod+Space'],
  'card.selectRange': ['Shift+Space'],
  'card.selectColumn': ['Mod+a'],
  'card.moveToTop': [],
  'card.moveToBottom': [],
  'card.moveUp': [],
  'card.moveDown': [],
  'card.move': [],
  'card.positionDialog': [],
  'focus.column': [],
  'move.start': [],
  'move.cancel': [],
  'card.moveMenu': ['Shift+F10', 'ContextMenu'],
  'selection.clear': ['Escape'],
  'selection.up': ['Shift+ArrowUp'],
  'selection.down': ['Shift+ArrowDown'],
  'focus.card': [],
  'focus.up': ['ArrowUp'],
  'focus.down': ['ArrowDown'],
  'focus.left': ['ArrowLeft'],
  'focus.right': ['ArrowRight'],
  'focus.first': ['Home'],
  'focus.last': ['End'],
  'focus.pageUp': ['PageUp'],
  'focus.pageDown': ['PageDown'],
  'focus.boardStart': ['Mod+Home'],
  'focus.boardEnd': ['Mod+End'],
  'focus.laneUp': ['Mod+ArrowUp'],
  'focus.laneDown': ['Mod+ArrowDown'],
  'history.undo': ['Mod+z'],
  'history.redo': ['Mod+y', 'Mod+Shift+z'],
};
