import type { WarPivotGridPerformanceReport } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { BUDGET_PROFILES, PERFORMANCE_BUDGETS, estimateSize, summarizeRuns, violates } from './pivot-perf.js';
import type { WarPivotGridBenchmarkResult, WarPivotGridSizeEstimate } from './pivot-perf.js';

/** Executes getCacheStats for WarPivotGrid. */
export function getCacheStats(host: PivotGridHost): { hits: number; misses: number; entries: number; approxBytes: number; } {
  return (
    host.engine?.getCacheStats() ?? {
      hits: 0,
      misses: 0,
      entries: 0,
      approxBytes: 0,
    }
  );
}

/** Executes clearAggregationCache for WarPivotGrid. */
export function handleClearAggregationCache(host: PivotGridHost): void {
  host.engine?.clearAggregationCache();
  void host.recompute();
  host.emit('cache-stats', host.getCacheStats());
}

/** Executes beginUpdate for WarPivotGrid. */
export function handleBeginUpdate(host: PivotGridHost): void {
  if (host.batchDepth === 0) {
    host.batchChanges = 0;
    host.batchSnapshot = {
      rows: host.rows,
      columns: host.columns,
      values: host.values,
      data: host.data,
      fieldFilters: new Map(host.fieldFilters),
    };
  }
  host.batchDepth++;
}

/** Executes endUpdate for WarPivotGrid. */
export function handleEndUpdate(host: PivotGridHost): void {
  if (host.batchDepth === 0) return;
  host.batchDepth--;
  if (host.batchDepth > 0) return;
  const t = performance.now();
  host.batchSnapshot = undefined;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.emit('batch-committed', {
      changes: host.batchChanges,
      durationMs: performance.now() - t,
    }),
  );
}

/** Executes estimateResultSize for WarPivotGrid. */
export function handleEstimateResultSize(host: PivotGridHost): WarPivotGridSizeEstimate {
  return estimateSize(host.getDataSource(), host.rows, host.columns);
}

/** Executes guardOk for WarPivotGrid. */
export function handleGuardOk(host: PivotGridHost): boolean {
  if (host.maxPivotCells === undefined && host.maxColumnLeaves === undefined)
    return true;
  const est = host.estimateResultSize();
  const over =
    (host.maxPivotCells !== undefined && est.cells > host.maxPivotCells) ||
    (host.maxColumnLeaves !== undefined &&
      est.columnLeaves > host.maxColumnLeaves);
  if (!over) return true;
  host.emit('result-size-exceeded', {
    estimate: est,
    limits: {
      maxPivotCells: host.maxPivotCells,
      maxColumnLeaves: host.maxColumnLeaves,
    },
  });
  return host.resultGuardMode !== 'block';
}

/** Executes cancelCompute for WarPivotGrid. */
export function handleCancelCompute(host: PivotGridHost): void {
  if (host.sliceRunning) host.sliceCancelled = true;
}

/** Executes perfMark for WarPivotGrid. */
export function handlePerfMark(host: PivotGridHost, operation: string, durationMs: number, phase = 'end'): void {
  if (!host.perfInstrumentation) return;
  const m = {
    operation,
    phase,
    durationMs,
    rowCount: host.result?.recordCount ?? 0,
    cacheHits: host.getCacheStats().hits,
  };
  host.timeline.push(m);
  if (host.timeline.length > 500) host.timeline.shift();
  try {
    performance.mark?.(`warpivot:${operation}:${phase}`);
  } catch {
    /* the timeline is not available */
  }
  host.emit('perf-metric', m);
}

/** Executes getPerfTimeline for WarPivotGrid. */
export function getPerfTimeline(host: PivotGridHost): readonly { operation: string; phase: string; durationMs: number; rowCount: number; cacheHits: number; }[] {
  return host.timeline;
}

/** Executes exportPerfTimeline for WarPivotGrid. */
export function formatExportPerfTimeline(host: PivotGridHost): string {
  return JSON.stringify({
    schema: 'warpivot-perf/1',
    timeline: host.timeline,
  });
}

/** Executes checkBudget for WarPivotGrid. */
export function handleCheckBudget(host: PivotGridHost, id: string, valueMs: number): boolean {
  const b = PERFORMANCE_BUDGETS.find((x) => x.id === id);
  const limit = BUDGET_PROFILES[host.budgetProfile ?? 'desktop']?.[id];
  if (!b || limit === undefined) return false;
  const bad = violates(b, valueMs, limit);
  if (bad) {
    host.emit('budget-violation', { id, valueMs, limit });
    host.warn(`budget "${id}" exceeded: ${valueMs}ms > ${limit}ms`);
  }
  return bad;
}

/** Executes runBenchmark for WarPivotGrid. */
export async function handleRunBenchmark(host: PivotGridHost, scenario: string, run: () => void | Promise<void>, options: { seed?: number; iterations?: number; warmup?: number } = {},): Promise<WarPivotGridBenchmarkResult> {
  const iterations = options.iterations ?? 5;
  const warmup = options.warmup ?? 1;
  const samples: number[] = [];
  for (let i = 0; i < warmup + iterations; i++) {
    const t = performance.now();
    await run();
    if (i >= warmup) samples.push(performance.now() - t);
  }
  return summarizeRuns(scenario, options.seed ?? 1, warmup, samples, 0.25, {
    userAgent:
      typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
    cores:
      typeof navigator === 'undefined'
        ? undefined
        : navigator.hardwareConcurrency,
  });
}

/** Executes getMemoryStats for WarPivotGrid. */
export function getMemoryStats(host: PivotGridHost): { estimatedMB: number; entries: number; pinned: number } {
  const s = host.getCacheStats();
  const branchBytes = [...host.lazyCache.values()].reduce(
    (a, v) => a + v.length * 128,
    0,
  );
  return {
    estimatedMB: (s.approxBytes + branchBytes) / 1048576,
    entries: s.entries + host.lazyCache.size,
    pinned: host.pinnedBranches.size,
  };
}

/** Executes enforceMemoryBudget for WarPivotGrid. */
export function handleEnforceMemoryBudget(host: PivotGridHost): number {
  if (host.memoryBudgetMB === undefined) return 0;
  let freed = 0;
  let count = 0;
  for (const k of [...host.lazyCache.keys()]) {
    if (host.getMemoryStats().estimatedMB <= host.memoryBudgetMB) break;
    if (host.pinnedBranches.has(k) || host.lazyOpen.has(k)) continue;
    freed += (host.lazyCache.get(k)?.length ?? 0) * 128;
    count++;
    host.lazyCache.delete(k);
  }
  if (count) host.emit('evict', { count, bytes: freed });
  return count;
}

/** Executes getPerformanceReport for WarPivotGrid. */
export function getPerformanceReport(host: PivotGridHost): WarPivotGridPerformanceReport | undefined {
  return host.engine?.getPerformanceReport();
}
