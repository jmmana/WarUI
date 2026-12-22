/** Starts a pan on a primary-button pointer press: the offset follows the pointer until it is released. */
export function startPan(
  event: PointerEvent,
  from: readonly [number, number],
  set: (pan: [number, number]) => void,
): void {
  if (event.button !== 0) return;
  const start: [number, number] = [event.clientX, event.clientY];
  const move = (e: PointerEvent) =>
    set([from[0] + e.clientX - start[0], from[1] + e.clientY - start[1]]);
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}
