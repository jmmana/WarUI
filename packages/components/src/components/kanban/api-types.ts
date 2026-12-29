/** Types of the programmatic API returned by `getKanbanApi`. */
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

export type KanbanApiOrigin = 'pointer' | 'keyboard' | 'touch' | 'api';

/** The one envelope of every event. */
export interface KanbanApiEvent {
  readonly type: string;
  readonly timestamp: number;
  readonly origin: KanbanApiOrigin;
  readonly batchId: string | null;
  readonly cancelable: boolean;
  /** Frozen; only `detail.card` of `beforeCardAdd` and `detail.relocateTo` may change. */
  readonly detail: Record<string, unknown>;
  readonly defaultPrevented: boolean;
  /** Vetoes a `before` event. */
  preventDefault(reason?: string): void;
  /** Keeps the action pending; a `false` or rejected promise cancels it. */
  waitUntil(result: PromiseLike<unknown>): void;
}

export type KanbanApiHandler = (event: KanbanApiEvent) => unknown;

export interface KanbanApiOnOptions {
  readonly priority?: 'high' | 'normal' | 'low';
}

export interface KanbanApiOptions {
  /** Handlers attached before the first event. */
  readonly on?: Readonly<Record<string, KanbanApiHandler>>;
  /** Milliseconds a `waitUntil` may take before the action is cancelled. */
  readonly vetoTimeout?: number;
  /** Also says what API calls changed to screen readers. */
  readonly announceApiChanges?: boolean;
  /** The delete button keeps a column with cards unless a handler sets `relocateTo`. */
  readonly keepNonEmptyColumns?: boolean;
  /** A dragged card opens a collapsed lane after this many ms (`true`: 600). */
  readonly expandOnHover?: boolean | number;
}

export interface KanbanActionResult {
  readonly status:
    'ok' | 'cancelled' | 'noop' | 'not-found' | 'hidden' | 'rolled-back';
  readonly reason?: string;
  readonly cardId?: string;
  readonly columnId?: string;
  readonly laneId?: string;
  readonly index?: number;
}

export interface KanbanActionOptions {
  /** No after-events. */
  readonly silent?: boolean;
  /** Skips the `before` events and board rules for this call. */
  readonly bypassHooks?: boolean;
}

export interface KanbanMoveOptions extends KanbanActionOptions {
  readonly columnId?: string;
  readonly laneId?: string;
  /** Position in the column; past the end is the end. */
  readonly index?: number;
}

export interface KanbanAddOptions extends KanbanActionOptions {
  readonly position?: 'top' | 'bottom';
}

export interface KanbanScrollCardOptions {
  readonly block?: ScrollLogicalPosition;
  readonly inline?: ScrollLogicalPosition;
  readonly behavior?: 'smooth' | 'instant';
  /** Opens a collapsed column or lane on the way. */
  readonly expand?: boolean;
  readonly highlight?: boolean;
}

export interface KanbanCardFocusOptions {
  readonly preventScroll?: boolean;
  readonly focusVisible?: 'auto' | 'always' | 'never';
}

export interface KanbanRefreshData {
  readonly cards?: readonly KanbanCard[];
  readonly columns?: readonly KanbanColumn[];
}

export interface KanbanRefreshOptions {
  /** Where the new data comes from; by default the board's `dataAdapter`. */
  readonly source?: () => KanbanRefreshData | Promise<KanbanRefreshData>;
  /** What stays by id; all of them by default. */
  readonly preserve?: readonly ('scroll' | 'focus' | 'selection' | 'lanes')[];
}

export type KanbanStatePart = 'data' | 'view' | 'selection' | 'scroll';

export interface KanbanState {
  readonly stateVersion: number;
  readonly columns?: readonly KanbanColumn[];
  readonly cards?: readonly KanbanCard[];
  readonly collapsedColumns?: readonly string[];
  readonly collapsedLanes?: readonly string[];
  readonly selection?: readonly string[];
  readonly focusedCardId?: string | null;
  readonly scroll?: { readonly left: number; readonly top: number };
}

export interface KanbanBatchOptions {
  /** All operations or none. */
  readonly atomic?: boolean;
  /** Per-item after-events wait for the commit. */
  readonly deferAfterEvents?: boolean;
}

export interface KanbanBatchResult {
  readonly status: 'ok' | 'rolled-back';
  readonly batchId: string;
  readonly operations: readonly KanbanActionResult[];
  readonly cause?: unknown;
}

/** The programmatic face of one board. */
export interface KanbanApi {
  on(type: string, handler: KanbanApiHandler, o?: KanbanApiOnOptions): void;
  once(type: string, handler: KanbanApiHandler, o?: KanbanApiOnOptions): void;
  off(type: string, handler: KanbanApiHandler): void;
  /** Resolves after the first data render. */
  whenReady(): Promise<void>;
  /** Emits `boardDestroyed`, releases every listener and removes the board. */
  destroy(): void;
  moveCard(id: string, o: KanbanMoveOptions): Promise<KanbanActionResult>;
  addCard(
    card: Partial<KanbanCard>,
    o?: KanbanAddOptions,
  ): Promise<KanbanActionResult>;
  updateCard(
    id: string,
    patch: Record<string, unknown>,
    o?: KanbanActionOptions,
  ): Promise<KanbanActionResult>;
  removeCard(id: string, o?: KanbanActionOptions): Promise<KanbanActionResult>;
  addColumn(column: KanbanColumn, index?: number): Promise<KanbanActionResult>;
  renameColumn(id: string, title: string): Promise<KanbanActionResult>;
  moveColumn(id: string, index: number): Promise<KanbanActionResult>;
  removeColumn(
    id: string,
    o?: { relocateTo?: string },
  ): Promise<KanbanActionResult>;
  collapseColumn(
    id: string,
    isCollapsed?: boolean,
  ): Promise<KanbanActionResult>;
  expandLane(id: string): Promise<KanbanActionResult>;
  collapseLane(id: string): Promise<KanbanActionResult>;
  toggleLane(id: string): Promise<KanbanActionResult>;
  expandAllLanes(): Promise<KanbanBatchResult>;
  collapseAllLanes(): Promise<KanbanBatchResult>;
  selectCards(ids: readonly string[]): readonly string[];
  clearSelection(): void;
  scrollToCard(
    id: string,
    o?: KanbanScrollCardOptions,
  ): Promise<KanbanActionResult>;
  focusCard(id: string, o?: KanbanCardFocusOptions): Promise<boolean>;
  refresh(o?: KanbanRefreshOptions): Promise<KanbanActionResult>;
  getState(o?: { include?: readonly KanbanStatePart[] }): KanbanState;
  setState(state: unknown, o?: { emitDetail?: boolean }): Promise<void>;
  batch(fn: () => unknown, o?: KanbanBatchOptions): Promise<KanbanBatchResult>;
  beginBatch(): void;
  endBatch(): Promise<KanbanBatchResult | undefined>;
}
