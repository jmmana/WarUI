/**
 * Performance helpers for the virtual scroller (A11).
 * Everything here is pure: it imports and touches no DOM global, so it can
 * run inside a Web Worker (`WarVirtualMath`).
 */

/** One registered listener, as reported by the diagnostics. */
export interface WarVirtualScrollerListenerInfo {
  target: 'viewport' | 'window' | 'parent';
  type: string;
  passive: boolean;
}

/** The numbers a running scroller reports about its own work. */
export interface WarVirtualScrollerMetrics {
  eventsReceived: number;
  rendersCommitted: number;
  framesCommitted: number;
  nodesCreated: number;
  nodesReused: number;
  poolSize: number;
  layoutViolations: number;
  cacheEntries: number;
  cacheEvictions: number;
  scaleFactor: number;
  renderedNodes: number;
  maxFrameMs: number;
  firstRenderMs: number;
}

/** What is still alive on an instance. */
export interface WarVirtualScrollerResourceReport {
  listeners: number;
  observers: number;
  rafHandles: number;
  timers: number;
  cacheEntries: number;
  destroyed: boolean;
}

/** A versioned, transferable copy of the size cache. */
export interface WarVirtualScrollerSizeCache {
  version: 1;
  count: number;
  sizes: Float64Array;
}

/** Thrown, with a code, when a size cache cannot be imported. */
export class WarVirtualScrollerCacheError extends Error {
  constructor(
    readonly code: 'version' | 'count' | 'shape',
    message: string,
  ) {
    super(message);
    this.name = 'WarVirtualScrollerCacheError';
  }
}

/** A budget with its target and how it is measured. */
export interface WarVirtualScrollerBudget {
  id: string;
  label: string;
  priority: 'P0' | 'P1' | 'P2';
  target: number;
  unit: string;
  method: string;
  reference: string;
}

export interface WarVirtualScrollerBudgetResult {
  id: string;
  target: number;
  actual: number;
  unit: string;
  pass: boolean;
}

const REFERENCE =
  'Low-end profile: 4x CPU slowdown, 60 Hz display, 360x640 viewport';

/** The published budgets. */
export const virtualScrollerBudgets: WarVirtualScrollerBudget[] = [
  {
    id: 'dom-nodes',
    label: 'Max DOM nodes per viewport',
    priority: 'P0',
    target: 60,
    unit: 'nodes',
    method: 'Count of mounted .item elements after a settled scroll',
    reference: REFERENCE,
  },
  {
    id: 'frame-script',
    label: 'Scripting time per frame',
    priority: 'P0',
    target: 8,
    unit: 'ms',
    method: 'Largest frame work time reported by getMetrics()',
    reference: REFERENCE,
  },
  {
    id: 'memory-100k',
    label: 'Size-cache memory per 100k items',
    priority: 'P1',
    target: 1_000_000,
    unit: 'bytes',
    method: 'Bytes of the exported size cache scaled to 100k items',
    reference: REFERENCE,
  },
  {
    id: 'first-render',
    label: 'Initial render time',
    priority: 'P1',
    target: 100,
    unit: 'ms',
    method: 'Time from first connection to the first committed render',
    reference: REFERENCE,
  },
];

/** The budget results of past releases, newest last. */
export const virtualScrollerBudgetHistory: {
  release: string;
  results: Record<string, number>;
}[] = [
  {
    release: '0.1.0',
    results: {
      'dom-nodes': 40,
      'frame-script': 2,
      'memory-100k': 800_000,
      'first-render': 30,
    },
  },
];

/** Compares live numbers with the published budgets. */
export function checkBudgets(
  actual: Record<string, number>,
  budgets: WarVirtualScrollerBudget[] = virtualScrollerBudgets,
): WarVirtualScrollerBudgetResult[] {
  return budgets.map((budget) => {
    const value = actual[budget.id] ?? 0;
    return {
      id: budget.id,
      target: budget.target,
      actual: value,
      unit: budget.unit,
      pass: value <= budget.target,
    };
  });
}

/** Writes the sizes into a versioned object of typed arrays. */
export function exportSizes(
  sizes: ArrayLike<number>,
  count = sizes.length,
): WarVirtualScrollerSizeCache {
  const copy = new Float64Array(count);
  for (let i = 0; i < count; i++) copy[i] = sizes[i] ?? 0;
  return { version: 1, count, sizes: copy };
}

/** Checks a cache before it is used; throws a typed error. */
export function importSizes(
  data: unknown,
  count: number,
): WarVirtualScrollerSizeCache {
  const cache = data as Partial<WarVirtualScrollerSizeCache> | null;
  if (
    !cache ||
    typeof cache !== 'object' ||
    !(cache.sizes instanceof Float64Array)
  )
    throw new WarVirtualScrollerCacheError('shape', 'not a size cache');
  if (cache.version !== 1)
    throw new WarVirtualScrollerCacheError(
      'version',
      `unsupported cache version ${String(cache.version)}`,
    );
  if (cache.count !== count || cache.sizes.length !== count)
    throw new WarVirtualScrollerCacheError(
      'count',
      `cache has ${String(cache.count)} items, the list has ${count}`,
    );
  return cache as WarVirtualScrollerSizeCache;
}

/** Estimates sizes from text length, a cheap rule that fits in a Worker. */
export function estimateTextSizes(
  lengths: ArrayLike<number>,
  charsPerLine: number,
  lineHeight: number,
  padding = 0,
): Float64Array {
  const out = new Float64Array(lengths.length);
  for (let i = 0; i < lengths.length; i++)
    out[i] =
      Math.max(1, Math.ceil((lengths[i] ?? 0) / charsPerLine)) * lineHeight +
      padding;
  return out;
}

/** The DOM-free math module: safe to import inside a Worker. */
export const WarVirtualMath = {
  exportSizes,
  importSizes,
  estimateTextSizes,
  checkBudgets,
};

/** A seeded random generator, so scripted runs repeat exactly. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One scripted benchmark result. */
export interface WarVirtualScrollerBenchmarkResult {
  seed: number;
  environment: {
    agent: string;
    cpuSlowdown: number;
    refreshRate: number;
    pixelRatio: number;
  };
  scenarios: Record<
    string,
    { steps: number; nodes: number; renders: number; ms: number }
  >;
}

/** Finds scenarios whose deterministic counters grew past the threshold. */
export function compareBenchmarks(
  base: WarVirtualScrollerBenchmarkResult,
  current: WarVirtualScrollerBenchmarkResult,
  threshold = 0.1,
): { scenario: string; metric: string; base: number; current: number }[] {
  const found: {
    scenario: string;
    metric: string;
    base: number;
    current: number;
  }[] = [];
  for (const [name, now] of Object.entries(current.scenarios)) {
    const before = base.scenarios[name];
    if (!before) continue;
    for (const metric of ['nodes', 'renders'] as const)
      if (now[metric] > before[metric] * (1 + threshold))
        found.push({
          scenario: name,
          metric,
          base: before[metric],
          current: now[metric],
        });
  }
  return found;
}

/** Percentile of a list of numbers. */
export function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return (
    sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] ?? 0
  );
}
