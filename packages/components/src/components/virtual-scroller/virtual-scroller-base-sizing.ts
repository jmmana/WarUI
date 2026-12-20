import { closeDetach, getFollowing, getUnreadCount, handleResumeFollow, getFollowStats, getFollowingEnd } from './virtual-scroller-following.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { type WarVirtualScrollerScrollOptions, type WarVirtualScrollerResult } from './virtual-scroller-scroll.js';
import { handleJumpToFirstUnread } from './virtual-scroller-jump-controls.js';
import { type WarVirtualScrollerSizes, type WarVirtualScrollerRange } from './virtual-scroller-public-types.js';
import { type WarVirtualScrollerRow, type WarVirtualScrollerGroup } from './virtual-scroller-groups.js';
import { handleSlotOf, handleFindIndexAtOffset } from './virtual-scroller-physical-offsets.js';
import { getVisibleRange, getTotalSize, handleOffsetOf, handleSizeOf, getPrefixSums, getStats, measure, measureBatch, isMeasured, getMeasureStats } from './virtual-scroller-size-layout.js';
import { getAnchor } from './virtual-scroller-scroll-anchoring.js';
import { handleInvalidateKey, handleInvalidateRange, handleInvalidateAll, handleClearCache, getMeasureSnapshot, handleRestoreMeasureSnapshot, getCorrectionLog, handleInvalidate, getCacheStats } from './virtual-scroller-size-cache.js';
import { type WarVirtualScrollerCache } from './virtual-scroller-model.js';
import { getDebugSnapshot } from './virtual-scroller-dev-snapshot.js';
import { handleWarn } from './virtual-scroller-dev-diagnostics.js';
import { VirtualScrollerSourceDataBase } from './virtual-scroller-base-source-data.js';

/** Holds the sizing behavior of the virtual scroller. */
export abstract class VirtualScrollerSizingBase extends VirtualScrollerSourceDataBase {


  private detach(): void { closeDetach(getVirtualScrollerHost(this)); }

  /** Whether the view follows new items, or was scrolled away. */
  get following(): boolean { return getFollowing(getVirtualScrollerHost(this)); }

  /** How many wanted items arrived since the view was scrolled away. */
  get unreadCount(): number { return getUnreadCount(getVirtualScrollerHost(this)); }

  /** Goes back to the end and follows the output again. */
  async resumeFollow(options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleResumeFollow(getVirtualScrollerHost(this), options); }

  /** Scrolls to the first wanted item that arrived while scrolled away. */
  jumpToFirstUnread(options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleJumpToFirstUnread(getVirtualScrollerHost(this), options); }

  /** How many times following moved the view; appends in a burst count once. */
  getFollowStats(): { adjustments: number } { return getFollowStats(getVirtualScrollerHost(this)); }

  private sizesRef: WarVirtualScrollerSizes | null = null;

  private keyFnRef: unknown = null;

  private itemsRef: unknown[] | null = null;

  private rows: WarVirtualScrollerRow[] | null = null;

  private groupList: WarVirtualScrollerGroup[] = [];

  private readonly rowSizes = (index: number): number =>
    handleSlotOf(getVirtualScrollerHost(this), index) - getVirtualScrollerHost(this).gap;

  /** The mounted and visible ranges. */
  getVisibleRange(): WarVirtualScrollerRange { return getVisibleRange(getVirtualScrollerHost(this)); }

  /** The full scrollable size of the list, in pixels. */
  getTotalSize(): number { return getTotalSize(getVirtualScrollerHost(this)); }

  /** The start of an item along the scroll axis. */
  offsetOf(index: number): number { return handleOffsetOf(getVirtualScrollerHost(this), index); }

  /** The size of an item along the scroll axis, without the gap. */
  sizeOf(index: number): number { return handleSizeOf(getVirtualScrollerHost(this), index); }

  /** Offsets of the items from `from` up to `to`, from the position cache. */
  getPrefixSums(from = 0, to = this.totalItems): number[] { return getPrefixSums(getVirtualScrollerHost(this), from, to); }

  /** Counts that show how much work the scroller has done. */
  getStats(): { mounted: number; total: number; created: number; recycled: number; measured: number; } { return getStats(getVirtualScrollerHost(this)); }

  /** Records the real size of an item and keeps the visible items in place. */
  measure(index: number, size: number): void { measure(getVirtualScrollerHost(this), index, size); }

  /** Measures many items at once; one event reports the batch. */
  measureBatch(entries: [number, number][]): void { measureBatch(getVirtualScrollerHost(this), entries); }

  /** True only after the item was really measured. */
  isMeasured(key: unknown): boolean { return isMeasured(getVirtualScrollerHost(this), key); }

  /** Hits, misses and entries of the size cache. */
  getMeasureStats(): { hits: number; misses: number; entries: number } { return getMeasureStats(getVirtualScrollerHost(this)); }

  /** The anchor item: its key, index and offset inside the viewport. */
  getAnchor(): { key: unknown; index: number; offset: number } { return getAnchor(getVirtualScrollerHost(this)); }

  /** Forgets one measured item; unknown keys only warn. */
  invalidateKey(key: unknown): void { handleInvalidateKey(getVirtualScrollerHost(this), key); }

  /** Forgets a range of items, inclusive, by index. */
  invalidateRange(from: number, to: number): void { handleInvalidateRange(getVirtualScrollerHost(this), from, to); }

  /** Forgets every measured size and keeps the anchor in place. */
  invalidateAll(): void { handleInvalidateAll(getVirtualScrollerHost(this)); }

  /** Empties the size cache. */
  clearCache(): void { handleClearCache(getVirtualScrollerHost(this)); }

  /** The measured sizes as plain data. */
  getMeasureSnapshot(): { version: number; anchorKey: unknown; anchorOffset: number; sizes: [unknown, number][]; } { return getMeasureSnapshot(getVirtualScrollerHost(this)); }

  /** Restores sizes and the anchor; an unknown version is rejected. */
  restoreMeasureSnapshot(snapshot: { version: number; anchorKey: unknown; anchorOffset: number; sizes: [unknown, number][]; }): boolean { return handleRestoreMeasureSnapshot(getVirtualScrollerHost(this), snapshot); }

  /** Every scroll correction so far, with its cause and key. */
  getCorrectionLog(): { cause: string; key: unknown; delta: number }[] { return getCorrectionLog(getVirtualScrollerHost(this)); }

  /** Whether the view follows the end of the list. */
  get followingEnd(): boolean { return getFollowingEnd(getVirtualScrollerHost(this)); }

  /** Forgets measured sizes so items are measured again. */
  invalidate(index?: number): void { handleInvalidate(getVirtualScrollerHost(this), index); }

  /** The item that covers a scroll offset. */
  findIndexAtOffset(offset: number): number { return handleFindIndexAtOffset(getVirtualScrollerHost(this), offset); }

  /** Read-only facts about the position cache. */
  getCacheStats(): { strategy: WarVirtualScrollerCache; validUpTo: number; recomputeCount: number; lastInvalidateIndex: number; updates: number; } { return getCacheStats(getVirtualScrollerHost(this)); }

  /** Everything the debug overlay shows, as plain data. */
  getDebugSnapshot(): Record<string, unknown> { return getDebugSnapshot(getVirtualScrollerHost(this)); }

  private warn(code: string, message: string): void { handleWarn(getVirtualScrollerHost(this), code, message); }
}
