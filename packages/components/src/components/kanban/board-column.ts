import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import type {
  KanbanColumn,
  KanbanColumnContext,
  KanbanColumnTemplate,
} from './kanban-types.js';
import { getPositiveNumber } from './kanban-layout.js';
import {
  renderCard,
  renderTitleInput,
  type CardContext,
} from './board-card.js';
import { getCellKey, type BoardModel } from './board-model.js';
import { getBoardUi } from './board-state.js';
import { getCardWindow } from './board-window.js';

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

/** Computes the flex and inline-size limits of one column. */
function resolveColumnSizing(
  { host, defaultWidth }: ColumnContext,
  column: KanbanColumn,
): Record<string, string | undefined> {
  const isFluid = host.columnWidthMode === 'fluid';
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
): TemplateResult | typeof nothing {
  const total = model.totals.get(column.id) ?? 0;
  const shown = model.shown.get(column.id) ?? 0;
  if (!host.showColumnCount && column.limit === undefined && !model.isFiltered)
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
    ><span class="war-kanban-sr">${label}</span></span
  >`;
}

/** Renders the reorder, rename and delete controls of a column header. */
function renderColumnActions(
  { host, text }: ColumnContext,
  column: KanbanColumn,
): unknown {
  if (host.readOnly) return nothing;
  const values = { column: column.title };
  if (!host.reorderable && !host.editable) return nothing;
  return html`<span class="war-kanban-column-actions"
    >${host.reorderable ? html`<button type="button" class="war-kanban-icon war-kanban-handle" data-handle aria-label=${text('kanbanMoveColumn', values)}>⋮⋮</button>` : nothing}${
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
): TemplateResult {
  const { host, text } = context;
  const editing = getBoardUi(host).editing;
  const title =
    editing?.kind === 'column' && editing.id === column.id
      ? renderTitleInput(column.title, text('kanbanColumnTitle'))
      : (template ??
        html`<h2>
          ${column.title}<span class="war-kanban-sr"
            >${getColumnName(context, column)}</span
          >
        </h2>`);
  return html`<header class="war-kanban-column-header" part="column-header">
    ${host.collapsible ? html`<button type="button" class="war-kanban-icon" data-action="toggle-column" aria-expanded=${String(!collapsed)} aria-label=${text(collapsed ? 'kanbanExpand' : 'kanbanCollapse', { column: column.title })}><span class="war-kanban-chevron" aria-hidden="true">▾</span></button>` : nothing}
    ${title}${renderCount(context, column)}${collapsed ? nothing : renderColumnActions(context, column)}
  </header>`;
}

/** Renders the cards of one cell, mounting only those near the view when it is long. */
export function renderCell(
  context: ColumnContext,
  column: KanbanColumn,
  laneId: string | undefined,
): TemplateResult {
  const { host, text, model } = context;
  const ui = getBoardUi(host);
  const key = getCellKey(column.id, laneId ?? '');
  const cards = model.cells.get(key) ?? [];
  const range = getCardWindow(ui, key, cards);
  const start = range?.start ?? 0;
  const visible = range ? cards.slice(range.start, range.end) : cards;
  const target =
    ui.target?.columnId === column.id &&
    (ui.target.laneId ?? '') === (laneId ?? '')
      ? ui.target
      : undefined;
  const marker = html`<li
    class="war-kanban-drop"
    part="drop-indicator"
    role="presentation"
  ></li>`;
  return html`<ul
    class="war-kanban-cards"
    data-cell=${key}
    data-column=${column.id}
    data-lane=${laneId ?? nothing}
    ?data-virtual=${Boolean(range)}
    ?data-over=${Boolean(target)}
    ?data-blocked=${Boolean(target?.isBlocked)}
  >
    ${range ? html`<li class="war-kanban-space" role="presentation" style=${styleMap({ blockSize: `${range.before}px` })}></li>` : nothing}
    ${repeat(
      visible,
      (card) => card.id,
      (card, index) =>
        html`${target?.beforeId === card.id ? marker : nothing}${renderCard(context, card, start + index, cards.length)}`,
    )}
    ${target && target.beforeId === null ? marker : nothing}
    ${range ? html`<li class="war-kanban-space" role="presentation" style=${styleMap({ blockSize: `${range.after}px` })}></li>` : nothing}
    ${!cards.length && !target && (host.reorderable || host.editable || model.isFiltered) ? html`<li class="war-kanban-none" role="presentation">${text(model.isFiltered ? 'kanbanNoMatches' : 'kanbanNoCards')}</li>` : nothing}
  </ul>`;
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
  return html`
    <section
      class="war-kanban-column"
      part="column"
      role="group"
      data-column-id=${column.id}
      aria-labelledby=${headingId}
      tabindex=${index === 0 && !lane?.index ? '0' : '-1'}
      ?data-collapsed=${collapsed}
      ?data-over-limit=${column.limit !== undefined && count > column.limit}
      style=${styleMap(collapsed ? {} : resolveColumnSizing(context, column))}
    >
      <span id=${headingId} hidden
        >${column.title}${getColumnName(context, column)}</span
      >
      ${lane?.index ? nothing : renderColumnHeader(context, column, header, collapsed)}
      ${collapsed ? nothing : html`${renderCell(context, column, lane?.id)}${renderAddCard(context, column, lane?.id)}`}
      ${footer === null || collapsed ? nothing : html`<footer class="war-kanban-column-footer" part="column-footer">${footer}</footer>`}
    </section>
  `;
}
