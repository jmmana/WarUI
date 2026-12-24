import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type {
  KanbanColumn,
  KanbanColumnContext,
  KanbanColumnTemplate,
} from './kanban-types.js';
import { getPositiveNumber } from './kanban-layout.js';
import { renderTitleInput, type CardContext } from './board-card.js';
import { getDrawnEmptyId, renderCell } from './board-cell.js';
import { renderColumnError } from './board-errors.js';
import { isVertical } from './board-axis.js';
import { getModelWidth, isColumnVirtual } from './board-column-window.js';
import { getSectionId } from './board-group.js';
import { hasGroups } from './board-groups.js';
import { getColumnPin } from './column-actions.js';
import { renderResizer } from './column-resize.js';
import type { BoardModel } from './board-model.js';
import { getBoardUi } from './board-state.js';

export interface ColumnContext extends CardContext {
  readonly model: BoardModel;
  readonly defaultWidth: number;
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

/** Renders the app header and footer of one column. */
function renderColumnTemplates(
  host: ColumnContext['host'],
  details: KanbanColumnContext,
): [TemplateResult | HTMLElement | null, TemplateResult | HTMLElement | null] {
  const { column } = details;
  return [
    renderColumnTemplate(
      column.headerTemplate ?? host.columnHeaderTemplate,
      details,
      'header',
    ),
    renderColumnTemplate(
      column.footerTemplate ?? host.columnFooterTemplate,
      details,
      'footer',
    ),
  ];
}

/** Maps the width options of a column to the height of its lane. */
function getLaneSizing(
  host: ColumnContext['host'],
  column: KanbanColumn,
): Record<string, string | undefined> {
  const toPixels = (value: number | undefined): string | undefined =>
    getPositiveNumber(value, 0) ? `${value}px` : undefined;
  return {
    flex: 'none',
    blockSize: toPixels(column.width ?? host.laneHeight),
    minBlockSize: toPixels(column.minWidth),
    maxBlockSize: toPixels(column.maxWidth),
  };
}

/** Computes the flex and inline-size limits of one column. */
function resolveColumnSizing(
  { host, defaultWidth }: ColumnContext,
  column: KanbanColumn,
): Record<string, string | undefined> {
  if (isVertical(host)) return getLaneSizing(host, column);
  if (isColumnVirtual(host))
    return { flex: `0 0 ${getModelWidth(host, column, defaultWidth)}px` };
  const isFluid = host.columnWidthMode === 'fluid';
  const chosen = host.columnWidths?.[column.id];
  if (chosen) return { flex: `0 0 ${chosen}px` };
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
  const development = (host.constructor as unknown as { development: boolean })
    .development;
  if (constrained && min > max && development)
    console.warn('WarKanban: minimum width exceeds maximum width', column.id);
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

/** Tells whether the default heading reads the count, so the badge must not repeat it. */
function isCountInHeading(
  { host }: ColumnContext,
  column: KanbanColumn,
): boolean {
  return Boolean(host.showColumnCount) && column.limit === undefined;
}

/** Returns the accessible name of a column: its title, then the count when shown. */
function getColumnName(
  { host, text, model }: ColumnContext,
  column: KanbanColumn,
): string {
  const count = model.totals.get(column.id) ?? 0;
  return host.showColumnCount ? `, ${text('kanbanCards', { count })}` : '';
}

/** Renders the count badge: cards, matches of the total, or cards of the limit. */
function renderCount(
  { host, text, model }: ColumnContext,
  column: KanbanColumn,
  isRead: boolean,
): TemplateResult | typeof nothing {
  const total = model.totals.get(column.id) ?? 0;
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

/** Renders the reorder, rename and delete controls of a column header. */
function renderColumnActions(
  { host, text }: ColumnContext,
  column: KanbanColumn,
): unknown {
  if (host.readOnly || hasGroups(host)) return nothing;
  const values = { column: column.title };
  const isMovable =
    host.reorderable &&
    !isColumnVirtual(host) &&
    !host.columns.some((item) => getColumnPin(host, item));
  if (!isMovable && !host.editable) return nothing;
  return html`<span class="war-kanban-column-actions"
    >${isMovable ? html`<button type="button" class="war-kanban-icon war-kanban-handle" data-handle aria-label=${text('kanbanMoveColumn', values)}>⋮⋮</button>` : nothing}${
      host.editable
        ? html`<button
              type="button"
              class="war-kanban-icon"
              data-action="edit-column"
              aria-label=${text('kanbanEditColumn', values)}
            >
              ✎</button
            ><button
              type="button"
              class="war-kanban-icon"
              data-action="delete-column"
              aria-label=${text('kanbanDeleteColumn', values)}
            >
              ✕
            </button>`
        : nothing
    }</span
  >`;
}

/** Renders the default heading; a shown count is read with the title as one text. */
function renderHeading(
  context: ColumnContext,
  column: KanbanColumn,
): TemplateResult {
  if (!isCountInHeading(context, column)) return html`<h2>${column.title}</h2>`;
  const name = `${column.title}${getColumnName(context, column)}`;
  return html`<h2>
    <span class="war-kanban-sr">${name}</span
    ><span aria-hidden="true">${column.title}</span>
  </h2>`;
}

/** Renders the header of a column: collapse button, title, count and actions. */
function renderColumnHeader(
  context: ColumnContext,
  column: KanbanColumn,
  template: TemplateResult | HTMLElement | null,
  collapsed: boolean,
  sectionId: string,
): TemplateResult {
  const { host, text } = context;
  const editing = getBoardUi(host).editing;
  const title =
    editing?.kind === 'column' && editing.id === column.id
      ? renderTitleInput(column.title, text('kanbanColumnTitle'))
      : (template ?? renderHeading(context, column));
  return html`<header class="war-kanban-column-header" part="column-header">
    ${host.collapsible ? html`<button type="button" class="war-kanban-icon" data-action="toggle-column" aria-controls=${sectionId} aria-expanded=${String(!collapsed)} aria-label=${text(collapsed ? 'kanbanExpand' : 'kanbanCollapse', { column: column.title })}><span class="war-kanban-chevron" aria-hidden="true">▾</span></button>` : nothing}
    ${title}
    ${renderCount(context, column, !template && isCountInHeading(context, column))}${collapsed ? nothing : renderColumnActions(context, column)}
  </header>`;
}

/** Renders the quick-add control at the end of a column. */
function renderAddCard(
  { host, text }: ColumnContext,
  column: KanbanColumn,
  laneId: string | undefined,
): unknown {
  if (!host.editable || host.readOnly) return nothing;
  const editing = getBoardUi(host).editing;
  return editing?.kind === 'new-card' &&
    editing.id === column.id &&
    editing.laneId === laneId
    ? html`<div class="war-kanban-add">
        ${renderTitleInput('', text('kanbanCardTitle'))}
      </div>`
    : html`<button
        type="button"
        class="war-kanban-add"
        data-action="add-card"
        aria-label=${text('kanbanAddCardTo', { column: column.title })}
      >
        + ${text('kanbanAddCard')}
      </button>`;
}

/** Renders one column; in a swimlane board it holds only the cards of that lane. */
export function renderColumn(
  context: ColumnContext,
  column: KanbanColumn,
  index: number,
  lane?: { id: string; index: number },
): TemplateResult {
  const { host, model } = context;
  const headingId = `column-heading-${lane?.index ?? 0}-${index}`;
  const collapsed = Boolean(host.collapsedColumnIds?.includes(column.id));
  const count = model.totals.get(column.id) ?? 0;
  const details: KanbanColumnContext = {
    column,
    cardCount: count,
    isCollapsed: collapsed,
  };
  const [header, footer] = renderColumnTemplates(host, details);
  const sectionId = getSectionId(column.id);
  return html`
    <section
      id=${lane?.index ? nothing : sectionId}
      class="war-kanban-column"
      part="column"
      role="group"
      data-column-id=${column.id}
      aria-labelledby=${headingId}
      aria-describedby=${(!collapsed && getDrawnEmptyId(context, column, lane?.id)) || nothing}
      tabindex=${index === 0 && !lane?.index ? '0' : '-1'}
      ?data-collapsed=${collapsed}
      ?data-collapsible=${host.collapsible}
      data-pinned=${getColumnPin(host, column) ?? nothing}
      ?data-over-limit=${column.limit !== undefined && count > column.limit}
      style=${styleMap(collapsed ? {} : resolveColumnSizing(context, column))}
    >
      <span id=${headingId} hidden
        >${column.title}${getColumnName(context, column)}</span
      >
      ${lane?.index ? nothing : renderColumnHeader(context, column, header, collapsed, sectionId)}
      ${collapsed ? nothing : html`${renderCell(context, column, lane?.id)}${lane?.index ? nothing : renderColumnError(context, column)}${renderAddCard(context, column, lane?.id)}`}
      ${collapsed ? nothing : renderResizer(host, context.text, column)}
      ${footer === null || collapsed ? nothing : html`<footer class="war-kanban-column-footer" part="column-footer">${footer}</footer>`}
    </section>
  `;
}
