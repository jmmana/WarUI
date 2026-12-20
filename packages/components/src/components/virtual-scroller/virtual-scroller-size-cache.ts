import * as perfKit from './virtual-scroller-perf.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { VirtualScrollerPrefixAxis } from './virtual-scroller-model.js';
import type { WarVirtualScrollerCache } from './virtual-scroller-model.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { handleEstimate, handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleKeepAnchor } from './virtual-scroller-scroll-anchoring.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';

/** Executes getSizeCacheSnapshot for WarVirtualScroller. */
export function getSizeCacheSnapshot(host: VirtualScrollerHost): { index: number; key: unknown; size: number; source: 'measured' | 'estimated'; measuredAt: number | null; }[] {
  handleRebuild(host);
  const out: ReturnType<WarVirtualScroller['getSizeCacheSnapshot']> = [];
  for (let i = 0; i < host.totalItems; i++) {
    const key = handleKeyOf(host, i);
    const known = host.measured.get(key);
    if (known === undefined && i >= 2000) break;
    out.push({
      index: i,
      key,
      size: known ?? handleEstimate(host),
      source: known === undefined ? 'estimated' : 'measured',
      measuredAt:
        known === undefined ? null : (host.measuredAt.get(key) ?? null),
    });
  }
  return out;
}

/** Executes resetSizeCache for WarVirtualScroller. */
export function handleResetSizeCache(host: VirtualScrollerHost): void {
  host.measuredAt.clear();
  host.invalidateAll();
}

/** Executes resetMetrics for WarVirtualScroller. */
export function handleResetMetrics(host: VirtualScrollerHost): void {
  host.perfEvents = 0;
  host.perfRenders = 0;
  host.perfFrames = 0;
  host.perfMaxFrame = 0;
  host.perfViolations = 0;
  host.created = host.slots.size;
  host.recycled = 0;
}

/** Computes measurementCacheLimit for WarVirtualScroller. */
export function getMeasurementCacheLimit(host: VirtualScrollerHost): number {
  return host.maxCacheEntries;
}

/** Updates measurementCacheLimit on WarVirtualScroller. */
export function setMeasurementCacheLimit(host: VirtualScrollerHost, value: number): void {
  host.maxCacheEntries = value;
}

/** Executes getCacheCounters for WarVirtualScroller. */
export function getCacheCounters(host: VirtualScrollerHost): { entries: number; hits: number; misses: number; evictions: number; } {
  return {
    entries: host.measured.size,
    hits: host.hits,
    misses: host.misses,
    evictions: host.perfEvictions,
  };
}

/** Executes exportSizeCache for WarVirtualScroller. */
export function formatExportSizeCache(host: VirtualScrollerHost): perfKit.WarVirtualScrollerSizeCache {
  handleRebuild(host);
  const sizes = new Float64Array(host.totalItems);
  for (let i = 0; i < host.totalItems; i++)
    sizes[i] = host.measured.get(handleKeyOf(host, i)) ?? host.sizeBlock?.[i] ?? 0;
  return perfKit.exportSizes(sizes, host.totalItems);
}

/** Executes importSizeCache for WarVirtualScroller. */
export function handleImportSizeCache(host: VirtualScrollerHost, data: unknown): boolean {
  try {
    host.sizeBlock = perfKit.importSizes(data, host.totalItems).sizes;
  } catch (error) {
    host.send('warning', {
      code: 'size-cache-rejected',
      reason: (error as perfKit.WarVirtualScrollerCacheError).code,
    });
    return false;
  }
  host.axisKey = '';
  host.requestUpdate();
  return true;
}

/** Executes invalidateKey for WarVirtualScroller. */
export function handleInvalidateKey(host: VirtualScrollerHost, key: unknown): void {
  if (!host.measured.has(key)) {
    host.warn('unknown-key', `invalidate: unknown key ${String(key)}`);
    return;
  }
  handleKeepAnchor(host, () => host.measured.delete(key));
  host.send('invalidate', { scope: 'key', count: 1 });
}

/** Executes invalidateRange for WarVirtualScroller. */
export function handleInvalidateRange(host: VirtualScrollerHost, from: number, to: number): void {
  let count = 0;
  handleKeepAnchor(host, () => {
    for (let i = from; i <= to; i++)
      if (host.measured.delete(handleKeyOf(host, i))) count++;
  });
  host.send('invalidate', { scope: 'range', count });
}

/** Executes invalidateAll for WarVirtualScroller. */
export function handleInvalidateAll(host: VirtualScrollerHost): void {
  const count = host.measured.size;
  handleKeepAnchor(host, () => host.measured.clear());
  host.send('invalidate', { scope: 'all', count });
}

/** Executes clearCache for WarVirtualScroller. */
export function handleClearCache(host: VirtualScrollerHost): void {
  host.invalidateAll();
}

/** Executes getMeasureSnapshot for WarVirtualScroller. */
export function getMeasureSnapshot(host: VirtualScrollerHost): { version: number; anchorKey: unknown; anchorOffset: number; sizes: [unknown, number][]; } {
  const anchor = host.getAnchor();
  return {
    version: 1,
    anchorKey: anchor.key,
    anchorOffset: anchor.offset,
    sizes: [...host.measured],
  };
}

/** Executes restoreMeasureSnapshot for WarVirtualScroller. */
export function handleRestoreMeasureSnapshot(host: VirtualScrollerHost, snapshot: { version: number; anchorKey: unknown; anchorOffset: number; sizes: [unknown, number][]; }): boolean {
  if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.sizes)) {
    host.send('restore', { status: 'rejected' });
    return false;
  }
  handleRebuild(host);
  const live = new Set(host.keysByIndex.length ? host.keysByIndex : []);
  for (const [key, size] of snapshot.sizes)
    if (!live.size || live.has(key)) host.measured.set(key, size);
  host.axisKey = '';
  handleRebuild(host);
  const index = host.keysByIndex.indexOf(snapshot.anchorKey);
  if (index >= 0)
    setScroll(host, host.offsetOf(index) - snapshot.anchorOffset);
  host.send('restore', { status: 'restored' });
  host.requestUpdate();
  return true;
}

/** Executes getCorrectionLog for WarVirtualScroller. */
export function getCorrectionLog(host: VirtualScrollerHost): { cause: string; key: unknown; delta: number }[] {
  return [...host.corrections];
}

/** Executes invalidate for WarVirtualScroller. */
export function handleInvalidate(host: VirtualScrollerHost, index?: number): void {
  if (index === undefined) host.measured.clear();
  else host.measured.delete(handleKeyOf(host, index));
  host.axisKey = '';
  host.requestUpdate();
}

/** Executes getCacheStats for WarVirtualScroller. */
export function getCacheStats(host: VirtualScrollerHost): { strategy: WarVirtualScrollerCache; validUpTo: number; recomputeCount: number; lastInvalidateIndex: number; updates: number; } {
  handleRebuild(host);
  const axis = host.axis;
  const prefix = axis instanceof VirtualScrollerPrefixAxis ? axis : null;
  return {
    strategy: host.cache,
    validUpTo: prefix ? prefix.validUpTo : host.totalItems,
    recomputeCount: prefix ? prefix.recomputeCount : 0,
    lastInvalidateIndex: prefix
      ? prefix.lastInvalidateIndex
      : host.lastInvalidate,
    updates: host.updates,
  };
}
