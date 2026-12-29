import { html, nothing, type TemplateResult } from 'lit';
import type { KanbanColumn } from './kanban-types.js';
import type { ColumnContext } from './board-column.js';
import { renderTitleShell } from './board-shell.js';

/** Tells whether the default heading reads the count, so the badge must not repeat it. */
export function isCountInHeading(
  { host }: ColumnContext,
  column: KanbanColumn,
): boolean {
  return Boolean(host.showColumnCount) && column.limit === undefined;
}

/** Returns what follows the title in a column's name: the collapsed state and the count. */
export function getColumnName(
  { host, text, model }: ColumnContext,
  column: KanbanColumn,
): string {
  const count = model.totals.get(column.id) ?? 0;
  const isRail = host.collapsedColumnIds?.includes(column.id);
  const state = isRail ? `, ${text('kanbanCollapsed')}` : '';
  return `${state}, ${text('kanbanCards', { count })}`;
}

/** Renders the count badge: cards, matches of the total, or cards of the limit. */
export function renderCount(
  { host, text, model }: ColumnContext,
  column: KanbanColumn,
  isRead: boolean,
): TemplateResult | typeof nothing {
  const count = model.totals.get(column.id) ?? 0;
  // A column read in parts is as big as the server says.
  const total = host.getColumnTotal?.(column.id, count) ?? count;
  const shown = model.shown.get(column.id) ?? 0;
  // A collapsed rail always tells how much it holds.
  const isRail = host.collapsedColumnIds?.includes(column.id);
  if (
    !isRail &&
    !host.showColumnCount &&
    column.limit === undefined &&
    !model.isFiltered
  )
    return nothing;
  const value = model.isFiltered
    ? text('kanbanMatches', { shown, total })
    : column.limit === undefined
      ? String(total)
      : `${total} / ${column.limit}`;
  const label =
    column.limit === undefined
      ? text('kanbanCards', { count: total })
      : text('kanbanLimit', { count: total, limit: column.limit });
  return html`<span class="war-kanban-count" part="column-count" title=${label}
    ><span aria-hidden="true">${value}</span
    >${isRead ? nothing : html`<span class="war-kanban-sr">${label}</span>`}</span
  >`;
}

/** Renders the default heading; a shown count is read with the title as one text. */
export function renderHeading(
  context: ColumnContext,
  column: KanbanColumn,
): TemplateResult {
  if (!isCountInHeading(context, column)) return renderTitleShell(column.title);
  const name = `${column.title}${getColumnName(context, column)}`;
  return html`<h2>
    <span class="war-kanban-sr">${name}</span
    ><span aria-hidden="true">${column.title}</span>
  </h2>`;
}
