/**
 * Where the pointer layer listens. The element and its shadow root keep their
 * listeners for life, so they are added once; the document ones last as long as
 * the element is connected.
 */
import { listen, track } from './teardown.js';
import {
  type Host,
  rec,
  wired,
  drags,
  gate,
  priv,
} from './war-color-picker-pointer-internals.js';
import {
  queued,
  frames,
  geo,
  move,
  up,
  cancel,
} from './war-color-picker-pointer-drag.js';
import { down, afterDown } from './war-color-picker-pointer-press.js';
import { handleWheel } from './war-color-picker-pointer-wheel.js';

const bound = new WeakSet<Host>();

/** Drops the per-host gesture state when the host is torn down. */
function handleTeardown(h: Host): void {
  wired.delete(h);
  drags.delete(h);
  queued.delete(h);
  const handle = frames.get(h);
  if (handle !== undefined)
    h.ownerDocument.defaultView?.cancelAnimationFrame(handle);
  frames.delete(h);
  geo.get(h)?.drop();
  geo.delete(h);
}

/** Re-dispatches an arrow key swapped for right-to-left mirroring. */
function handleMirroredArrowKey(h: Host, k: KeyboardEvent): void {
  if (
    gate.busy ||
    !h.hasAttribute('data-rtl-mirror') ||
    !(k.key === 'ArrowLeft' || k.key === 'ArrowRight') ||
    !(k.target as Element).closest?.('.slider')
  )
    return;
  k.stopImmediatePropagation();
  gate.busy = true;
  try {
    k.target!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  } finally {
    gate.busy = false;
  }
}

/**
 * Listens on the document for the pointer and key events of a drag, until the
 * element disconnects. A second call while connected does nothing.
 */
export function applyDocumentListeners(h: Host): void {
  if (wired.has(h) || !h.isConnected) return;
  wired.add(h);
  track(h, () => handleTeardown(h));
  const add = <T extends Event>(type: string, handle: (event: T) => void) =>
    listen(
      h,
      h.ownerDocument,
      type,
      (event) => {
        if (h.isConnected) handle(event as T);
      },
      true,
    );
  add<PointerEvent>('pointermove', (e) => move(h, e));
  add<PointerEvent>('pointerup', (e) => up(h, e));
  add<PointerEvent>('pointercancel', () => cancel(h, 'pointercancel'));
  add<KeyboardEvent>('keydown', (e) => {
    if (e.key !== 'Escape' || !drags.has(h)) return;
    e.stopImmediatePropagation();
    cancel(h, 'escape');
  });
}

/** Adds the gesture listeners of the element and its shadow root, once. */
export function applyGestureListeners(h: Host): void {
  const root = h.shadowRoot;
  if (!root || bound.has(h)) return;
  bound.add(h);
  root.addEventListener(
    'pointerdown',
    (e) => {
      // A press can come before the update that follows a reconnection.
      applyDocumentListeners(h);
      down(h, e as PointerEvent);
    },
    true,
  );
  root.addEventListener('pointerdown', (e) => afterDown(h, e as PointerEvent));
  // On the host: Chromium ignores a wheel listener on a shadow root.
  h.addEventListener('wheel', (e) => handleWheel(h, e), { passive: false });
  root.addEventListener('contextmenu', (e) => {
    if ((e.target as Element).closest?.('.thumb')) e.preventDefault();
  });
  root.addEventListener('lostpointercapture', (e) => {
    const g = priv(h).gesture;
    if (
      g &&
      drags.has(h) &&
      rec(h).capturePointer !== false &&
      (e as PointerEvent).pointerId === g.pointerId
    )
      cancel(h, 'lostpointercapture');
  });
  root.addEventListener(
    'keydown',
    (e) => handleMirroredArrowKey(h, e as KeyboardEvent),
    true,
  );
}
