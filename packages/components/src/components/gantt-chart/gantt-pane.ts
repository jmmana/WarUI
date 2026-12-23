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

/** Scrolls the table sideways so that a focused cell is whole. */
function applyCellView(host: WarGanttChart, cell: HTMLElement): void {
  const pane = cell.closest?.<HTMLElement>('.grid-pane');
  if (!pane) return;
  const view = pane.getBoundingClientRect();
  const box = cell.getBoundingClientRect();
  if (box.left < view.left) pane.scrollLeft += box.left - view.left;
  else if (box.right > view.right)
    pane.scrollLeft += Math.min(box.left - view.left, box.right - view.right);
}

/** Brings a focused cell into view. */
export function createPaneController(host: WarGanttChart): ReactiveController {
  const handleFocus = (event: Event) =>
    applyCellView(host, event.composedPath()[0] as HTMLElement);
  return {
    hostConnected: () =>
      host.renderRoot.addEventListener('focusin', handleFocus),
    hostDisconnected: () =>
      host.renderRoot.removeEventListener('focusin', handleFocus),
  };
}

/** Follows a pointer on a handle until it is released. */
function handleHandleDrag(
  host: WarGanttChart,
  event: PointerEvent,
  handle: HTMLElement,
  handleMove: (delta: number) => void,
  handleDrop?: () => void,
): void {
  if (event.button !== 0) return;
  event.preventDefault();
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
  handle: HTMLElement,
): void {
  const from = computePanes(host).tableWidth;
  handleHandleDrag(host, event, handle, (delta) => {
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
    event.currentTarget as HTMLElement,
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
