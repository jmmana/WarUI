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
}

export interface KanbanCard {
  readonly id: string;
  readonly title: string;
  readonly [field: string]: unknown;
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
    columnWidth: { type: Number, attribute: 'column-width' },
    columnWidthMode: { attribute: 'column-width-mode' },
    cardTemplate: { attribute: false },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      .war-kanban {
        display: flex;
        gap: var(--war-kanban-column-gap, 1rem);
        overflow-x: auto;
        padding: 4px;
      }
      .war-kanban.fluid {
        display: grid;
      }
      .war-kanban-column {
        min-inline-size: 0;
        padding: 0.75rem;
        border: 1px solid var(--war-color-outline, currentColor);
        border-radius: 0.5rem;
        overflow-wrap: anywhere;
      }
      .war-kanban-column-header {
        margin: 0;
        font-size: 1rem;
      }
      .war-kanban-cards {
        display: grid;
        gap: 0.5rem;
        margin: 0.5rem 0 0;
        padding-inline-start: 1.25rem;
      }
    `,
  ];

  declare columns: readonly KanbanColumn[];
  declare cards: readonly KanbanCard[];
  declare columnKeyField: string;
  declare boardLabel: string;
  declare columnWidth: number;
  declare columnWidthMode: KanbanWidthMode;
  declare cardTemplate: ((card: KanbanCard) => TemplateResult) | undefined;

  constructor() {
    super();
    this.columns = [];
    this.cards = [];
    this.columnKeyField = 'columnId';
    this.boardLabel = 'Kanban board';
    this.columnWidth = defaultWidth;
    this.columnWidthMode = 'fixed';
  }

  refresh(): void {
    this.requestUpdate();
  }

  protected override firstUpdated(): void {
    this.emit('board-ready', {});
  }

  protected override updated(changes: PropertyValues<this>): void {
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

    const fluid = this.columnWidthMode === 'fluid';
    const gridTemplateColumns = fluid
      ? Array.from(
          columns.values(),
          ({ column }) => `minmax(0, ${positiveNumber(column.flex, 1)}fr)`,
        ).join(' ')
      : undefined;
    return html`
      <div
        class=${fluid ? 'war-kanban fluid' : 'war-kanban'}
        style=${styleMap({ gridTemplateColumns })}
        part="board"
        role="region"
        aria-label=${this.boardLabel}
        @keydown=${this.moveColumnFocus}
      >
        ${repeat(
          columns.values(),
          (group) => group.column.id,
          ({ column, cards }, index) => {
            const headingId = `column-heading-${index}`;
            const flex = fluid
              ? undefined
              : `0 0 ${positiveNumber(this.columnWidth, defaultWidth)}px`;
            return html`
              <section
                class="war-kanban-column"
                part="column"
                role="group"
                aria-labelledby=${headingId}
                tabindex=${index === 0 ? '0' : '-1'}
                style=${styleMap({ flex })}
              >
                <h2
                  class="war-kanban-column-header"
                  part="column-header"
                  id=${headingId}
                >
                  ${column.title}
                </h2>
                <ul class="war-kanban-cards">
                  ${cards.map((card) => html`<li part="card">${this.cardTemplate ? this.cardTemplate(card) : card.title}</li>`)}
                </ul>
              </section>
            `;
          },
        )}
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
