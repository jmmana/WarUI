import { KANBAN_DEFAULT_KEYS } from './keymap-defaults.js';
import type { KanbanCommandId } from './keyboard-types.js';
import type { WarKanban } from './war-kanban.js';

/** One pointer action and the way to do it with the keyboard. */
export interface KanbanParityRow {
  readonly pointer: string;
  readonly keyboard: string;
}

/** Each pointer action with its command, or with the keys that do it. */
const PARITY: readonly (readonly [string, string])[] = [
  ['Click a card', 'card.open'],
  ['Double-click a title', 'card.edit'],
  ['Drag a card', 'card.lift'],
  ['Ctrl+click to select', 'card.select'],
  ['Shift+click a range', 'card.selectRange'],
  ['Card menu', 'card.moveMenu'],
  ['Delete button', 'card.delete'],
  ['Drag a column', 'Arrows on the column handle'],
  ['Add card', 'Enter on the add button'],
  ['Collapse a column', 'Enter on the collapse button'],
  ['Resize a column', 'Arrows on the resize handle'],
];

/** Every pointer action of a board with its keys, yours included. */
export function getKanbanParity(board: WarKanban): KanbanParityRow[] {
  const { moveMenu, keymap } = board.keyboard ?? {};
  // A board without the move menu has neither the pointer action nor its keys.
  const hasMenu = moveMenu?.button || keymap?.['card.moveMenu'];
  const builtIn = PARITY.filter(
    ([, way]) => way !== 'card.moveMenu' || hasMenu,
  ).map(([pointer, way]) => {
    const id = way as KanbanCommandId;
    const keys =
      board.keyboard?.keymap?.[id] ?? KANBAN_DEFAULT_KEYS[id] ?? undefined;
    const text = keys === undefined ? way : [keys || []].flat().join(', ');
    return { pointer, keyboard: text };
  });
  const own = (board.keyboard?.commands ?? []).map((command) => ({
    pointer: command.pointer ?? command.label,
    keyboard: [command.keys].flat().join(', '),
  }));
  return [...builtIn, ...own];
}

const POINTER_EVENT = /^(dblclick|click|contextmenu|pointer|mouse|touch|drag)/;

/**
 * Only with `WarKanban.development = true`: from now on, warns (`war-parity-warning`) about pointer
 * listeners added to the board with no command in `keyboard.commands`.
 * Returns the function that ends the audit; does nothing otherwise, as in production.
 */
export function createKanbanParityAudit(board: WarKanban): () => void {
  const { development } = board.constructor as unknown as {
    development: boolean;
  };
  if (!development) return () => undefined;
  const listen = function (
    this: WarKanban,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    HTMLElement.prototype.addEventListener.call(this, type, listener, options);
    queueMicrotask(() => {
      const known = board.keyboard?.commands ?? [];
      if (!POINTER_EVENT.test(type) || known.some((c) => c.pointer === type))
        return;
      const message = `WarKanban: "${type}" has no keyboard command`;
      console.warn(message);
      board.dispatchEvent(
        new CustomEvent('war-parity-warning', {
          detail: { type, message },
          bubbles: true,
          composed: true,
        }),
      );
    });
  };
  Object.assign(board, { addEventListener: listen });
  return () => void Reflect.deleteProperty(board, 'addEventListener');
}
