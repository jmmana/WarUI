import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import { KanbanDataElement } from './kanban-data-element.js';
import type { WarKanban } from './war-kanban.js';
import type {
  KanbanCardPlacement,
  KanbanCommandId,
  KanbanDrop,
  KanbanKeyboardOptions,
} from './kanban-types.js';

type InteractFeature = typeof import('./features/interact.js');

/**
 * How the board answers the keyboard.
 * @cssprop --war-kanban-focus-ring-color - Focus ring of cards and columns.
 * @cssprop --war-kanban-focus-ring-width - Width of the focus ring (2px).
 * @fires {CustomEvent} war-command - A command ran; detail `{ commandId, cardId, source }`.
 * @fires {CustomEvent} war-move-menu-open - The move menu of a card opened; detail `{ cardId }`.
 * @fires {CustomEvent} war-move-menu-close - The move menu closed; detail `{ cardId }`.
 * @fires {CustomEvent} war-keymap-conflict - `keymap` asked for a taken key; detail `{ binding, commandIds }`.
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

  /** The id of the card that has, or last had, the board's focus. */
  declare readonly activeItem: string | undefined;

  /** Focuses a card, drawing it first if needed; rejects when there is none. */
  focusCard(cardId: string): Promise<void> {
    return this.executeCommand('focus.card', cardId) as Promise<unknown> as Promise<void>;
  }

  /** Runs a command on a card, by default the active one. */
  executeCommand(
    commandId: KanbanCommandId,
    cardId?: string,
    place?: KanbanCardPlacement,
  ): Promise<boolean> {
    return loadFeature<InteractFeature>(this, 'interact').then((interact) =>
      interact!.handleCommand(
        this as unknown as WarKanban,
        commandId,
        cardId,
        place,
      ),
    );
  }

  /** Says a message to screen readers, politely. */
  announce(message: string): void {
    this.handleCall('interact', 'handleAnnounce', message);
  }
}
