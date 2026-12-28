import type { KanbanHost } from './kanban-host.js';
import { getPositiveNumber } from './kanban-layout.js';
import type { KanbanColumn } from './kanban-types.js';

/* Shared by the first render and the board code, so no column moves. */

/** Returns the width styles of a column of a horizontal board. */
export function getColumnSizing(
  host: KanbanHost,
  column: KanbanColumn,
  defaultWidth: number,
): Record<string, string | undefined> {
  const isFluid = host.columnWidthMode === 'fluid';
  const override = isFluid ? getPositiveNumber(column.width, 0) : 0;
  const chosen = host.columnWidths?.[column.id];
  if (chosen || override || !isFluid) {
    const width =
      chosen || override || getPositiveNumber(host.columnWidth, defaultWidth);
    // Firefox and WebKit size a group by content, not by `flex-basis`.
    return {
      flex: `0 0 ${width}px`,
      inlineSize: host.columns.some((item) => item.children?.length)
        ? `${width}px`
        : undefined,
    };
  }
  const min = getPositiveNumber(
    column.minWidth,
    getPositiveNumber(host.columnMinWidth, 0),
  );
  const max = getPositiveNumber(
    column.maxWidth,
    getPositiveNumber(host.columnMaxWidth, Infinity),
  );
  return {
    flex: `${getPositiveNumber(column.flex, 1)} 1 0px`,
    minInlineSize: min ? `${min}px` : undefined,
    maxInlineSize: Number.isFinite(max) ? `${Math.max(min, max)}px` : undefined,
  };
}
