import * as perfKit from './virtual-scroller-perf.js';
import { VirtualScrollerPerfCache } from './virtual-scroller-perf-cache.js';
import type { WarVirtualScrollerVirtualItem } from './virtual-scroller-api-types.js';

/** Where a benchmark ran. */
function getVirtualScrollerBenchmarkEnv(options: {
  cpuSlowdown?: number;
  refreshRate?: number;
}) {
  return {
    agent: typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
    cpuSlowdown: options.cpuSlowdown ?? 1,
    refreshRate: options.refreshRate ?? 60,
    pixelRatio: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1,
  };
}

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
    const seed = options.seed ?? 1;
    const steps = options.steps ?? 20;
    const random = perfKit.seededRandom(seed);
    const scenarios: perfKit.WarVirtualScrollerBenchmarkResult['scenarios'] =
      {};
    const run = async (name: string, step: (i: number) => unknown) => {
      scenarios[name] = await this.measureScenario(steps, step);
    };
    const total = Math.max(1, this.getTotalSize());
    const saved = { items: this.items, height: this.height };
    const move = (offset: number): void => {
      const el = this.viewportEl;
      if (!el) return;
      el.scrollTop = offset;
      el.dispatchEvent(new Event('scroll'));
    };
    move(0);
    await this.updateComplete;
    await run('fling', (i) => move(Math.floor((total * i) / steps)));
    await run('jump', () => move(Math.floor(random() * total)));
    await run('stream', () => this.appendItems([...Array(10).keys()]));
    await run('resize', (i) => {
      this.height = 200 + (i % 2) * 50;
    });
    await run('mount', async () => {
      const copy = this.ownerDocument.createElement('war-virtual-scroller');
      copy.items = this.items;
      this.parentElement?.append(copy);
      await copy.updateComplete;
      copy.remove();
    });
    this.items = saved.items;
    this.height = saved.height;
    move(0);
    await this.updateComplete;
    return {
      seed,
      environment: getVirtualScrollerBenchmarkEnv(options),
      scenarios,
    };
  }

  /** Runs one benchmark scenario and returns its numbers. */
  protected async measureScenario(
    steps: number,
    step: (i: number) => unknown,
  ): Promise<
    perfKit.WarVirtualScrollerBenchmarkResult['scenarios'][string]
  > {
      await new Promise((done) =>
        setTimeout(done, this.scrollSettleDelay + 40),
      );
      await this.updateComplete;
      this.resetMetrics();
      const started = performance.now();
      let nodes = 0;
      for (let i = 0; i < steps; i++) {
        await step(i);
        await this.updateComplete;
        await new Promise((done) => setTimeout(done, 0));
        nodes = Math.max(
          nodes,
          this.shadowRoot?.querySelectorAll('.item').length ?? 0,
        );
      }
    return {
      steps,
      nodes,
      renders: this.perfRenders,
      ms: performance.now() - started,
    };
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
