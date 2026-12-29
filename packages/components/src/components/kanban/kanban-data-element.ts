import type { PropertyDeclarations } from 'lit';
import { KanbanViewElement } from './kanban-view-element.js';
import type { KanbanBoardChange } from './board-change.js';
import type {
  KanbanItemSetter,
  KanbanMutationFailure,
  KanbanOptimistic,
  KanbanRollback,
  KanbanAbortedRequest,
  KanbanQuery,
  KanbanDataAdapter,
  KanbanInfiniteScroll,
  KanbanPagination,
} from './data-types.js';
import type {
  KanbanCard,
  KanbanCardMoveDetail,
  KanbanColumn,
  KanbanColumnTemplate,
  KanbanCardTemplate,
  KanbanErrorTemplate,
  KanbanFieldMap,
} from './kanban-types.js';
import type { WarKanban } from './war-kanban.js';

/** Where the board gets its data: from the app's properties or from an adapter. */
export class KanbanDataElement extends KanbanViewElement {
  static override properties: PropertyDeclarations = {
    adapterMode: { attribute: 'adapter-mode' },
    dataAdapter: { attribute: false },
    defaultItems: { attribute: false },
    defaultColumns: { attribute: false },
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

  /** Cards of a board that keeps its own data; read once, at mount. */
  declare defaultItems: readonly KanbanCard[] | undefined;
  /** Columns of a board that keeps its own data; read once, at mount. */
  declare defaultColumns: readonly KanbanColumn[] | undefined;
  /** Told the next cards after each change by the user; alone, it makes the app own them. */
  declare onItemsChange:
    | ((items: readonly KanbanCard[], change: KanbanBoardChange) => void)
    | undefined;
  /** The same for the columns. */
  declare onColumnsChange:
    | ((columns: readonly KanbanColumn[], change: KanbanBoardChange) => void)
    | undefined;
  /** Asked before cards move; `false` cancels the move. */
  declare onBeforeItemMove:
    ((move: KanbanCardMoveDetail) => boolean | void) | undefined;

  /** Returns a copy of the cards on the board. */
  getItems(): KanbanCard[] {
    return (this as unknown as WarKanban).cards.map((card) => ({ ...card }));
  }

  /** Returns a copy of the columns on the board. */
  getColumns(): KanbanColumn[] {
    return (this as unknown as WarKanban).columns.map((column) => ({
      ...column,
    }));
  }

  /** Puts the board back as `defaultItems` and `defaultColumns` had it. */
  reset(): void {
    this.handleCall('data', 'handleReset');
  }

  /** Reads columns in parts through the adapter; set it before the adapter. */
  declare pagination: KanbanPagination | undefined;
  /** With `cursor` pagination, loads the next part as a column is scrolled to its end. */
  declare infiniteScroll: boolean | KanbanInfiniteScroll | undefined;
  /** Appends the next part of a column, once the data code is on the board. */
  declare loadMore: (columnId: string) => Promise<void>;

  /** Draws the loading board in place of the skeleton columns. */
  declare loadingTemplate: (() => unknown) | undefined;
  /** Skeleton columns and cards per column while `loading`. */
  declare skeletonColumnCount: number | undefined;
  declare skeletonCardCount: number | undefined;
  /** State of each column by id; a `loading` one shows a placeholder and takes no cards. */
  declare columnState:
    Readonly<Record<string, 'loaded' | 'loading'>> | undefined;
  declare columnLoadingTemplate: KanbanColumnTemplate | undefined;
  /** Marks one column as loading, once the board code is here. */
  declare setColumnLoading: (columnId: string, isLoading: boolean) => void;

  /** Read the app's records; with a setter they win over `fieldMap`, which must be set. */
  declare getItemId: ((record: never) => string) | undefined;
  declare getItemColumnId: ((record: never) => string) | undefined;
  declare setItemColumnId: KanbanItemSetter<string> | undefined;
  declare getItemOrder: ((record: never) => number | string) | undefined;
  declare setItemOrder: KanbanItemSetter<number | string> | undefined;
  declare getItemTitle: ((record: never) => string) | undefined;
  /** `rank` moves only the moved card: it gets a rank between its neighbours. */
  declare orderMode: 'index' | 'rank' | undefined;
  declare rankGenerator:
    | ((
        before: number | string | undefined,
        after: number | string | undefined,
      ) => number | string)
    | undefined;
  declare onRankExhausted:
    | ((columnId: string, ranks: { id: string; rank: number }[]) => void)
    | undefined;
  /** Which properties of each column record hold its `id` and `title`. */
  declare columnFieldMap: { id?: string; title?: string } | undefined;
  /** One column for each distinct column value of the cards. */
  declare deriveColumns: boolean | undefined;
  /** Column ids in the order preferred; the others follow. */
  declare columnOrder: readonly string[] | undefined;
  declare keepEmptyDerivedColumns: boolean | undefined;
  /** A column, `unassigned`, for the cards whose value no column has. */
  declare unassignedColumn: boolean | { title?: string } | undefined;
  /** Shows changes at once (the default) or dimmed until the server confirms. */
  declare optimistic: KanbanOptimistic | undefined;
  declare onMutationError:
    ((failure: KanbanMutationFailure) => void) | undefined;
  declare onRollback: ((rollback: KanbanRollback) => void) | undefined;
  /** Makes the id of a card the server has not saved yet. */
  declare generateTempId: (() => string) | undefined;
  declare onIdReconciled:
    ((ids: { tempId: string; id: string }) => void) | undefined;
  /** Tells whether an id is a temporary one, once the data code is on the board. */
  declare isTempId: (id: string) => boolean;
  /** `server` leaves search, labels and sort to the adapter. */
  declare queryMode: 'client' | 'server' | undefined;
  /** Set it to hold the query yourself; the board then only offers changes. */
  declare query: KanbanQuery | undefined;
  declare defaultQuery: KanbanQuery | undefined;
  declare onQueryChange: ((query: KanbanQuery) => void) | undefined;
  /** Quiet time after typing before the server is asked (300). */
  declare queryDebounceMs: number | undefined;
  declare onRequestAborted:
    ((request: KanbanAbortedRequest) => void) | undefined;
  /** Gives up the loads that have not answered; saves keep going. */
  declare abortPending: () => void;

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
