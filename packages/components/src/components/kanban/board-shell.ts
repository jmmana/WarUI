import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { getColumnSizing } from './board-sizing.js';
import type { KanbanHost } from './kanban-host.js';
import type {
  KanbanCard,
  KanbanColumn,
  KanbanColumnContext,
  KanbanColumnTemplate,
} from './kanban-types.js';

/*
 * The markup of columns and cards, shared by the first render and the board
 * code: Lit keeps the nodes of a template when the same literal renders again.
 */

/** Cards a column draws before the board code windows it. */
export const VIRTUAL_THRESHOLD = 60;

/** Renders the columns between the hidden help texts and the add control. */
export const renderListShell = (
  help: unknown,
  list: unknown,
  add: unknown,
): TemplateResult => html`${help}${list}${add}`;

/** The attributes of one column; what is absent or `nothing` is left out. */
export interface ColumnShell {
  readonly columnId: string;
  readonly headingId: string;
  readonly name: unknown;
  readonly tabIndex: string;
  readonly style: unknown;
  readonly id?: unknown;
  readonly describedBy?: unknown;
  readonly isCollapsed?: boolean;
  readonly isCollapsible?: boolean;
  readonly pinned?: unknown;
  readonly isOverLimit?: boolean;
  readonly header: unknown;
  readonly body: unknown;
  readonly resizer?: unknown;
  readonly footer: unknown;
}

/** Renders one column section. */
export function renderColumnShell(column: ColumnShell): TemplateResult {
  return html`
    <section
      id=${column.id ?? nothing}
      class="war-kanban-column"
      part="column"
      role="group"
      data-column-id=${column.columnId}
      aria-labelledby=${column.headingId}
      aria-describedby=${column.describedBy || nothing}
      tabindex=${column.tabIndex}
      ?data-collapsed=${column.isCollapsed}
      ?data-collapsible=${column.isCollapsible}
      data-pinned=${column.pinned ?? nothing}
      ?data-over-limit=${column.isOverLimit}
      style=${column.style}
    >
      <span id=${column.headingId} hidden>${column.name}</span>
      ${column.header} ${column.body} ${column.resizer} ${column.footer}
    </section>
  `;
}

/** Renders the header of a column. */
export const renderHeaderShell = (
  toggle: unknown,
  title: unknown,
  count: unknown,
  actions: unknown,
): TemplateResult =>
  html`<header class="war-kanban-column-header" part="column-header">
    ${toggle} ${title} ${count}${actions}
  </header>`;

/** Renders the default heading of a column. */
export const renderTitleShell = (title: string): TemplateResult =>
  html`<h2>${title}</h2>`;

/** Renders what is between the header and the footer of a column. */
export const renderBodyShell = (
  cell: unknown,
  error: unknown,
  add: unknown,
): TemplateResult => html`${cell}${error}${add}`;

/** Renders the app footer of a column, when it has one. */
export const renderFooterShell = (footer: unknown): unknown =>
  footer === null || footer === undefined
    ? nothing
    : html`<footer class="war-kanban-column-footer" part="column-footer">
        ${footer}
      </footer>`;

/** Renders a column header or footer template, logging and skipping a failure. */
export function renderColumnTemplate(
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

/** The attributes of one list of cards. */
export interface CellShell {
  readonly key: string;
  readonly columnId: string;
  readonly laneId?: unknown;
  readonly role?: unknown;
  readonly label?: unknown;
  readonly isMultiple?: unknown;
  readonly isLong: boolean;
  readonly isVirtual?: boolean;
  readonly isOver?: boolean;
  readonly isBlocked?: boolean;
}

/** Renders one list of cards. */
export function renderCellShell(
  cell: CellShell,
  cards: unknown,
  marker: unknown,
  empty: unknown,
): TemplateResult {
  return html`<ul
    class="war-kanban-cards"
    role=${cell.role ?? nothing}
    aria-label=${cell.label ?? nothing}
    aria-multiselectable=${cell.isMultiple ?? nothing}
    data-cell=${cell.key}
    data-column=${cell.columnId}
    data-lane=${cell.laneId ?? nothing}
    ?data-long=${cell.isLong}
    ?data-virtual=${cell.isVirtual}
    ?data-over=${cell.isOver}
    ?data-blocked=${cell.isBlocked}
  >
    ${cards} ${marker} ${empty}
  </ul>`;
}

/** Renders a card with the drop marker that may precede it. */
export const renderItemShell = (
  marker: unknown,
  card: unknown,
): TemplateResult => html`${marker}${card}`;

/** The attributes of one card. */
export interface CardShell {
  readonly id: string;
  readonly position: number;
  readonly total: number;
  readonly tabIndex?: unknown;
  readonly role?: unknown;
  readonly ariaSelected?: unknown;
  readonly describedBy?: unknown;
  readonly isMovable?: boolean;
  readonly isSelected?: boolean;
  readonly isDragged?: boolean;
  readonly isPending?: boolean;
}

/** Renders one card. */
export function renderCardShell(
  card: CardShell,
  check: unknown,
  body: unknown,
  actions: unknown,
): TemplateResult {
  return html`<li
    class="war-kanban-card"
    part="card"
    data-card-id=${card.id}
    role=${card.role ?? nothing}
    aria-selected=${card.ariaSelected ?? nothing}
    tabindex=${card.tabIndex ?? nothing}
    aria-posinset=${card.position + 1}
    aria-setsize=${card.total}
    aria-describedby=${card.describedBy ?? nothing}
    ?data-movable=${card.isMovable}
    ?data-selected=${card.isSelected}
    ?data-dragged=${card.isDragged}
    ?data-pending=${card.isPending}
    aria-busy=${card.isPending ? 'true' : nothing}
  >
    ${check}${body}${actions}
  </li>`;
}

/**
 * Tells whether the first render can draw what the board code will draw: no
 * option that reorders, resizes or pushes down the columns when it arrives.
 */
function isPlainBoard(host: KanbanHost): boolean {
  return !(
    host.loading ||
    host.errorText ||
    host.swimlaneField ||
    host.searchText ||
    host.filter ||
    host.orientation === 'vertical' ||
    host.breakpoints ||
    host.virtualizeColumns ||
    host.pinnedColumns ||
    host.searchable ||
    host.showHeader ||
    host.selectedIds?.length ||
    host.columnMinBodyHeight ||
    host.collapsedColumnIds?.length ||
    host.columns.some((column) => column.children || column.pinned)
  );
}

function renderPlainCards(
  host: KanbanHost,
  columnId: string,
  cards: readonly KanbanCard[],
): TemplateResult {
  const items = cards.slice(0, VIRTUAL_THRESHOLD).map((card, at) =>
    renderItemShell(
      nothing,
      renderCardShell(
        {
          id: card.id,
          position: at,
          total: cards.length,
          // A press before the board code arrives can then start a drag.
          isMovable: host.reorderable && !host.readOnly,
        },
        nothing,
        host.cardTemplate?.(card) ?? card.title,
        nothing,
      ),
    ),
  );
  const key = JSON.stringify([columnId, '']);
  const isLong = cards.length > VIRTUAL_THRESHOLD;
  return renderCellShell({ key, columnId, isLong }, items, nothing, nothing);
}

function renderPlainColumn(
  host: KanbanHost,
  column: KanbanColumn,
  index: number,
  defaultWidth: number,
): TemplateResult {
  const field = host.columnKeyField;
  const cards = host.cards.filter((card) => card[field] === column.id);
  const details = { column, cardCount: cards.length, isCollapsed: false };
  const header = renderColumnTemplate(
    column.headerTemplate ?? host.columnHeaderTemplate,
    details,
    'header',
  );
  const footer = renderColumnTemplate(
    column.footerTemplate ?? host.columnFooterTemplate,
    details,
    'footer',
  );
  const title = header ?? renderTitleShell(column.title);
  return renderColumnShell({
    columnId: column.id,
    headingId: `column-heading-0-${index}`,
    name: column.title,
    tabIndex: index ? '-1' : '0',
    style: styleMap(getColumnSizing(host, column, defaultWidth)),
    header: renderHeaderShell(nothing, title, nothing, nothing),
    body: renderBodyShell(
      renderPlainCards(host, column.id, cards),
      nothing,
      nothing,
    ),
    footer: renderFooterShell(footer),
  });
}

/** The columns and cards of the first render, before the board code arrives. */
export function renderPlainColumns(
  host: KanbanHost,
  defaultWidth: number,
): unknown {
  if (!isPlainBoard(host)) return nothing;
  return renderListShell(
    nothing,
    host.columns.map((column, index) =>
      renderPlainColumn(host, column, index, defaultWidth),
    ),
    nothing,
  );
}
