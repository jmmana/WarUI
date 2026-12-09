import type { BenchMounted } from './bench-runner.js';

export type MemorySource = 'precise' | 'approximate' | 'unavailable';

export interface MemoryReading {
  readonly bytes: number | undefined;
  readonly source: MemorySource;
}

export type MemoryProbe = () => Promise<MemoryReading>;

interface MemoryPerformance {
  measureUserAgentSpecificMemory?: () => Promise<{ bytes: number }>;
  memory?: { usedJSHeapSize: number };
}

/**
 * Reads the heap with `measureUserAgentSpecificMemory` (cross-origin isolated
 * pages), then `performance.memory`, and otherwise reports `unavailable`.
 */
export const measureMemory: MemoryProbe = async () => {
  const performance = globalThis.performance as unknown as
    MemoryPerformance | undefined;
  try {
    const precise = await performance?.measureUserAgentSpecificMemory?.();
    if (precise) return { bytes: precise.bytes, source: 'precise' };
  } catch {
    // Not cross-origin isolated.
  }
  const used = performance?.memory?.usedJSHeapSize;
  return used === undefined
    ? { bytes: undefined, source: 'unavailable' }
    : { bytes: used, source: 'approximate' };
};

export interface MemoryCheckOptions {
  /** Creates the grid inside the container. */
  readonly mount: (container: HTMLElement) => BenchMounted;
  /** Work done on the mounted grid. */
  readonly operate?: (container: HTMLElement) => void | Promise<void>;
  /** Mount and destroy repetitions. Defaults to 10, at least 3. */
  readonly leakCycles?: number;
  readonly memoryProbe?: MemoryProbe;
  /** Growth per cycle that counts as a leak. Defaults to 100 KiB. */
  readonly leakBytesPerCycle?: number;
  readonly host?: HTMLElement;
  /** Lets the page settle before a reading. Defaults to one task. */
  readonly settle?: () => Promise<void>;
}

export interface MemoryCheckResult {
  readonly baseline: MemoryReading;
  readonly afterMount: MemoryReading;
  readonly afterOperations: MemoryReading;
  readonly afterTeardown: MemoryReading;
  /** Bytes still held after the last cycle compared with the baseline. */
  readonly retainedDeltaBytes: number | undefined;
  readonly memoryApiAvailability: MemorySource;
  /** Slope of the linear fit of the readings after each teardown. */
  readonly bytesPerCycle: number | undefined;
  /** `undefined` when memory cannot be read: no verdict is given. */
  readonly leaking: boolean | undefined;
  /** Elements left in the document and container after teardown. */
  readonly leftoverNodes: number;
}

/** Least squares slope and r² of values over their index. */
export function linearTrend(values: readonly number[]): {
  slope: number;
  r2: number;
} {
  const n = values.length;
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((sum, v) => sum + v, 0) / n;
  let xy = 0;
  let xx = 0;
  let yy = 0;
  values.forEach((y, x) => {
    xy += (x - meanX) * (y - meanY);
    xx += (x - meanX) ** 2;
    yy += (y - meanY) ** 2;
  });
  return {
    slope: xx ? xy / xx : 0,
    r2: xx && yy ? (xy * xy) / (xx * yy) : 0,
  };
}

/**
 * Mounts, operates and destroys a grid repeatedly. A leak is growth above
 * `leakBytesPerCycle` that follows a straight line (r² of 0.8 or more).
 */
export async function runMemoryCheck(
  options: MemoryCheckOptions,
): Promise<MemoryCheckResult> {
  const {
    mount,
    operate,
    memoryProbe = measureMemory,
    leakBytesPerCycle = 100 * 1024,
    settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0)),
  } = options;
  const cycles = Math.max(3, options.leakCycles ?? 10);
  const host = options.host ?? document.body;
  const doc = host.ownerDocument;
  const nodes = () => doc.getElementsByTagName('*').length;
  const read = async () => {
    await settle();
    return memoryProbe();
  };
  const readings: MemoryReading[] = [];
  let first: MemoryReading[] = [];
  let before = 0;
  let leftoverNodes = 0;
  let baseline: MemoryReading = { bytes: undefined, source: 'unavailable' };
  // The first cycle is a warm-up: it injects styles and fills caches.
  for (let cycle = -1; cycle < cycles; cycle++) {
    if (cycle === 0) {
      before = nodes();
      baseline = await read();
    }
    const container = host.appendChild(doc.createElement('div'));
    let mounted: BenchMounted | undefined;
    try {
      mounted = mount(container);
      const afterMount = cycle === 0 ? await read() : undefined;
      await operate?.(container);
      if (afterMount) first = [afterMount, await read()];
    } finally {
      mounted?.destroy();
      leftoverNodes += container.getElementsByTagName('*').length;
      container.remove();
    }
    if (cycle >= 0) readings.push(await read());
  }
  leftoverNodes += Math.max(0, nodes() - before);
  const last = readings.at(-1)!;
  const bytes = readings.map((reading) => reading.bytes);
  const trend = bytes.every((value) => value !== undefined)
    ? linearTrend(bytes)
    : undefined;
  return {
    baseline,
    afterMount: first[0]!,
    afterOperations: first[1]!,
    afterTeardown: last,
    retainedDeltaBytes:
      last.bytes === undefined || baseline.bytes === undefined
        ? undefined
        : last.bytes - baseline.bytes,
    memoryApiAvailability: baseline.source,
    bytesPerCycle: trend?.slope,
    leaking: trend && trend.slope > leakBytesPerCycle && trend.r2 >= 0.8,
    leftoverNodes,
  };
}
