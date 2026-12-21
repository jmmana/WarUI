import { html, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { KanbanHost } from './kanban-host.js';
import { getBlockSize, getPositiveNumber } from './kanban-layout.js';
import type {
  KanbanBoardContext,
  KanbanCard,
  KanbanColumn,
  KanbanColumnContext,
  KanbanColumnTemplate,
} from './kanban-types.js';
import type { WarKanban } from './war-kanban.js';

type ColumnGroup = { column: KanbanColumn; cards: KanbanCard[] };

/** Tells whether the board warns about misuse (the static development flag). */
function isDevelopment(host: KanbanHost): boolean {
  return (host.constructor as typeof WarKanban).development;
}

/** Renders a column header or footer template, logging and skipping a failure. */
function renderColumnTemplate(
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

/** Groups the cards under their columns by the column key field. @exception default-path */
function resolveColumnGroups(host: KanbanHost): Map<string, ColumnGroup> {
  const columns = new Map<string, ColumnGroup>();
  for (const column of host.columns) {
    if (!columns.has(column.id)) columns.set(column.id, { column, cards: [] });
  }

  for (const card of host.cards) {
    const key = Object.hasOwn(card, host.columnKeyField)
      ? card[host.columnKeyField]
      : undefined;
    const group = typeof key === 'string' ? columns.get(key) : undefined;
    if (group) group.cards.push(card);
    else if (isDevelopment(host))
      console.warn('WarKanban: card has no matching column', card.id);
  }
  return columns;
}

/** Counts the cards per column for the header and footer templates. @exception default-path */
function computeBoardContext(
  columns: Map<string, ColumnGroup>,
): KanbanBoardContext {
  const perColumn = new Map<string, number>();
  let totalCards = 0;
  for (const [id, group] of columns) {
    perColumn.set(id, group.cards.length);
    totalCards += group.cards.length;
  }
  return { totals: { perColumn, totalCards } };
}

/** Computes the flex and inline-size limits of one column. */
function resolveColumnSizing(
  host: KanbanHost,
  column: KanbanColumn,
  isFluid: boolean,
  defaultWidth: number,
): Record<string, string | undefined> {
  const override = isFluid ? getPositiveNumber(column.width, 0) : 0;
  const min = getPositiveNumber(
    column.minWidth,
    getPositiveNumber(host.columnMinWidth, 0),
  );
  const max = getPositiveNumber(
    column.maxWidth,
    getPositiveNumber(host.columnMaxWidth, Infinity),
  );
  const constrained = isFluid && !override;
  if (constrained && min > max && isDevelopment(host)) {
    console.warn('WarKanban: minimum width exceeds maximum width', column.id);
  }
  const flex = constrained
    ? `${getPositiveNumber(column.flex, 1)} 1 0px`
    : `0 0 ${override || getPositiveNumber(host.columnWidth, defaultWidth)}px`;
  return {
    flex,
    minInlineSize: constrained && min ? `${min}px` : undefined,
    maxInlineSize:
      constrained && Number.isFinite(max)
        ? `${Math.max(min, max)}px`
        : undefined,
  };
}

/** Renders one column with its header, cards and footer. */
function renderKanbanColumn(
  host: KanbanHost,
  { column, cards }: ColumnGroup,
  index: number,
  isFluid: boolean,
  defaultWidth: number,
): TemplateResult {
  const headingId = `column-heading-${index}`;
  const columnContext: KanbanColumnContext = {
    column,
    cardCount: cards.length,
    isCollapsed: false,
  };
  const columnHeader = renderColumnTemplate(
    column.headerTemplate ?? host.columnHeaderTemplate,
    columnContext,
    'header',
  );
  const columnFooter = renderColumnTemplate(
    column.footerTemplate ?? host.columnFooterTemplate,
    columnContext,
    'footer',
  );
  const name = host.showColumnCount
    ? `${column.title}, ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`
    : column.title;
  return html`
    <section
      class="war-kanban-column"
      part="column"
      role="group"
      aria-labelledby=${headingId}
      tabindex=${index === 0 ? '0' : '-1'}
      style=${styleMap(resolveColumnSizing(host, column, isFluid, defaultWidth))}
    >
      <span id=${headingId} hidden>${name}</span>
      <header class="war-kanban-column-header" part="column-header">
        ${columnHeader ?? html`<h2>${name}</h2>`}
      </header>
      <ul class="war-kanban-cards">
        ${cards.map((card) => html`<li part="card">${host.cardTemplate ? host.cardTemplate(card) : card.title}</li>`)}
      </ul>
      ${columnFooter === null ? null : html`<footer class="war-kanban-column-footer" part="column-footer">${columnFooter}</footer>`}
    </section>
  `;
}

/** Renders the whole board: shell, header, columns and footer. @exception default-path */
export function renderKanbanBoard(
  host: KanbanHost,
  defaultWidth: number,
): TemplateResult {
  const columns = resolveColumnGroups(host);
  const context = computeBoardContext(columns);
  const header = host.showHeader ? host.headerTemplate?.(context) : null;
  const footer = host.showFooter ? host.footerTemplate?.(context) : null;
  const isFluid = host.columnWidthMode === 'fluid';
  const justifyContent =
    isFluid && host.boardAlign !== 'start'
      ? `safe ${host.boardAlign}`
      : undefined;
  const blockHeight =
    host.heightMode === 'fill-parent'
      ? '100%'
      : host.heightMode === 'fixed'
        ? getBlockSize(host.height)
        : undefined;
  const maxBlockSize = getBlockSize(host.maxHeight);
  return html`
    <div
      class="war-kanban-shell"
      style=${styleMap({ blockSize: blockHeight, maxBlockSize })}
    >
      ${header == null ? null : html`<header class=${host.headerSticky ? 'war-kanban-header sticky' : 'war-kanban-header'} part="header">${header}</header>`}
      <div
        class="war-kanban"
        style=${styleMap({ justifyContent })}
        part="board"
        role="region"
        aria-label=${host.boardLabel}
        tabindex=${host.scrollable ? '0' : '-1'}
        @keydown=${host.moveColumnFocus}
      >
        ${repeat(
          columns.values(),
          (group) => group.column.id,
          (group, index) => renderKanbanColumn(host, group, index, isFluid, defaultWidth),
        )}
      </div>
      ${footer == null ? null : html`<footer class=${host.footerSticky ? 'war-kanban-footer sticky' : 'war-kanban-footer'} part="footer" aria-live=${host.announceFooter ? 'polite' : 'off'}>${footer}</footer>`}
    </div>
  `;
}
