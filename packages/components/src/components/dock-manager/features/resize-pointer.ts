import type { WarDockManager } from '../war-dock-manager.js';
import { computeSizes } from './resize-model.js';
import {
  applySizes,
  createResize,
  emitResize,
  getResizeHost,
  getSplitElement,
  type Resize,
} from './resize-session.js';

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
): ((restore: boolean) => void) | null {
  const view = host.ownerDocument.defaultView;
  const resize = createResize(host, order, index, 'pointer');
  if (!view || !resize) return null;
  const split = getSplitElement(host, order);
  const vertical = split?.dataset['orientation'] === 'vertical';
  const rect = split?.getBoundingClientRect();
  const total = (vertical ? rect?.height : rect?.width) ?? 0;
  const flip = getResizeHost(host).direction === 'rtl' && !vertical ? -1 : 1;
  const start = vertical ? event.clientY : event.clientX;
  let at = start;
  let frame = 0;

  const write = (): void => {
    frame = 0;
    const sizes = computeSizes(
      resize.before,
      index,
      total > 0 ? ((at - start) / total) * flip : 0,
    );
    if (isSame(sizes, resize.after)) return;
    applySizes(host, resize, sizes);
    emitResize(host, 'war-resize', resize);
  };
  const move = (e: PointerEvent): void => {
    if (e.pointerId !== event.pointerId) return;
    at = vertical ? e.clientY : e.clientX;
    frame ||= view.requestAnimationFrame(write);
  };
  const close = (restore: boolean): void => {
    view.cancelAnimationFrame(frame);
    if (!restore && frame) write();
    sash.removeEventListener('pointermove', move);
    sash.removeEventListener('pointerup', up);
    sash.removeEventListener('pointercancel', cancel);
    view.removeEventListener('keydown', key, true);
    host.removeAttribute('data-resizing');
    closeResize(host, resize, restore);
    onClose();
  };
  const up = (e: PointerEvent): void => {
    if (e.pointerId !== event.pointerId) return;
    at = vertical ? e.clientY : e.clientX;
    frame ||= view.requestAnimationFrame(write);
    close(false);
  };
  const cancel = (e: PointerEvent): void => {
    if (e.pointerId === event.pointerId) close(true);
  };
  const key = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close(true);
  };

  sash.setPointerCapture?.(event.pointerId);
  sash.addEventListener('pointermove', move);
  sash.addEventListener('pointerup', up);
  sash.addEventListener('pointercancel', cancel);
  view.addEventListener('keydown', key, true);
  host.setAttribute('data-resizing', vertical ? 'vertical' : 'horizontal');
  return close;
}

/** True when two lists of shares are the same. */
function isSame(a: number[], b: number[]): boolean {
  return a.every((value, i) => value === b[i]);
}

/** Ends a resize, first putting the sizes back when it was cancelled. */
function closeResize(
  host: WarDockManager,
  resize: Resize,
  restore: boolean,
): void {
  if (restore) applySizes(host, resize, resize.before);
  emitResize(host, 'war-resize-end', resize, restore);
}
