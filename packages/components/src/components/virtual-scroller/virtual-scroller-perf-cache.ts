import * as perfKit from './virtual-scroller-perf.js';
import { VirtualScrollerMetrics } from './virtual-scroller-metrics.js';

/** Phases, size cache, resources and budgets. */
export abstract class VirtualScrollerPerfCache extends VirtualScrollerMetrics {
  /** Runs reads inside the measure phase. */
  measurePhase<T>(read: () => T): T {
    const before = this.phase;
    this.phase = 'read';
    try {
      return read();
    } finally {
      this.phase = before;
    }
  }

  /** Runs writes inside the mutate phase. */
  mutatePhase<T>(write: () => T): T {
    const before = this.phase;
    this.phase = 'write';
    try {
      return write();
    } finally {
      this.phase = before;
    }
  }

  /** Consumer code calls this before it reads layout, to be checked. */
  guardRead(source = 'unknown'): void {
    if (!this.devLayoutGuard || this.phase !== 'write') return;
    this.perfViolations++;
    this.send('layoutviolation', { source });
  }

  /** Exports the sizes as a versioned object of typed arrays. */
  exportSizeCache(): perfKit.WarVirtualScrollerSizeCache {
    this.rebuild();
    const sizes = new Float64Array(this.totalItems);
    for (let i = 0; i < this.totalItems; i++)
      sizes[i] = this.measured.get(this.keyOf(i)) ?? this.sizeBlock?.[i] ?? 0;
    return perfKit.exportSizes(sizes, this.totalItems);
  }

  /** Loads an exported cache; a bad one is rejected and estimates stay. */
  importSizeCache(data: unknown): boolean {
    try {
      this.sizeBlock = perfKit.importSizes(data, this.totalItems).sizes;
    } catch (error) {
      this.send('warning', {
        code: 'size-cache-rejected',
        reason: (error as perfKit.WarVirtualScrollerCacheError).code,
      });
      return false;
    }
    this.axisKey = '';
    this.requestUpdate();
    return true;
  }

  /** What is still alive on this instance. */
  getResourceReport(): perfKit.WarVirtualScrollerResourceReport {
    return {
      listeners: this.listenerLog.length,
      observers: (this.observer ? 1 : 0) + (this.perfObserver ? 1 : 0),
      rafHandles: this.frameCancel ? 1 : 0,
      timers: (this.flagTimer ? 1 : 0) + (this.perfTimer ? 1 : 0),
      cacheEntries: this.measured.size,
      destroyed: this.perfDestroyed,
    };
  }

  /** Releases listeners, observers, frames, timers and caches. */
  destroy(): void {
    this.release();
    this.perfDestroyed = true;
    this.measured.clear();
    this.sizeBlock = null;
    this.slots.clear();
  }

  protected release(): void {
    if (this.preserveScroll) this.savedOffset = this.scrollOffset;
    this.envRelease();
    clearTimeout(this.transitionFallback);
    this.providerStop?.();
    this.providerStop = null;
    clearTimeout(this.devTimer);
    this.frameCancel?.();
    this.frameCancel = null;
    this.queuedOffset = null;
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    clearTimeout(this.settleTimer);
    clearInterval(this.perfTimer);
    this.perfTimer = undefined;
    this.perfObserver?.disconnect();
    this.perfObserver = null;
    this.observer?.disconnect();
    this.observer = null;
    this.observed.clear();
    this.listenerLog = [];
    this.flagScrolling = false;
  }

  /** The published budgets checked against the numbers of this instance. */
  checkBudgets(): perfKit.WarVirtualScrollerBudgetResult[] {
    const metrics = this.getMetrics();
    return perfKit.checkBudgets({
      'dom-nodes': metrics.renderedNodes,
      'frame-script': metrics.maxFrameMs,
      'memory-100k':
        (this.exportSizeCache().sizes.byteLength /
          Math.max(1, this.totalItems)) *
        100000,
      'first-render': metrics.firstRenderMs,
    });
  }

  protected sampleMetrics(): void {
    const now = performance.now();
    const gap = this.perfSampled
      ? now - this.perfSampled
      : this.metricsInterval;
    this.perfSampled = now;
    const frames = this.perfFrameTimes;
    this.perfFrameTimes = [];
    const fps = frames.length
      ? Math.round((frames.length * 1000) / Math.max(1, gap))
      : 0;
    const sample = {
      fps,
      frameP50: perfKit.percentile(frames, 0.5),
      frameP95: perfKit.percentile(frames, 0.95),
      longTasks: this.perfLongTasks,
      nodes: this.getMetrics().renderedNodes,
      cacheEntries: this.measured.size,
      scaleFactor: this.getScaleFactor(),
    };
    this.perfHudLine = `${sample.fps} fps · ${sample.nodes} nodes · ${sample.cacheEntries} cached · x${sample.scaleFactor.toFixed(1)}`;
    this.send('metricssample', sample);
    if (this.perfHud) this.requestUpdate();
  }

  protected syncSampler(): void {
    const want = this.perfHud && this.isConnected && !this.perfDestroyed;
    if (want && !this.perfTimer) {
      this.perfTimer = setInterval(
        () => this.sampleMetrics(),
        Math.max(10, this.metricsInterval),
      );
      if (typeof PerformanceObserver === 'function') {
        try {
          this.perfObserver = new PerformanceObserver((list) => {
            this.perfLongTasks += list.getEntries().length;
          });
          this.perfObserver.observe({ entryTypes: ['longtask'] });
        } catch {
          this.perfObserver = null;
        }
      }
    } else if (!want && this.perfTimer) {
      clearInterval(this.perfTimer);
      this.perfTimer = undefined;
      this.perfObserver?.disconnect();
      this.perfObserver = null;
    }
  }
}
