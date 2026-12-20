import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-public-types.js';
import { getPadEnd } from './virtual-scroller-viewport-metrics.js';
import { handleEstimate, handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { handleWatchSize } from './virtual-scroller-dev-diagnostics.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';

/** Computes the overscan counts ahead of and behind the scroll direction. */
function computeOverscan(host: VirtualScrollerHost): { ahead: number; behind: number } {
  const inset = Math.ceil(
    (host.scrollPaddingStart + host.scrollPaddingEnd) / handleEstimate(host),
  );
  const extra =
    Math.ceil(Math.max(0, host.overscan) * host.boost) + Math.max(0, inset);
  const lean =
    host.overscanDirectionBias && host.flagScrolling && host.scrollDir !== 0;
  const adapt =
    host.adaptiveOverscan > 0 && host.flagScrolling && host.scrollDir !== 0
      ? Math.min(
          host.adaptiveOverscan,
          Math.ceil((host.lastSpeed * 16) / handleEstimate(host)),
        )
      : 0;
  const ahead = (lean ? Math.round(extra * 1.5) : extra) + adapt;
  const behind = lean ? extra * 2 - ahead + adapt : extra;
  return { ahead, behind };
}

/** Executes rangeOf for WarVirtualScroller. */
export function handleRangeOf(host: VirtualScrollerHost): WarVirtualScrollerRange {
  const axis = host.axis;
  if (!axis || !host.totalItems)
    return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
  if (!host.hydrated && host.initialRange) {
    const [a, b] = host.initialRange;
    const end = Math.min(host.totalItems, b);
    return { start: a, end, visibleStart: a, visibleEnd: end };
  }
  let viewport = host.viewportSize;
  if (host.targetKind !== 'element') {
    if (
      host.scrollOffset + viewport <= 0 ||
      host.scrollOffset >= axis.totalSize + host.padStart + getPadEnd(host)
    )
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    if (host.scrollOffset < 0) viewport += host.scrollOffset;
  }
  const count = host.totalItems;
  const pinS =
    host.pinStart > 0 ? axis.offset(Math.min(host.pinStart, count)) : 0;
  const pinE =
    host.pinEnd > 0
      ? axis.totalSize - axis.offset(Math.max(0, count - host.pinEnd))
      : 0;
  const scroll = Math.max(0, host.scrollOffset - host.padStart) + pinS;
  const { visible } = axis.visibleRange(
    scroll,
    Math.max(1, viewport - pinS - pinE),
  );
  const { ahead, behind } = computeOverscan(host);
  const clampEnd = host.devUnbounded ? host.devSafetyCap : Infinity;
  return {
    start: Math.max(0, visible.start - (host.scrollDir > 0 ? behind : ahead)),
    end: Math.min(
      host.totalItems,
      visible.end + (host.scrollDir > 0 ? ahead : behind),
      Math.max(visible.start, 0) + clampEnd,
    ),
    visibleStart: visible.start,
    visibleEnd: visible.end,
  };
}

/** Executes getVisibleRange for WarVirtualScroller. */
export function getVisibleRange(host: VirtualScrollerHost): WarVirtualScrollerRange {
  handleRebuild(host);
  return handleRangeOf(host);
}

/** Executes getTotalSize for WarVirtualScroller. */
export function getTotalSize(host: VirtualScrollerHost): number {
  handleRebuild(host);
  const axis = host.axis;
  if (!axis) return 0;
  const gaps = host.totalItems ? host.gap : 0;
  return (
    axis.scrollSize(host.viewportSize) - gaps + host.padStart + getPadEnd(host)
  );
}

/** Executes offsetOf for WarVirtualScroller. */
export function handleOffsetOf(host: VirtualScrollerHost, index: number): number {
  handleRebuild(host);
  return host.padStart + (host.axis?.offset(index) ?? 0);
}

/** Executes sizeOf for WarVirtualScroller. */
export function handleSizeOf(host: VirtualScrollerHost, index: number): number {
  handleRebuild(host);
  const axis = host.axis;
  if (!axis) return 0;
  if (axis.sizeAt) return axis.sizeAt(index) - host.gap;
  return axis.offset(index + 1) - axis.offset(index) - host.gap;
}

/** Executes getPrefixSums for WarVirtualScroller. */
export function getPrefixSums(host: VirtualScrollerHost, from = 0, to = host.totalItems): number[] {
  handleRebuild(host);
  const result: number[] = [];
  for (let i = Math.max(0, from); i <= Math.min(host.totalItems, to); i++)
    result.push(host.axis?.offset(i) ?? 0);
  return result;
}

/** Executes getStats for WarVirtualScroller. */
export function getStats(host: VirtualScrollerHost): { mounted: number; total: number; created: number; recycled: number; measured: number; } {
  const range = host.getVisibleRange();
  return {
    mounted: range.end - range.start,
    total: host.getTotalSize(),
    created: host.created,
    recycled: host.recycled,
    measured: host.measured.size,
  };
}

/** Executes measure for WarVirtualScroller. */
export function measure(host: VirtualScrollerHost, index: number, size: number): void {
  handleRebuild(host);
  const axis = host.axis;
  if (!host.visible) return;
  if (!axis || index < 0 || index >= host.totalItems || !(size > 0)) return;
  const slot = size + host.gap;
  const key = handleKeyOf(host, index);
  if (host.frozen.has(key)) return;
  if (host.measured.get(key) !== slot) handleWatchSize(host, key, index, slot);
  if (host.frozen.has(key)) return;
  if (host.measured.get(key) === slot) {
    host.hits++;
    return;
  }
  host.misses++;
  const range = handleRangeOf(host);
  const focused =
    host.anchorStrategy === 'focused' &&
    host.focusIndex >= range.visibleStart &&
    host.focusIndex < range.visibleEnd;
  const first = focused ? host.focusIndex : range.visibleStart;
  const before = axis.offset(first);
  const stuck =
    (host.inverted || host.followOutput !== 'off') && host.atBottom;
  host.measured.delete(key);
  host.measured.set(key, slot);
  host.staleKeys.delete(key);
  host.measuredAt.set(key, Date.now());
  const limit = host.maxCacheEntries;
  if (limit > 0 && host.measured.size > limit) {
    const live = new Set<unknown>();
    for (let i = range.start; i < range.end; i++) live.add(handleKeyOf(host, i));
    for (const old of host.measured.keys()) {
      if (host.measured.size <= limit) break;
      if (live.has(old)) continue;
      host.measured.delete(old);
      host.perfEvictions++;
    }
  }
  host.updates++;
  host.lastInvalidate = index;
  axis.measure(index, slot, host.scrollOffset, host.viewportSize);
  if (index < first) {
    const delta = axis.offset(first) - before;
    if (delta) handleCorrect(host, delta, 'size-change', key);
  }
  if (stuck) {
    setScroll(host, Number.MAX_SAFE_INTEGER);
    host.followAdjusts++;
  }
  host.send('measure', { index, size });
  host.requestUpdate();
}

/** Executes correct for WarVirtualScroller. */
export function handleCorrect(host: VirtualScrollerHost, delta: number, cause: string, key: unknown): void {
  host.corrections.push({ cause, key, delta });
  if (host.deferCorrections && host.scrolling) {
    host.deferred += delta;
    return;
  }
  setScroll(host, host.scrollOffset + delta);
  host.send('anchoradjust', { delta, cause, key });
}

/** Executes measureBatch for WarVirtualScroller. */
export function measureBatch(host: VirtualScrollerHost, entries: [number, number][]): void {
  const started = performance.now();
  const keys: unknown[] = [];
  for (const [index, size] of entries) {
    host.measure(index, size);
    keys.push(handleKeyOf(host, index));
  }
  host.send('measurebatch', { keys, ms: performance.now() - started });
  host.send('sizechange', { count: entries.length });
}

/** Executes isMeasured for WarVirtualScroller. */
export function isMeasured(host: VirtualScrollerHost, key: unknown): boolean {
  return host.measured.has(key);
}

/** Executes getMeasureStats for WarVirtualScroller. */
export function getMeasureStats(host: VirtualScrollerHost): { hits: number; misses: number; entries: number } {
  return {
    hits: host.hits,
    misses: host.misses,
    entries: host.measured.size,
  };
}
