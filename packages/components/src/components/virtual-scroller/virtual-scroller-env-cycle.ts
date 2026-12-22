import { VirtualScrollerBoundary } from './virtual-scroller-boundary.js';
import type { PropertyValues } from 'lit';

/** Environment listeners and hydration. */
export abstract class VirtualScrollerEnvCycle extends VirtualScrollerBoundary {
  /** Share of checked frames in which a visible row was not mounted. */
  getBlankRatio(): number {
    return this.checkedFrames ? this.blankFrames / this.checkedFrames : 0;
  }

  /** How many times the scroller itself wrote a scroll position. */
  getScrollWrites(): number {
    return this.scrollWrites;
  }

  protected envConnected(): void {
    const win = this.view;
    this.orientationNow = '';
    this.hydrated = !this.initialRange;
    this.didHydrate = false;
    win.addEventListener?.('resize', this.onViewResize, { passive: true });
    this.onViewResize();
    if (!this.deterministic) this.watchDpr();
    if (
      !this.deterministic &&
      this.observeContainer &&
      this.renderMode !== 'static' &&
      typeof win.ResizeObserver === 'function'
    ) {
      this.hostWatch = new win.ResizeObserver((entries) => {
        const box = entries[entries.length - 1]?.contentRect;
        if (!box) return;
        const raf =
          win.requestAnimationFrame?.bind(win) ??
          ((cb: () => void) => setTimeout(cb, 16));
        raf(() =>
          this.notifyContainer({ width: box.width, height: box.height }),
        );
      });
      this.hostWatch.observe(this);
    }
    if (this.preserveScroll && this.savedOffset !== null)
      this.pendingScroll = this.savedOffset;
    this.checkFallbacks();
  }

  protected envRelease(): void {
    this.targetCleanup?.();
    this.targetCleanup = null;
    this.targetKind = 'element';
    this.targetEl = null;
    this.targetDirty = true;
    this.envListeners = [];
    this.view.removeEventListener?.('resize', this.onViewResize);
    this.hostWatch?.disconnect();
    this.hostWatch = null;
    clearTimeout(this.resizeTimer);
    this.dprWatch?.query.removeEventListener?.('change', this.dprWatch.handler);
    this.dprWatch = null;
    const el = this.viewportEl;
    if (this.boundaryWheel && el)
      el.removeEventListener('wheel', this.boundaryWheel);
    this.boundaryWheel = null;
    this.toggleAttribute('data-target', false);
  }

  protected envUpdated(changed: PropertyValues): void {
    if (this.perfDestroyed) return;
    if (
      this.targetDirty ||
      changed.has('scrollTarget') ||
      changed.has('scrollParent') ||
      changed.has('renderMode') ||
      changed.has('environment')
    ) {
      this.targetDirty = false;
      this.syncTarget();
    }
    this.applyEnvChanges(changed);
    this.measureBlankFrame();
    this.applyHydration();
  }

  /** Overscroll, breakpoints, scroll padding and render mode. */
  protected applyEnvChanges(changed: PropertyValues): void {
    if (changed.has('overscrollBehavior') || !this.didHydrate) {
      this.syncOverscrollTarget();
      this.syncBoundary();
    }
    if (changed.has('sizeBreakpoints') && this.containerW)
      this.checkBreakpoint(this.containerW);
    if (this.scrollPaddingSync && this.viewportEl) {
      const style = this.view.getComputedStyle(this.viewportEl);
      const start = parseFloat(style.scrollPaddingTop) || 0;
      const end = parseFloat(style.scrollPaddingBottom) || 0;
      if (start !== this.scrollPaddingStart || end !== this.scrollPaddingEnd) {
        this.scrollPaddingStart = start;
        this.scrollPaddingEnd = end;
      }
    }
    if (this.renderMode === 'virtual' && this.lastRenderMode === 'static') {
      const el = this.viewportEl;
      if (el) this.scrollOffset = this.vertical ? el.scrollTop : el.scrollLeft;
      this.requestUpdate();
    }
    this.lastRenderMode = this.renderMode;
    if (this.renderMode === 'static') {
      const over = this.totalItems > this.staticMaxItems;
      if (over && !this.staticTruncated) {
        this.staticTruncated = true;
        this.send('statictruncate', {
          shown: this.staticMaxItems,
          total: this.totalItems,
        });
      } else if (!over) this.staticTruncated = false;
    }
  }

  /** Counts frames that miss a visible item. */
  protected measureBlankFrame(): void {
    if (
      this.viewportEl &&
      this.renderMode === 'virtual' &&
      this.layout !== 'grid'
    ) {
      const range = this.rangeOf();
      const mounted = new Set(
        [
          ...(this.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? []),
        ].map((n) => Number(n.dataset.index)),
      );
      let isBlank = false;
      for (let i = range.visibleStart; i < range.visibleEnd; i++)
        if (!mounted.has(i)) isBlank = true;
      this.checkedFrames++;
      if (isBlank) this.blankFrames++;
    }
  }

  /** Ends server rendering once, after the first ready. */
  protected applyHydration(): void {
    if (!this.didHydrate && this.didReady) {
      this.didHydrate = true;
      const finish = (): void => {
        this.hydrated = true;
        if (this.initialRange) {
          const [a, b] = this.initialRange;
          this.hydrated = true;
          const mine = this.rangeOf();
          if (mine.visibleStart !== a && mine.start !== a)
            this.send('warning', {
              code: 'hydration-range-mismatch',
              server: [a, b],
              client: [mine.start, mine.end],
            });
        }
        this.send('hydrated', {
          range:
            this.layout === 'grid'
              ? { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 }
              : this.getVisibleRange(),
          measuredCount: this.measured.size,
        });
        this.requestUpdate();
      };
      if (this.initialRange) {
        if (
          this.hydrationStrategy === 'visible' &&
          typeof this.view.IntersectionObserver === 'function'
        ) {
          const io = new this.view.IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io.disconnect();
              finish();
            }
          });
          io.observe(this);
        } else queueMicrotask(finish);
      } else finish();
    }
  }
}
