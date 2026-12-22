import type { SidebarHost } from '../sidebar-host.js';
import { flatten, pathTo } from '../sidebar-model.js';

/** Resizing and reordering, loaded with `resizable`, `sortable` or `editing`. */
/** Moves an item among its siblings and says where it went. */
export function applyMove(host: SidebarHost, id: string, step: number): void {
  const trail = pathTo(host.tree, (item) => item.id === id);
  const self = trail.at(-1);
  if (!self) return;
  const siblings = (trail.at(-2)?.children ?? host.tree).filter(
    (item) => (item.group ?? '') === (self.group ?? ''),
  );
  const at = siblings.findIndex((item) => item.id === id);
  const to = at + step;
  const other = siblings[to];
  if (!other) return;
  const order = flatten(host.tree).map((item) => item.id);
  const from = order.indexOf(id);
  order.splice(from, 1);
  order.splice(order.indexOf(other.id) + (step > 0 ? 1 : 0), 0, id);
  host.edit({ order }, id, 'reorder');
  host.say(
    host.text('sidebarMoved', { label: host.name(self), position: to + 1 }),
  );
}

/** Puts the dragged item at the place of the target. */
export function applyDrop(host: SidebarHost, target: string): void {
  const id = host.dragged;
  host.dragged = '';
  if (!id || id === target) return;
  const order = flatten(host.tree).map((item) => item.id);
  const from = order.indexOf(id);
  const to = order.indexOf(target);
  if (from < 0 || to < 0) return;
  order.splice(from, 1);
  order.splice(to, 0, id);
  host.edit({ order }, id, 'reorder');
}

/** Resizes while dragging; collapses past the minimum. */
export function applyDragWidth(host: SidebarHost, value: number): void {
  if (host.collapsible && value < host.minWidth - 40) {
    if (!host.collapsed) host.toggle();
    return;
  }
  if (host.collapsed) host.toggle();
  host.setWidth(value);
}

/** Follows the pointer from the resize edge. */
export function handleResizeStart(host: SidebarHost, event: PointerEvent): void {
  event.preventDefault();
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const box = host.getBoundingClientRect();
  const fromRight =
    (host.side === 'end') !== (host.localize.direction === 'rtl');
  const move = (next: PointerEvent) =>
    applyDragWidth(
      host,
      fromRight ? box.right - next.clientX : next.clientX - box.left,
    );
  const stop = () => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', stop);
  };
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', stop);
}

/** Resizes with the arrow, Home and End keys. */
export function handleResizeKey(host: SidebarHost, event: KeyboardEvent): void {
  const grow =
    (host.side === 'end') !== (host.localize.direction === 'rtl')
      ? 'ArrowLeft'
      : 'ArrowRight';
  const current = host.width || 256;
  const next =
    event.key === 'Home'
      ? host.minWidth
      : event.key === 'End'
        ? host.maxWidth
        : event.key === grow
          ? current + 16
          : /^Arrow(Left|Right)$/.test(event.key)
            ? current - 16
            : undefined;
  if (next === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  host.setWidth(next);
}
