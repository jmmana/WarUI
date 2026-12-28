/** Columns that stay in view while the table scrolls sideways. */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { getCollapsed } from './gantt-collapse.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Leading columns asked to stay: `frozenColumnCount`, or `frozen` on each. */
function getAskedWidths(host: WarGanttChart): number[] {
  const { columns, showTable } = computePanes(host);
  if (!showTable) return [];
  let count = host.layout?.frozenColumnCount ?? 0;
  if (!count) {
    const free = columns.findIndex((column) => !column.frozen);
    count = free < 0 ? columns.length : free;
  }
  // A part of a column or less than none counts as none.
  return columns
    .slice(0, Math.max(0, Math.floor(count) || 0))
    .map((column) => column.width ?? 120);
}

/** The widths to freeze; none when they would fill the table. */
export function getFrozenWidths(
  host: WarGanttChart,
  seen?: Set<number>,
): number[] {
  const widths = getAskedWidths(host);
  const total = widths.reduce((sum, width) => sum + width, 0);
  const { tableWidth } = computePanes(host);
  if (total < tableWidth) return widths;
  // A closed pane is not a table too narrow for its columns.
  if (seen && widths.length && !seen.has(total) && !getCollapsed(host)) {
    seen.add(total);
    devWarn(
      'war-gantt-chart',
      `Frozen columns take ${total}px of a ${tableWidth}px table; none is frozen.`,
    );
  }
  return [];
}

/** Pins the first cells of every row of the table at their places. */
function applyFrozen(host: WarGanttChart, widths: readonly number[]): void {
  const rows = host.renderRoot.querySelectorAll<HTMLElement>(
    '.grid-pane .head, .grid-pane .row',
  );
  for (const row of rows) {
    let start = 0;
    [...row.children].forEach((cell, at) => {
      const { style } = cell as HTMLElement;
      const isFrozen = at < widths.length;
      cell.classList.toggle('frozen', isFrozen);
      style.insetInlineStart = isFrozen ? `${start}px` : '';
      if (isFrozen) start += widths[at]!;
    });
  }
}

/** Freezes the leading columns after each drawing. */
export function createFrozenController(
  host: WarGanttChart,
): ReactiveController {
  const warned = new Set<number>();
  return {
    hostUpdated: () => {
      const widths = getFrozenWidths(host, warned);
      // Nothing frozen now or before: no cell is walked.
      if (!widths.length && !host.hasAttribute('data-frozen')) return;
      host.toggleAttribute('data-frozen', widths.length > 0);
      applyFrozen(host, widths);
    },
  };
}
