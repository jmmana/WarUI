import { createToaster } from './toast-store.js';
import { createVirtualClock } from './toast-testing.js';

export type WarToastBenchmarkScenario = 'steady' | 'burst' | 'soak' | 'cycles';

export interface WarToastBenchmarkResult {
  scenario: WarToastBenchmarkScenario;
  toastsCreated: number;
  elapsedMs: number;
  throughputPerSecond: number;
  /** Longest single synchronous slice while producing toasts. */
  longestSliceMs: number;
  peakVisible: number;
  peakQueued: number;
  /** Toasts left in the store at the end; 0 means nothing leaked. */
  leftover: number;
  timersLeftover: number;
  heapTrendBytes: number | undefined;
}

export interface WarToastBenchmarkThresholds {
  maxLongestSliceMs: number;
  maxLeftover: number;
  maxTimersLeftover: number;
  minThroughputPerSecond: number;
}

/** Defaults used by CI; the page can pass stricter numbers. */
export const TOAST_BENCHMARK_THRESHOLDS: Readonly<
  Record<WarToastBenchmarkScenario, WarToastBenchmarkThresholds>
> = {
  steady: {
    maxLongestSliceMs: 50,
    maxLeftover: 0,
    maxTimersLeftover: 0,
    minThroughputPerSecond: 200,
  },
  burst: {
    maxLongestSliceMs: 250,
    maxLeftover: 0,
    maxTimersLeftover: 0,
    minThroughputPerSecond: 1000,
  },
  soak: {
    maxLongestSliceMs: 100,
    maxLeftover: 0,
    maxTimersLeftover: 0,
    minThroughputPerSecond: 500,
  },
  cycles: {
    maxLongestSliceMs: 100,
    maxLeftover: 0,
    maxTimersLeftover: 0,
    minThroughputPerSecond: 500,
  },
};

const PLAN: Record<
  WarToastBenchmarkScenario,
  { total: number; perTickMs: number }
> = {
  steady: { total: 100, perTickMs: 100 },
  burst: { total: 1000, perTickMs: 1000 },
  soak: { total: 3000, perTickMs: 20 },
  cycles: { total: 2000, perTickMs: 1 },
};

/**
 * Drives a toaster on a virtual clock so results do not depend on timers:
 * what is measured is the real work of the store (create, queue, expire).
 */
/** Runs the benchmark creation and drain loop, returning peak and slice metrics. */
function runBenchmarkLoop(
  scenario: WarToastBenchmarkScenario,
  store: ReturnType<typeof createToaster>,
  clock: ReturnType<typeof createVirtualClock>,
  now: () => number,
  plan: { total: number; perTickMs: number },
  batch: number,
) {
  let created = 0;
  let longest = 0;
  let peakVisible = 0;
  let peakQueued = 0;
  while (created < plan.total) {
    const sliceStart = now();
    for (let i = 0; i < batch && created < plan.total; i += 1, created += 1) {
      const handle = store.show(`Toast ${created}`, { duration: 300 });
      if (scenario === 'cycles') handle.dismiss();
    }
    longest = Math.max(longest, now() - sliceStart);
    const state = store.getDebugState();
    peakQueued = Math.max(peakQueued, state.queued);
    peakVisible = Math.max(peakVisible, state.toasts.length - state.queued);
    clock.advance(Math.max(plan.perTickMs / 10, 1));
  }
  for (let guard = 0; guard < 20_000 && store.getAll().length > 0; guard += 1)
    clock.advance(300);
  return { created, longest, peakVisible, peakQueued };
}

export function runToastBenchmark(
  scenario: WarToastBenchmarkScenario,
  options: { toasterId?: string; now?: () => number } = {},
): WarToastBenchmarkResult {
  const now = options.now ?? (() => performance.now());
  const clock = createVirtualClock();
  const store = createToaster({
    id: options.toasterId ?? `bench-${scenario}`,
    clock,
    maxVisible: 5,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    queueOverflow: scenario === 'burst' ? 'drop-oldest' : 'queue',
  } as never);
  const heap = () =>
    (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
      ?.usedJSHeapSize;
  const heapStart = heap();
  const plan = PLAN[scenario];
  const batch = scenario === 'steady' ? 1 : Math.ceil(plan.total / 100);
  const startedAt = now();
  const { created, longest, peakVisible, peakQueued } = runBenchmarkLoop(scenario, store, clock, now, plan, batch);
  const end = store.getDebugState();
  const elapsed = Math.max(now() - startedAt, 0.001);
  const heapEnd = heap();
  return {
    scenario,
    toastsCreated: created,
    elapsedMs: Number(elapsed.toFixed(2)),
    throughputPerSecond: Math.round((created / elapsed) * 1000),
    longestSliceMs: Number(longest.toFixed(2)),
    peakVisible,
    peakQueued,
    leftover: end.toasts.length,
    timersLeftover: end.timers,
    heapTrendBytes:
      heapStart !== undefined && heapEnd !== undefined
        ? heapEnd - heapStart
        : undefined,
  };
}

/** Failure messages for a result; an empty list means the gate passes. */
export function checkToastBenchmark(
  result: WarToastBenchmarkResult,
  thresholds: WarToastBenchmarkThresholds = TOAST_BENCHMARK_THRESHOLDS[
    result.scenario
  ],
): string[] {
  const failures: string[] = [];
  if (result.longestSliceMs > thresholds.maxLongestSliceMs)
    failures.push(
      `longest slice ${result.longestSliceMs}ms > ${thresholds.maxLongestSliceMs}ms`,
    );
  if (result.leftover > thresholds.maxLeftover)
    failures.push(`${result.leftover} toasts left behind`);
  if (result.timersLeftover > thresholds.maxTimersLeftover)
    failures.push(`${result.timersLeftover} timers left behind`);
  if (result.throughputPerSecond < thresholds.minThroughputPerSecond)
    failures.push(
      `throughput ${result.throughputPerSecond}/s < ${thresholds.minThroughputPerSecond}/s`,
    );
  return failures;
}
