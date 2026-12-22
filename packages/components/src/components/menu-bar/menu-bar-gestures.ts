import type { MenuBarHost } from './menu-bar-host.js';

/** Records whether the last pointer was touch and reports the change. */
export function handleInput(host: MenuBarHost, event: PointerEvent): void {
  if (event.pointerType === 'touch' || event.pointerType === 'pen') {
    if (event.pointerType === 'touch' && host.lastPointer !== 'touch') {
      host.lastPointer = 'touch';
      host.fire('input-change', { mode: 'touch' });
    }
  } else if (host.lastPointer !== 'pointer') {
    host.lastPointer = 'pointer';
    host.fire('input-change', { mode: 'pointer' });
  }
}

/** Remembers where a touch swipe began. */
export function handleSwipeStart(host: MenuBarHost, event: PointerEvent): void {
  handleInput(host, event);
  if (!host.gestures || event.pointerType !== 'touch') return;
  const box = host.getBoundingClientRect();
  const rtl = host.direction === 'rtl';
  const fromStart = rtl ? box.right - event.clientX : event.clientX - box.left;
  host.swipe = {
    x: event.clientX,
    y: event.clientY,
    edge: fromStart <= 24,
    id: event.pointerId,
  };
}

/** Goes back or closes a menu when the swipe was long enough. */
export function handleSwipeEnd(host: MenuBarHost, event: PointerEvent): void {
  const start = host.swipe;
  host.swipe = undefined;
  if (!start || start.id !== event.pointerId) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  // Mostly horizontal only, so vertical scrolling is never taken over.
  if (Math.abs(dx) < host.swipeThreshold || Math.abs(dx) < Math.abs(dy) * 2)
    return;
  const rtl = host.direction === 'rtl';
  const towardStart = rtl ? dx > 0 : dx < 0;
  const menu = host.menuOf(host.opened);
  if (start.edge && !towardStart) {
    if (menu?.goBack()) host.fire('gesture', { gesture: 'back' });
    return;
  }
  if (menu && towardStart) {
    void menu.hide('swipe');
    host.fire('gesture', { gesture: 'close' });
  }
}
