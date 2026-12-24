import type { WarDockManager } from '../war-dock-manager.js';
import {
  applyStart,
  createResize,
  emitResize,
  getResizeHost,
  getSplitElement,
  type Resize,
} from './session.js';
import { toggleCollapsed } from './collapse.js';
import {
  applyDrag,
  createOrigin,
  isBelowThreshold,
  setMemory,
} from './drag.js';

/** How a drag ends: keep its sizes, put the old ones back, or leave the layout. */
export type DragEnd = 'keep' | 'restore' | 'drop';

interface Drag {
  host: WarDockManager;
  sash: HTMLElement;
  view: Window;
  pointer: number;
  resize: Resize;
  vertical: boolean;
  start: number;
  at: number;
  frame: number;
}

/** How far the pointer moved along the split, in logical direction. */
function computeDelta(drag: Drag): number {
  const rtl =
    getResizeHost(drag.host).direction === 'rtl' && !drag.vertical ? -1 : 1;
  return drag.resize.space > 1 ? (drag.at - drag.start) * rtl : 0;
}

/** Writes the sizes under the pointer and shows a collapse that would follow. */
function applyPointer(drag: Drag): void {
  drag.frame = 0;
  const delta = computeDelta(drag);
  applyDrag(drag.host, drag.resize, delta);
  drag.sash.toggleAttribute(
    'data-collapse-preview',
    isBelowThreshold(drag.resize, delta) !== null,
  );
}

/** Ends the drag and announces it; a release below a threshold collapses. */
function closeDrag(drag: Drag, end: DragEnd): void {
  const { host, resize, view, frame } = drag;
  view.cancelAnimationFrame(frame);
  if (end === 'keep' && frame) applyPointer(drag);
  if (end === 'restore' && resize.started) applyStart(host, resize);
  host.removeAttribute('data-resizing');
  drag.sash.removeAttribute('data-collapse-preview');
  if (end === 'keep' && resize.started)
    setMemory(host, resize, computeDelta(drag));
  if (resize.started)
    emitResize(host, 'war-resize-end', resize, end !== 'keep');
  const target = isBelowThreshold(resize, computeDelta(drag));
  if (end === 'keep' && resize.started && target !== null)
    void toggleCollapsed(host, resize.order, target, true, 'pointer');
}

/** Reads the pointer and waits for the next frame to write. */
function handleMove(drag: Drag, event: PointerEvent): void {
  drag.at = drag.vertical ? event.clientY : event.clientX;
  drag.frame ||= drag.view.requestAnimationFrame(() => applyPointer(drag));
}

/** Listens to the splitter and to Escape until the drag ends. */
function handleDrag(drag: Drag, onClose: () => void): (end: DragEnd) => void {
  const { sash, view, pointer } = drag;
  const listeners = new AbortController();
  const close = (end: DragEnd): void => {
    listeners.abort();
    closeDrag(drag, end);
    onClose();
  };
  const listen = (type: string, run: (event: PointerEvent) => void): void =>
    sash.addEventListener(
      type,
      (event) => {
        if ((event as PointerEvent).pointerId === pointer)
          run(event as PointerEvent);
      },
      { signal: listeners.signal },
    );
  listen('pointermove', (event) => handleMove(drag, event));
  listen('pointerup', (event) => {
    handleMove(drag, event);
    close('keep');
  });
  listen('pointercancel', () => close('restore'));
  view.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close('restore');
    },
    { capture: true, signal: listeners.signal },
  );
  return close;
}

/**
 * Drags one splitter with the pointer. The layout is written and `war-resize`
 * sent once per frame; Escape puts the sizes back.
 */
export function openDrag(
  host: WarDockManager,
  sash: HTMLElement,
  event: PointerEvent,
  order: number,
  index: number,
  onClose: () => void,
): ((end: DragEnd) => void) | null {
  const view = host.ownerDocument.defaultView;
  const resize = createResize(host, order, index, 'pointer');
  if (!view || !resize) return null;
  createOrigin(host, resize);
  const split = getSplitElement(host, order);
  const vertical = split?.dataset['orientation'] === 'vertical';
  const start = vertical ? event.clientY : event.clientX;
  sash.setPointerCapture?.(event.pointerId);
  host.setAttribute('data-resizing', vertical ? 'vertical' : 'horizontal');
  return handleDrag(
    {
      host,
      sash,
      view,
      pointer: event.pointerId,
      resize,
      vertical,
      start,
      at: start,
      frame: 0,
    },
    onClose,
  );
}
