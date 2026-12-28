import type {
  CSSResultGroup,
  PropertyDeclarations,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { KanbanKeyboardElement } from './kanban-keyboard-element.js';
import { getKanbanHost } from './kanban-host.js';
import { kanbanStyles } from './kanban-styles.js';
import { renderKanbanBoard } from './kanban-template.js';
import type {
  BoardTemplate,
  KanbanCard,
  KanbanCardFilter,
  KanbanCardTemplate,
  KanbanColumn,
  KanbanColumnTemplate,
  KanbanHeightMode,
  KanbanLabelDefinition,
  KanbanSelectionMode,
  KanbanSwimlane,
  KanbanTagTemplate,
  KanbanTagVariant,
  KanbanToggleModifier,
  KanbanVirtualization,
  KanbanWidthMode,
  KanbanWipMode,
} from './kanban-types.js';

export type * from './kanban-types.js';

const defaultWidth = 272;

type HistoryFeature = typeof import('./features/interact.js');

/**
 * A Kanban board with declarative column definitions.
 * @tag war-kanban
 * @fires {CustomEvent<KanbanAdapterCallDetail>} war-adapter-call - Before each call of `dataAdapter`.
 * @fires {CustomEvent} war-focus-change - Another card has focus; detail `{ cardId, columnId, previousCardId }`.
 * @fires {CustomEvent} war-board-ready - Fired after the initial render.
 * @fires {CustomEvent} war-breakpoint-change - Another breakpoint applies; detail `{ previous, breakpoint }`.
 * @fires {CustomEvent} war-rendered-columns-change - Virtual columns changed; detail `{ columnIds, total }`.
 * @fires {CustomEvent} war-orientation-change - `orientation` changed; detail `{ previous, orientation }`.
 * @fires {CustomEvent} war-layout-change - Fired when the width or width mode changes.
 * @fires {CustomEvent<KanbanCardMoveDetail>} war-card-move - Before cards move. Cancelable; `waitUntil` rolls back.
 * @fires {CustomEvent<KanbanCardAddDetail>} war-card-add - Before a card is added. Cancelable.
 * @fires {CustomEvent<KanbanCardEditDetail>} war-card-edit - Before a card is renamed. Cancelable.
 * @fires {CustomEvent<KanbanCardDeleteDetail>} war-card-delete - Before cards are deleted. Cancelable.
 * @fires {CustomEvent} war-card-open - A card was clicked or Enter was pressed on it.
 * @fires {CustomEvent<KanbanColumnChangeDetail>} war-column-add - Before a column is added. Cancelable.
 * @fires {CustomEvent<KanbanColumnChangeDetail>} war-column-edit - Before a column is renamed. Cancelable.
 * @fires {CustomEvent<KanbanColumnChangeDetail>} war-column-delete - Before a column and its cards are deleted. Cancelable.
 * @fires {CustomEvent<KanbanColumnChangeDetail>} war-column-move - Before a column is reordered. Cancelable.
 * @fires {CustomEvent} war-column-toggle - Before a column collapses or expands. Cancelable.
 * @fires {CustomEvent<KanbanHistoryDetail>} war-history-change - Before an undo or redo. Cancelable.
 * @fires {CustomEvent} war-selection-change - The selected cards changed.
 * @fires {CustomEvent} war-search-change - The search text changed.
 * @fires {CustomEvent} war-change-rejected - A change hit a limit or was rejected.
 * @fires {CustomEvent} war-retry - Retry was pressed; a column retry has detail `{ columnId, query, attempt }`.
 * @fires {CustomEvent} war-error - A column or the board failed to load; detail `{ columnId, phase, status, retryable, cause }`, without `columnId` for the board.
 * @fires {CustomEvent} war-change-rollback - A refused change was undone; detail `{ change, error, restoredState }`.
 * @fires {CustomEvent} war-scroll - The board scrolled; detail `{ scrollLeft, scrollTop, source }`.
 * @fires {CustomEvent} war-column-scroll - A column list scrolled; detail `{ columnId, scrollTop }`.
 * @fires {CustomEvent} war-density-change - The density changed; detail `{ previous, density }`.
 * @cssprop --war-kanban-column-padding - Padding of a column list.
 * @cssprop --war-kanban-header-height - Height of a column header.
 * @cssprop --war-kanban-card-gap - Space between cards.
 * @fires {CustomEvent} war-column-resize - A column is being resized; detail `{ columnId, width }`.
 * @fires {CustomEvent} war-column-resize-end - A resize ended; detail `{ columnId, width }`.
 * @fires {CustomEvent} war-column-pin-change - A column was pinned or unpinned; detail `{ columnId, pinned }`.
 * @fires {CustomEvent} war-layout-state-change - The saved layout changed; detail `{ state }`.
 * @fires {CustomEvent} war-virtual-range-change - The mounted cards of a long column changed; detail `{ columnId, startIndex, endIndex }`.
 * @fires {CustomEvent} war-card-drag-start - Cards were picked up, by pointer or keyboard.
 * @fires {CustomEvent} war-card-drag-over - The place where the cards would land changed.
 * @fires {CustomEvent} war-card-drag-end - A drag or keyboard move ended; `isDropped` is false when cancelled.
 * @fires {CustomEvent} war-swimlanes-built - The lanes were built; detail `{ laneKeys }`.
 * @cssprop --war-kanban-collapsed-width - Width of a collapsed column.
 * @csspart board - Named board region.
 * @csspart group - Column with sub-columns; `group-header` is its heading.
 * @csspart column - Named column group.
 * @csspart column-header - Column heading.
 * @csspart card - Card list item.
 * @csspart column-footer - Column footer.
 * @csspart column-count - Card count and limit badge.
 * @csspart header - Board header.
 * @csspart footer - Board footer.
 * @csspart toolbar - Search, filters and selection bar.
 * @csspart lane - Swimlane.
 * @csspart drop-indicator - Where the dragged cards will land.
 * @cssprop --war-kanban-column-gap - Gap between columns.
 * @cssprop --war-kanban-column-background - Column fill.
 * @cssprop --war-kanban-card-background - Card fill.
 * @cssprop --war-kanban-column-max-block-size - Height after which a long column scrolls (32rem).
 * @cssprop --war-kanban-sticky-background - Fill of a sticky board header or footer.
 */
export class WarKanban extends KanbanKeyboardElement {
  static development = false;

  static override properties: PropertyDeclarations = {
    columns: { attribute: false },
    cards: { attribute: false },
    columnKeyField: { attribute: 'column-key-field' },
    boardLabel: { attribute: 'board-label' },
    height: { reflect: false },
    heightMode: { attribute: 'height-mode', reflect: true },
    maxHeight: { attribute: 'max-height' },
    scrollable: { state: true },
    columnWidth: { type: Number, attribute: 'column-width' },
    columnWidthMode: { attribute: 'column-width-mode' },
    cardTemplate: { attribute: false },
    columnHeaderTemplate: { attribute: false },
    columnFooterTemplate: { attribute: false },
    showColumnCount: { type: Boolean, attribute: 'show-column-count' },
    boardAlign: { attribute: 'board-align' },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    showHeader: { type: Boolean, attribute: 'show-header' },
    showFooter: { type: Boolean, attribute: 'show-footer' },
    reorderable: { type: Boolean },
    editable: { type: Boolean },
    selectionMode: { attribute: 'selection-mode' },
    selectedIds: { attribute: false },
    wipMode: { attribute: 'wip-mode' },
    swimlaneField: { attribute: 'swimlane-field' },
    swimlanes: { attribute: false },
    searchable: { type: Boolean },
    searchText: { attribute: 'search-text' },
    filter: { attribute: false },
    readOnly: { type: Boolean, attribute: 'readonly' },
    loading: { type: Boolean },
    errorText: { attribute: 'error-text' },
    emptyText: { attribute: 'empty-text' },
    tagsField: { attribute: 'tags-field' },
    tagVariant: { attribute: 'tag-variant' },
    labelDefinitions: { attribute: false },
    tagTemplate: { attribute: false },
    toggleModifier: { attribute: 'toggle-modifier' },
    virtualization: { attribute: false },
  };

  static override styles: CSSResultGroup = [WarElement.styles, kanbanStyles];

  /** Loaded when one of their properties is set; `kanban/full` loads all. */
  static override features = defineFeatures({
    board: {
      props: {
        columns: [],
        cards: [],
        showHeader: false,
        showFooter: false,
        heightMode: 'auto',
        loading: undefined,
        errorText: undefined,
        emptyText: undefined,
        swimlaneField: undefined,
        dataAdapter: undefined,
      },
      load: () => import('./features/board.js'),
    },
    data: {
      props: { dataAdapter: undefined, fieldMap: undefined },
      load: () => import('./features/data.js'),
    },
    interact: {
      props: [
        'reorderable',
        'editable',
        'selectionMode',
        'collapsible',
        'searchable',
        'keyboard',
      ],
      load: () => import('./features/interact.js'),
    },
  });

  declare columns: readonly KanbanColumn[];
  declare cards: readonly KanbanCard[];
  declare columnKeyField: string;
  declare boardLabel: string;
  declare height: number | string | undefined;
  declare heightMode: KanbanHeightMode;
  declare maxHeight: number | string | undefined;
  declare protected scrollable: boolean;
  declare columnWidth: number;
  declare columnWidthMode: KanbanWidthMode;
  declare boardAlign: 'start' | 'center' | 'end';
  declare columnHeaderTemplate: KanbanColumnTemplate | undefined;
  declare columnFooterTemplate: KanbanColumnTemplate | undefined;
  declare showColumnCount: boolean;
  declare headerTemplate: BoardTemplate | undefined;
  declare footerTemplate: BoardTemplate | undefined;
  declare showHeader: boolean;
  declare showFooter: boolean;
  declare cardTemplate: KanbanCardTemplate | undefined;
  /** Cards and columns can be dragged by pointer, touch and keyboard. */
  declare reorderable: boolean | undefined;
  /** Cards and columns can be added, renamed and deleted. */
  declare editable: boolean | undefined;
  declare selectionMode: KanbanSelectionMode | undefined;
  declare selectedIds: readonly string[] | undefined;
  declare wipMode: KanbanWipMode | undefined;
  /** Card field that groups the board into rows. */
  declare swimlaneField: string | undefined;
  declare swimlanes: readonly KanbanSwimlane[] | undefined;
  declare searchable: boolean | undefined;
  declare searchText: string | undefined;
  declare filter: KanbanCardFilter | undefined;
  declare readOnly: boolean | undefined;
  declare loading: boolean | undefined;
  declare errorText: string | undefined;
  declare emptyText: string | undefined;
  /** Card field that holds the tags (`labels`). */
  declare tagsField: string | undefined;
  declare tagVariant: KanbanTagVariant | undefined;
  /** Shared text and colour of tags, matched by id or text. */
  declare labelDefinitions: readonly KanbanLabelDefinition[] | undefined;
  declare tagTemplate: KanbanTagTemplate | undefined;
  /** Key that toggles one card in `multiple` selection (`auto`). */
  declare toggleModifier: KanbanToggleModifier | undefined;
  declare virtualization: KanbanVirtualization | undefined;

  constructor() {
    super();
    this.columns = [];
    this.cards = [];
    this.columnKeyField = 'columnId';
    this.boardLabel = 'Kanban board';
    this.heightMode = 'auto';
    this.scrollable = false;
    this.columnWidth = defaultWidth;
    this.columnWidthMode = 'fixed';
    this.boardAlign = 'start';
    this.showColumnCount = false;
    this.showHeader = false;
    this.showFooter = false;
    this.headerSticky = false;
    this.footerSticky = false;
    this.announceFooter = false;
  }

  /** Emits the board-ready event after the first render. @exception default-path */
  /** Changes of the updates after the first, kept until the board code reads them. */
  declare private early?: Map<PropertyKey, unknown>[];

  /** Keeps the changes made while the board code is on its way. @exception default-path */
  protected override updated(changes: PropertyValues<this>): void {
    super.updated(changes);
    this.early?.push(changes);
  }

  protected override firstUpdated(): void {
    this.early = [];
    this.emit('board-ready', {});
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  /** Searches the cards, as typing in the search box does. */
  setSearchText(searchText: string): void {
    this.searchText = searchText;
    this.emit('search-change', { searchText });
  }

  /** Undoes the last board change made here; false when there is nothing to undo. */
  undo(): boolean {
    return this.handleHistory('undo');
  }

  /** Redoes the last undone change; false when there is nothing to redo. */
  redo(): boolean {
    return this.handleHistory('redo');
  }

  /** Runs one history step of the interaction code, once it has loaded. */
  private handleHistory(action: 'undo' | 'redo'): boolean {
    const module = this.feature<HistoryFeature>('interact');
    return module?.handleHistoryStep(this, action) ?? false;
  }

  protected override render(): TemplateResult {
    return renderKanbanBoard(getKanbanHost(this), defaultWidth);
  }
}

defineWarElement('kanban', WarKanban);

declare global {
  interface HTMLElementTagNameMap {
    'war-kanban': WarKanban;
  }
}
