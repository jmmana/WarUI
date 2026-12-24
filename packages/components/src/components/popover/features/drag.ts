/** Dragging and arrow-key moves. Loaded once `movable` or `swipeToClose` is set. */
import { stackFor } from '../../../controllers/overlay/stack.js';
import type { PopoverHost } from '../popover-host.js';

function applyDragPosition(host: PopoverHost, x: number, y: number): void {
  const panel = host.panel!;
  panel.style.left = `${x}px`;
  panel.style.top = `${y}px`;
}

/** Drags the panel by its header. */
export function handleDrag(host: PopoverHost, event: PointerEvent): void {
  const header = event.currentTarget as HTMLElement | null;
  if (!header) return; // the event ended before the feature loaded
  if ((event.target as Element).closest('button')) return;
  if (!host.movable && !host.swipeToClose) return;
  const panel = host.panel!;
  const start = panel.getBoundingClientRect();
  const from = { x: event.clientX, y: event.clientY };
  header.setPointerCapture?.(event.pointerId);
  const move = (next: PointerEvent) => {
    if (host.movable) {
      for (const dispose of host.openCleanup.splice(0)) dispose();
      applyDragPosition(
        host,
        start.x + next.clientX - from.x,
        start.y + next.clientY - from.y,
      );
    }
  };
  const up = (next: PointerEvent) => {
    header.removeEventListener('pointermove', move);
    header.removeEventListener('pointerup', up);
    if (host.swipeToClose && next.clientY - from.y > 40)
      void host.hide('swipe');
    else if (host.movable) {
      host.listen(host.openCleanup, host.ownerDocument, 'keydown', host.handleKeydown);
      host.listen(
        host.openCleanup,
        host.ownerDocument,
        'pointerdown',
        host.handleOutsidePointer,
        true,
      );
      stackFor(host.ownerDocument).push(host.layer);
      host.openCleanup.push(() =>
        stackFor(host.ownerDocument).remove(host.layer),
      );
    }
  };
  header.addEventListener('pointermove', move);
  header.addEventListener('pointerup', up);
}

/** Moves the panel with the arrow keys. */
export function handleMoveKey(host: PopoverHost, event: KeyboardEvent): void {
  if (!host.movable) return;
  const step = {
    ArrowLeft: [-10, 0],
    ArrowRight: [10, 0],
    ArrowUp: [0, -10],
    ArrowDown: [0, 10],
  }[event.key];
  if (!step) return;
  event.preventDefault();
  const box = host.panel!.getBoundingClientRect();
  applyDragPosition(host, box.x + step[0]!, box.y + step[1]!);
}
