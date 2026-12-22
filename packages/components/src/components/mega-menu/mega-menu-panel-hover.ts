import { megaInTriangle, type WarMegaMenuItem } from './mega-menu-model.js';
import type { MegaMenuHost } from './mega-menu-host.js';

/** Schedules opening when the pointer enters an item. */
export function handlePointerEnter(
  host: MegaMenuHost,
  item: WarMegaMenuItem,
  event: PointerEvent,
): void {
  if (host.collapsedNow || event.pointerType === 'touch') return;
  if (!host.hasPanel(item) || host.effectiveTrigger(item) === 'click') return;
  clearTimeout(host.timer);
  host.leavePoint = null;
  host.timer = setTimeout(() => host.open(item.id, 'hover'), host.openDelay);
}

/** Schedules closing when the pointer leaves an item or panel. */
export function handlePointerLeave(
  host: MegaMenuHost,
  event: PointerEvent,
  from: 'item' | 'panel',
): void {
  if (host.collapsedNow || event.pointerType === 'touch' || !host.opened)
    return;
  const item = host.model.find((i) => i.id === host.opened);
  if (!item || host.effectiveTrigger(item) === 'click') {
    clearTimeout(host.timer);
    return;
  }
  clearTimeout(host.timer);
  host.leavePoint = { x: event.clientX, y: event.clientY };
  const attempt = (n: number) => {
    const panel = host.renderRoot.querySelector<HTMLElement>('.panel');
    if (
      host.safeTriangle &&
      panel &&
      host.leavePoint &&
      n < 6 &&
      from === 'item'
    ) {
      const r = panel.getBoundingClientRect();
      const inside = megaInTriangle(
        host.lastPointer,
        host.leavePoint,
        { x: r.left, y: r.top },
        { x: r.right, y: r.top },
      );
      const overPanel =
        host.lastPointer.x >= r.left &&
        host.lastPointer.x <= r.right &&
        host.lastPointer.y >= r.top &&
        host.lastPointer.y <= r.bottom;
      if (inside || overPanel) {
        host.timer = setTimeout(() => attempt(n + 1), host.closeDelay);
        return;
      }
    }
    host.closePanel('hover');
  };
  host.timer = setTimeout(() => attempt(0), host.closeDelay);
}
