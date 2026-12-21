import type { CSSResultGroup, PropertyValues, TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { getKanbanHost } from './kanban-host.js';
import { kanbanStyles } from './kanban-styles.js';
import { renderKanbanBoard } from './kanban-template.js';
import type { BoardTemplate, KanbanBoardContext, KanbanCard, KanbanColumn, KanbanColumnContext, KanbanColumnTemplate, KanbanHeightMode, KanbanWidthMode } from './kanban-types.js';

export type {
  KanbanBoardContext,
  KanbanCard,
  KanbanColumn,
  KanbanColumnContext,
  KanbanColumnTemplate,
  KanbanHeightMode,
  KanbanWidthMode,
};

const defaultWidth = 272;

/**
 * A Kanban board with declarative column definitions.
 * @tag war-kanban
 * @fires {CustomEvent} war-board-ready - Fired after the initial render.
 * @fires {CustomEvent} war-layout-change - Fired when the width or width mode changes.
 * @csspart board - Named board region.
 * @csspart column - Named column group.
 * @csspart column-header - Column heading.
 * @csspart card - Card list item.
 */
export class WarKanban extends WarElement {
  static development = false;

  static override properties = {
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
    columnMinWidth: { type: Number, attribute: 'column-min-width' },
    columnMaxWidth: { type: Number, attribute: 'column-max-width' },
    boardAlign: { attribute: 'board-align' },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    showHeader: { type: Boolean, attribute: 'show-header' },
    showFooter: { type: Boolean, attribute: 'show-footer' },
    headerSticky: { type: Boolean, attribute: 'header-sticky' },
    footerSticky: { type: Boolean, attribute: 'footer-sticky' },
    announceFooter: { type: Boolean, attribute: 'announce-footer' },
  };

  static override styles: CSSResultGroup = [WarElement.styles, kanbanStyles];

  declare columns: readonly KanbanColumn[];
  declare cards: readonly KanbanCard[];
  declare columnKeyField: string;
  declare boardLabel: string;
  declare height: number | string | undefined;
  declare heightMode: KanbanHeightMode;
  declare maxHeight: number | string | undefined;
  declare protected scrollable: boolean;
  private resizeObserver: ResizeObserver | undefined;
  private warnedZeroParent = false;
  declare columnWidth: number;
  declare columnWidthMode: KanbanWidthMode;
  declare columnMinWidth: number | undefined;
  declare columnMaxWidth: number | undefined;
  declare boardAlign: 'start' | 'center' | 'end';
  declare columnHeaderTemplate: KanbanColumnTemplate | undefined;
  declare columnFooterTemplate: KanbanColumnTemplate | undefined;
  declare showColumnCount: boolean;
  declare headerTemplate: BoardTemplate | undefined;
  declare footerTemplate: BoardTemplate | undefined;
  declare showHeader: boolean;
  declare showFooter: boolean;
  declare headerSticky: boolean;
  declare footerSticky: boolean;
  declare announceFooter: boolean;
  declare cardTemplate: ((card: KanbanCard) => TemplateResult) | undefined;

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

  refresh(): void {
    this.requestUpdate();
  }

  /** Emits the board-ready event after the first render. @exception default-path */
  protected override firstUpdated(): void {
    this.emit('board-ready', {});
  }

  override disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    super.disconnectedCallback();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  /** Measures the board and stores whether it scrolls, warning when a fill-parent parent has no height. @exception default-path */
  private readonly updateScrollability = (): void => {
    const board = this.renderRoot.querySelector<HTMLElement>('[part="board"]');
    if (!board) return;
    this.scrollable =
      board.scrollHeight > board.clientHeight ||
      board.scrollWidth > board.clientWidth;
    const zeroParent =
      this.heightMode === 'fill-parent' &&
      this.parentElement?.clientHeight === 0;
    if (WarKanban.development && zeroParent && !this.warnedZeroParent) {
      console.warn(
        'WarKanban: fill-parent requires a parent with a non-zero height',
      );
    }
    this.warnedZeroParent = zeroParent;
  };

  /** Re-measures the board, watches its size and emits layout-change when the column width changes. @exception default-path */
  protected override updated(changes: PropertyValues<this>): void {
    this.updateScrollability();
    if (typeof ResizeObserver !== 'undefined' && this.isConnected) {
      this.resizeObserver ??= new ResizeObserver(this.updateScrollability);
      this.resizeObserver.disconnect();
      for (const element of this.renderRoot.querySelectorAll(
        '[part="board"], [part="column"]',
      )) {
        this.resizeObserver.observe(element);
      }
      if (this.heightMode === 'fill-parent' && this.parentElement) {
        this.resizeObserver.observe(this.parentElement);
      }
    }
    for (const reason of ['columnWidth', 'columnWidthMode'] as const) {
      if (changes.has(reason) && changes.get(reason) !== undefined) {
        this.emit('layout-change', { reason, value: this[reason] });
      }
    }
  }

  private readonly moveColumnFocus = (event: KeyboardEvent): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const columns = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
    );
    const current = columns.findIndex((column) => column === event.target);
    if (current < 0) return;
    const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const next = columns[current + (event.key === forward ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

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
