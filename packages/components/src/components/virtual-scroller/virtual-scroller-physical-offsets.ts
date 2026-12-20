import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleRebuild } from './virtual-scroller-following.js';

/** Executes getRenderedRange for WarVirtualScroller. */
export function getRenderedRange(host: VirtualScrollerHost): { start: number; end: number } {
  const { start, end } = host.getVisibleRange();
  return { start, end };
}

/** Executes getIndexAtOffset for WarVirtualScroller. */
export function getIndexAtOffset(host: VirtualScrollerHost, offset: number): number {
  return host.findIndexAtOffset(offset);
}

/** Executes getOffsetForIndex for WarVirtualScroller. */
export function getOffsetForIndex(host: VirtualScrollerHost, index: number): number {
  return host.offsetOf(index);
}

/** Executes getScaleFactor for WarVirtualScroller. */
export function getScaleFactor(host: VirtualScrollerHost): number {
  handleRebuild(host);
  const axis = host.axis;
  if (!axis) return 1;
  const physical = axis.scrollSize(host.viewportSize);
  return physical > 0 ? Math.max(1, axis.totalSize / physical) : 1;
}

/** Executes getPhysicalSize for WarVirtualScroller. */
export function getPhysicalSize(host: VirtualScrollerHost): number {
  return host.getTotalSize();
}

/** Computes maxPhysicalSize for WarVirtualScroller. */
export function getMaxPhysicalSize(host: VirtualScrollerHost): number {
  return host.maxScrollSize;
}

/** Updates maxPhysicalSize on WarVirtualScroller. */
export function setMaxPhysicalSize(host: VirtualScrollerHost, value: number): void {
  host.maxScrollSize = value;
}

/** Computes sizingMode for WarVirtualScroller. */
export function getSizingMode(host: VirtualScrollerHost): 'fixed' | 'estimated' | 'measured' {
  if (host.measureItems) return 'measured';
  return host.estimatedItemSize !== null || host.itemSizes
    ? 'estimated'
    : 'fixed';
}

/** Executes getMaxScrollOffset for WarVirtualScroller. */
export function getMaxScrollOffset(host: VirtualScrollerHost): number {
  handleRebuild(host);
  return Math.max(0, host.getTotalSize() - host.viewportSize);
}

/** Executes keyOf for WarVirtualScroller. */
export function handleKeyOf(host: VirtualScrollerHost, index: number): unknown {
  if (host.rows) return host.rows[index]?.key ?? index;
  return host.getItemKey && host.items && index < host.items.length
    ? host.getItemKey(host.items[index], index)
    : index + host.firstItemIndex;
}

/** Executes slotOf for WarVirtualScroller. */
export function handleSlotOf(host: VirtualScrollerHost, index: number): number {
  const row = host.rows?.[index];
  if (row?.kind === 'header')
    return (host.groupHeaderSize || host.itemSize) + host.gap;
  if (row?.kind === 'footer')
    return (host.groupFooterSize || host.itemSize) + host.gap;
  const sizes = host.itemSizes;
  const size = !sizes
    ? host.itemSize
    : typeof sizes === 'function'
      ? sizes(index)
      : (sizes[index] ?? host.itemSize);
  return Math.max(1, size) + host.gap;
}

/** Executes estimate for WarVirtualScroller. */
export function handleEstimate(host: VirtualScrollerHost): number {
  return (
    (host.itemSizes
      ? (host.estimatedItemSize ?? host.itemSize)
      : host.itemSize) + host.gap
  );
}

/** Executes findIndexAtOffset for WarVirtualScroller. */
export function handleFindIndexAtOffset(host: VirtualScrollerHost, offset: number): number {
  handleRebuild(host);
  if (!host.totalItems) return -1;
  const at = Math.max(0, offset - host.padStart);
  return host.axis?.visibleRange(at, 1).visible.start ?? 0;
}

/** Executes logicalOffset for WarVirtualScroller. */
export function handleLogicalOffset(host: VirtualScrollerHost): number {
  const axis = host.axis;
  const scroll = Math.max(0, host.scrollOffset - host.padStart);
  return (
    host.padStart +
    (axis ? axis.toLogical(scroll, host.viewportSize) : scroll)
  );
}

/** Executes toPhysicalOffset for WarVirtualScroller. */
export function formatToPhysicalOffset(host: VirtualScrollerHost, logical: number): number {
  const axis = host.axis;
  const at = Math.max(0, logical - host.padStart);
  return host.padStart + (axis ? axis.toPhysical(at, host.viewportSize) : at);
}
