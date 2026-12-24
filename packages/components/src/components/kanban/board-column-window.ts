import { hasGroups } from './board-groups.js';
import { isVertical } from './board-axis.js';
import { getColumnPin } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanColumn } from './kanban-types.js';

const RAIL = 56;
const VIEWPORT = 1024;

/** A column to draw, or the width that stands for the columns left out. */
export type ColumnEntry =
  KanbanColumn | { readonly id: string; readonly space: number };

/** Tells whether the columns are windowed: a flat, horizontal board without lanes. */
export function isColumnVirtual(host: KanbanHost): boolean {
  return Boolean(
    host.virtualizeColumns &&
    !host.swimlaneField &&
    !hasGroups(host) &&
    !isVertical(host),
  );
}

/** Returns the width of a column from the options, without measuring it. */
export function getModelWidth(
  host: KanbanHost,
  column: KanbanColumn,
  defaultWidth: number,
): number {
  if (host.collapsedColumnIds?.includes(column.id))
    return host.collapsedWidth ?? RAIL;
  const chosen = host.columnWidths?.[column.id];
  if (chosen) return chosen;
  const own = host.columnWidthMode === 'fluid' ? Number(column.width) : 0;
  return own > 0 ? own : host.columnWidth || defaultWidth;
}

/** Returns the space between columns, as the styles set it. */
function getGap(host: KanbanHost): number {
  const board = host.renderRoot.querySelector('[part="board"]');
  return (board && parseFloat(getComputedStyle(board).columnGap)) || 12;
}

/** Returns the first and last positions of the columns in view, with the overscan. */
function getRange(
  host: KanbanHost,
  widths: readonly number[],
  gap: number,
): { start: number; end: number } {
  const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  const from = host.scrollLeft;
  const to = from + (board?.clientWidth || VIEWPORT);
  let left = 0;
  let start = -1;
  let end = 0;
  widths.forEach((width, at) => {
    if (left + width > from && left < to) {
      if (start < 0) start = at;
      end = at;
    }
    left += width + gap;
  });
  const overscan = Math.max(0, host.columnOverscan ?? 2);
  return {
    start: Math.max(0, Math.max(0, start) - overscan),
    end: Math.min(widths.length - 1, end + overscan),
  };
}

/** Lists what to draw: the columns in view, pinned, focused or asked for, and spaces. */
export function getColumnEntries(
  host: KanbanHost,
  columns: readonly KanbanColumn[],
  defaultWidth: number,
  forced?: string,
): readonly ColumnEntry[] {
  const widths = columns.map((column) =>
    getModelWidth(host, column, defaultWidth),
  );
  const gap = getGap(host);
  const { start, end } = getRange(host, widths, gap);
  const root = host.renderRoot as ShadowRoot;
  const focused = root.activeElement?.closest<HTMLElement>(
    '.war-kanban-column',
  )?.dataset['columnId'];
  const entries: ColumnEntry[] = [];
  let skipped: { id: string; space: number } | undefined;
  columns.forEach((column, at) => {
    const isKept =
      (at >= start && at <= end) ||
      column.id === focused ||
      column.id === forced ||
      Boolean(getColumnPin(host, column));
    if (isKept) {
      skipped = undefined;
      entries.push(column);
    } else if (skipped) skipped.space += gap + widths[at]!;
    else
      entries.push(
        (skipped = { id: `space:${column.id}`, space: widths[at]! }),
      );
  });
  return entries;
}
