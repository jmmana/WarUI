import type { MenuBarHost } from './menu-bar-host.js';
export { handleSwipeStart, handleSwipeEnd } from './menu-bar-swipe.js';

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
