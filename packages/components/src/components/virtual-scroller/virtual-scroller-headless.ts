import type * as perfKit from './virtual-scroller-perf.js';
import type { BenchmarkHost } from './virtual-scroller-benchmark.js';
import { VirtualScrollerPerfCache } from './virtual-scroller-perf-cache.js';
import type { WarVirtualScrollerVirtualItem } from './virtual-scroller-api-types.js';

/** Benchmark and headless item props. */
export abstract class VirtualScrollerHeadless extends VirtualScrollerPerfCache {
  /** Runs a scripted, seeded set of scenarios and reports the counters. */
  async runBenchmark(
    options: {
      seed?: number;
      steps?: number;
      cpuSlowdown?: number;
      refreshRate?: number;
    } = {},
  ): Promise<perfKit.WarVirtualScrollerBenchmarkResult> {
    const start = {
      total: Math.max(1, this.getTotalSize()),
      items: this.items,
      height: this.height,
    };
    const kit = await import('./virtual-scroller-benchmark.js');
    return kit.handleScrollerBenchmark(
      this as unknown as BenchmarkHost,
      options,
      start,
    );
  }

  /** Runs one benchmark scenario and returns its numbers. */
  protected async measureScenario(
    steps: number,
    step: (i: number) => unknown,
  ): Promise<
    perfKit.WarVirtualScrollerBenchmarkResult['scenarios'][string]
  > {
    const kit = await import('./virtual-scroller-benchmark.js');
    return kit.measureScrollerScenario(
      this as unknown as BenchmarkHost,
      steps,
      step,
    );
  }

  /** The rendered items with their offsets, for headless consumers. */
  getVirtualItems(): WarVirtualScrollerVirtualItem[] {
    const range = this.getVisibleRange();
    const result: WarVirtualScrollerVirtualItem[] = [];
    for (let index = range.start; index < range.end; index++)
      result.push({
        index,
        start: this.offsetOf(index),
        size: this.sizeOf(index),
        key: this.keyOf(index),
      });
    return result;
  }

  /** The attributes a headless item element needs. */
  getItemProps(index: number): Record<string, string | number> {
    return {
      role: this.rowRole(index) ?? 'listitem',
      'aria-setsize': this.ariaTotal(),
      'aria-posinset': index + this.indexBase,
      'data-index': index,
      'data-war-key': String(this.keyOf(index)),
    };
  }

  /** The attributes the headless scroll element needs. */
  getScrollElementProps(): Record<string, string | number> {
    return {
      role: this.effectiveRole(),
      tabindex: 0,
      'aria-label': this.accessibleName(),
      'data-orientation': this.orientation,
    };
  }

  /** Records the size of an element the headless consumer rendered. */
  measureElement(element: Element | null): void {
    if (!element) return;
    const index = Number((element as HTMLElement).dataset.index);
    if (Number.isNaN(index)) {
      this.styleWarn('missing-measurement-ref', 'item has no data-index');
      return;
    }
    const box = element.getBoundingClientRect();
    this.measure(
      index,
      this.orientation === 'horizontal' ? box.width : box.height,
    );
  }

  protected abstract styleWarn(kind: string, message: string): void;
}
