import type { WarChipGroupHost } from './chip-group-host.js';

/** Toggle chip group expanded. */
export function toggleChipGroupExpanded(host: WarChipGroupHost): void {
  host.expanded = !host.expanded;
  host.emit('expand', { expanded: host.expanded });
}

/** Observe chip group scroller. */
export function syncChipGroupScroller(host: WarChipGroupHost): void {
  const scroller = host.scroller;
  if (!scroller || host.resizeObserver || typeof ResizeObserver === 'undefined')
    return;
  host.resizeObserver = new ResizeObserver(() => measureChipGroup(host));
  host.resizeObserver.observe(scroller);
}

/** Recomputes which scroll arrows are needed. */
export function measureChipGroup(host: WarChipGroupHost): void {
  const scroller = host.scroller;
  if (!host.scrollable || !scroller) {
    host.canScrollStart = false;
    host.canScrollEnd = false;
    return;
  }
  const offset = Math.abs(scroller.scrollLeft);
  host.canScrollStart = offset > 1;
  host.canScrollEnd = offset + scroller.clientWidth < scroller.scrollWidth - 1;
}

/** Scroll chip group by page. */
export function applyChipGroupScroll(
  host: WarChipGroupHost,
  towardsEnd: boolean,
): void {
  const scroller = host.scroller;
  if (!scroller) return;
  const sign = (towardsEnd ? 1 : -1) * (host.direction === 'rtl' ? -1 : 1);
  const left = sign * Math.max(scroller.clientWidth * 0.8, 1);
  if (typeof scroller.scrollBy === 'function')
    scroller.scrollBy({ left, behavior: 'smooth' });
  else scroller.scrollLeft += left;
}
