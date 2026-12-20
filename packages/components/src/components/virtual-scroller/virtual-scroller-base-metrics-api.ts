import * as perfKit from './virtual-scroller-perf.js';
import { getScrollListenerOptions, handlePassive, getListenerDiagnostics } from './virtual-scroller-listeners.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getMetrics, getResourceReport, closeDestroy, handleRelease, handleCheckBudgets } from './virtual-scroller-environment.js';
import { handleResetMetrics, getMeasurementCacheLimit, setMeasurementCacheLimit, getCacheCounters, formatExportSizeCache, handleImportSizeCache } from './virtual-scroller-size-cache.js';
import { getRenderedRange, getIndexAtOffset, getOffsetForIndex, getScaleFactor, getPhysicalSize, getMaxPhysicalSize, setMaxPhysicalSize, getSizingMode } from './virtual-scroller-physical-offsets.js';
import { measurePhase, handleMutatePhase, handleGuardRead, measureElement, handleRemeasure } from './virtual-scroller-measure-phases.js';
import { handleRunBenchmark } from './virtual-scroller-dev-benchmark.js';
import { getVirtualItems, getItemProps, getScrollElementProps } from './virtual-scroller-virtual-items-api.js';
import { type WarVirtualScrollerVirtualItem, type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { render } from './virtual-scroller-rendering-shell.js';
import { VirtualScrollerDiagnosticsBase } from './virtual-scroller-base-diagnostics.js';

/** Holds the metrics api behavior of the virtual scroller. */
export abstract class VirtualScrollerMetricsApiBase extends VirtualScrollerDiagnosticsBase {


  private perfFrames = 0;

  private perfMaxFrame = 0;

  private perfFirst = 0;

  private perfBorn = 0;

  private perfViolations = 0;

  private perfEvictions = 0;

  private perfSampled = 0;

  private perfTimer: ReturnType<typeof setInterval> | undefined;

  private perfFrameTimes: number[] = [];

  private perfLongTasks = 0;

  private perfObserver: PerformanceObserver | null = null;

  private perfHudLine = '';

  private perfDestroyed = false;

  private phase: 'idle' | 'read' | 'write' = 'idle';

  private scrollDir = 0;

  private queuedOffset: number | null = null;

  private frameCancel: (() => void) | null = null;

  private listenerLog: perfKit.WarVirtualScrollerListenerInfo[] = [];

  private observed = new Set<HTMLElement>();

  private fullRows = new Set<number>();

  private sizeBlock: Float64Array | null = null;

  private listenerCache = new Map<string, EventListenerObject>();

  /** The options used for scroll-related listeners. */
  get scrollListenerOptions(): { passive: boolean } { return getScrollListenerOptions(getVirtualScrollerHost(this)); }

  /** A listener object whose passive flag follows the component option. */
  private passive(type: string, fn: (event: never) => void, force = getVirtualScrollerHost(this).passiveListeners,): EventListenerObject { return handlePassive(getVirtualScrollerHost(this), type, fn, force); }

  /** Every listener the scroller registered, with its passive flag. */
  getListenerDiagnostics(): perfKit.WarVirtualScrollerListenerInfo[] { return getListenerDiagnostics(getVirtualScrollerHost(this)); }

  /** The counters of the work done so far. */
  getMetrics(): perfKit.WarVirtualScrollerMetrics { return getMetrics(getVirtualScrollerHost(this)); }

  /** Clears the counters. */
  resetMetrics(): void { handleResetMetrics(getVirtualScrollerHost(this)); }

  /** The range that is mounted, including the overscan. */
  getRenderedRange(): { start: number; end: number } { return getRenderedRange(getVirtualScrollerHost(this)); }

  /** The lookup helpers, under the names the docs use. */
  getIndexAtOffset(offset: number): number { return getIndexAtOffset(getVirtualScrollerHost(this), offset); }

  getOffsetForIndex(index: number): number { return getOffsetForIndex(getVirtualScrollerHost(this), index); }

  /** How many logical pixels one physical pixel stands for. */
  getScaleFactor(): number { return getScaleFactor(getVirtualScrollerHost(this)); }

  /** The size of the spacer that really exists in the page. */
  getPhysicalSize(): number { return getPhysicalSize(getVirtualScrollerHost(this)); }

  /** The largest spacer, in pixels, before offsets are scaled. */
  get maxPhysicalSize(): number { return getMaxPhysicalSize(getVirtualScrollerHost(this)); }

  set maxPhysicalSize(value: number) { setMaxPhysicalSize(getVirtualScrollerHost(this), value); }

  /** The most measured sizes that are kept. */
  get measurementCacheLimit(): number { return getMeasurementCacheLimit(getVirtualScrollerHost(this)); }

  set measurementCacheLimit(value: number) { setMeasurementCacheLimit(getVirtualScrollerHost(this), value); }

  /** `fixed`, `estimated` or `measured`, from how sizes are found. */
  get sizingMode(): 'fixed' | 'estimated' | 'measured' { return getSizingMode(getVirtualScrollerHost(this)); }

  /** Entries, hits, misses and evictions of the size cache. */
  getCacheCounters(): { entries: number; hits: number; misses: number; evictions: number; } { return getCacheCounters(getVirtualScrollerHost(this)); }

  /** Runs reads inside the measure phase. */
  measurePhase<T>(read: () => T): T { return measurePhase<T>(getVirtualScrollerHost(this), read); }

  /** Runs writes inside the mutate phase. */
  mutatePhase<T>(write: () => T): T { return handleMutatePhase<T>(getVirtualScrollerHost(this), write); }

  /** Consumer code calls this before it reads layout, to be checked. */
  guardRead(source = 'unknown'): void { handleGuardRead(getVirtualScrollerHost(this), source); }

  /** Exports the sizes as a versioned object of typed arrays. */
  exportSizeCache(): perfKit.WarVirtualScrollerSizeCache { return formatExportSizeCache(getVirtualScrollerHost(this)); }

  /** Loads an exported cache; a bad one is rejected and estimates stay. */
  importSizeCache(data: unknown): boolean { return handleImportSizeCache(getVirtualScrollerHost(this), data); }

  /** What is still alive on this instance. */
  getResourceReport(): perfKit.WarVirtualScrollerResourceReport { return getResourceReport(getVirtualScrollerHost(this)); }

  /** Releases listeners, observers, frames, timers and caches. */
  destroy(): void { closeDestroy(getVirtualScrollerHost(this)); }

  private release(): void { handleRelease(getVirtualScrollerHost(this)); }

  /** The published budgets checked against the numbers of this instance. */
  checkBudgets(): perfKit.WarVirtualScrollerBudgetResult[] { return handleCheckBudgets(getVirtualScrollerHost(this)); }

  /** Runs a scripted, seeded set of scenarios and reports the counters. */
  async runBenchmark(options: { seed?: number; steps?: number; cpuSlowdown?: number; refreshRate?: number; } = {},): Promise<perfKit.WarVirtualScrollerBenchmarkResult> { return handleRunBenchmark(getVirtualScrollerHost(this), options); }

  /** The rendered items with their offsets, for headless consumers. */
  getVirtualItems(): WarVirtualScrollerVirtualItem[] { return getVirtualItems(getVirtualScrollerHost(this)); }

  /** The attributes a headless item element needs. */
  getItemProps(index: number): Record<string, string | number> { return getItemProps(getVirtualScrollerHost(this), index); }

  /** The attributes the headless scroll element needs. */
  getScrollElementProps(): Record<string, string | number> { return getScrollElementProps(getVirtualScrollerHost(this)); }

  /** Records the size of an element the headless consumer rendered. */
  measureElement(element: Element | null): void { measureElement(getVirtualScrollerHost(this), element); }

  /** Re-reads item sizes after a size-affecting token changes, keeping the anchor. */
  remeasure(): void { handleRemeasure(getVirtualScrollerHost(this)); }

  protected override render(): WarVirtualScrollerTemplateResult { return render(getVirtualScrollerHost(this)); }
}
