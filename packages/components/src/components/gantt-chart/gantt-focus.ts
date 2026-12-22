import { computePanes, applyScrollRow } from './gantt-viewport.js';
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
    const row = [...host.renderRoot.querySelectorAll('.row')].find(
      (item) => (item as HTMLElement).dataset['id'] === id,
    );
    row
      ?.querySelector<HTMLElement>(`[data-col="${column}"]`)
      ?.focus({ preventScroll: true });
  });
}
