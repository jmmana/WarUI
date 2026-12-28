import type { KanbanCard, KanbanColumn } from './kanban-types.js';

/** A value the adapter may return directly or through a promise. */
type Answer<T> = T | PromiseLike<T>;

/** What every adapter call receives last; `signal` aborts when the answer is no longer wanted. */
export interface KanbanAdapterContext {
  readonly signal: AbortSignal;
}

/** Which cards `loadItems` returns. */
export interface KanbanItemsQuery {
  readonly columnId: string;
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
  ): Answer<readonly KanbanCard[]>;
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
