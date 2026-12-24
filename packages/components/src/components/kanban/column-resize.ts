import { html, nothing, type TemplateResult } from 'lit';
import { getWidthLimits, setColumnWidth } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanText } from './kanban-text.js';
import type { KanbanColumn } from './kanban-types.js';

const STEP = 10;
const BIG_STEP = 50;

/** Renders the end edge of a column that the user can drag or move with the arrows. */
export function renderResizer(
  host: KanbanHost,
  text: KanbanText,
  column: KanbanColumn,
): TemplateResult | typeof nothing {
  if (!host.resizableColumns || column.resizable === false) return nothing;
  const { min, max } = getWidthLimits(host, column);
  const now = host.columnWidths?.[column.id] ?? column.width;
  return html`<div
    class="war-kanban-resizer"
    part="resizer"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    aria-label=${text('kanbanResizeColumn', { column: column.title })}
    aria-valuemin=${min}
    aria-valuemax=${max}
    aria-valuenow=${now ?? host.columnWidth}
    data-resize=${column.id}
  ></div>`;
}

/** Ends a resize, telling the app once. */
function handleResizeEnd(host: KanbanHost, columnId: string): void {
  const width = host.columnWidths?.[columnId];
  if (width !== undefined) host.emit('column-resize-end', { columnId, width });
}

/** Returns the drawn width of the column of a handle. */
function getWidth(handle: HTMLElement): number {
  return handle.parentElement!.getBoundingClientRect().width;
}

/** Follows one pointer on a resize handle; returns the function that cancels it. */
export function handleResizeStart(
  host: KanbanHost,
  event: PointerEvent,
): (() => void) | undefined {
  const handle = (event.target as HTMLElement).closest<HTMLElement>(
    '[data-resize]',
  );
  if (!handle || event.button !== 0) return undefined;
  event.preventDefault();
  const view = host.ownerDocument.defaultView!;
  const columnId = handle.dataset['resize']!;
  const sign = host.direction === 'rtl' ? -1 : 1;
  const from = { x: event.clientX, width: getWidth(handle) };
  let isResized = false;
  const move = (next: PointerEvent): void => {
    if (next.pointerId !== event.pointerId) return;
    isResized = true;
    const width = from.width + sign * (next.clientX - from.x);
    setColumnWidth(host, columnId, width);
  };
  const stop = (): void => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', stop);
    view.removeEventListener('pointercancel', stop);
    if (isResized) handleResizeEnd(host, columnId);
    isResized = false;
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', stop);
  view.addEventListener('pointercancel', stop);
  return stop;
}

/** Resizes with the arrows: 10px a press, 50px with Shift. */
export function handleResizeKey(host: KanbanHost, event: KeyboardEvent): void {
  const handle = event.target as HTMLElement;
  const columnId = handle.dataset?.['resize'];
  if (columnId === undefined) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const step = event.shiftKey ? BIG_STEP : STEP;
  const current = host.columnWidths?.[columnId] ?? getWidth(handle);
  setColumnWidth(
    host,
    columnId,
    current + (event.key === forward ? step : -step),
  );
  handleResizeEnd(host, columnId);
}

/** Gives a column its own width again. */
export function handleResizeReset(host: KanbanHost, event: Event): void {
  const columnId = (event.target as HTMLElement).dataset?.['resize'];
  if (columnId === undefined || !host.columnWidths) return;
  const widths = { ...host.columnWidths };
  delete widths[columnId];
  host.columnWidths = widths;
}

/** Watches what columns need after drawing: resize by pointer and columns that start collapsed. */
export function createColumnWatcher(host: KanbanHost): {
  connect(): void;
  disconnect(): void;
  update(): void;
} {
  const started = new Set<string>();
  let cancel: (() => void) | undefined;
  const down = (event: Event): void => {
    cancel = handleResizeStart(host, event as PointerEvent);
  };
  return {
    connect: () => host.renderRoot.addEventListener('pointerdown', down),
    disconnect() {
      host.renderRoot.removeEventListener('pointerdown', down);
      cancel?.();
    },
    update: () => setStartCollapsed(host, started),
  };
}

/** Collapses, once, each column that asks to start collapsed. */
function setStartCollapsed(host: KanbanHost, started: Set<string>): void {
  const ids = host.columns
    .filter((column) => column.collapsed && !started.has(column.id))
    .map((column) => column.id);
  if (!ids.length) return;
  ids.forEach((id) => started.add(id));
  // After this update, so the change draws in one of its own.
  queueMicrotask(() => {
    host.collapsedColumnIds = [
      ...new Set([...(host.collapsedColumnIds ?? []), ...ids]),
    ];
  });
}
