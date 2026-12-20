import * as perfKit from './virtual-scroller-perf.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleStyleWarn } from './virtual-scroller-theming.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';

/** Executes measurePhase for WarVirtualScroller. */
export function measurePhase<T>(host: VirtualScrollerHost, read: () => T): T {
  const before = host.phase;
  host.phase = 'read';
  try {
    return read();
  } finally {
    host.phase = before;
  }
}

/** Executes mutatePhase for WarVirtualScroller. */
export function handleMutatePhase<T>(host: VirtualScrollerHost, write: () => T): T {
  const before = host.phase;
  host.phase = 'write';
  try {
    return write();
  } finally {
    host.phase = before;
  }
}

/** Executes guardRead for WarVirtualScroller. */
export function handleGuardRead(host: VirtualScrollerHost, source = 'unknown'): void {
  if (!host.devLayoutGuard || host.phase !== 'write') return;
  host.perfViolations++;
  host.send('layoutviolation', { source });
}

/** Executes applyResize for WarVirtualScroller. */
export function applyResize(host: VirtualScrollerHost, batch: [number, number][]): void {
  if (!batch.length) return;
  if (
    host.animatedResizeMode === 'settle-on-transitionend' &&
    host.transitions > 0
  ) {
    for (const [index, size] of batch) host.heldResizes.set(index, size);
    return;
  }
  host.measureBatch(batch);
}

/** Executes handleResizeEntries for WarVirtualScroller. */
export function handleResizeEntries(host: VirtualScrollerHost, batch: [number, number][]): void {
  applyResize(host, batch);
}

/** Executes sampleMetrics for WarVirtualScroller. */
export function handleSampleMetrics(host: VirtualScrollerHost): void {
  const now = performance.now();
  const gap = host.perfSampled
    ? now - host.perfSampled
    : host.metricsInterval;
  host.perfSampled = now;
  const frames = host.perfFrameTimes;
  host.perfFrameTimes = [];
  const fps = frames.length
    ? Math.round((frames.length * 1000) / Math.max(1, gap))
    : 0;
  const sample = {
    fps,
    frameP50: perfKit.percentile(frames, 0.5),
    frameP95: perfKit.percentile(frames, 0.95),
    longTasks: host.perfLongTasks,
    nodes: host.getMetrics().renderedNodes,
    cacheEntries: host.measured.size,
    scaleFactor: host.getScaleFactor(),
  };
  host.perfHudLine = `${sample.fps} fps · ${sample.nodes} nodes · ${sample.cacheEntries} cached · x${sample.scaleFactor.toFixed(1)}`;
  host.send('metricssample', sample);
  if (host.perfHud) host.requestUpdate();
}

/** Executes syncSampler for WarVirtualScroller. */
export function syncSampler(host: VirtualScrollerHost): void {
  const want = host.perfHud && host.isConnected && !host.perfDestroyed;
  if (want && !host.perfTimer) {
    host.perfTimer = setInterval(
      () => handleSampleMetrics(host),
      Math.max(10, host.metricsInterval),
    );
    if (typeof PerformanceObserver === 'function') {
      try {
        host.perfObserver = new PerformanceObserver((list) => {
          host.perfLongTasks += list.getEntries().length;
        });
        host.perfObserver.observe({ entryTypes: ['longtask'] });
      } catch {
        host.perfObserver = null;
      }
    }
  } else if (!want && host.perfTimer) {
    clearInterval(host.perfTimer);
    host.perfTimer = undefined;
    host.perfObserver?.disconnect();
    host.perfObserver = null;
  }
}

/** Executes measureElement for WarVirtualScroller. */
export function measureElement(host: VirtualScrollerHost, element: Element | null): void {
  if (!element) return;
  const index = Number((element as HTMLElement).dataset.index);
  if (Number.isNaN(index)) {
    handleStyleWarn(host, 'missing-measurement-ref', 'item has no data-index');
    return;
  }
  const box = element.getBoundingClientRect();
  host.measure(
    index,
    host.orientation === 'horizontal' ? box.width : box.height,
  );
}

/** Executes remeasure for WarVirtualScroller. */
export function handleRemeasure(host: VirtualScrollerHost): void {
  const first = handleRangeOf(host).visibleStart;
  const within = host.scrollOffset - host.offsetOf(first);
  host.measured.clear();
  host.requestUpdate();
  void host.updateComplete.then(() => {
    setScroll(host, host.offsetOf(first) + within);
  });
}

/** Executes now for WarVirtualScroller. */
export function handleNow(host: VirtualScrollerHost): number {
  return host.clock ? host.clock() : performance.now();
}

/** Executes frame for WarVirtualScroller. */
export function handleFrame(host: VirtualScrollerHost, step: () => void): void {
  if (typeof requestAnimationFrame === 'function')
    requestAnimationFrame(step);
  else setTimeout(step, 16);
}
