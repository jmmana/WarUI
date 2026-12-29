import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { KanbanColumn, KanbanColumnContext } from './kanban-types.js';
import {
  renderBodyShell,
  renderColumnShell,
  renderColumnTemplate,
  renderFooterShell,
  renderHeaderShell,
} from './board-shell.js';
import { getPositiveNumber } from './kanban-layout.js';
import { renderTitleInput, type CardContext } from './board-card.js';
import { getDrawnEmptyId, renderCell } from './board-cell.js';
import { renderColumnError } from './board-errors.js';
import { renderColumnLoading } from './board-loading.js';
import { isVertical } from './board-axis.js';
import { getModelWidth, isColumnVirtual } from './board-column-window.js';
import { getSectionId } from './board-group.js';
import { hasGroups } from './board-groups.js';
import { getColumnPin } from './column-actions.js';
import { renderResizer } from './column-resize.js';
import { getColumnSizing } from './board-sizing.js';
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

/** True when a card holds the tab stop of the board. */
function hasCardStop({ host, model }: ColumnContext): boolean {
  const isInteractive =
    host.selectionMode === 'multiple' || host.reorderable || host.editable;
  return (
    Boolean(isInteractive) &&
    [...model.cells.values()].some(
      (cards) =>
        cards[0] !== undefined &&
        !host.collapsedColumnIds?.includes(
          String(cards[0][host.columnKeyField]),
        ),
    )
  );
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

/** Warns, in development, about a fluid column whose limits cross. */
function handleCrossedLimits(
  host: ColumnContext['host'],
  column: KanbanColumn,
): void {
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  const min = column.minWidth ?? host.columnMinWidth ?? 0;
  const max = column.maxWidth ?? host.columnMaxWidth ?? Infinity;
  // A width of its own or a saved one replaces the limits.
  const isSized = host.columnWidths?.[column.id] || (column.width ?? 0) > 0;
  const isFluid = host.columnWidthMode === 'fluid' && !isSized;
  if (development && isFluid && min > max && max > 0)
    console.warn('WarKanban: minimum width exceeds maximum width', column.id);
}

/** Computes the flex and inline-size limits of one column. */
function resolveColumnSizing(
  { host, defaultWidth }: ColumnContext,
  column: KanbanColumn,
): Record<string, string | undefined> {
  if (isVertical(host)) return getLaneSizing(host, column);
  if (isColumnVirtual(host))
    return { flex: `0 0 ${getModelWidth(host, column, defaultWidth)}px` };
  handleCrossedLimits(host, column);
  return getColumnSizing(host, column, defaultWidth);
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
  return renderHeaderShell(
    host.collapsible
      ? html`<button
          type="button"
          class="war-kanban-icon"
          data-action="toggle-column"
          aria-controls=${sectionId}
          aria-expanded=${String(!collapsed)}
          aria-label=${text(collapsed ? 'kanbanExpand' : 'kanbanCollapse', { column: column.title })}
        >
          <span class="war-kanban-chevron" aria-hidden="true">▾</span>
        </button>`
      : nothing,
    title,
    renderCount(
      context,
      column,
      !template && isCountInHeading(context, column),
    ),
    collapsed ? nothing : renderColumnActions(context, column),
  );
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
  return renderColumnShell({
    id: lane?.index ? nothing : sectionId,
    columnId: column.id,
    headingId,
    name: `${column.title}${getColumnName(context, column)}`,
    describedBy: !collapsed && getDrawnEmptyId(context, column, lane?.id),
    tabIndex: index === 0 && !lane?.index && !hasCardStop(context) ? '0' : '-1',
    isCollapsed: collapsed,
    isCollapsible: host.collapsible,
    pinned: getColumnPin(host, column),
    isOverLimit: column.limit !== undefined && count > column.limit,
    style: styleMap(collapsed ? {} : resolveColumnSizing(context, column)),
    header: lane?.index
      ? nothing
      : renderColumnHeader(context, column, header, collapsed, sectionId),
    body: collapsed
      ? nothing
      : renderBodyShell(
          host.columnState?.[column.id] === 'loading'
            ? renderColumnLoading(host, column.id, context.text)
            : renderCell(context, column, lane?.id),
          lane?.index
            ? nothing
            : [
                renderColumnError(context, column),
                host.renderPager?.(column.id) ?? nothing,
              ],
          renderAddCard(context, column, lane?.id),
        ),
    resizer: collapsed ? nothing : renderResizer(host, context.text, column),
    footer: collapsed ? nothing : renderFooterShell(footer),
  });
}
