import { html, nothing, type TemplateResult } from 'lit';
import type { ColumnContext } from './board-column.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanText } from './kanban-text.js';
import type { KanbanColumn } from './kanban-types.js';

/** Returns why the whole board shows its empty state, or undefined when it does not. */
export function getEmptyReason(
  host: KanbanHost,
  columnCount: number,
): 'noColumns' | 'noCards' | undefined {
  const mode = host.emptyBoardMode ?? 'noColumns';
  if (!columnCount)
    return mode === 'noCards' || mode === 'none' ? undefined : 'noColumns';
  if (host.viewCards.length || (mode !== 'noCards' && mode !== 'any'))
    return undefined;
  return 'noCards';
}

/** Renders the empty state of the board, with the app template or the default text. */
export function renderEmptyBoard(
  host: KanbanHost,
  text: KanbanText,
  reason: 'noColumns' | 'noCards',
  action: unknown,
): TemplateResult {
  const fallback = text(
    reason === 'noColumns' ? 'kanbanNoColumns' : 'kanbanNoCards',
  );
  return html`<div class="war-kanban-state" role="status">
    ${host.emptyBoardTemplate?.({ reason }) ?? html`<p>${host.emptyBoardText || host.emptyText || fallback}</p>`}
    ${action}
  </div>`;
}

/** Tells whether a column without cards draws a placeholder. */
export function hasEmptyColumn(
  { host, model }: ColumnContext,
  column: KanbanColumn,
): boolean {
  return Boolean(
    column.emptyTemplate ||
    host.emptyColumnTemplate ||
    host.emptyColumnText ||
    host.reorderable ||
    host.editable ||
    model.isFiltered,
  );
}

/** Renders the placeholder of a column without cards, when the board asks for one. */
export function renderEmptyColumn(
  context: ColumnContext,
  column: KanbanColumn,
  id: string,
): TemplateResult | typeof nothing {
  const { host, text, model } = context;
  if (!hasEmptyColumn(context, column)) return nothing;
  const template = column.emptyTemplate ?? host.emptyColumnTemplate;
  const custom = model.isFiltered
    ? undefined
    : template?.({
        column,
        columnId: column.id,
        cardCount: 0,
        totalCount: model.totals.get(column.id) ?? 0,
        isFiltered: false,
        isCollapsed: false,
      });
  const fallback = model.isFiltered
    ? text('kanbanNoMatches')
    : host.emptyColumnText || text('kanbanNoCards');
  const clear = model.isFiltered
    ? html`<button
        type="button"
        class="war-kanban-button"
        data-action="clear-filters"
      >
        ${text('kanbanClearFilters')}
      </button>`
    : nothing;
  const body = [custom ?? fallback, clear];
  // Grid mode has no lists, so nothing in it is a list item.
  return host.keyboard?.semantics === 'grid'
    ? html`<div class="war-kanban-none" role="presentation" id=${id}>
        ${body}
      </div>`
    : html`<li class="war-kanban-none" role="presentation" id=${id}>
        ${body}
      </li>`;
}
