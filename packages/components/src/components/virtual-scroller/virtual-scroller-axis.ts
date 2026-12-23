import { virtualScrollerAxis, VirtualScrollerMasonryAxis, VirtualScrollerFlowAxis, VirtualScrollerWrapAxis, virtualScrollerPackRows } from './virtual-scroller-model.js';
import { VirtualScrollerGeometry } from './virtual-scroller-geometry.js';
import type { VirtualScrollerAxis, WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';

/** Builds the size axis and follows the list end. */
export abstract class VirtualScrollerAxisBuild extends VirtualScrollerGeometry {
  /** Rebuilds the position cache when its inputs change. */
  protected rebuild(): void {
    const sizes = this.itemSizes ?? (this.rows ? this.rowSizes : null);
    const identity =
      typeof sizes === 'function' ? 'fn' : sizes ? sizes.length : 0;
    const key = [
      this.totalItems,
      this.estimate(),
      this.cache,
      this.maxScrollSize,
      identity,
      this.gap,
      this.layout,
      this.laneCount,
      this.layout === 'wrap' ? this.crossExtent() : 0,
      this.stretch,
      this.firstItemIndex,
    ].join('|');
    const sizesChanged =
      this.sizesRef !== sizes || this.keyFnRef !== this.getItemKey;
    const itemsChanged = this.itemsRef !== this.list;
    if (this.axis && key === this.axisKey && !sizesChanged && !itemsChanged)
      return;
    const old = this.axis;
    const stuck = this.applyAxisAnchor(old, itemsChanged);
    this.sizesRef = sizes;
    this.keyFnRef = this.getItemKey;
    this.itemsRef = this.list;
    this.axisKey = key;
    const count = this.totalItems;
    const lanes = this.laneCount;
    const axis = this.createAxis(count, lanes);
    this.axis = axis;
    this.syncKeys();
    this.applyAxisSizes(axis, count, sizes, itemsChanged);
    if (stuck && this.followOutput === 'smooth' && !this.inverted)
      this.followSmooth = true;
    else if (stuck) {
      this.pendingScroll = Number.MAX_SAFE_INTEGER;
      this.followAdjusts++;
    }
  }

  /** Remembers the anchor item; true when the list was stuck to its end. */
  protected applyAxisAnchor(
    old: VirtualScrollerAxis | null,
    itemsChanged: boolean,
  ): boolean {
    const stuck =
      (this.inverted || this.followOutput !== 'off') &&
      old !== null &&
      itemsChanged &&
      old.scrollSize(this.viewportSize) +
        this.padStart +
        this.padEnd -
        this.viewportSize -
        this.scrollOffset <=
        this.stickThreshold;
    if (old && itemsChanged && this.keysByIndex.length) {
      const focusedAt =
        this.scrollAnchor === 'focused' && this.focusKey !== undefined
          ? this.keysByIndex.indexOf(this.focusKey)
          : -1;
      const first = focusedAt >= 0 ? focusedAt : this.rangeOf().visibleStart;
      const anchorKey = this.keysByIndex[first];
      if (anchorKey !== undefined)
        this.anchor = {
          key: anchorKey,
          within: this.scrollOffset - this.padStart - old.offset(first),
        };
    }
    return stuck;
  }

  /** The axis that fits the current layout. */
  protected createAxis(count: number, lanes: number): VirtualScrollerAxis {
    const made = (n: number) =>
      virtualScrollerAxis(
        this.cache,
        n,
        this.estimate(),
        0,
        this.maxScrollSize,
      );
    let axis: VirtualScrollerAxis;
    if (this.layout === 'masonry')
      axis = new VirtualScrollerMasonryAxis(
        count,
        this.estimate(),
        lanes,
        this.gap,
      );
    else if (this.layout === 'wrap') {
      const pack = virtualScrollerPackRows(
        count,
        (i) => this.itemWidths?.(i) ?? this.itemSize,
        this.crossExtent(),
        this.gap,
        this.stretch,
      );
      axis = new VirtualScrollerWrapAxis(
        made(pack.rows.length),
        pack.rows,
        pack.cross,
        count,
      );
    } else if (lanes > 1)
      axis = new VirtualScrollerFlowAxis(
        made(Math.ceil(count / lanes)),
        count,
        lanes,
        this.estimate(),
      );
    else axis = made(count);
    return axis;
  }

  /** Rebuilds the item keys and reports duplicates. */
  protected syncKeys(): void {
    if (this.list) {
      this.keysByIndex = this.rows
        ? this.rows.map((row) => row.key)
        : (this.items ?? []).map((item, i) =>
            this.getItemKey
              ? this.getItemKey(item, i)
              : i + this.firstItemIndex,
          );
      if (new Set(this.keysByIndex).size !== this.keysByIndex.length) {
        this.warn('duplicate-key', 'duplicate item keys');
        this.reportDuplicate();
      }
    } else {
      this.keysByIndex = [];
    }
  }

  /** Puts known sizes into a new axis and restores the anchor. */
  protected applyAxisSizes(
    axis: VirtualScrollerAxis,
    count: number,
    sizes: unknown,
    itemsChanged: boolean,
  ): void {
    const estimate = this.estimate();
    const block = this.sizeBlock;
    for (let i = 0; i < count; i++) {
      const known =
        this.measured.get(this.keyOf(i)) ??
        ((block?.[i] ?? 0) > 0 ? block?.[i] : undefined);
      const slot = known ?? (sizes ? this.slotOf(i) : estimate);
      if (slot !== estimate) axis.measure(i, slot, 0, 1);
    }
    if (this.anchor) {
      const index = this.keysByIndex.indexOf(this.anchor.key);
      if (index >= 0)
        this.pendingScroll =
          this.padStart + axis.offset(index) + this.anchor.within;
      this.anchor = null;
    }
    if (itemsChanged) this.countUnread();
  }

  protected countUnread(): void {
    const length = this.items?.length ?? 0;
    const added =
      length > this.lastLength ? (this.items ?? []).slice(this.lastLength) : [];
    this.lastLength = length;
    if (this.followOutput === 'off' || !this.detached || !added.length) return;
    const fresh = added.filter((item) => this.unreadFilter?.(item) ?? true);
    if (!fresh.length) return;
    this.firstUnread ??= this.keyOf(this.items!.indexOf(fresh[0]));
    this.unread += fresh.length;
    this.send('unreadchange', { count: this.unread });
  }

  protected attach(): void {
    if (!this.detached) return;
    this.detached = false;
    this.unread = 0;
    this.firstUnread = undefined;
    this.send('followchange', { following: true });
    this.send('unreadchange', { count: 0 });
    this.requestUpdate();
  }

  protected detach(): void {
    if (this.detached) return;
    this.detached = true;
    this.send('followchange', { following: false });
  }

  /** Whether the view follows new items, or was scrolled away. */
  get following(): boolean {
    return this.followOutput !== 'off' && !this.detached;
  }

  /** How many wanted items arrived since the view was scrolled away. */
  get unreadCount(): number {
    return this.unread;
  }

  /** Goes back to the end and follows the output again. */
  async resumeFollow(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const result = await this.scrollToEnd(options);
    if (result.status === 'completed' || result.status === 'noop')
      this.attach();
    return result;
  }

  /** Scrolls to the first wanted item that arrived while scrolled away. */
  jumpToFirstUnread(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.scrollToKey(this.firstUnread, options);
  }

  /** How many times following moved the view; appends in a burst count once. */
  getFollowStats(): { adjustments: number } {
    return { adjustments: this.followAdjusts };
  }

  protected readonly rowSizes = (index: number): number =>
    this.slotOf(index) - this.gap;

  protected get list(): unknown[] | null {
    return this.rows ?? this.items;
  }

  protected abstract warn(code: string, message: string): void;
  protected abstract reportDuplicate(): void;
  abstract scrollToEnd(options?: WarVirtualScrollerScrollOptions): Promise<WarVirtualScrollerResult>;
  abstract scrollToKey(key: unknown, options?: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions): Promise<WarVirtualScrollerResult>;
}
