import { computePanes } from './gantt-viewport.js';
import { applyScrollRow } from './gantt-scroll-row.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Moves the tab stop to a cell, bringing it into view. */
export function focusCell(
  host: WarGanttChart,
  id: string,
  column: number,
): void {
  host.activeId = id;
  host.activeCol = column;
  const panes = computePanes(host);
  const laneColumn = panes.showTable ? panes.columns.length : 0;
  applyScrollRow(host, id, panes.showLane && column === laneColumn);
  void host.updateComplete.then(() => {
    for (const row of host.renderRoot.querySelectorAll<HTMLElement>('.row')) {
      if (row.dataset['id'] !== id) continue;
      const cell = row.querySelector<HTMLElement>(`[data-col="${column}"]`);
      cell?.focus({ preventScroll: true });
    }
  });
}
