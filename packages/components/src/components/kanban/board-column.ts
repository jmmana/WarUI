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
import {
  getColumnName,
  isCountInHeading,
  renderCount,
  renderHeading,
} from './board-count.js';
import { getBoardUi } from './board-state.js';
import { canChange } from './data-access.js';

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

/**
 * Returns the sizing of a column of a set width. In a group it also states the
 * width: Firefox and WebKit size a group by content, not by `flex-basis`.
 */
function getFixedSizing(
  host: ColumnContext['host'],
  width: number,
): Record<string, string | undefined> {
  return {
    flex: `0 0 ${width}px`,
    inlineSize: hasGroups(host) ? `${width}px` : undefined,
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
  if (chosen) return getFixedSizing(host, chosen);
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
  if (!constrained)
    return getFixedSizing(
      host,
      override || getPositiveNumber(host.columnWidth, defaultWidth),
    );
  return {
    flex: `${getPositiveNumber(column.flex, 1)} 1 0px`,
    minInlineSize: min ? `${min}px` : undefined,
    maxInlineSize: Number.isFinite(max)
      ? `${Math.max(min, max)}px`
      : undefined,
  };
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
  if (!host.editable || host.readOnly || !canChange(host, 'create'))
    return nothing;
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
