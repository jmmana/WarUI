import { boxConstrain, type WarResizableBoxHandle } from '../resizable-box-model.js';
import type { ResizableBoxHost } from '../resizable-box-host.js';

/** What the drag needs from the box besides its shared state. */
type DragHost = ResizableBoxHost & {
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  getSize(): { width: number; height: number };
  readonly direction: 'ltr' | 'rtl';
  speak(message: string): void;
  text(key: string, values?: Record<string, string>): string;
  format(value: number): string;
};

interface DragState {
  pendingMove: PointerEvent | undefined;
  moveFrame: number;
  escape: (event: KeyboardEvent) => void;
}

const states = new WeakMap<object, DragState>();

/** Cancels the text selection a drag would start. */
const handleSelectStart = (event: Event): void => event.preventDefault();

/** Returns the pointer state of a box, created on its first use. */
function getState(host: DragHost): DragState {
  let state = states.get(host);
  if (!state) {
    state = { pendingMove: undefined, moveFrame: 0, escape: (event) => handleEscape(host, event) };
    states.set(host, state);
  }
  return state;
}

/** Turns a pointer delta into the width and height change a handle causes. */
function computeDragDelta(handle: WarResizableBoxHandle, dx: number, dy: number): { dw: number; dh: number } {
  return {
    dw: handle.includes('e') ? dx : handle.includes('w') ? -dx : 0,
    dh: handle.includes('s') ? dy : handle.includes('n') ? -dy : 0,
  };
}

/** Starts a drag on a handle: captures the pointer and listens for Escape. */
export function handleDragStart(host: DragHost, event: PointerEvent, handle: WarResizableBoxHandle, target: HTMLElement): void {
  if (host.disabled || event.button > 0) return;
  if (!host.send('resize-start', { handle, ...host.getSize() }, true)) return;
  try {
    target.setPointerCapture(event.pointerId);
  } catch {
    // Synthetic pointers cannot be captured.
  }
  host.drag = {
    handle,
    startX: event.clientX,
    startY: event.clientY,
    from: host.getSize(),
    shift: { ...host.shift },
    pointerId: event.pointerId,
    source: event.pointerType === 'touch' ? 'touch' : 'pointer',
  };
  host.resizing = true;
  host.ownerDocument.addEventListener('selectstart', handleSelectStart);
  host.ownerDocument.addEventListener('keydown', getState(host).escape, true);
  host.requestUpdate();
  event.preventDefault();
}

/** Applies pointer moves at most once per frame; the latest position wins. */
export function handleDragMove(host: DragHost, event: PointerEvent): void {
  if (!host.drag || event.pointerId !== host.drag.pointerId) return;
  const state = getState(host);
  state.pendingMove = event;
  const view = host.ownerDocument.defaultView;
  if (!view?.requestAnimationFrame) {
    applyPendingMove(host);
    return;
  }
  state.moveFrame ||= view.requestAnimationFrame(() => {
    state.moveFrame = 0;
    applyPendingMove(host);
  });
}

/** Applies the pending pointer move at once. */
function applyPendingMove(host: DragHost): void {
  const state = getState(host);
  const event = state.pendingMove;
  state.pendingMove = undefined;
  if (state.moveFrame) {
    host.ownerDocument.defaultView?.cancelAnimationFrame(state.moveFrame);
    state.moveFrame = 0;
  }
  if (event) applyMove(host, event);
}

/** Resizes the box to follow the pointer, moving the opposite edge when needed. */
function applyMove(host: DragHost, event: PointerEvent): void {
  const drag = host.drag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const rtl = host.direction === 'rtl';
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  const { dw, dh } = computeDragDelta(drag.handle, dx, dy);
  const lead =
    dw && !dh
      ? 'width'
      : dh && !dw
        ? 'height'
        : Math.abs(dw) >= Math.abs(dh)
          ? 'width'
          : 'height';
  const options = { ...host.getBounds(), stepSize: host.step > 1 ? host.step : 0 };
  const next = boxConstrain(drag.from.width + dw, drag.from.height + dh, options, lead);
  // The edge that does not match the flow anchor has to move the box.
  const moveX = drag.handle.includes(rtl ? 'e' : 'w') ? drag.from.width - next.width : 0;
  const moveY = drag.handle.includes('n') ? drag.from.height - next.height : 0;
  host.shift = { x: drag.shift.x + moveX * (rtl ? -1 : 1), y: drag.shift.y + moveY };
  host.commit(next, drag.source, { x: dx, y: dy }, false, drag.handle);
}

/** Ends the drag when the pointer is released or cancelled. */
export function handleDragEnd(host: DragHost, event: PointerEvent): void {
  if (!host.drag || event.pointerId !== host.drag.pointerId) return;
  applyPendingMove(host);
  handleDragStop(host, true);
}

/** Ends the current drag, removes its listeners and emits resize-end when asked. */
export function handleDragStop(host: DragHost, emit: boolean): void {
  const state = getState(host);
  state.pendingMove = undefined;
  const drag = host.drag;
  host.drag = null;
  host.ownerDocument.removeEventListener('selectstart', handleSelectStart);
  host.ownerDocument.removeEventListener('keydown', state.escape, true);
  if (!drag) return;
  host.resizing = false;
  if (emit) {
    host.persist();
    host.send('resize-end', { ...host.getSize(), source: drag.source, handle: drag.handle });
  }
  host.requestUpdate();
}

/** Puts the box back to where the drag started when Escape is pressed. */
function handleEscape(host: DragHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !host.drag) return;
  const drag = host.drag;
  host.chosen = { ...drag.from };
  host.shift = { ...drag.shift };
  host.sync();
  host.send('resize-cancel', { ...drag.from, handle: drag.handle });
  handleDragStop(host, false);
  host.send('resize-end', { ...drag.from, source: drag.source, handle: drag.handle, cancelled: true });
}

/** Resizes from the keyboard: arrows by a step, Shift+arrows by the large step, Home and End to the limits. */
export function handleKey(host: DragHost, event: KeyboardEvent, handle: WarResizableBoxHandle): void {
  if (host.disabled) return;
  const amount = (event.shiftKey ? host.largeStep : host.step) || 1;
  const map: Record<string, [number, number]> = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowDown: [0, 1],
    ArrowUp: [0, -1],
  };
  const horizontal = handle.includes('e') || handle.includes('w');
  if (event.key === 'Home' || event.key === 'End') {
    const bounds = host.getBounds();
    const now = host.getSize();
    event.preventDefault();
    const goal =
      event.key === 'Home'
        ? horizontal ? bounds.minWidth : bounds.minHeight
        : horizontal ? bounds.maxWidth : bounds.maxHeight;
    if (Number.isFinite(goal))
      applyKeyboardSize(host, horizontal ? goal : now.width, horizontal ? now.height : goal, horizontal ? 'width' : 'height');
    return;
  }
  const vector = map[event.key];
  if (!vector) return;
  event.preventDefault();
  const now = host.getSize();
  const [vx, vy] = vector;
  const vertical = handle.includes('n') || handle.includes('s');
  // The arrow always grows or shrinks the dimension the handle controls.
  let width = now.width;
  let height = now.height;
  if (horizontal && vx) width += (handle.includes('w') ? -vx : vx) * amount;
  if (vertical && vy) height += (handle.includes('n') ? -vy : vy) * amount;
  if (width === now.width && height === now.height) return;
  applyKeyboardSize(host, width, height, width !== now.width ? 'width' : 'height');
}

/** Commits a keyboard size and announces it after a short pause. */
function applyKeyboardSize(host: DragHost, width: number, height: number, lead: 'width' | 'height'): void {
  const now = host.getSize();
  const next = boxConstrain(width, height, host.getBounds(), lead);
  host.commit(next, 'keyboard', { x: next.width - now.width, y: next.height - now.height }, true);
  clearTimeout(host.announceTimer);
  host.announceTimer = setTimeout(() => {
    const size = host.getSize();
    host.speak(
      host.text('resiAnnounce', {
        width: host.format(Math.round(size.width)),
        height: host.format(Math.round(size.height)),
      }),
    );
  }, 150);
}
