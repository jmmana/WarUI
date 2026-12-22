import type { ReactiveController } from 'lit';
import type { WarGanttColumn } from './gantt-types.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Gives a column a width of at least 40 pixels. */
export function applyColumnWidth(
  host: WarGanttChart,
  column: WarGanttColumn,
  wanted: number,
): number {
  const width = Math.max(40, Math.round(wanted));
  host.columnWidths = { ...host.columnWidths, [column.field]: width };
  return width;
}

/** Moves the table cells sideways without drawing again. */
export function applyTableScroll(host: WarGanttChart, wanted: number): void {
  const { sum, tableWidth, showTable, showLane } = computePanes(host);
  const room = showTable && showLane ? Math.max(0, sum - tableWidth) : 0;
  const x = Math.max(0, Math.min(room, wanted));
  host.tableScroll = x;
  host.renderRoot
    .querySelector<HTMLElement>('.frame')
    ?.style.setProperty('--tx', `${x}px`);
  const bar = host.renderRoot.querySelector<HTMLElement>('.pane-scroll');
  if (bar && Math.abs(Math.abs(bar.scrollLeft) - x) > 1)
    bar.scrollLeft = host.viewport.isRtl ? -x : x;
}

/** Scrolls the table so that a focused cell is whole. */
function applyCellView(host: WarGanttChart, cell: HTMLElement): void {
  const table = cell.closest<HTMLElement>('.table');
  if (!table) return;
  const view = table.getBoundingClientRect();
  const box = cell.getBoundingClientRect();
  const [start, end] = host.viewport.isRtl
    ? [view.right - box.right, view.right - box.left]
    : [box.left - view.left, box.right - view.left];
  if (start < 0) applyTableScroll(host, host.tableScroll + start);
  else if (end > view.width)
    applyTableScroll(
      host,
      host.tableScroll + Math.min(start, end - view.width),
    );
}

/** The sideways wheel over the table, and focus on a cell that is out of view. */
export function createPaneController(host: WarGanttChart): ReactiveController {
  const handleWheel = (event: WheelEvent) => {
    const isOverTable = event
      .composedPath()
      .some((item) => (item as Element).classList?.contains('table'));
    const delta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!isOverTable || !delta) return;
    event.preventDefault();
    applyTableScroll(
      host,
      host.tableScroll + delta * (host.viewport.isRtl ? -1 : 1),
    );
  };
  const handleFocus = (event: Event) =>
    applyCellView(host, event.composedPath()[0] as HTMLElement);
  const connect = () => {
    host.renderRoot.addEventListener('focusin', handleFocus);
    host.addEventListener('wheel', handleWheel, { passive: false });
  };
  return {
    hostConnected: connect,
    hostDisconnected: () => {
      host.renderRoot.removeEventListener('focusin', handleFocus);
      host.removeEventListener('wheel', handleWheel);
    },
    // A wider column or pane can leave the old scroll out of range.
    hostUpdated: () => applyTableScroll(host, host.tableScroll),
  };
}

/** Follows a pointer on a handle until it is released. */
function handleHandleDrag(
  host: WarGanttChart,
  event: PointerEvent,
  handleMove: (delta: number) => void,
  handleDrop?: () => void,
): void {
  if (event.button !== 0) return;
  event.preventDefault();
  const handle = event.currentTarget as HTMLElement;
  const start = event.clientX;
  const move = (e: PointerEvent) =>
    handleMove((e.clientX - start) * (host.viewport.isRtl ? -1 : 1));
  const stop = () => {
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', stop);
    handle.removeEventListener('pointercancel', stop);
    handleDrop?.();
  };
  handle.setPointerCapture?.(event.pointerId);
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', stop);
  handle.addEventListener('pointercancel', stop);
}

/** Resizes the table pane from a drag of the divider. */
export function handleDividerDrag(
  host: WarGanttChart,
  event: PointerEvent,
): void {
  const from = computePanes(host).tableWidth;
  handleHandleDrag(host, event, (delta) => {
    host.tableWidth = Math.max(80, Math.round(from + delta));
  });
}

/** Resizes a column from a drag of its handle. */
export function handleGripDrag(
  host: WarGanttChart,
  event: PointerEvent,
  column: WarGanttColumn,
): void {
  const from = column.width ?? 120;
  let width = from;
  handleHandleDrag(
    host,
    event,
    (delta) => (width = applyColumnWidth(host, column, from + delta)),
    () => {
      if (width !== from)
        host.emitEvent('column-resize', { field: column.field, width });
    },
  );
}

/** Resizes the table pane with arrows, Home and End. */
export function handleDividerKey(
  host: WarGanttChart,
  event: KeyboardEvent,
): void {
  const { tableWidth, sum } = computePanes(host);
  const step = event.shiftKey ? 64 : 16;
  const back = host.viewport.isRtl ? 'ArrowRight' : 'ArrowLeft';
  const ahead = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  let next: number;
  if (event.key === back) next = tableWidth - step;
  else if (event.key === ahead) next = tableWidth + step;
  else if (event.key === 'Home') next = 80;
  else if (event.key === 'End') next = sum;
  else return;
  event.preventDefault();
  host.tableWidth = Math.max(80, Math.min(sum, next));
}
