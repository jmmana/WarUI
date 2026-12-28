import type { PropertyDeclarations } from 'lit';
import { KanbanDataElement } from './kanban-data-element.js';
import type { KanbanDrop, KanbanKeyboardOptions } from './kanban-types.js';

/**
 * How the board answers the keyboard.
 * @cssprop --war-kanban-focus-ring-color - Focus ring of cards and columns.
 * @cssprop --war-kanban-focus-ring-width - Width of the focus ring (2px).
 * @fires {CustomEvent} war-focus-restored - The focused card went away; detail `{ oldId, newId, reason }`.
 * @fires {CustomEvent} war-move-blocked - A target refused the cards; detail `{ cardIds, toColumnId, toLaneId, code, message }`.
 * @fires {CustomEvent} war-move-timeout - A change got no answer in `moveTimeout`; detail `{ change }`.
 */
export class KanbanKeyboardElement extends KanbanDataElement {
  static override properties: PropertyDeclarations = {
    keyboard: { attribute: false },
    canDrop: { attribute: false },
    moveTimeout: { type: Number, attribute: 'move-timeout' },
  };

  /** Navigation options; every one has the behaviour of earlier versions as default. */
  declare keyboard: KanbanKeyboardOptions | undefined;
  /** Milliseconds a change may wait for its answer before it is undone. */
  declare moveTimeout: number | undefined;

  /** Asked for each target of a move; `false` or a reason refuses it. */
  declare canDrop: ((drop: KanbanDrop) => boolean | string) | undefined;

  /** Says a message to screen readers, politely. */
  announce(message: string): void {
    this.handleCall('interact', 'handleAnnounce', message);
  }
}
