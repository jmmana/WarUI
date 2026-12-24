import type { KanbanHost } from './kanban-host.js';
import { createDrag, type Drag, type Press } from './interact-drag.js';

const MOUSE_SLOP = 5;
const TOUCH_SLOP = 8;
const LONG_PRESS = 250;

/** Returns what a pointer went down on, when it can be dragged. */
function getPress(host: KanbanHost, event: PointerEvent): Press | undefined {
  if (event.button !== 0 || !host.reorderable || host.readOnly)
    return undefined;
  const target = event.composedPath()[0] as HTMLElement;
  const handle = target.closest?.('[data-handle]');
  if (!handle && target.closest?.('button, input, a, select, textarea'))
    return undefined;
  const { clientX: x, clientY: y } = event;
  const cardId = target.closest<HTMLElement>('.war-kanban-card[data-movable]')
    ?.dataset['cardId'];
  if (cardId !== undefined) return { kind: 'card', id: cardId, x, y };
  const header = target.closest('.war-kanban-column-header');
  const columnId =
    header?.closest<HTMLElement>('.war-kanban-column')?.dataset['columnId'];
  return columnId === undefined
    ? undefined
    : { kind: 'column', id: columnId, x, y };
}

/** Swallows the click that follows a drag. */
function handleClickAfterDrag(view: Window): void {
  const swallow = (event: Event): void => {
    event.stopPropagation();
    event.preventDefault();
  };
  view.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => view.removeEventListener('click', swallow, true));
}

/** Follows one pointer from press to drop. */
function handlePointer(
  host: KanbanHost,
  event: PointerEvent,
  press: Press,
  onEnd: () => void,
): { isDragging(): boolean; cancel(): void } {
  const view = host.ownerDocument.defaultView!;
  const isTouch = event.pointerType !== 'mouse';
  const needsHold =
    isTouch &&
    !(event.composedPath()[0] as HTMLElement).closest?.('[data-handle]');
  let drag: Drag | undefined;
  const begin = (): void => {
    drag = createDrag(host, press);
    if (drag && isTouch) view.navigator.vibrate?.(10);
  };
  const timer = needsHold ? setTimeout(begin, LONG_PRESS) : undefined;
  const move = (next: PointerEvent): void => {
    if (next.pointerId !== event.pointerId) return;
    const distance = Math.hypot(next.clientX - press.x, next.clientY - press.y);
    if (!drag && needsHold && distance > TOUCH_SLOP) return stop(false);
    if (!drag && !needsHold && distance > MOUSE_SLOP) begin();
    drag?.move(next.clientX, next.clientY);
  };
  const up = (next: PointerEvent): void => {
    if (next.pointerId === event.pointerId) stop(next.type === 'pointerup');
  };
  const escape = (key: KeyboardEvent): void => {
    if (key.key !== 'Escape' || !drag) return;
    key.preventDefault();
    key.stopPropagation();
    stop(false);
  };
  const stop = (drop: boolean): void => {
    clearTimeout(timer);
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', up);
    view.removeEventListener('pointercancel', up);
    view.removeEventListener('keydown', escape, true);
    if (drag) handleClickAfterDrag(view);
    drag?.end(drop);
    drag = undefined;
    onEnd();
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('keydown', escape, true);
  return { isDragging: () => Boolean(drag), cancel: () => stop(false) };
}

/** Wires dragging by mouse, pen and touch; returns the function that unwires it. */
export function createDragListeners(host: KanbanHost): () => void {
  let active: ReturnType<typeof handlePointer> | undefined;
  const down = (event: Event): void => {
    if (active) return;
    const press = getPress(host, event as PointerEvent);
    if (press)
      active = handlePointer(
        host,
        event as PointerEvent,
        press,
        () => (active = undefined),
      );
  };
  const block = (event: Event): void => {
    if (active?.isDragging() && event.cancelable) event.preventDefault();
  };
  const menu = (event: Event): void => {
    if (active) event.preventDefault();
  };
  const native = (event: Event): void => {
    if (host.reorderable) event.preventDefault();
  };
  const root = host.renderRoot;
  root.addEventListener('pointerdown', down);
  root.addEventListener('contextmenu', menu);
  root.addEventListener('dragstart', native);
  host.addEventListener('touchmove', block, { passive: false });
  return () => {
    // A drag still in progress is cancelled: nothing may drop on a removed board.
    active?.cancel();
    root.removeEventListener('pointerdown', down);
    root.removeEventListener('contextmenu', menu);
    root.removeEventListener('dragstart', native);
    host.removeEventListener('touchmove', block);
  };
}
