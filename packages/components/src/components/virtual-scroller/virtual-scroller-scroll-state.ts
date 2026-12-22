import { VirtualScrollerA11yView } from './virtual-scroller-a11y-view.js';

/** Theme getters, scrolling flags and resizes. */
export abstract class VirtualScrollerScrollState extends VirtualScrollerA11yView {
  /** The theme in effect: `auto` resolves through prefers-color-scheme. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    if (this.theme !== 'auto') return this.theme;
    return typeof matchMedia === 'function' &&
      matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  /** The scrollbar in effect after the native fallback is applied. */
  get resolvedScrollbar(): 'native' | 'overlay' {
    if (this.scrollbar === 'native') return 'native';
    if (this.scrollbar === null)
      return this.customScrollbar ? 'overlay' : 'native';
    const forced =
      typeof matchMedia === 'function' &&
      matchMedia('(forced-colors: active)').matches;
    return forced || this.forcedColors === 'active' ? 'native' : 'overlay';
  }

  protected markScrolling(): void {
    this.flagScrolling = true;
    this.toggleAttribute('data-scrolling', true);
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    this.flagTimer = setTimeout(
      () => this.endScroll(),
      this.nativeScrollEnd === 'on'
        ? 1000
        : Math.max(0, this.scrollSettleDelay),
    );
    this.applyClassHooks();
  }

  protected endScroll(): void {
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    if (!this.flagScrolling) return;
    this.flagScrolling = false;
    this.scrollDir = 0;
    this.fullRows.clear();
    this.toggleAttribute('data-scrolling', false);
    this.applyClassHooks();
    this.send('scrollend', { offset: this.scrollOffset });
    this.requestUpdate();
  }

  protected readonly onScrollEnd = (): void => {
    if (this.nativeScrollEnd !== 'off') this.endScroll();
  };

  /** How long the last expand-all or collapse-all took. */
  getLastBulkMs(): number {
    return this.lastBulkMs;
  }

  /**
   * The row that keeps its screen place when a group toggles: the header,
   * unless the whole group lies above the viewport, then the first visible row.
   */
  protected groupAnchor(key: unknown): unknown {
    const header = `h:${String(key)}`;
    this.rebuild();
    const rows = this.rows;
    if (!rows) return header;
    const at = this.keysByIndex.indexOf(header);
    if (at < 0) return header;
    let end = at + 1;
    while (end < rows.length && rows[end]?.kind !== 'header') end++;
    const view = this.rangeOf().visibleStart;
    if (end <= view && rows[view]) return this.keysByIndex[view];
    return header;
  }

  protected reestimate(previous: number, width: number): void {
    const mode = this.reestimateOnResize;
    if (mode === 'none') return;
    if (mode === 'scale-by-width-ratio') {
      const ratio = previous / width;
      for (const [key, size] of [...this.measured]) {
        if (this.staleKeys.has(key)) continue;
        this.measured.set(key, Math.max(1, Math.round(size * ratio)));
        this.staleKeys.add(key);
      }
      this.axisKey = '';
      this.requestUpdate();
      return;
    }
    if (this.measureItems) this.invalidateAll();
  }

  protected readonly onTransitionStart = (): void => {
    if (this.animatedResizeMode !== 'settle-on-transitionend') return;
    this.transitions++;
    clearTimeout(this.transitionFallback);
    this.transitionFallback = setTimeout(
      () => this.flushHeld(),
      Math.max(0, this.transitionTimeout),
    );
  };

  protected readonly onTransitionEnd = (): void => {
    if (this.animatedResizeMode !== 'settle-on-transitionend') return;
    this.transitions = Math.max(0, this.transitions - 1);
    if (this.transitions === 0) this.flushHeld();
  };

  protected flushHeld(): void {
    clearTimeout(this.transitionFallback);
    this.transitionFallback = undefined;
    this.transitions = 0;
    if (!this.heldResizes.size) return;
    const batch = [...this.heldResizes];
    this.heldResizes.clear();
    this.measureBatch(batch);
  }

  /** Applies sizes seen by the observer: per frame, or held until the transition ends. */
  protected applyResize(batch: [number, number][]): void {
    if (!batch.length) return;
    if (
      this.animatedResizeMode === 'settle-on-transitionend' &&
      this.transitions > 0
    ) {
      for (const [index, size] of batch) this.heldResizes.set(index, size);
      return;
    }
    this.measureBatch(batch);
  }

  /** Called by the resize observer, and by tests that have no observer. */
  handleResizeEntries(batch: [number, number][]): void {
    this.applyResize(batch);
  }

  protected abstract applyClassHooks(): void;
}
