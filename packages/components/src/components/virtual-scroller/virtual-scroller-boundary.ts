import type * as perfKit from './virtual-scroller-perf.js';
import { VirtualScrollerScrollTargetView } from './virtual-scroller-scroll-target.js';

/** Resize, boundaries and capability checks. */
export abstract class VirtualScrollerBoundary extends VirtualScrollerScrollTargetView {
  /** Called by the observer with the new size of the container. */
  notifyContainer(size: { width: number; height: number }): void {
    const { width, height } = size;
    const previousWidth = this.containerW;
    const previousHeight = this.containerH;
    const visible = width > 0 && height > 0;
    this.containerW = width;
    this.containerH = height;
    if (visible !== this.visible) {
      this.visible = visible;
      this.send('visibilitychange', { visible });
      if (visible) this.reveal();
    }
    if (!visible) return;
    if (width === previousWidth && height === previousHeight) return;
    this.checkBreakpoint(width);
    const apply = (): void => {
      this.send('resize', { width, height, previousWidth, previousHeight });
      const run = (): void => {
        if (this.fitContainer) {
          this.height = height;
          if (this.orientation === 'horizontal') this.width = width;
        }
        if (width !== previousWidth && previousWidth)
          this.reestimate(previousWidth, width);
      };
      if (this.anchorOnResize) this.keepAnchor(run);
      else run();
    };
    clearTimeout(this.resizeTimer);
    if (this.resizeDebounce > 0)
      this.resizeTimer = setTimeout(apply, this.resizeDebounce);
    else apply();
  }

  protected reveal(): void {
    const jump = this.queuedJump;
    this.queuedJump = null;
    this.requestUpdate();
    if (jump) void this.scrollToIndex(jump.index, jump.options);
  }

  protected checkBreakpoint(width: number): void {
    const map = this.sizeBreakpoints;
    if (!map) return;
    const keys = Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b);
    let pick = keys[0] ?? 0;
    for (const key of keys) if (width >= key) pick = key;
    if (pick === this.breakpoint) return;
    const from = this.breakpoint;
    this.breakpoint = pick;
    this.estimatedItemSize = map[pick] ?? this.estimatedItemSize;
    if (from !== null) {
      this.invalidateAll();
      this.send('breakpointchange', { from, to: pick, width });
    }
  }

  protected checkReach(): void {
    if (this.layout === 'grid') return;
    const total = this.getTotalSize();
    if (total <= this.viewportSize) return;
    const near =
      total - this.viewportSize - this.scrollOffset <= this.reachThreshold;
    if (near && !this.reachedEnd) {
      this.reachedEnd = true;
      this.send('reachend', { offset: this.scrollOffset });
    } else if (!near) this.reachedEnd = false;
  }

  protected syncOverscrollTarget(): void {
    if (this.targetKind === 'window') {
      const root = this.ownerDocument.scrollingElement as HTMLElement | null;
      if (root && this.overscrollBehavior !== 'auto') {
        root.style.setProperty('overscroll-behavior', this.overscrollBehavior);
        this.send('warning', { code: 'overscroll-applied-to-document' });
      }
    }
  }

  protected syncBoundary(): void {
    const el = this.viewportEl;
    const supported = this.view.CSS?.supports?.(
      'overscroll-behavior',
      'contain',
    );
    const need = this.overscrollBehavior === 'contain' && supported === false;
    if (this.boundaryWheel && el)
      el.removeEventListener('wheel', this.boundaryWheel);
    this.boundaryWheel = null;
    this.envListeners = this.envListeners.filter(
      (l) => l.type !== 'wheel-boundary',
    );
    if (need && el) {
      this.boundaryWheel = (event: WheelEvent): void => {
        const atStart = this.scrollOffset <= 0 && event.deltaY < 0;
        const atEnd = this.atBottom && event.deltaY > 0;
        if (atStart || atEnd) event.preventDefault();
      };
      el.addEventListener('wheel', this.boundaryWheel, { passive: false });
      this.envListeners.push({
        target: 'viewport',
        type: 'wheel-boundary',
        passive: false,
      });
    }
  }

  protected watchDpr(): void {
    this.dprWatch?.query.removeEventListener?.('change', this.dprWatch.handler);
    this.dprWatch = null;
    const win = this.view;
    if (typeof win.matchMedia !== 'function') return;
    const seen = win.devicePixelRatio || 1;
    const query = win.matchMedia(`(resolution: ${seen}dppx)`);
    const handler = (): void => {
      const ratio = win.devicePixelRatio || 1;
      if (ratio === seen) return;
      this.send('dprchange', { ratio });
      if (this.measureItems) this.invalidateAll();
      this.requestUpdate();
      this.watchDpr();
    };
    query.addEventListener?.('change', handler);
    this.dprWatch = { query, handler };
  }

  /** What the environment offers, one flag per API the component uses. */
  getCapabilities(): Record<string, boolean> {
    const win = this.view;
    const css = win.CSS;
    return {
      resizeObserver: typeof win.ResizeObserver === 'function',
      intersectionObserver: typeof win.IntersectionObserver === 'function',
      requestAnimationFrame: typeof win.requestAnimationFrame === 'function',
      scrollend: 'onscrollend' in win,
      visualViewport: !!win.visualViewport,
      matchMedia: typeof win.matchMedia === 'function',
      containerQueries: !!css?.supports?.('container-type', 'inline-size'),
      contentVisibility: !!css?.supports?.('content-visibility', 'auto'),
      overscrollBehavior: !!css?.supports?.('overscroll-behavior', 'contain'),
      adoptedStyleSheets: 'adoptedStyleSheets' in (this.ownerDocument ?? {}),
    };
  }

  protected checkFallbacks(): void {
    const caps = this.getCapabilities();
    const need: [string, boolean, string][] = [
      ['resizeObserver', true, 'viewport-prop'],
      ['requestAnimationFrame', this.renderBatching, 'timeout'],
      ['visualViewport', this.useVisualViewport, 'inner-height'],
      ['containerQueries', this.containerType !== 'normal', 'media-query'],
      [
        'overscrollBehavior',
        this.overscrollBehavior === 'contain',
        'boundary-wheel',
      ],
      ['intersectionObserver', this.hydrationStrategy === 'visible', 'load'],
    ];
    for (const [name, wanted, fallback] of need) {
      if (!wanted || caps[name] || this.fallbackSeen.has(name)) continue;
      this.fallbackSeen.add(name);
      if (this.fallbackPolicy === 'error')
        throw new Error(`war-virtual-scroller: ${name} is not available`);
      this.send('fallback', {
        capability: name,
        fallback: this.fallbackPolicy === 'static' ? 'static' : fallback,
      });
      if (this.fallbackPolicy === 'static') this.renderMode = 'static';
    }
  }

  /** Plain JSON for a bug report: no user data, nothing is sent anywhere. */
  async copyDiagnostics(): Promise<string> {
    const text = JSON.stringify(
      {
        tag: 'war-virtual-scroller',
        capabilities: this.getCapabilities(),
        target: this.targetKind,
        renderMode: this.renderMode,
        orientation: this.orientationNow || null,
        items: this.totalItems,
        metrics: this.getMetrics(),
      },
      null,
      2,
    );
    try {
      await this.view.navigator?.clipboard?.writeText(text);
    } catch {
      /* the text is returned either way */
    }
    return text;
  }

  abstract getMetrics(): perfKit.WarVirtualScrollerMetrics;
}
