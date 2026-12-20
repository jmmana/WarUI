import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-public-types.js';
import { getVertical } from './virtual-scroller-viewport-metrics.js';
import { applyResize } from './virtual-scroller-measure-phases.js';

/** Executes layoutKey for WarVirtualScroller. */
export function handleLayoutKey(host: VirtualScrollerHost): string {
  return `${host.layout}-${host.orientation}`;
}

/** Executes feed for WarVirtualScroller. */
export function handleFeed(host: VirtualScrollerHost, range: WarVirtualScrollerRange): void {
  if (host.fetchRange && host.totalItems) {
    const key = `${range.visibleStart}:${range.visibleEnd}:${host.currentPage}`;
    if (key !== host.needKey) {
      const first = host.needKey === '';
      host.needKey = key;
      host.src.need(
        range.visibleStart,
        range.visibleEnd,
        host.lastSpeed,
        first,
      );
    }
  } else if (host.fetchRange && !host.src.inFlight && !host.src.done)
    host.src.need(0, 1, 0, true);
  if (
    host.itemIterator &&
    host.hasMore &&
    range.visibleEnd + 1 >= (host.items?.length ?? 0)
  )
    void host.pull();
  const unit = host.loadThresholdUnit;
  let limit = host.loadThreshold;
  if (limit < 0) {
    host.warn('invalid-threshold', 'loadThreshold must not be negative');
    limit = 0;
  }
  const left = host.getTotalSize() - host.viewportSize - host.scrollOffset;
  const remaining =
    unit === 'px'
      ? left
      : unit === 'viewports'
        ? left / Math.max(1, host.viewportSize)
        : host.totalItems - range.visibleEnd;
  const reached = host.totalItems > 0 && remaining <= limit;
  if (reached && !host.reached)
    host.send('thresholdreached', { remaining, unit });
  host.reached = reached;
  if (
    reached &&
    host.infinite &&
    host.hasMore &&
    !host.pendingEnd &&
    !host.loading &&
    !host.itemIterator
  ) {
    host.pendingEnd = true;
    host.send('loadmore', { remaining });
  }
}

/** Executes observeItems for WarVirtualScroller. */
export function handleObserveItems(host: VirtualScrollerHost, el: HTMLElement | null): void {
  host.observer ??= new ResizeObserver((entries) => {
    const batch: [number, number][] = [];
    for (const entry of entries) {
      const index = Number((entry.target as HTMLElement).dataset.index);
      const box = entry.borderBoxSize?.[0];
      const node = entry.target as HTMLElement;
      const size =
        host.measureStrategy === 'layout'
          ? getVertical(host)
            ? node.offsetHeight
            : node.offsetWidth
          : box
            ? getVertical(host)
              ? box.blockSize
              : box.inlineSize
            : getVertical(host)
              ? entry.contentRect.height
              : entry.contentRect.width;
      batch.push([index, size]);
    }
    applyResize(host, batch);
  });
  const live = new Set(el?.querySelectorAll<HTMLElement>('.item') ?? []);
  for (const node of host.observed)
    if (!live.has(node)) {
      host.observer.unobserve(node);
      host.observed.delete(node);
    }
  for (const node of live)
    if (!host.observed.has(node)) {
      host.observer.observe(node);
      host.observed.add(node);
    }
}

/** Executes leaveFeed for WarVirtualScroller. */
export function handleLeaveFeed(host: VirtualScrollerHost, direction: 1 | -1): void {
  const found = [
    ...host.ownerDocument.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]',
    ),
  ].filter((el) => !host.contains(el) && el.tabIndex >= 0);
  const side =
    direction > 0
      ? Node.DOCUMENT_POSITION_FOLLOWING
      : Node.DOCUMENT_POSITION_PRECEDING;
  const hits = found.filter((el) => host.compareDocumentPosition(el) & side);
  (direction > 0 ? hits[0] : hits.at(-1))?.focus();
}
