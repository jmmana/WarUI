import * as perfKit from './virtual-scroller-perf.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';

type BenchmarkScenarios = perfKit.WarVirtualScrollerBenchmarkResult['scenarios'];
type BenchmarkStep = (i: number) => void | Promise<void>;

/** Runs one benchmark scenario and records its render and node counts. */
async function measureScenario(host: VirtualScrollerHost, scenarios: BenchmarkScenarios, name: string, steps: number, step: BenchmarkStep): Promise<void> {
  await new Promise((done) => setTimeout(done, host.scrollSettleDelay + 40));
  await host.updateComplete;
  host.resetMetrics();
  const started = performance.now();
  let nodes = 0;
  for (let i = 0; i < steps; i++) {
    await step(i);
    await host.updateComplete;
    await new Promise<void>((done) => setTimeout(done, 0));
    nodes = Math.max(nodes, host.shadowRoot?.querySelectorAll('.item').length ?? 0);
  }
  scenarios[name] = {
    steps,
    nodes,
    renders: host.perfRenders,
    ms: performance.now() - started,
  };
}

/** Scrolls the viewport to an offset and fires a scroll event. */
function scrollBenchmarkTo(host: VirtualScrollerHost, offset: number): void {
  const el = getViewportEl(host);
  if (!el) return;
  el.scrollTop = offset;
  el.dispatchEvent(new Event('scroll'));
}

/** Mounts and removes a second scroller to measure mount cost. */
async function mountBenchmarkCopy(host: VirtualScrollerHost): Promise<void> {
  const copy = host.ownerDocument.createElement('war-virtual-scroller');
  copy.items = host.items;
  host.parentElement?.append(copy);
  await copy.updateComplete;
  copy.remove();
}

/** Executes runBenchmark for WarVirtualScroller. */
export async function handleRunBenchmark(host: VirtualScrollerHost, options: { seed?: number; steps?: number; cpuSlowdown?: number; refreshRate?: number; } = {},): Promise<perfKit.WarVirtualScrollerBenchmarkResult> {
  const seed = options.seed ?? 1;
  const steps = options.steps ?? 20;
  const random = perfKit.seededRandom(seed);
  const scenarios: BenchmarkScenarios = {};
  const run = (name: string, step: BenchmarkStep) =>
    measureScenario(host, scenarios, name, steps, step);
  const total = Math.max(1, host.getTotalSize());
  const saved = { items: host.items, height: host.height };
  scrollBenchmarkTo(host, 0);
  await host.updateComplete;
  await run('fling', (i) => scrollBenchmarkTo(host, Math.floor((total * i) / steps)));
  await run('jump', () => scrollBenchmarkTo(host, Math.floor(random() * total)));
  await run('stream', () => host.appendItems([...Array(10).keys()]));
  await run('resize', (i) => {
    host.height = 200 + (i % 2) * 50;
  });
  await run('mount', () => mountBenchmarkCopy(host));
  host.items = saved.items;
  host.height = saved.height;
  scrollBenchmarkTo(host, 0);
  await host.updateComplete;
  return {
    seed,
    environment: {
      agent:
        typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
      cpuSlowdown: options.cpuSlowdown ?? 1,
      refreshRate: options.refreshRate ?? 60,
      pixelRatio: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1,
    },
    scenarios,
  };
}
