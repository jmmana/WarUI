import { VirtualScrollerScrollRequest } from './virtual-scroller-scroll-request.js';
import type { WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';

/** Public scroll methods. */
export abstract class VirtualScrollerScrollMethods extends VirtualScrollerScrollRequest {
  /** Scrolls so that an item is in view; the promise says how it ended. */
  scrollToIndex(
    index: number,
    options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    this.rebuild();
    if (!this.totalItems) return this.settled('noop');
    if (!this.visible) {
      this.queuedJump = { index, options: o };
      return this.settled('noop');
    }
    if (!Number.isInteger(index) || index < 0 || index >= this.totalItems)
      this.warn('index-range', `index ${index} is out of range or not whole`);
    const wanted = index === Infinity ? this.totalItems - 1 : index;
    return this.request(() => this.indexTarget(wanted, o), o);
  }

  /** Scrolls so that the item with this key is in view. */
  scrollToKey(
    key: unknown,
    options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    if (this.getIndexForKey(key) < 0) {
      this.send('keynotfound', { key });
      if (this.infinite) this.send('reset', { key });
      return this.settled('not-found');
    }
    return this.request(() => {
      const found = this.getIndexForKey(key);
      if (found < 0) {
        this.send('keynotfound', { key });
        return null;
      }
      return this.indexTarget(found, o);
    }, o);
  }

  /** The index of a key, or -1; the key index is built once per data. */
  getIndexForKey(key: unknown): number {
    this.rebuild();
    if (!this.list) {
      const at = Number(key) - this.firstItemIndex;
      return Number.isInteger(at) && at >= 0 && at < this.totalItems ? at : -1;
    }
    if (this.keyMapFor !== this.keysByIndex) {
      this.keyMapFor = this.keysByIndex;
      this.keyMap = new Map(this.keysByIndex.map((k, i) => [k, i]));
    }
    return this.keyMap.get(key) ?? -1;
  }

  /** Scrolls to an offset in pixels; it is kept within the list. */
  scrollToOffset(
    offset: number,
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    this.rebuild();
    const wanted = Number.isFinite(offset) ? offset : 0;
    return this.request(
      () => ({
        index: this.findIndexAtOffset(wanted),
        offset: wanted,
        fixed: true,
      }),
      options,
    );
  }

  /** Scrolls by pixels, items or pages, forwards or backwards. */
  scrollDelta(
    delta: number,
    options: WarVirtualScrollerScrollOptions & {
      unit?: 'px' | 'item' | 'page';
    } = {},
  ): Promise<WarVirtualScrollerResult> {
    this.rebuild();
    const here = this.logicalOffset();
    const first = this.rangeOf().visibleStart;
    let target = here + delta;
    if (options.unit === 'item') {
      const into = here - this.offsetOf(first) > 0.5 ? 1 : 0;
      const at = delta < 0 ? first + delta + into : first + delta;
      target = this.offsetOf(Math.max(0, Math.min(this.totalItems - 1, at)));
    } else if (options.unit === 'page')
      target =
        here + delta * Math.max(1, this.viewportSize - this.sizeOf(first));
    return this.scrollToOffset(target, options);
  }

  /** The current scroll offset in pixels. */
  getScrollOffset(): number {
    this.rebuild();
    return this.logicalOffset();
  }

  /** Scrolls to the start of the list. */
  scrollToStart(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.request(
      () => ({ index: 0, offset: 0, physical: true, fixed: true }),
      options,
    );
  }

  /** Scrolls to the end and follows it again. */
  scrollToEnd(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.request(
      () => ({
        index: Math.max(0, this.totalItems - 1),
        offset: Math.max(0, this.getTotalSize() - this.viewportSize),
        physical: true,
      }),
      options,
    );
  }
}
