import type { KanbanCard, KanbanColumn } from './kanban-types.js';

/** A value the adapter may return directly or through a promise. */
type Answer<T> = T | PromiseLike<T>;

/** What every adapter call receives last; `signal` aborts when the answer is no longer wanted. */
export interface KanbanAdapterContext {
  readonly signal: AbortSignal;
  /** Names one load of one column; a newer load of it has another. */
  readonly requestKey?: string;
}

/** How the server orders the cards. */
export interface KanbanSort {
  readonly field: string;
  readonly direction?: 'asc' | 'desc';
}

/** What the server searches, filters and sorts by; plain data, the same for every column. */
export interface KanbanQuery {
  readonly search?: string;
  readonly filters?: Readonly<Record<string, unknown>>;
  readonly sort?: KanbanSort;
}

/** Which load was given up. */
export interface KanbanAbortedRequest {
  readonly columnId: string;
  readonly requestKey: string;
  readonly query: KanbanItemsQuery;
}

/** Which cards `loadItems` returns. */
export interface KanbanItemsQuery {
  readonly columnId: string;
  /** With `queryMode` `server`. */
  readonly query?: KanbanQuery;
  /** In `page` mode. */
  readonly page?: number;
  readonly pageSize?: number;
  /** In `cursor` mode; no cursor asks for the first part. */
  readonly cursor?: string;
  readonly limit?: number;
}

/** What `loadItems` answers for a column read in parts. */
export interface KanbanItemsPage {
  readonly items: readonly KanbanCard[];
  readonly nextCursor?: string | null;
  readonly hasMore?: boolean;
  readonly totalCount?: number;
}

/** How columns are read in parts. */
export interface KanbanPagination {
  readonly mode: 'page' | 'cursor';
  /** Cards per page or per part (20). */
  readonly pageSize?: number;
  /** The columns read in parts; all when left out. */
  readonly columns?: readonly string[];
}

/** Loading the next part when a column is scrolled to its end. */
export interface KanbanInfiniteScroll {
  /** Pixels from the end that start the load (120). */
  readonly threshold?: number;
  /** Parts loaded by scrolling before only the button is left (5). */
  readonly maxAutoPages?: number;
}

/** What `moveItem` receives. */
export interface KanbanMoveRequest {
  readonly id: string;
  readonly fromColumnId: string;
  readonly toColumnId: string;
  readonly toLaneId?: string;
  /** Position among all cards of the destination column. */
  readonly index: number;
  /** The `rank` field of the card, when it has one; the board does not compute ranks. */
  readonly rank?: unknown;
}

/**
 * Loads and saves the board. A missing mutation method removes the controls
 * that need it. A save may return the stored card; `false` or a rejection
 * rolls the change back.
 */
export interface KanbanDataAdapter {
  loadColumns?(context: KanbanAdapterContext): Answer<readonly KanbanColumn[]>;
  loadItems?(
    query: KanbanItemsQuery,
    context: KanbanAdapterContext,
  ): Answer<readonly KanbanCard[] | KanbanItemsPage>;
  moveItem?(
    move: KanbanMoveRequest,
    context: KanbanAdapterContext,
  ): Answer<unknown>;
  createItem?(item: KanbanCard, context: KanbanAdapterContext): Answer<unknown>;
  updateItem?(item: KanbanCard, context: KanbanAdapterContext): Answer<unknown>;
  deleteItem?(id: string, context: KanbanAdapterContext): Answer<unknown>;
}

/** Detail of `war-adapter-call`, sent before each call. */
export interface KanbanAdapterCallDetail {
  readonly method: keyof KanbanDataAdapter;
  readonly params: unknown;
}

/** Which changes show at once; one set to `false` stays dimmed until saved. */
export type KanbanOptimistic =
  | boolean
  | {
      readonly move?: boolean;
      readonly create?: boolean;
      readonly update?: boolean;
    };

/** What a change the server refused was. */
export interface KanbanMutationFailure {
  readonly change: unknown;
  readonly error: unknown;
}

/** A refused change and the board as it is after undoing it. */
export interface KanbanRollback extends KanbanMutationFailure {
  readonly restoredState: unknown;
}

/** Returns a new record with the value written; the same record changes nothing. */
export type KanbanItemSetter<T> = (
  record: never,
  value: T,
  context: { readonly field: string; readonly id: string },
) => object;
