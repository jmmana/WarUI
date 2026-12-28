import type { TemplateResult } from 'lit';

export interface KanbanColumn {
  readonly id: string;
  readonly title: string;
  readonly flex?: number;
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly headerTemplate?: KanbanColumnTemplate;
  readonly footerTemplate?: KanbanColumnTemplate;
  /** Work-in-progress limit; `wipMode` says whether it warns or blocks. */
  readonly limit?: number;
  /** Placeholder of this column when it has no cards. */
  readonly emptyTemplate?: KanbanColumnTemplate;
  /** Scroll position of the column list. */
  readonly scrollTop?: number;
  /** Starts collapsed. */
  readonly collapsed?: boolean;
  /** False takes the resize handle away from this column. */
  readonly resizable?: boolean;
  /** True keeps the column, and those around it, from moving past it. */
  readonly locked?: boolean;
  /** Keeps the column at an edge while the others scroll. */
  readonly pinned?: KanbanPinSide;
  /** Sub-columns under one header; only columns without them hold cards. */
  readonly children?: readonly KanbanColumn[];
}

/** Options to apply while the container is `minWidth` (included) to `maxWidth` (excluded) wide. */
export interface KanbanBreakpoint {
  readonly name: string;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly density?: KanbanDensity;
  readonly columnWidthMode?: KanbanWidthMode;
}

export interface KanbanColumnContext {
  readonly column: KanbanColumn;
  readonly cardCount: number;
  readonly isCollapsed: boolean;
  /** Titles from the top group down to this column. */
  readonly columnPath?: readonly string[];
}

export type KanbanColumnTemplate = (
  context: KanbanColumnContext,
) => TemplateResult | HTMLElement | null;

export interface KanbanCard {
  readonly id: string;
  readonly title: string;
  readonly [field: string]: unknown;
}

export interface KanbanBoardContext {
  readonly totals: {
    readonly totalCards: number;
    readonly perColumn: ReadonlyMap<string, number>;
  };
}

export type BoardTemplate = (
  context: KanbanBoardContext,
) => TemplateResult | HTMLElement | null;

export type KanbanHeightMode = 'auto' | 'fixed' | 'fill-parent';

export type KanbanWidthMode = 'fixed' | 'fluid';

/** Optional card fields the default card draws; extra fields are kept as they are. */
export interface KanbanCardDetails {
  readonly labels?: readonly (string | KanbanLabel)[];
  readonly assignees?: readonly (string | KanbanAssignee)[];
  /** ISO date such as `2026-03-31`. */
  readonly dueDate?: string;
  /** Percentage from 0 to 100. */
  readonly progress?: number;
  /** A finished card is never drawn as overdue. */
  readonly completed?: boolean;
}

export interface KanbanLabel {
  readonly text: string;
  /** Any CSS colour, drawn as a stripe beside the text. */
  readonly color?: string;
}

/** One entry of the shared tag dictionary. */
export interface KanbanLabelDefinition {
  readonly id: string;
  readonly text?: string;
  readonly color?: string;
}

export type KanbanTagVariant = 'filled' | 'outline' | 'dot';

/** Draws the content of one tag chip. */
export type KanbanTagTemplate = (tag: KanbanLabel) => TemplateResult;

/** Key held to toggle one card; `none` makes a plain click toggle. */
export type KanbanToggleModifier = 'auto' | 'meta' | 'ctrl' | 'none';

export interface KanbanVirtualization {
  readonly cards?: {
    readonly enabled?: boolean;
    /** Height in pixels assumed for a card not yet measured (80). */
    readonly estimatedCardHeight?: number;
  };
}

/** Why a column could not be loaded. */
export interface KanbanColumnError {
  readonly message?: string;
  /** Such as `load` or `page` (`load`). */
  readonly phase?: string;
  readonly status?: number;
  readonly retryable?: boolean;
  readonly cause?: unknown;
  /** Returned unchanged by `war-retry`, to repeat the same request. */
  readonly query?: unknown;
}

/** How the board answers the keyboard. */
export interface KanbanKeyboardOptions {
  /** False leaves arrows and Tab to the browser: every card is a tab stop. */
  readonly navigation?: boolean;
  /** Up on the first card goes to the last, and the other way round. */
  readonly verticalWrap?: boolean;
  /** Which card Left and Right focus in the next column; `same-index`. */
  readonly horizontalTargetStrategy?:
    'same-index' | 'nearest-visual' | 'remembered';
  /** False stops on an empty column instead of passing it. */
  readonly skipEmptyColumns?: boolean;
  /** Cards Page Up and Page Down move by; `auto` counts the visible ones. */
  readonly pageSize?: number | 'auto';
  /** The key that enters a card, giving its controls their own tab stops. */
  readonly interiorFocusKey?: 'F2' | 'Enter';
  /** Where focus goes when the focused card disappears; `same-index`. */
  readonly focusRestoreStrategy?:
    'same-index' | 'next' | 'previous' | 'column-header';
  /** Lets ArrowUp from the first card reach the column, and arrows move along columns. */
  readonly headerFocusable?: boolean;
  /** `grid` draws each column as a grid of rows, with `aria-selected` on them; `list`. */
  readonly semantics?: 'list' | 'grid';
  /** Changes that can be undone; 100. */
  readonly historyLimit?: number;
}

/** The property of each record that holds each field of a card. */
export interface KanbanFieldMap {
  readonly id?: string;
  readonly title?: string;
  readonly columnId?: string;
  /** A number; a moved card gets one between its new neighbours. */
  readonly order?: string;
  readonly description?: string;
  readonly tags?: string;
}

/** What `errorTemplate` draws; without `columnId` the whole board failed. */
export interface KanbanErrorContext {
  readonly error: KanbanColumnError;
  readonly columnId?: string;
  /** How often Retry was used on this column. */
  readonly attempts: number;
  readonly retry: () => void;
}

export type KanbanErrorTemplate = (
  context: KanbanErrorContext,
) => TemplateResult;

export type KanbanScrollMode = 'column' | 'board';

export type KanbanScrollbarStyle = 'native' | 'thin' | 'hover';

export type KanbanDensity = 'compact' | 'comfortable' | 'spacious';

/** When the whole board shows its empty state (`noColumns`). */
export type KanbanEmptyBoardMode = 'noColumns' | 'noCards' | 'any' | 'none';

export type KanbanEmptyTemplate = (context: {
  readonly reason: 'noColumns' | 'noCards';
}) => TemplateResult;

export type KanbanPinSide = 'start' | 'end' | 'none';

export interface KanbanScrollToOptions {
  readonly align?: 'start' | 'center' | 'end';
  /** Expands the column when it is collapsed. */
  readonly expand?: boolean;
  readonly focus?: boolean;
  readonly behavior?: 'smooth' | 'instant';
}

/** What `getLayoutState` returns and `setLayoutState` takes. */
export interface KanbanLayoutState {
  readonly version: number;
  readonly widths?: Readonly<Record<string, number>>;
  readonly collapsed?: readonly string[];
  readonly pinned?: Readonly<Record<string, KanbanPinSide>>;
  readonly density?: KanbanDensity | undefined;
  readonly scrollLeft?: number;
}

export interface KanbanAssignee {
  readonly name: string;
  readonly src?: string;
}

export interface KanbanSwimlane {
  readonly id: string;
  readonly title: string;
}

export type KanbanSelectionMode = 'none' | 'multiple';

export type KanbanWipMode = 'warn' | 'block';

/** Draws the content of a card in place of the default anatomy. */
export type KanbanCardTemplate = (card: KanbanCard) => TemplateResult;

export type KanbanCardFilter = (card: KanbanCard) => boolean;

/** Lets a listener accept a change later: a rejected or `false` result rolls it back. */
export interface KanbanAsyncDetail {
  waitUntil(result: PromiseLike<unknown>): void;
}

/** Detail of `war-card-move`. */
export interface KanbanCardMoveDetail extends KanbanAsyncDetail {
  readonly cardIds: readonly string[];
  readonly fromColumnId: string;
  readonly toColumnId: string;
  readonly toLaneId?: string;
  /** Position of the first moved card among all cards of the destination column, over every lane. */
  readonly index: number;
}

/** Detail of `war-card-add`; the listener may replace `card` to set its own id. */
export interface KanbanCardAddDetail extends KanbanAsyncDetail {
  card: KanbanCard;
  readonly columnId: string;
  /** Where the card was created from. */
  readonly source: 'quickAdd';
}

/** Detail of `war-card-edit`. */
export interface KanbanCardEditDetail extends KanbanAsyncDetail {
  readonly card: KanbanCard;
  readonly previous: KanbanCard;
}

/** Detail of `war-card-delete`. */
export interface KanbanCardDeleteDetail extends KanbanAsyncDetail {
  readonly cards: readonly KanbanCard[];
}

/** Detail of `war-column-add`, `-edit`, `-move` and `-delete`; `war-column-add` may replace `column`. */
export interface KanbanColumnChangeDetail extends KanbanAsyncDetail {
  column: KanbanColumn;
  readonly index: number;
}

/** Detail of `war-history-change` (undo and redo). */
export interface KanbanHistoryDetail extends KanbanAsyncDetail {
  readonly action: 'undo' | 'redo';
  readonly cards: readonly KanbanCard[];
  readonly columns: readonly KanbanColumn[];
}

/** The cards being moved and the place asked about by `canDrop`. */
export interface KanbanDrop {
  readonly cardIds: readonly string[];
  readonly toColumnId: string;
  readonly toLaneId: string | undefined;
}

export type * from './data-types.js';
