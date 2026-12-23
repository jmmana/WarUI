import type { LayoutItem, ChangeRejected } from './collision-types.js';
import { intersects } from './collision-geometry.js';

/** Render order: (z, then input index). Does not reorder the input list. */
export function renderOrder(items: readonly LayoutItem[]): LayoutItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.z ?? 0) - (b.item.z ?? 0) || a.index - b.index)
    .map((entry) => entry.item);
}


/** Reading and focus order: (y, x, input index), independent of z. */
export function focusOrder(items: readonly LayoutItem[]): LayoutItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        a.item.y - b.item.y || a.item.x - b.item.x || a.index - b.index,
    )
    .map((entry) => entry.item);
}


export function requireItem(items: readonly LayoutItem[], id: string): void {
  if (!items.some((item) => item.id === id))
    throw new RangeError(`Unknown item: ${id}`);
}


/** Returns a list in which `id` renders last. Input order is preserved. */
export function raiseToFront(
  items: readonly LayoutItem[],
  id: string,
): LayoutItem[] {
  requireItem(items, id);
  if (renderOrder(items).at(-1)?.id === id) return [...items];
  const top = Math.max(0, ...items.map((item) => item.z ?? 0));
  return items.map((item) => (item.id === id ? { ...item, z: top + 1 } : item));
}


/** Returns a list in which `id` renders first. Input order is preserved. */
export function lowerToBack(
  items: readonly LayoutItem[],
  id: string,
): LayoutItem[] {
  requireItem(items, id);
  if (renderOrder(items)[0]?.id === id) return [...items];
  const bottom = Math.min(0, ...items.map((item) => item.z ?? 0));
  return items.map((item) =>
    item.id === id ? { ...item, z: bottom - 1 } : item,
  );
}


/**
 * CSS z-index per item: its rank in render order, starting at 1. A focused item
 * that intersects another is raised above all of them while it has focus.
 */
export function stackingZIndex(
  items: readonly LayoutItem[],
  focusedId?: string,
): Map<string, number> {
  const result = new Map<string, number>();
  renderOrder(items).forEach((item, rank) => result.set(item.id, rank + 1));
  const focused = items.find((item) => item.id === focusedId);
  if (focused && items.some((o) => o.id !== focused.id && intersects(o, focused)))
    result.set(focused.id, items.length + 1);
  return result;
}


/** Polite announcement after a programmatic move: how many items moved. */
export function moveAnnouncement(displacedCount: number): string {
  return displacedCount === 1 ? '1 item moved' : `${displacedCount} items moved`;
}


/** Announcement for a rejected change. */
export function rejectionAnnouncement(
  rejected: ChangeRejected,
  items: readonly LayoutItem[],
): string {
  const labels = rejected.blockers.map(
    (id) => items.find((item) => item.id === id)?.label ?? id,
  );
  return `Cannot move: space occupied by ${labels.join(', ')}`;
}
