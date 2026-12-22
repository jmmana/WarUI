import { VirtualScrollerPrefixAxis } from './virtual-scroller-model.js';
import { VirtualScrollerMeasure } from './virtual-scroller-measure.js';
import type { WarVirtualScrollerCache } from './virtual-scroller-model.js';

/** Anchoring, invalidation and scroll position. */
export abstract class VirtualScrollerAnchor extends VirtualScrollerMeasure {
  /** The anchor item: its key, index and offset inside the viewport. */
  getAnchor(): { key: unknown; index: number; offset: number } {
    this.rebuild();
    const range = this.rangeOf();
    const focused =
      this.anchorStrategy === 'focused' &&
      this.focusIndex >= range.visibleStart &&
      this.focusIndex < range.visibleEnd;
    const index = focused
      ? this.focusIndex
      : this.anchorStrategy === 'center'
        ? Math.floor((range.visibleStart + range.visibleEnd - 1) / 2)
        : range.visibleStart;
    const anchor = {
      key: this.keyOf(index),
      index,
      offset: this.offsetOf(index) - this.scrollOffset,
    };
    if (anchor.key !== this.lastAnchorKey) {
      if (this.lastAnchorKey !== undefined)
        this.send('anchorchange', { key: anchor.key });
      this.lastAnchorKey = anchor.key;
    }
    return anchor;
  }

  /** Re-applies the scroll so the anchor keeps its place after a rebuild. */
  protected keepAnchor(action: () => void): void {
    const anchor = this.getAnchor();
    action();
    this.axisKey = '';
    this.rebuild();
    const index = this.keysByIndex.length
      ? this.keysByIndex.indexOf(anchor.key)
      : anchor.index;
    if (index >= 0) this.setScroll(this.offsetOf(index) - anchor.offset);
    this.requestUpdate();
  }

  /** Forgets one measured item; unknown keys only warn. */
  invalidateKey(key: unknown): void {
    if (!this.measured.has(key)) {
      this.warn('unknown-key', `invalidate: unknown key ${String(key)}`);
      return;
    }
    this.keepAnchor(() => this.measured.delete(key));
    this.send('invalidate', { scope: 'key', count: 1 });
  }

  /** Forgets a range of items, inclusive, by index. */
  invalidateRange(from: number, to: number): void {
    let count = 0;
    this.keepAnchor(() => {
      for (let i = from; i <= to; i++)
        if (this.measured.delete(this.keyOf(i))) count++;
    });
    this.send('invalidate', { scope: 'range', count });
  }

  /** Forgets every measured size and keeps the anchor in place. */
  invalidateAll(): void {
    const count = this.measured.size;
    this.keepAnchor(() => this.measured.clear());
    this.send('invalidate', { scope: 'all', count });
  }

  /** Empties the size cache. */
  clearCache(): void {
    this.invalidateAll();
  }

  /** The measured sizes as plain data. */
  getMeasureSnapshot(): {
    version: number;
    anchorKey: unknown;
    anchorOffset: number;
    sizes: [unknown, number][];
  } {
    const anchor = this.getAnchor();
    return {
      version: 1,
      anchorKey: anchor.key,
      anchorOffset: anchor.offset,
      sizes: [...this.measured],
    };
  }

  /** Restores sizes and the anchor; an unknown version is rejected. */
  restoreMeasureSnapshot(snapshot: {
    version: number;
    anchorKey: unknown;
    anchorOffset: number;
    sizes: [unknown, number][];
  }): boolean {
    if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.sizes)) {
      this.send('restore', { status: 'rejected' });
      return false;
    }
    this.rebuild();
    const live = new Set(this.keysByIndex.length ? this.keysByIndex : []);
    for (const [key, size] of snapshot.sizes)
      if (!live.size || live.has(key)) this.measured.set(key, size);
    this.axisKey = '';
    this.rebuild();
    const index = this.keysByIndex.indexOf(snapshot.anchorKey);
    if (index >= 0)
      this.setScroll(this.offsetOf(index) - snapshot.anchorOffset);
    this.send('restore', { status: 'restored' });
    this.requestUpdate();
    return true;
  }

  /** Every scroll correction so far, with its cause and key. */
  getCorrectionLog(): { cause: string; key: unknown; delta: number }[] {
    return [...this.corrections];
  }

  /** Whether the view follows the end of the list. */
  get followingEnd(): boolean {
    return this.inverted && this.atBottom;
  }

  /** Forgets measured sizes so items are measured again. */
  invalidate(index?: number): void {
    if (index === undefined) this.measured.clear();
    else this.measured.delete(this.keyOf(index));
    this.axisKey = '';
    this.requestUpdate();
  }

  protected setScroll(offset: number): void {
    const el = this.viewportEl;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const value = Math.max(0, Math.min(max, offset));
    const previous = this.scrollOffset;
    this.scrollOffset = value;
    this.scrollWrites++;
    if (this.targetKind === 'window') {
      const win = this.view;
      win.scrollTo?.(0, (win.scrollY || 0) + value - previous);
    } else if (this.targetKind === 'parent' && this.targetEl) {
      this.targetEl.scrollTop += value - previous;
    } else if (el) {
      if (this.vertical) el.scrollTop = value;
      else el.scrollLeft = this.toRaw(value);
    }
    this.requestUpdate();
  }

  /** The item that covers a scroll offset. */
  findIndexAtOffset(offset: number): number {
    this.rebuild();
    if (!this.totalItems) return -1;
    const at = Math.max(0, offset - this.padStart);
    return this.axis?.visibleRange(at, 1).visible.start ?? 0;
  }

  /** Read-only facts about the position cache. */
  getCacheStats(): {
    strategy: WarVirtualScrollerCache;
    validUpTo: number;
    recomputeCount: number;
    lastInvalidateIndex: number;
    updates: number;
  } {
    this.rebuild();
    const axis = this.axis;
    const prefix = axis instanceof VirtualScrollerPrefixAxis ? axis : null;
    return {
      strategy: this.cache,
      validUpTo: prefix ? prefix.validUpTo : this.totalItems,
      recomputeCount: prefix ? prefix.recomputeCount : 0,
      lastInvalidateIndex: prefix
        ? prefix.lastInvalidateIndex
        : this.lastInvalidate,
      updates: this.updates,
    };
  }

  /** Everything the debug overlay shows, as plain data. */
  getDebugSnapshot(): Record<string, unknown> {
    return {
      range: this.getVisibleRange(),
      stats: this.getStats(),
      cache: this.getCacheStats(),
      scroll: this.scrollOffset,
      total: this.getTotalSize(),
    };
  }

  protected warn(code: string, message: string): void {
    if (this.warned.has(code)) return;
    this.warned.add(code);
    this.send('warning', { code, message });
    console.warn(`war-virtual-scroller: ${message}`);
  }

  protected logicalOffset(): number {
    const axis = this.axis;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    return (
      this.padStart +
      (axis ? axis.toLogical(scroll, this.viewportSize) : scroll)
    );
  }

  protected toPhysicalOffset(logical: number): number {
    const axis = this.axis;
    const at = Math.max(0, logical - this.padStart);
    return this.padStart + (axis ? axis.toPhysical(at, this.viewportSize) : at);
  }

  protected abstract get view(): Window & typeof globalThis;
}
