import {
  css,
  html,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

export interface KanbanColumn {
  readonly id: string;
  readonly title: string;
  readonly flex?: number;
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly headerTemplate?: KanbanColumnTemplate;
  readonly footerTemplate?: KanbanColumnTemplate;
}

export interface KanbanColumnContext {
  readonly column: KanbanColumn;
  readonly cardCount: number;
  readonly isCollapsed: boolean;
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

type BoardTemplate = (
  context: KanbanBoardContext,
) => TemplateResult | HTMLElement | null;

export type KanbanHeightMode = 'auto' | 'fixed' | 'fill-parent';

function blockSize(value: number | string | undefined): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? `${value}px` : undefined;
  return value &&
    /^(?:\d+(?:\.\d+)?|\.\d+)(?:px|%|rem|em|vh|dvh|svh|lvh|vmin|vmax|vw)$/.test(
      value,
    )
    ? value
    : undefined;
}

export type KanbanWidthMode = 'fixed' | 'fluid';

const defaultWidth = 272;

function positiveNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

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

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([height-mode='fill-parent']) {
        block-size: 100%;
      }
      .war-kanban-shell {
        display: flex;
        flex-direction: column;
      }
      .war-kanban-shell > .war-kanban {
        flex: 1 1 auto;
        min-block-size: 0;
      }
      .war-kanban-shell > header,
      .war-kanban-shell > footer {
        flex: none;
      }
      .war-kanban-header.sticky,
      .war-kanban-footer.sticky {
        position: sticky;
        z-index: 1;
        background: var(
          --war-kanban-sticky-background,
          var(--war-color-surface, Canvas)
        );
      }
      .war-kanban-header.sticky {
        inset-block-start: 0;
      }
      .war-kanban-footer.sticky {
        inset-block-end: 0;
      }
      .war-kanban {
        display: flex;
        gap: var(--war-kanban-column-gap, 1rem);
        overflow-x: auto;
        padding: 4px;
      }
      .war-kanban-column {
        min-inline-size: 0;
        box-shadow: inset 0 0 0 1px var(--war-color-outline, currentColor);
        border-radius: 0.5rem;
        overflow-wrap: anywhere;
      }
      .war-kanban-column-header {
        margin: 0.75rem 0.75rem 0;
        font-size: 1rem;
      }
      .war-kanban-column-header > h2 {
        margin: 0;
        font-size: inherit;
      }
      .war-kanban-column-footer {
        margin: 0 0.75rem 0.75rem;
      }
      .war-kanban-cards {
        display: grid;
        gap: 0.5rem;
        margin: 0.5rem 0.75rem 0.75rem;
        padding-inline-start: 1.25rem;
      }
    `,
  ];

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

  private renderColumnTemplate(
    template: KanbanColumnTemplate | undefined,
    context: KanbanColumnContext,
    part: 'header' | 'footer',
  ): TemplateResult | HTMLElement | null {
    try {
      return template?.(context) ?? null;
    } catch (error) {
      console.error(
        `WarKanban: column ${part} template failed`,
        context.column.id,
        error,
      );
      return null;
    }
  }

  protected override render(): TemplateResult {
    const columns = new Map<
      string,
      { column: KanbanColumn; cards: KanbanCard[] }
    >();
    for (const column of this.columns) {
      if (!columns.has(column.id))
        columns.set(column.id, { column, cards: [] });
    }

    for (const card of this.cards) {
      const key = Object.hasOwn(card, this.columnKeyField)
        ? card[this.columnKeyField]
        : undefined;
      const group = typeof key === 'string' ? columns.get(key) : undefined;
      if (group) group.cards.push(card);
      else if (WarKanban.development)
        console.warn('WarKanban: card has no matching column', card.id);
    }

    const perColumn = new Map<string, number>();
    let totalCards = 0;
    for (const [id, group] of columns) {
      perColumn.set(id, group.cards.length);
      totalCards += group.cards.length;
    }
    const context: KanbanBoardContext = { totals: { perColumn, totalCards } };
    const header = this.showHeader ? this.headerTemplate?.(context) : null;
    const footer = this.showFooter ? this.footerTemplate?.(context) : null;
    const fluid = this.columnWidthMode === 'fluid';
    const justifyContent =
      fluid && this.boardAlign !== 'start'
        ? `safe ${this.boardAlign}`
        : undefined;
    const blockHeight =
      this.heightMode === 'fill-parent'
        ? '100%'
        : this.heightMode === 'fixed'
          ? blockSize(this.height)
          : undefined;
    const maxBlockSize = blockSize(this.maxHeight);
    return html`
      <div
        class="war-kanban-shell"
        style=${styleMap({ blockSize: blockHeight, maxBlockSize })}
      >
        ${header == null ? null : html`<header class=${this.headerSticky ? 'war-kanban-header sticky' : 'war-kanban-header'} part="header">${header}</header>`}
        <div
          class="war-kanban"
          style=${styleMap({ justifyContent })}
          part="board"
          role="region"
          aria-label=${this.boardLabel}
          tabindex=${this.scrollable ? '0' : '-1'}
          @keydown=${this.moveColumnFocus}
        >
          ${repeat(
            columns.values(),
            (group) => group.column.id,
            ({ column, cards }, index) => {
              const headingId = `column-heading-${index}`;
              const columnContext: KanbanColumnContext = {
                column,
                cardCount: cards.length,
                isCollapsed: false,
              };
              const columnHeader = this.renderColumnTemplate(
                column.headerTemplate ?? this.columnHeaderTemplate,
                columnContext,
                'header',
              );
              const columnFooter = this.renderColumnTemplate(
                column.footerTemplate ?? this.columnFooterTemplate,
                columnContext,
                'footer',
              );
              const name = this.showColumnCount
                ? `${column.title}, ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`
                : column.title;
              const override = fluid ? positiveNumber(column.width, 0) : 0;
              const min = positiveNumber(
                column.minWidth,
                positiveNumber(this.columnMinWidth, 0),
              );
              const max = positiveNumber(
                column.maxWidth,
                positiveNumber(this.columnMaxWidth, Infinity),
              );
              const constrained = fluid && !override;
              if (constrained && min > max && WarKanban.development) {
                console.warn(
                  'WarKanban: minimum width exceeds maximum width',
                  column.id,
                );
              }
              const flex = constrained
                ? `${positiveNumber(column.flex, 1)} 1 0px`
                : `0 0 ${override || positiveNumber(this.columnWidth, defaultWidth)}px`;
              return html`
                <section
                  class="war-kanban-column"
                  part="column"
                  role="group"
                  aria-labelledby=${headingId}
                  tabindex=${index === 0 ? '0' : '-1'}
                  style=${styleMap({
                    flex,
                    minInlineSize: constrained && min ? `${min}px` : undefined,
                    maxInlineSize:
                      constrained && Number.isFinite(max)
                        ? `${Math.max(min, max)}px`
                        : undefined,
                  })}
                >
                  <span id=${headingId} hidden>${name}</span>
                  <header class="war-kanban-column-header" part="column-header">
                    ${columnHeader ?? html`<h2>${name}</h2>`}
                  </header>
                  <ul class="war-kanban-cards">
                    ${cards.map((card) => html`<li part="card">${this.cardTemplate ? this.cardTemplate(card) : card.title}</li>`)}
                  </ul>
                  ${columnFooter === null ? null : html`<footer class="war-kanban-column-footer" part="column-footer">${columnFooter}</footer>`}
                </section>
              `;
            },
          )}
        </div>
        ${footer == null ? null : html`<footer class=${this.footerSticky ? 'war-kanban-footer sticky' : 'war-kanban-footer'} part="footer" aria-live=${this.announceFooter ? 'polite' : 'off'}>${footer}</footer>`}
      </div>
    `;
  }
}

defineWarElement('kanban', WarKanban);

declare global {
  interface HTMLElementTagNameMap {
    'war-kanban': WarKanban;
  }
}
