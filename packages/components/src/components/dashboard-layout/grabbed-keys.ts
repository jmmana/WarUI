import type { DashboardItem, Drag } from './dashboard-layout-types.js';
import { beginDrag, finishDrag, previewDrag, type DragHost } from './drag-session.js';

/** Picks up a panel with the keyboard and says where it is. */
export function grabFocusedPanel(host: DragHost, item: DashboardItem): void {
  if (!beginDrag(host, item, 'move', true)) return;
  host.speak(
    host.text('dashGrab', {
      title: item.title ?? item.id,
      x: item.x + 1,
      y: item.y + 1,
    }),
  );
}

/** Keys of a panel picked up with the keyboard: arrows move or resize it, Enter drops it, Escape cancels. */
export function applyGrabbedKey(
  host: DragHost,
  event: KeyboardEvent,
  item: DashboardItem,
  step: [number, number] | undefined,
): void {
  const drag = host.drag;
  if (!drag) return;
  if (step) applyGrabbedMove(host, event, item, drag, step);
  else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    finishDrag(host, true);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    finishDrag(host, false);
  }
}

/** Moves a grabbed panel by the step, or resizes it while Shift is held, and announces the result. */
function applyGrabbedMove(
  host: DragHost,
  event: KeyboardEvent,
  item: DashboardItem,
  drag: Drag,
  d: [number, number],
): void {
  const name = item.title ?? item.id;
  event.preventDefault();
  if (event.shiftKey) {
    if (!host.canResize(drag.origin)) {
      host.speak(host.text('dashLocked', { title: name }));
      return;
    }
    const t = drag.target;
    drag.mode = 'resize';
    previewDrag(host, drag.origin.x, drag.origin.y, t.w + d[0], t.h + d[1]);
    if (!drag.invalid)
      host.speak(
        host.text('dashResized', {
          title: name,
          w: drag.target.w,
          h: drag.target.h,
        }),
      );
  } else {
    drag.mode = 'move';
    const t = drag.target;
    previewDrag(host, t.x + d[0], t.y + d[1], drag.origin.w, drag.origin.h);
    if (drag.invalid) host.speak(host.text('dashRejected', { title: name }));
    else
      host.speak(
        host.text('dashMoved', {
          title: name,
          x: drag.target.x + 1,
          y: drag.target.y + 1,
        }),
      );
  }
}
