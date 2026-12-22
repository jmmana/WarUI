/** The scripted benchmark of the virtual scroller, loaded by `runBenchmark`. */
import { getSeededRandom } from '../../base/get-seeded-random.js';
import type { WarVirtualScrollerBenchmarkResult } from './virtual-scroller-perf.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** The element plus the protected members the benchmark reads. */
export type BenchmarkHost = Pick<
  WarVirtualScroller,
  keyof WarVirtualScroller
> & {
  viewportEl: HTMLElement | null | undefined;
  scrollSettleDelay: number;
  perfRenders: number;
  resetMetrics(): void;
  measureScenario(
    steps: number,
    step: (i: number) => unknown,
  ): Promise<Scenario>;
};

type Scenario = WarVirtualScrollerBenchmarkResult['scenarios'][string];

interface BenchmarkOptions {
  seed?: number;
  steps?: number;
  cpuSlowdown?: number;
  refreshRate?: number;
}

/** Where a benchmark ran. */
function getVirtualScrollerBenchmarkEnv(options: BenchmarkOptions) {
  return {
    agent: typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
    cpuSlowdown: options.cpuSlowdown ?? 1,
    refreshRate: options.refreshRate ?? 60,
    pixelRatio: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1,
  };
}

/** Scrolls the viewport and reports it, as a user would. */
function setScrollOffset(host: BenchmarkHost, offset: number): void {
  const el = host.viewportEl;
  if (!el) return;
  el.scrollTop = offset;
  el.dispatchEvent(new Event('scroll'));
}

/** Mounts and removes a second scroller with the same items. */
async function renderCopy(host: BenchmarkHost): Promise<void> {
  const copy = host.ownerDocument.createElement('war-virtual-scroller');
  copy.items = host.items;
  host.parentElement?.append(copy);
  await copy.updateComplete;
  copy.remove();
}

/** Runs the seeded scenarios and restores the element. */
export async function handleScrollerBenchmark(
  host: BenchmarkHost,
  options: BenchmarkOptions,
  start: { total: number; items: BenchmarkHost['items']; height: number },
): Promise<WarVirtualScrollerBenchmarkResult> {
  const seed = options.seed ?? 1;
  const steps = options.steps ?? 20;
  const random = getSeededRandom(seed);
  const scenarios: WarVirtualScrollerBenchmarkResult['scenarios'] = {};
  const run = async (name: string, step: (i: number) => unknown) => {
    scenarios[name] = await host.measureScenario(steps, step);
  };
  const { total } = start;
  setScrollOffset(host, 0);
  await host.updateComplete;
  await run('fling', (i) => setScrollOffset(host, Math.floor((total * i) / steps)));
  await run('jump', () => setScrollOffset(host, Math.floor(random() * total)));
  await run('stream', () => host.appendItems([...Array(10).keys()]));
  await run('resize', (i) => {
    host.height = 200 + (i % 2) * 50;
  });
  await run('mount', () => renderCopy(host));
  host.items = start.items;
  host.height = start.height;
  setScrollOffset(host, 0);
  await host.updateComplete;
  return {
    seed,
    environment: getVirtualScrollerBenchmarkEnv(options),
    scenarios,
  };
}

/** Times `steps` runs of one scenario. */
export async function measureScrollerScenario(
  host: BenchmarkHost,
  steps: number,
  step: (i: number) => unknown,
): Promise<Scenario> {
  await new Promise((done) =>
    setTimeout(done, host.scrollSettleDelay + 40),
  );
  await host.updateComplete;
  host.resetMetrics();
  const started = performance.now();
  let nodes = 0;
  for (let i = 0; i < steps; i++) {
    await step(i);
    await host.updateComplete;
    await new Promise((done) => setTimeout(done, 0));
    nodes = Math.max(
      nodes,
      host.shadowRoot?.querySelectorAll('.item').length ?? 0,
    );
  }
  return {
    steps,
    nodes,
    renders: host.perfRenders,
    ms: performance.now() - started,
  };
}
