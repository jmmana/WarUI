import type { WarDockManager } from '../war-dock-manager.js';
import { computeSizes } from './model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSplitElement,
  type Resize,
} from './session.js';

/** How a drag ends: keep its sizes, put the old ones back, or leave the layout. */
export type DragEnd = 'keep' | 'restore' | 'drop';

interface Drag {
  host: WarDockManager;
  sash: HTMLElement;
  view: Window;
  pointer: number;
  resize: Resize;
  vertical: boolean;
  total: number;
  start: number;
  at: number;
  frame: number;
}

/** Writes the sizes under the pointer and announces them. */
function applyPointer(drag: Drag): void {
  const { host, resize, total } = drag;
  drag.frame = 0;
  const flip =
    getResizeHost(host).direction === 'rtl' && !drag.vertical ? -1 : 1;
  const delta = total > 0 ? ((drag.at - drag.start) / total) * flip : 0;
  const sizes = computeSizes(resize.before, resize.index, delta);
  if (sizes.every((value, i) => value === resize.after[i])) return;
  applySizes(host, resize, sizes);
  emitResize(host, 'war-resize', resize);
}

/** Ends the drag and announces it. */
function closeDrag(drag: Drag, end: DragEnd): void {
  const { host, resize, view, frame } = drag;
  view.cancelAnimationFrame(frame);
  if (end === 'keep' && frame) applyPointer(drag);
  if (end === 'restore') applySizes(host, resize, resize.before);
  host.removeAttribute('data-resizing');
  emitResize(host, 'war-resize-end', resize, end !== 'keep');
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
  const split = getSplitElement(host, order);
  const vertical = split?.dataset['orientation'] === 'vertical';
  const rect = split?.getBoundingClientRect();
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
      total: (vertical ? rect?.height : rect?.width) ?? 0,
      start,
      at: start,
      frame: 0,
    },
    onClose,
  );
}
