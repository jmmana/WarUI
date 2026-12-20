import * as perfKit from './virtual-scroller-perf.js';
import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getVertical, getView, getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleWatchDpr } from './virtual-scroller-listeners.js';
import { handleCheckBreakpoint, handleCheckFallbacks, syncBoundary, syncOverscrollTarget } from './virtual-scroller-capabilities.js';
import { syncTarget } from './virtual-scroller-scroll-target.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';

/** Executes envConnected for WarVirtualScroller. */
export function handleEnvConnected(host: VirtualScrollerHost): void {
  const win = getView(host);
  host.orientationNow = '';
  host.hydrated = !host.initialRange;
  host.didHydrate = false;
  win.addEventListener?.('resize', host.onViewResize, { passive: true });
  host.onViewResize();
  if (!host.deterministic) handleWatchDpr(host);
  if (
    !host.deterministic &&
    host.observeContainer &&
    host.renderMode !== 'static' &&
    typeof win.ResizeObserver === 'function'
  ) {
    host.hostWatch = new win.ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (!box) return;
      const raf =
        win.requestAnimationFrame?.bind(win) ??
        ((cb: () => void) => setTimeout(cb, 16));
      raf(() =>
        host.notifyContainer({ width: box.width, height: box.height }),
      );
    });
    host.hostWatch.observe(host);
  }
  if (host.preserveScroll && host.savedOffset !== null)
    host.pendingScroll = host.savedOffset;
  handleCheckFallbacks(host);
}

/** Executes envRelease for WarVirtualScroller. */
export function handleEnvRelease(host: VirtualScrollerHost): void {
  host.targetCleanup?.();
  host.targetCleanup = null;
  host.targetKind = 'element';
  host.targetEl = null;
  host.targetDirty = true;
  host.envListeners = [];
  getView(host).removeEventListener?.('resize', host.onViewResize);
  host.hostWatch?.disconnect();
  host.hostWatch = null;
  clearTimeout(host.resizeTimer);
  host.dprWatch?.query.removeEventListener?.('change', host.dprWatch.handler);
  host.dprWatch = null;
  const el = getViewportEl(host);
  if (host.boundaryWheel && el)
    el.removeEventListener('wheel', host.boundaryWheel);
  host.boundaryWheel = null;
  host.toggleAttribute('data-target', false);
}

/** Mirrors the viewport scroll padding into the host. */
function syncScrollPadding(host: VirtualScrollerHost): void {
  const viewportEl = getViewportEl(host);
  if (!host.scrollPaddingSync || !viewportEl) return;
  const style = getView(host).getComputedStyle(viewportEl);
  const start = parseFloat(style.scrollPaddingTop) || 0;
  const end = parseFloat(style.scrollPaddingBottom) || 0;
  if (start !== host.scrollPaddingStart || end !== host.scrollPaddingEnd) {
    host.scrollPaddingStart = start;
    host.scrollPaddingEnd = end;
  }
}

/** Tracks the render mode switch and the static truncation warning. */
function syncRenderMode(host: VirtualScrollerHost): void {
  if (host.renderMode === 'virtual' && host.lastRenderMode === 'static') {
    const el = getViewportEl(host);
    if (el) host.scrollOffset = getVertical(host) ? el.scrollTop : el.scrollLeft;
    host.requestUpdate();
  }
  host.lastRenderMode = host.renderMode;
  if (host.renderMode !== 'static') return;
  const over = host.totalItems > host.staticMaxItems;
  if (over && !host.staticTruncated) {
    host.staticTruncated = true;
    host.send('statictruncate', {
      shown: host.staticMaxItems,
      total: host.totalItems,
    });
  } else if (!over) host.staticTruncated = false;
}

/** Counts a checked frame, and a blank one when visible items are unmounted. */
function countBlankFrames(host: VirtualScrollerHost): void {
  if (!getViewportEl(host) || host.renderMode !== 'virtual' || host.layout === 'grid')
    return;
  const range = handleRangeOf(host);
  const mounted = new Set(
    [...(host.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? [])].map(
      (n) => Number(n.dataset.index),
    ),
  );
  let blank = false;
  for (let i = range.visibleStart; i < range.visibleEnd; i++)
    if (!mounted.has(i)) blank = true;
  host.checkedFrames++;
  if (blank) host.blankFrames++;
}

/** Marks the host hydrated, warning when the client range differs. */
function finishHydration(host: VirtualScrollerHost): void {
  host.hydrated = true;
  if (host.initialRange) {
    const [a, b] = host.initialRange;
    const mine = handleRangeOf(host);
    if (mine.visibleStart !== a && mine.start !== a)
      host.send('warning', {
        code: 'hydration-range-mismatch',
        server: [a, b],
        client: [mine.start, mine.end],
      });
  }
  host.send('hydrated', {
    range:
      host.layout === 'grid'
        ? { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 }
        : host.getVisibleRange(),
    measuredCount: host.measured.size,
  });
  host.requestUpdate();
}

/** Starts hydration now, on a microtask, or when the host becomes visible. */
function startHydration(host: VirtualScrollerHost): void {
  host.didHydrate = true;
  const finish = (): void => finishHydration(host);
  if (!host.initialRange) return finish();
  if (
    host.hydrationStrategy === 'visible' &&
    typeof getView(host).IntersectionObserver === 'function'
  ) {
    const io = new (getView(host).IntersectionObserver)((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        finish();
      }
    });
    io.observe(host);
  } else queueMicrotask(finish);
}

/** Executes envUpdated for WarVirtualScroller. */
export function handleEnvUpdated(host: VirtualScrollerHost, changed: PropertyValues): void {
  if (host.perfDestroyed) return;
  if (
    host.targetDirty ||
    changed.has('scrollTarget') ||
    changed.has('scrollParent') ||
    changed.has('renderMode') ||
    changed.has('environment')
  ) {
    host.targetDirty = false;
    syncTarget(host);
  }
  if (changed.has('overscrollBehavior') || !host.didHydrate) {
    syncOverscrollTarget(host);
    syncBoundary(host);
  }
  if (changed.has('sizeBreakpoints') && host.containerW)
    handleCheckBreakpoint(host, host.containerW);
  syncScrollPadding(host);
  syncRenderMode(host);
  countBlankFrames(host);
  if (!host.didHydrate && host.didReady) startHydration(host);
}

/** Executes getMetrics for WarVirtualScroller. */
export function getMetrics(host: VirtualScrollerHost): perfKit.WarVirtualScrollerMetrics {
  return {
    eventsReceived: host.perfEvents,
    rendersCommitted: host.perfRenders,
    framesCommitted: host.perfFrames,
    nodesCreated: host.created,
    nodesReused: host.recycled,
    poolSize: Math.max(
      0,
      host.slots.size -
        (host.shadowRoot?.querySelectorAll('.item').length ?? 0),
    ),
    layoutViolations: host.perfViolations,
    cacheEntries: host.measured.size,
    cacheEvictions: host.perfEvictions,
    scaleFactor: host.getScaleFactor(),
    renderedNodes: host.shadowRoot?.querySelectorAll('.item').length ?? 0,
    maxFrameMs: host.perfMaxFrame,
    firstRenderMs: host.perfFirst,
  };
}

/** Executes getResourceReport for WarVirtualScroller. */
export function getResourceReport(host: VirtualScrollerHost): perfKit.WarVirtualScrollerResourceReport {
  return {
    listeners: host.listenerLog.length,
    observers: (host.observer ? 1 : 0) + (host.perfObserver ? 1 : 0),
    rafHandles: host.frameCancel ? 1 : 0,
    timers: (host.flagTimer ? 1 : 0) + (host.perfTimer ? 1 : 0),
    cacheEntries: host.measured.size,
    destroyed: host.perfDestroyed,
  };
}

/** Executes destroy for WarVirtualScroller. */
export function closeDestroy(host: VirtualScrollerHost): void {
  host.release();
  host.perfDestroyed = true;
  host.measured.clear();
  host.sizeBlock = null;
  host.slots.clear();
}

/** Executes release for WarVirtualScroller. */
export function handleRelease(host: VirtualScrollerHost): void {
  if (host.preserveScroll) host.savedOffset = host.scrollOffset;
  handleEnvRelease(host);
  clearTimeout(host.transitionFallback);
  host.providerStop?.();
  host.providerStop = null;
  clearTimeout(host.devTimer);
  host.frameCancel?.();
  host.frameCancel = null;
  host.queuedOffset = null;
  clearTimeout(host.flagTimer);
  host.flagTimer = undefined;
  clearTimeout(host.settleTimer);
  clearInterval(host.perfTimer);
  host.perfTimer = undefined;
  host.perfObserver?.disconnect();
  host.perfObserver = null;
  host.observer?.disconnect();
  host.observer = null;
  host.observed.clear();
  host.listenerLog = [];
  host.flagScrolling = false;
}

/** Executes checkBudgets for WarVirtualScroller. */
export function handleCheckBudgets(host: VirtualScrollerHost): perfKit.WarVirtualScrollerBudgetResult[] {
  const metrics = host.getMetrics();
  return perfKit.checkBudgets({
    'dom-nodes': metrics.renderedNodes,
    'frame-script': metrics.maxFrameMs,
    'memory-100k':
      (host.exportSizeCache().sizes.byteLength /
        Math.max(1, host.totalItems)) *
      100000,
    'first-render': metrics.firstRenderMs,
  });
}
