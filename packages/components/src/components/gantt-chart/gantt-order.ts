/** Which side the table is on; panes that move keep their scroll and focus. */
import type { ReactiveController } from 'lit';
import { focusCell } from './gantt-focus.js';
import { applyDragEnd } from './gantt-splitter.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const getSeen = (host: WarGanttChart) => {
  const cell = host.shadowRoot?.activeElement as HTMLElement | null;
  const id = cell?.closest<HTMLElement>('.row')?.dataset['id'];
  return {
    top: host.bodyScrollTop,
    grid: host.gridScrollLeft,
    lane: host.timelineScrollLeft,
    focus: id ? { id, column: Number(cell.dataset['col']) } : undefined,
  };
};

/** Restores what a move in the page loses, and tells the change. */
export function createOrderController(host: WarGanttChart): ReactiveController {
  let shown: 'start' | 'end' | undefined;
  let seen: ReturnType<typeof getSeen> | undefined;
  const getSide = () => host.layout?.gridPosition ?? 'start';
  return {
    hostUpdate: () => {
      if (!shown || shown === getSide()) return;
      // A drag would go on backwards: it ends here, keeping its width.
      applyDragEnd(host);
      seen = getSeen(host);
    },
    hostUpdated: () => {
      const side = getSide();
      const before = shown;
      shown = side;
      if (!seen || before === undefined || before === side) return;
      host.bodyScrollTop = seen.top;
      host.gridScrollLeft = seen.grid;
      host.timelineScrollLeft = seen.lane;
      if (seen.focus) focusCell(host, seen.focus.id, seen.focus.column);
      seen = undefined;
      const detail = { reason: 'gridPosition' as const };
      host.onLayoutChange?.(detail);
      host.emitEvent('layout-change', detail);
    },
  };
}
