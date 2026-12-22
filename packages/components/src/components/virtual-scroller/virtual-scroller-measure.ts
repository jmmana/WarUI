import { VirtualScrollerRange } from './virtual-scroller-range.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** Item measurement. */
export abstract class VirtualScrollerMeasure extends VirtualScrollerRange {
  /** Records the real size of an item and keeps the visible items in place. */
  measure(index: number, size: number): void {
    this.rebuild();
    const axis = this.axis;
    if (!this.visible) return;
    if (!axis || index < 0 || index >= this.totalItems || !(size > 0)) return;
    const slot = size + this.gap;
    const key = this.keyOf(index);
    if (this.frozen.has(key)) return;
    if (this.measured.get(key) !== slot) this.watchSize(key, index, slot);
    if (this.frozen.has(key)) return;
    if (this.measured.get(key) === slot) {
      this.hits++;
      return;
    }
    this.misses++;
    const range = this.rangeOf();
    const focused =
      this.anchorStrategy === 'focused' &&
      this.focusIndex >= range.visibleStart &&
      this.focusIndex < range.visibleEnd;
    const first = focused ? this.focusIndex : range.visibleStart;
    const before = axis.offset(first);
    const stuck =
      (this.inverted || this.followOutput !== 'off') && this.atBottom;
    this.measured.delete(key);
    this.measured.set(key, slot);
    this.staleKeys.delete(key);
    this.measuredAt.set(key, Date.now());
    this.applyCacheLimit(range);
    this.updates++;
    this.lastInvalidate = index;
    axis.measure(index, slot, this.scrollOffset, this.viewportSize);
    if (index < first) {
      const delta = axis.offset(first) - before;
      if (delta) this.correct(delta, 'size-change', key);
    }
    if (stuck) {
      this.setScroll(Number.MAX_SAFE_INTEGER);
      this.followAdjusts++;
    }
    this.send('measure', { index, size });
    this.requestUpdate();
  }

  /** Drops the oldest off-screen sizes above `maxCacheEntries`. */
  protected applyCacheLimit(range: WarVirtualScrollerRange): void {
    const limit = this.maxCacheEntries;
    if (limit > 0 && this.measured.size > limit) {
      const live = new Set<unknown>();
      for (let i = range.start; i < range.end; i++) live.add(this.keyOf(i));
      for (const old of this.measured.keys()) {
        if (this.measured.size <= limit) break;
        if (live.has(old)) continue;
        this.measured.delete(old);
        this.perfEvictions++;
      }
    }
  }

  /** Applies a scroll correction now, or after scrolling settles. */
  protected correct(delta: number, cause: string, key: unknown): void {
    this.corrections.push({ cause, key, delta });
    if (this.deferCorrections && this.scrolling) {
      this.deferred += delta;
      return;
    }
    this.setScroll(this.scrollOffset + delta);
    this.send('anchoradjust', { delta, cause, key });
  }

  /** Measures many items at once; one event reports the batch. */
  measureBatch(entries: [number, number][]): void {
    const started = performance.now();
    const keys: unknown[] = [];
    for (const [index, size] of entries) {
      this.measure(index, size);
      keys.push(this.keyOf(index));
    }
    this.send('measurebatch', { keys, ms: performance.now() - started });
    this.send('sizechange', { count: entries.length });
  }

  /** True only after the item was really measured. */
  isMeasured(key: unknown): boolean {
    return this.measured.has(key);
  }

  /** Hits, misses and entries of the size cache. */
  getMeasureStats(): { hits: number; misses: number; entries: number } {
    return {
      hits: this.hits,
      misses: this.misses,
      entries: this.measured.size,
    };
  }

  protected abstract watchSize(key: unknown, index: number, slot: number): void;
  abstract get atBottom(): boolean;
}
