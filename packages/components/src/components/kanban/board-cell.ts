import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';
import type { KanbanHost } from './kanban-host.js';
import { isVertical } from './board-axis.js';
import { renderCard } from './board-card.js';
import type { ColumnContext } from './board-column.js';
import { hasEmptyColumn, renderEmptyColumn } from './board-empty.js';
import { getCellKey } from './board-model.js';
import { getBoardUi, type DropTarget } from './board-state.js';
import { renderKeptList } from './keep-repeat.js';
import {
  renderCellShell,
  renderItemShell,
  VIRTUAL_THRESHOLD,
} from './board-shell.js';
import { getCardWindow, type CardRow } from './board-window.js';

/** Renders the empty height that stands for cards not mounted. */
function renderSpace(height: number): TemplateResult {
  return html`<li
    class="war-kanban-space"
    role="presentation"
    style=${styleMap({ blockSize: `${Math.max(0, height)}px` })}
  ></li>`;
}

/** Returns the id of the placeholder of a cell, so the column can point at it. */
function getEmptyId(columnId: string, laneId = ''): string {
  return `war-kanban-empty-${encodeURIComponent(columnId)}-${encodeURIComponent(laneId)}`;
}

/** Returns the drop position when it is in this cell. */
function getCellTarget(
  host: KanbanHost,
  columnId: string,
  laneId: string | undefined,
): DropTarget | undefined {
  const drop = getBoardUi(host).target;
  return drop?.columnId === columnId && (drop.laneId ?? '') === (laneId ?? '')
    ? drop
    : undefined;
}

/** Returns the id of the placeholder a cell draws, or undefined when it draws none. */
export function getDrawnEmptyId(
  context: ColumnContext,
  column: KanbanColumn,
  laneId: string | undefined,
): string | undefined {
  const { host, model } = context;
  const isDrawn =
    !model.cells.get(getCellKey(column.id, laneId ?? ''))?.length &&
    !getCellTarget(host, column.id, laneId) &&
    hasEmptyColumn(context, column);
  return isDrawn ? getEmptyId(column.id, laneId) : undefined;
}

/** Returns the rows to draw for a cell and remembers the range it mounts. */
function getCellRows(
  host: KanbanHost,
  columnId: string,
  key: string,
  cards: readonly KanbanCard[],
): { rows: readonly CardRow[]; isVirtual: boolean } {
  const ui = getBoardUi(host);
  const root = host.renderRoot as ShadowRoot;
  const focused = root.activeElement as HTMLElement | null | undefined;
  const range = getCardWindow(
    ui,
    key,
    cards,
    host.scrollMode === 'board' || isVertical(host)
      ? { enabled: false }
      : host.virtualization?.cards,
    focused?.dataset['cardId'],
  );
  if (!range) {
    ui.ranges.delete(key);
    return { rows: cards.map((_, at) => at), isVirtual: false };
  }
  ui.ranges.set(key, {
    columnId,
    startIndex: range.start,
    endIndex: range.end - 1,
  });
  return { rows: range.rows, isVirtual: true };
}

/** Renders the cards of one cell, windowed when long; a grid needs rows, so an empty one stays a list. */
export function renderCell(
  context: ColumnContext,
  column: KanbanColumn,
  laneId: string | undefined,
): TemplateResult {
  const { host, model } = context;
  const key = getCellKey(column.id, laneId ?? '');
  const cards = model.cells.get(key) ?? [];
  const { rows, isVirtual } = getCellRows(host, column.id, key, cards);
  const target = getCellTarget(host, column.id, laneId);
  const marker = html`<li
    class="war-kanban-drop"
    part="drop-indicator"
    role="presentation"
  ></li>`;
  const isGrid = host.keyboard?.semantics === 'grid' && cards.length > 0;
  const isLong =
    cards.length > VIRTUAL_THRESHOLD && host.scrollMode !== 'board';
  return renderCellShell(
    {
      key,
      columnId: column.id,
      laneId,
      role: isGrid ? 'grid' : null,
      label: isGrid ? column.title : null,
      isMultiple: isGrid && host.selectionMode === 'multiple' ? 'true' : null,
      isLong,
      isVirtual,
      isOver: Boolean(target),
      isBlocked: Boolean(target?.isBlocked),
    },
    renderKeptList(
      rows,
      (row, at) => (typeof row === 'number' ? cards[row]!.id : at),
      (row) => {
        if (typeof row !== 'number') return renderSpace(row.space);
        const card = cards[row]!;
        return renderItemShell(
          target?.beforeId === card.id ? marker : nothing,
          renderCard(context, card, row, cards.length),
        );
      },
      'data-card-id',
    ),
    target && target.beforeId === null ? marker : nothing,
    !cards.length && !target
      ? renderEmptyColumn(context, column, getEmptyId(column.id, laneId))
      : nothing,
  );
}
