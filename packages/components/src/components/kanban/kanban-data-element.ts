import type { PropertyDeclarations } from 'lit';
import { loadFeature } from '../../base/features.js';
import { KanbanViewElement } from './kanban-view-element.js';
import type { KanbanDataAdapter } from './data-types.js';
import { getKanbanHost } from './kanban-host.js';
import type {
  KanbanCard,
  KanbanCardTemplate,
  KanbanErrorTemplate,
  KanbanFieldMap,
} from './kanban-types.js';
import type { WarKanban } from './war-kanban.js';

type DataFeature = typeof import('./features/data.js');
type BoardFeature = typeof import('./features/board.js');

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

  /** `cards` as the board reads them; empty until the mapping code has arrived. */
  protected get viewCards(): readonly KanbanCard[] {
    const element = this as unknown as WarKanban;
    if (!this.fieldMap) return element.cards;
    const data = this.feature<DataFeature>('data');
    return data?.getViewCards(getKanbanHost(element)) ?? [];
  }

  protected set viewCards(cards: readonly KanbanCard[]) {
    const element = this as unknown as WarKanban;
    if (!this.fieldMap) element.cards = cards;
    else
      this.feature<DataFeature>('data')?.setViewCards(
        getKanbanHost(element),
        cards,
      );
  }

  /** Events carry records of the app's shape. */
  protected override emit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    const data = this.fieldMap && this.feature<DataFeature>('data');
    const sent = data
      ? data.getRecordDetail(
          getKanbanHost(this as unknown as WarKanban),
          detail as object,
        )
      : detail;
    return super.emit(name, sent, options);
  }

  /** Asks for the whole board again, as its Retry button does. */
  retryLoad(): void {
    this.handleRetryCall();
  }

  /** Asks for one column again, as its Retry button does. */
  retryColumn(columnId: string): void {
    this.handleRetryCall(columnId);
  }

  /** Runs the Retry of the board code, loading it first if needed. */
  private handleRetryCall(columnId?: string): void {
    void loadFeature<BoardFeature>(this, 'board').then((module) =>
      module?.handleRetry(
        getKanbanHost(this as unknown as WarKanban),
        columnId,
      ),
    );
  }

  /** Draws the board again; with a data adapter it also loads everything again. */
  refresh(): void {
    if (this.dataAdapter)
      void loadFeature<DataFeature>(this, 'data').then((module) =>
        module?.handleRefresh(this as unknown as WarKanban),
      );
    this.requestUpdate();
  }
}
