import type * as perfKit from './virtual-scroller-perf.js';
import { VirtualScrollerEnvCycle } from './virtual-scroller-env-cycle.js';

/** Listener diagnostics and metrics. */
export abstract class VirtualScrollerMetrics extends VirtualScrollerEnvCycle {
  /** The options used for scroll-related listeners. */
  get scrollListenerOptions(): { passive: boolean } {
    return { passive: this.passiveListeners };
  }

  /** A listener object whose passive flag follows the component option. */
  protected passive(
    type: string,
    fn: (event: never) => void,
    force = this.passiveListeners,
  ): EventListenerObject {
    const hit = this.listenerCache.get(type);
    if (hit && (hit as { passive?: boolean }).passive === force) return hit;
    const made = {
      handleEvent: fn as unknown as (event: Event) => void,
      passive: force,
    };
    this.listenerCache.set(type, made);
    return made;
  }

  /** Every listener the scroller registered, with its passive flag. */
  getListenerDiagnostics(): perfKit.WarVirtualScrollerListenerInfo[] {
    return this.listenerLog.map((entry) => ({ ...entry }));
  }

  protected syncListenerLog(): void {
    const on =
      this.perfDestroyed || !this.isConnected || this.renderMode === 'static'
        ? []
        : null;
    if (on) {
      this.listenerLog = on;
      return;
    }
    const passive = this.passiveListeners;
    const wheel = passive && !this.wheelToHorizontal;
    this.listenerLog = [
      ...(this.targetKind === 'element'
        ? [{ target: 'viewport' as const, type: 'scroll', passive }]
        : []),
      { target: 'viewport', type: 'wheel', passive: wheel },
      { target: 'viewport', type: 'touchstart', passive },
      { target: 'viewport', type: 'touchmove', passive },
      ...this.envListeners,
    ];
  }

  /** The counters of the work done so far. */
  getMetrics(): perfKit.WarVirtualScrollerMetrics {
    return {
      eventsReceived: this.perfEvents,
      rendersCommitted: this.perfRenders,
      framesCommitted: this.perfFrames,
      nodesCreated: this.created,
      nodesReused: this.recycled,
      poolSize: Math.max(
        0,
        this.slots.size -
          (this.shadowRoot?.querySelectorAll('.item').length ?? 0),
      ),
      layoutViolations: this.perfViolations,
      cacheEntries: this.measured.size,
      cacheEvictions: this.perfEvictions,
      scaleFactor: this.getScaleFactor(),
      renderedNodes: this.shadowRoot?.querySelectorAll('.item').length ?? 0,
      maxFrameMs: this.perfMaxFrame,
      firstRenderMs: this.perfFirst,
    };
  }

  /** Clears the counters. */
  resetMetrics(): void {
    this.perfEvents = 0;
    this.perfRenders = 0;
    this.perfFrames = 0;
    this.perfMaxFrame = 0;
    this.perfViolations = 0;
    this.created = this.slots.size;
    this.recycled = 0;
  }

  /** The range that is mounted, including the overscan. */
  getRenderedRange(): { start: number; end: number } {
    const { start, end } = this.getVisibleRange();
    return { start, end };
  }

  /** The lookup helpers, under the names the docs use. */
  getIndexAtOffset(offset: number): number {
    return this.findIndexAtOffset(offset);
  }

  getOffsetForIndex(index: number): number {
    return this.offsetOf(index);
  }

  /** How many logical pixels one physical pixel stands for. */
  getScaleFactor(): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 1;
    const physical = axis.scrollSize(this.viewportSize);
    return physical > 0 ? Math.max(1, axis.totalSize / physical) : 1;
  }

  /** The size of the spacer that really exists in the page. */
  getPhysicalSize(): number {
    return this.getTotalSize();
  }

  /** The largest spacer, in pixels, before offsets are scaled. */
  get maxPhysicalSize(): number {
    return this.maxScrollSize;
  }

  set maxPhysicalSize(value: number) {
    this.maxScrollSize = value;
  }

  /** The most measured sizes that are kept. */
  get measurementCacheLimit(): number {
    return this.maxCacheEntries;
  }

  set measurementCacheLimit(value: number) {
    this.maxCacheEntries = value;
  }

  /** `fixed`, `estimated` or `measured`, from how sizes are found. */
  get sizingMode(): 'fixed' | 'estimated' | 'measured' {
    if (this.measureItems) return 'measured';
    return this.estimatedItemSize !== null || this.itemSizes
      ? 'estimated'
      : 'fixed';
  }

  /** Entries, hits, misses and evictions of the size cache. */
  getCacheCounters(): {
    entries: number;
    hits: number;
    misses: number;
    evictions: number;
  } {
    return {
      entries: this.measured.size,
      hits: this.hits,
      misses: this.misses,
      evictions: this.perfEvictions,
    };
  }
}
