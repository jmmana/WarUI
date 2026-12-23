import { html, nothing } from 'lit';
import { getGridSystemHost, type GridSystemHost } from '../grid-system-host.js';
import type { WarGridSystem } from '../war-grid-system.js';

/** What the interaction needs from the grid besides its shared state. */
type InteractionHost = GridSystemHost & {
  readonly direction: 'ltr' | 'rtl';
  readonly keys: Record<string, string>;
  tipText: string;
};

/** Finds the visible cell that contains an event target. */
function getCellAt(host: InteractionHost, target: EventTarget | null): HTMLElement | undefined {
  return host.cells().find((cell) => cell.contains(target as Node));
}

/** Shows the tooltip of a cell that has one, and hides it otherwise. */
function handleTipShow(host: InteractionHost, cell: HTMLElement): void {
  const text = host.read(cell, 'tooltip');
  host.tip = text ? cell : null;
  host.tipText = text ?? '';
  host.requestUpdate();
}

/** Shows the tooltip of the cell under the pointer or focus when tooltips are on. */
function handleTipEvent(host: InteractionHost, event: Event): void {
  if (!host.tooltips) return;
  const cell = getCellAt(host, event.target);
  if (cell) handleTipShow(host, cell);
}

/** Hides the tooltip. */
function handleTipEnd(host: InteractionHost): void {
  host.tip = null;
  host.tipText = '';
  host.requestUpdate();
}

/** Describes a key press as `Alt+Shift+Key`. */
function getKeyCombo(event: KeyboardEvent): string {
  return `${event.altKey ? 'Alt+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.key}`;
}

/** Finds the cell nearest to one in the direction of an arrow key. */
function getNeighbour(host: InteractionHost, from: HTMLElement, list: HTMLElement[], key: string): HTMLElement | undefined {
  const here = from.getBoundingClientRect();
  const rtl = host.direction === 'rtl';
  const [dx, dy] = (
    {
      ArrowRight: [rtl ? -1 : 1, 0],
      ArrowLeft: [rtl ? 1 : -1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    } as Record<string, [number, number]>
  )[key] ?? [0, 0];
  let best: HTMLElement | undefined;
  let score = Infinity;
  for (const cell of list) {
    if (cell === from) continue;
    const rect = cell.getBoundingClientRect();
    const mx = rect.left + rect.width / 2 - (here.left + here.width / 2);
    const my = rect.top + rect.height / 2 - (here.top + here.height / 2);
    const along = mx * dx + my * dy;
    if (along <= 0) continue;
    const value = along + Math.abs(dx ? my : mx) * 2;
    if (value < score) {
      score = value;
      best = cell;
    }
  }
  return best;
}

/** Resizes the focused cell with Shift and the arrow keys. */
function handleResizeKey(host: InteractionHost, current: HTMLElement, arrow: string): void {
  const key = host.keyOf(current);
  const now = host.getLayout().cells.find((cell) => cell.key === key)!;
  const rtl = host.direction === 'rtl';
  if (arrow === 'ArrowRight') host.resizeCell(key, now.span + (rtl ? -1 : 1));
  else if (arrow === 'ArrowLeft') host.resizeCell(key, now.span + (rtl ? 1 : -1));
  else if (arrow === 'ArrowDown') host.resizeCell(key, now.span, now.rowSpan + 1);
  else if (arrow === 'ArrowUp') host.resizeCell(key, now.span, now.rowSpan - 1);
}

/** Moves focus, reorders (Alt) or resizes (Shift) cells with the keyboard. */
function handleKey(host: InteractionHost, event: KeyboardEvent): void {
  const list = host.cells().filter((cell) => !cell.hidden);
  const at = list.findIndex((cell) => cell.contains(event.target as Node));
  if (at < 0) return;
  const current = list[at]!;
  const combo = getKeyCombo(event);
  if (!host.keys[combo]) return;
  event.preventDefault();
  const arrow = combo.replace(/^(Alt\+|Shift\+)/, '');
  if (combo.startsWith('Alt+') && host.reorderable) {
    const step = arrow === 'ArrowRight' || arrow === 'ArrowDown' ? 1 : -1;
    const all = host.cells();
    const target = list[at + step];
    if (target && host.move(all.indexOf(current), all.indexOf(target)))
      void host.updateComplete.then(() => current.focus());
    return;
  }
  if (combo.startsWith('Shift+') && host.resizableCells) return handleResizeKey(host, current, arrow);
  if (combo === 'Home') list[0]?.focus();
  else if (combo === 'End') list[list.length - 1]?.focus();
  else getNeighbour(host, current, list, arrow)?.focus();
}

/** Finds the cell whose trailing edge is under the pointer. */
function getEdgeCell(host: InteractionHost, event: PointerEvent): HTMLElement | undefined {
  const cell = getCellAt(host, event.target);
  if (!cell) return undefined;
  const rect = cell.getBoundingClientRect();
  const near = host.direction === 'rtl' ? event.clientX - rect.left : rect.right - event.clientX;
  return near <= 12 ? cell : undefined;
}

/** Shows the resize cursor over a cell edge. */
function handleHover(host: InteractionHost, event: PointerEvent): void {
  if (!host.resizableCells || event.buttons) return;
  host.style.cursor = getEdgeCell(host, event) ? 'ew-resize' : '';
}

/** Follows the pointer to change the span of the cell whose edge was grabbed. */
function handleCellResize(host: InteractionHost, event: PointerEvent, cell: HTMLElement): void {
  const key = host.keyOf(cell);
  const rtl = host.direction === 'rtl';
  const start = cell.getBoundingClientRect();
  const unit = start.width / Math.max(1, host.getLayout().cells.find((c) => c.key === key)!.span);
  cell.setAttribute('data-resizing', '');
  const move = (e: PointerEvent) => {
    const width = rtl ? start.right - e.clientX : e.clientX - start.left;
    host.resizeCell(key, Math.max(1, Math.round(width / unit)));
  };
  const up = () => {
    cell.removeAttribute('data-resizing');
    host.ownerDocument.removeEventListener('pointermove', move);
    host.ownerDocument.removeEventListener('pointerup', up);
  };
  host.ownerDocument.addEventListener('pointermove', move);
  host.ownerDocument.addEventListener('pointerup', up);
  event.preventDefault();
}

/** Follows the pointer to move a cell onto the cell it is released over. */
function handleCellDrag(host: InteractionHost, event: PointerEvent, cell: HTMLElement, list: HTMLElement[]): void {
  const origin = { x: event.clientX, y: event.clientY };
  let isMoved = false;
  const move = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 5) {
      isMoved = true;
      cell.setAttribute('data-dragging', '');
    }
  };
  const up = (e: PointerEvent) => {
    host.ownerDocument.removeEventListener('pointermove', move);
    host.ownerDocument.removeEventListener('pointerup', up);
    cell.removeAttribute('data-dragging');
    if (!isMoved) return;
    const target = list.find((other) => {
      const rect = other.getBoundingClientRect();
      return other !== cell && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    });
    const all = host.cells();
    if (target) host.move(all.indexOf(cell), all.indexOf(target));
  };
  host.ownerDocument.addEventListener('pointermove', move);
  host.ownerDocument.addEventListener('pointerup', up);
}

/** Starts a cell resize or drag from a primary-button press. */
function handlePointerDown(host: InteractionHost, event: PointerEvent): void {
  if (event.button !== 0) return;
  if (host.resizableCells) {
    const cell = getEdgeCell(host, event);
    if (cell) return handleCellResize(host, event, cell);
  }
  if (!host.reorderable) return;
  const list = host.cells().filter((cell) => !cell.hidden);
  const cell = list.find((candidate) => candidate.contains(event.target as Node));
  if (cell) handleCellDrag(host, event, cell, list);
}

/** Routes a keyboard, pointer, focus or mouse event of the grid to its handler. */
export function handleEvent(host: InteractionHost, event: Event): void {
  switch (event.type) {
    case 'keydown':
      return handleKey(host, event as KeyboardEvent);
    case 'pointerdown':
      return handlePointerDown(host, event as PointerEvent);
    case 'pointermove':
      return handleHover(host, event as PointerEvent);
    case 'focusin':
    case 'mouseover':
      return handleTipEvent(host, event);
    case 'focusout':
    case 'mouseout':
      return handleTipEnd(host);
  }
}

/** The tooltip of the hovered or focused cell. */
export function render(element: WarGridSystem): unknown {
  const host = getGridSystemHost(element);
  return host.tip
    ? html`<div class="badge" role="tooltip" part="tooltip">
        ${(host as unknown as InteractionHost).tipText}
      </div>`
    : nothing;
}
