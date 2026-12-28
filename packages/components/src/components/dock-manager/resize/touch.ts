import type { SplitterLooks } from './appearance.js';

/** How far a finger may move while it waits, before it counts as a swipe. */
const SLOP = 8;

/**
 * Waits for a long press on a splitter. A move, a lift or a cancel before the
 * delay gives up, so a swipe scrolls the page as usual. Returns how to give up
 * while it still waits.
 */
function openLongPress(
  sash: HTMLElement,
  event: PointerEvent,
  delay: number,
  onPress: () => void,
): () => void {
  const view = sash.ownerDocument.defaultView;
  const listeners = new AbortController();
  let isPressed = false;
  const stop = (): void => {
    view?.clearTimeout(timer);
    listeners.abort();
  };
  const timer = view?.setTimeout(() => {
    isPressed = true;
    onPress();
  }, delay);
  const listen = (type: string, run: (event: PointerEvent) => void): void =>
    sash.addEventListener(
      type,
      (next) => {
        const pointer = next as PointerEvent;
        if (pointer.pointerId === event.pointerId) run(pointer);
      },
      { signal: listeners.signal },
    );
  listen('pointermove', (next) => {
    const moved = Math.hypot(
      next.clientX - event.clientX,
      next.clientY - event.clientY,
    );
    if (!isPressed && moved > SLOP) stop();
  });
  listen('pointerup', stop);
  listen('pointercancel', stop);
  // Once pressed, the finger drags the splitter and must not scroll.
  sash.addEventListener(
    'touchmove',
    (next) => {
      if (isPressed) next.preventDefault();
    },
    { passive: false, signal: listeners.signal },
  );
  return () => {
    if (!isPressed) stop();
  };
}

/**
 * Starts at once, or after a long press when a finger is asked to wait; then
 * it returns how to give the wait up.
 */
export function handlePress(
  sash: HTMLElement,
  event: PointerEvent,
  looks: SplitterLooks,
  onPress: () => void,
): (() => void) | undefined {
  if (event.pointerType !== 'touch' || looks.touchActivation !== 'longPress') {
    onPress();
    return undefined;
  }
  return openLongPress(sash, event, looks.longPressDelay ?? 400, onPress);
}
