/** Starts a pan on a primary-button pointer press: the offset follows the pointer until it is released. */
export function startPan(
  event: PointerEvent,
  from: readonly [number, number],
  set: (pan: [number, number]) => void,
  done?: (cancelled: boolean) => void,
): void {
  if (event.button !== 0) return;
  const start: [number, number] = [event.clientX, event.clientY];
  const id = event.pointerId;
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    set([from[0] + e.clientX - start[0], from[1] + e.clientY - start[1]]);
  };
  const stop = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    done?.(e.type === 'pointercancel');
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}
