import type { WarDockManager } from '../war-dock-manager.js';
import {
  applySizes,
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
import { handleAnimationEnd } from './animate.js';
import { handleGhostEnd, renderGhost } from './ghost.js';
import { getSnappedDelta } from './snap.js';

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
  /** Alt turns snapping off. */
  isFree: boolean;
}

/** How far the pointer moved along the split, in logical direction. */
function computeDelta(drag: Drag): number {
  const rtl =
    getResizeHost(drag.host).direction === 'rtl' && !drag.vertical ? -1 : 1;
  return drag.resize.space > 1 ? (drag.at - drag.start) * rtl : 0;
}

/** The movement of the splitter, snapped unless Alt is held. */
function computeSnapped(drag: Drag): number {
  const delta = computeDelta(drag);
  const snapped = drag.isFree
    ? delta
    : getSnappedDelta(drag.host, drag.resize, delta);
  drag.sash.toggleAttribute(
    'data-snapped',
    !drag.isFree && !!drag.resize.snapped,
  );
  return snapped;
}

/**
 * Writes the sizes under the pointer, or only moves the ghost line, and shows a
 * collapse that would follow.
 */
function applyPointer(drag: Drag, isFinal = false): void {
  drag.frame = 0;
  const delta = computeSnapped(drag);
  if (drag.resize.node['resizeMode'] === 'ghost' && !isFinal)
    renderGhost(drag.host, drag.resize, drag.sash, delta, drag.at - drag.start);
  else applyDrag(drag.host, drag.resize, delta);
  drag.sash.toggleAttribute(
    'data-collapse-preview',
    isBelowThreshold(drag.host, drag.resize, delta) !== null,
  );
}

/** Ends the drag and announces it; a release below a threshold collapses. */
function closeDrag(drag: Drag, end: DragEnd): void {
  const { host, resize, view, frame } = drag;
  view.cancelAnimationFrame(frame);
  const isGhost = resize.node['resizeMode'] === 'ghost';
  handleGhostEnd(resize, drag.sash);
  // A ghost drag writes its sizes only now.
  if (end === 'keep' && (frame || (isGhost && resize.started)))
    applyPointer(drag, true);
  if (end === 'restore' && resize.started) applyStart(host, resize);
  host.removeAttribute('data-resizing');
  drag.sash.removeAttribute('data-collapse-preview');
  drag.sash.removeAttribute('data-snapped');
  if (end === 'keep' && resize.started)
    setMemory(host, resize, computeDelta(drag));
  if (resize.started)
    emitResize(host, 'war-resize-end', resize, end !== 'keep');
  const target = isBelowThreshold(drag.host, resize, computeDelta(drag));
  if (end === 'keep' && resize.started && target !== null)
    void toggleCollapsed(host, resize.order, target, true, 'pointer');
}

/** Reads the pointer and waits for the next frame to write. */
function handleMove(drag: Drag, event: PointerEvent): void {
  drag.at = drag.vertical ? event.clientY : event.clientX;
  drag.isFree = event.altKey;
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
  // A drag takes over a moving split from where its panes are now.
  if (handleAnimationEnd(split)) applySizes(host, resize, resize.before);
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
      isFree: event.altKey,
    },
    onClose,
  );
}
