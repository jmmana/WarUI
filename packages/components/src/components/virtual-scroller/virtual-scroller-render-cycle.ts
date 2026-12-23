import type { WarVirtualScroller } from './war-virtual-scroller.js';
import type * as Grid from './features/grid.js';
import { VirtualScrollerPropSync } from './virtual-scroller-prop-sync.js';
import type { PropertyValues } from 'lit';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** Work after a render: events, feed and observers. */
export abstract class VirtualScrollerRenderCycle extends VirtualScrollerPropSync {
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.applyRenderStats(changed);
    const el = this.viewportEl;
    if (el && this.pendingScroll !== null) {
      const target = this.pendingScroll;
      this.pendingScroll = null;
      this.setScroll(target);
    }
    if (el && !this.didReady) {
      this.didReady = true;
      this.applyInitial();
      this.send('ready', { offset: this.scrollOffset });
    }
    this.themeUpdated(changed);
    if (changed.has('items') && this.measured.size && this.list)
      for (const key of [...this.measured.keys()])
        if (this.getIndexForKey(key) < 0) this.measured.delete(key);
    this.jumpEdges();
    this.trackSticky();
    this.placeInteraction(changed);
    this.a11yUpdated(changed);
    if (this.followSmooth) {
      this.followSmooth = false;
      this.followAdjusts++;
      void this.scrollToEnd({ behavior: 'smooth' });
    }
    if (this.inverted && !this.didInitial && this.totalItems && el) {
      this.didInitial = true;
      this.setScroll(Number.MAX_SAFE_INTEGER);
    }
    if (el && this.layout !== 'grid') {
      const max = Math.max(0, this.getTotalSize() - this.viewportSize);
      if (this.scrollOffset > max) this.setScroll(max);
    }
    if (el) {
      if (this.layout === 'grid')
        this.feature<typeof Grid>('grid')?.updateGridPlacement(
          this as unknown as WarVirtualScroller,
          el,
        );
      else this.place(el);
    }
    this.emitLayoutChanges(el);
  }

  /** Counts the frame, then runs the env and dev hooks. */
  protected applyRenderStats(changed: PropertyValues): void {
    this.perfRenders++;
    this.phase = 'idle';
    if (this.perfFrames || this.renderBatching)
      this.perfFrameTimes.push(performance.now());
    if (!this.perfFirst && this.perfBorn)
      this.perfFirst = performance.now() - this.perfBorn;
    this.envUpdated(changed);
    this.devUpdated(changed);
    this.syncListenerLog();
    this.syncSampler();
    if (changed.has('passiveListeners') && !this.passiveListeners)
      this.send('warning', { code: 'non-passive-listeners' });
    if (
      changed.has('overscan') &&
      (this.overscan < 0 || !Number.isInteger(this.overscan))
    )
      this.send('warning', { code: 'overscan-clamped' });
  }

  /** Size, column and range events, then item observing and feeding. */
  protected emitLayoutChanges(el: HTMLElement | null): void {
    const total = this.getTotalSize();
    if (total !== this.lastTotal) {
      if (this.lastTotal >= 0) this.send('totalsizechange', { total });
      this.lastTotal = total;
    }
    if (this.lastLanes !== this.laneCount) {
      const previous = this.lastLanes;
      this.lastLanes = this.laneCount;
      if (previous) this.send('columnschange', { columns: this.lastLanes });
    }
    this.lastLayout ||= this.layoutKey();
    const range = this.rangeOf();
    this.lastFirst = range.visibleStart;
    this.lastBase = this.pageBase;
    const key = `${range.start}:${range.end}:${range.visibleStart}:${range.visibleEnd}`;
    if (key !== this.lastRange) {
      this.lastRange = key;
      this.send('rangechange', range);
    }
    if (
      this.measureItems &&
      this.renderMode !== 'static' &&
      typeof ResizeObserver !== 'undefined'
    )
      this.observeItems(el);
    this.feed(range);
  }

  /** Asks the data source for what is in view and checks the load thresholds. */
  protected feed(range: WarVirtualScrollerRange): void {
    if (this.fetchRange && this.totalItems) {
      const key = `${range.visibleStart}:${range.visibleEnd}:${this.currentPage}`;
      if (key !== this.needKey) {
        const first = this.needKey === '';
        this.needKey = key;
        this.src.need(
          range.visibleStart,
          range.visibleEnd,
          this.lastSpeed,
          first,
        );
      }
    } else if (this.fetchRange && !this.src.inFlight && !this.src.done)
      this.src.need(0, 1, 0, true);
    if (
      this.itemIterator &&
      this.hasMore &&
      range.visibleEnd + 1 >= (this.items?.length ?? 0)
    )
      void this.pull();
    const unit = this.loadThresholdUnit;
    let limit = this.loadThreshold;
    if (limit < 0) {
      this.warn('invalid-threshold', 'loadThreshold must not be negative');
      limit = 0;
    }
    const left = this.getTotalSize() - this.viewportSize - this.scrollOffset;
    const remaining =
      unit === 'px'
        ? left
        : unit === 'viewports'
          ? left / Math.max(1, this.viewportSize)
          : this.totalItems - range.visibleEnd;
    const reached = this.totalItems > 0 && remaining <= limit;
    if (reached && !this.reached)
      this.send('thresholdreached', { remaining, unit });
    this.reached = reached;
    if (
      reached &&
      this.infinite &&
      this.hasMore &&
      !this.pendingEnd &&
      !this.loading &&
      !this.itemIterator
    ) {
      this.pendingEnd = true;
      this.send('loadmore', { remaining });
    }
  }

  protected async pull(): Promise<void> {
    const source = this.itemIterator as unknown as {
      next?: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
      [Symbol.iterator]?: () => Iterator<unknown>;
      [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
    } | null;
    if (!source || this.pulling || this.iterDone) return;
    if (typeof source.next !== 'function')
      this.iterRef = this.itemIterator = (source[Symbol.asyncIterator]?.() ??
        source[Symbol.iterator]?.() ??
        null) as typeof this.itemIterator;
    const it = this.itemIterator as unknown as {
      next: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
    } | null;
    if (!it) return;
    this.pulling = true;
    const batch: unknown[] = [];
    try {
      for (let i = 0; i < Math.max(1, this.iteratorPullSize); i++) {
        const step = it.next();
        const result = step instanceof Promise ? await step : step;
        if (result.done) {
          this.iterDone = true;
          this.hasMore = false;
          this.send('iteratordone', {
            count: (this.items?.length ?? 0) + batch.length,
          });
          break;
        }
        batch.push(result.value);
      }
    } finally {
      this.pulling = false;
    }
    if (batch.length) this.items = [...(this.items ?? []), ...batch];
    else this.requestUpdate();
  }

  protected observeItems(el: HTMLElement | null): void {
    this.observer ??= new ResizeObserver((entries) => {
      const batch: [number, number][] = [];
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        const box = entry.borderBoxSize?.[0];
        const node = entry.target as HTMLElement;
        const size =
          this.measureStrategy === 'layout'
            ? this.vertical
              ? node.offsetHeight
              : node.offsetWidth
            : box
              ? this.vertical
                ? box.blockSize
                : box.inlineSize
              : this.vertical
                ? entry.contentRect.height
                : entry.contentRect.width;
        batch.push([index, size]);
      }
      this.applyResize(batch);
    });
    const live = new Set(el?.querySelectorAll<HTMLElement>('.item') ?? []);
    for (const node of this.observed)
      if (!live.has(node)) {
        this.observer.unobserve(node);
        this.observed.delete(node);
      }
    for (const node of live)
      if (!this.observed.has(node)) {
        this.observer.observe(node);
        this.observed.add(node);
      }
  }

  protected abstract themeUpdated(changed: PropertyValues): void;
  protected abstract a11yUpdated(changed: PropertyValues): void;
  protected abstract place(el: HTMLElement): void;
  protected abstract envUpdated(changed: PropertyValues): void;
  protected abstract devUpdated(changed: PropertyValues): void;
  protected abstract syncListenerLog(): void;
  protected abstract syncSampler(): void;
  protected abstract applyResize(batch: [number, number][]): void;
}
