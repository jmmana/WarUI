import type { AutocompleteHost } from './autocomplete-host.js';

/** Handles the pointer press that may start a swipe to dismiss the sheet. */
export function handleSheetPointerDown(host: AutocompleteHost, event: PointerEvent): void {
  if (!host.swipeToDismiss || !host.inSheetMode) return;
  const target = event.target as Element;
  const zone = target.closest('[part=sheet-header]')
    ? 'header'
    : target.closest('[part=sheet-handle]')
      ? 'handle'
      : 'content';
  const list = event.currentTarget as HTMLElement;
  const ok =
    zone !== 'content' ||
    (host.swipeHandle === 'sheet' &&
      host.swipeFromContent === 'whenScrolledToTop' &&
      list.scrollTop === 0);
  if (!ok) return;
  if (zone === 'header' && host.swipeHandle === 'handle') return;
  host.swipe = { y: event.clientY, t: event.timeStamp, dy: 0 };
  host.emit('swipe-start', { zone });
  const move = (e: PointerEvent): void => {
    if (!host.swipe) return;
    host.swipe.dy = Math.max(0, e.clientY - host.swipe.y);
    list.style.transform = `translateY(${host.swipe.dy}px)`;
  };
  const up = (e: PointerEvent): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    const sw = host.swipe;
    host.swipe = undefined;
    if (!sw) return;
    const velocity = sw.dy / Math.max(1, e.timeStamp - sw.t);
    const dismiss =
      sw.dy >= host.swipeDismissThreshold ||
      velocity >= host.swipeVelocityThreshold;
    host.emit('swipe-end', { distance: sw.dy, velocity, dismissed: dismiss });
    list.style.removeProperty('transform');
    if (dismiss) host.closeSheet('swipe');
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}
