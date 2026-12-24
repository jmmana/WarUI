import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { renderColumn, type ColumnContext } from './board-column.js';
import { getChildColumns, getColumnPath } from './board-groups.js';
import type { KanbanColumn } from './kanban-types.js';

/** Returns the id of the section of a column, for `aria-controls`. */
export function getSectionId(columnId: string): string {
  return `war-kanban-column-${encodeURIComponent(columnId)}`;
}

/** Renders the header of a group: collapse button, title and the rolled-up count. */
function renderGroupHeader(
  { host, text, model }: ColumnContext,
  group: KanbanColumn,
  children: readonly KanbanColumn[],
  headingId: string,
): TemplateResult {
  const count = model.totals.get(group.id) ?? 0;
  const label = text('kanbanCards', { count });
  const custom = host.groupHeaderTemplate?.({
    column: group,
    cardCount: count,
    isCollapsed: false,
    columnPath: getColumnPath(host, group.id),
  });
  const controls = children.map((child) => getSectionId(child.id)).join(' ');
  return html`<header class="war-kanban-group-header" part="group-header">
    ${host.collapsible ? html`<button type="button" class="war-kanban-icon" data-action="toggle-column" aria-controls=${controls} aria-expanded="true" aria-label=${text('kanbanCollapse', { column: group.title })}><span class="war-kanban-chevron" aria-hidden="true">▾</span></button>` : nothing}
    <div id=${headingId}>${custom ?? html`<h2>${group.title}</h2>`}</div>
    <span class="war-kanban-count" title=${label}
      ><span aria-hidden="true">${count}</span
      ><span class="war-kanban-sr">${label}</span></span
    >
  </header>`;
}

/** Gives a group of fluid columns one share of the board for each of its columns. */
function getGroupSizing(
  host: ColumnContext['host'],
  group: KanbanColumn,
  depth: number,
): Record<string, string> {
  if (host.columnWidthMode !== 'fluid') return {};
  const count = getChildColumns(host, group, depth).length;
  return { flex: `${count} 1 0px` };
}

/** Renders a column, or a group with its sub-columns; a collapsed group is one rail. */
export function renderColumnNode(
  context: ColumnContext,
  column: KanbanColumn,
  depth = 1,
): TemplateResult {
  const { host, model } = context;
  const children = getChildColumns(host, column, depth);
  if (!children.length || host.collapsedColumnIds?.includes(column.id)) {
    const index = model.columns.findIndex((item) => item.id === column.id);
    return renderColumn(context, column, index);
  }
  const headingId = `group-heading-${encodeURIComponent(column.id)}`;
  return html`<section
    class="war-kanban-group"
    part="group"
    role="group"
    data-column-id=${column.id}
    aria-labelledby=${headingId}
    style=${styleMap(getGroupSizing(host, column, depth))}
  >
    ${renderGroupHeader(context, column, children, headingId)}
    <div class="war-kanban-group-columns">
      ${repeat(
        children,
        (child) => child.id,
        (child) => renderColumnNode(context, child, depth + 1),
      )}
    </div>
  </section>`;
}
