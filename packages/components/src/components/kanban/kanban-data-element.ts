import type { PropertyDeclarations } from 'lit';
import { KanbanViewElement } from './kanban-view-element.js';
import type { KanbanDataAdapter } from './data-types.js';
import type {
  KanbanCard,
  KanbanCardTemplate,
  KanbanErrorTemplate,
  KanbanFieldMap,
} from './kanban-types.js';
import type { WarKanban } from './war-kanban.js';

/** Where the board gets its data: from the app's properties or from an adapter. */
export class KanbanDataElement extends KanbanViewElement {
  static override properties: PropertyDeclarations = {
    dataAdapter: { attribute: false },
    adapterMode: { attribute: 'adapter-mode' },
    errorTemplate: { attribute: false },
    fieldMap: { attribute: false },
    pendingTemplate: { attribute: false },
  };

  /** Loads and saves the board; every call receives an `AbortSignal`. */
  declare dataAdapter: KanbanDataAdapter | undefined;
  /** `hybrid` keeps the app's `cards` on screen, as a cache, while the adapter loads. */
  declare adapterMode: 'hybrid' | undefined;

  /** Draws a board or column error in place of the default message and Retry. */
  declare errorTemplate: KanbanErrorTemplate | undefined;

  /** Which property of each record holds the id, title, column, order and more. */
  declare fieldMap: KanbanFieldMap | undefined;
  /** Drawn inside a card while its change waits for an answer. */
  declare pendingTemplate: KanbanCardTemplate | undefined;

  /**
   * `cards` as the board reads them. With `fieldMap` the mapping code replaces
   * this on each board; until it arrives the board has no cards to show.
   */
  protected get viewCards(): readonly KanbanCard[] {
    return this.fieldMap ? [] : (this as unknown as WarKanban).cards;
  }

  protected set viewCards(cards: readonly KanbanCard[]) {
    (this as unknown as WarKanban).cards = cards;
  }

  /** Asks for the whole board again, as its Retry button does. */
  retryLoad(): void {
    this.handleCall('board', 'handleRetry');
  }

  /** Asks for one column again, as its Retry button does. */
  retryColumn(columnId: string): void {
    this.handleCall('board', 'handleRetry', columnId);
  }

  /** Draws the board again; with a data adapter it also loads everything again. */
  refresh(): void {
    if (this.dataAdapter) this.handleCall('data', 'handleRefresh');
    this.requestUpdate();
  }
}
