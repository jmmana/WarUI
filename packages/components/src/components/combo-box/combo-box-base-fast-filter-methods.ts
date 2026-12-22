import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { FastConfig, FastFilter } from './combo-fast.js';
import { featureModule } from '../../base/features.js';
import { RowLayout, type VirtualRow } from './combo-virtual.js';
import { ComboBoxPluginMethods } from './combo-box-base-plugin-methods.js';

/** The fast (indexed, worker) filter and its statistics. */
export abstract class ComboBoxFastFilterMethods extends ComboBoxPluginMethods {
  protected abstract heightById: Map<string, number>;
  protected abstract layout: RowLayout | undefined;
  protected abstract watchWidth: ResizeObserver | undefined;
  protected abstract layoutRows: readonly VirtualRow<OptionItem<unknown>>[];
  protected abstract cleanupPopup: (() => void) | undefined;

  protected fastFilterEngine: FastFilter | undefined;

  /** The fast filter, once its feature has loaded. */
  protected get fast(): FastFilter | undefined {
    return (this.fastFilterEngine ??= featureModule<
      typeof import('./features/fast-filter.js')
    >(this, 'fastFilter')?.createFastFilter(this));
  }

  protected fastReport: { query: string; key: string } | undefined;

  protected appliedQuery = '';

  protected filterTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly rowSignature = new Map<string, string>();

  protected readonly rowRenders = new Map<string, number>();

  protected commitChanged = 0;

  /** What the last fast filter did, for panels and tests. */
  lastFilter:
    | { query: string; ms: number; cached: boolean; narrowedFrom?: string }
    | undefined;

  protected get fastActive(): boolean {
    return (
      (this.memoizeFilter || this.incrementalRendering || this.filterWorker) &&
      this.filterMode !== 'none' &&
      !this.dataSource &&
      !this.filterPredicate &&
      !this.locale &&
      this.fast !== undefined
    );
  }

  protected fastConfig(): FastConfig {
    return {
      mode: this.filterMode as FastConfig['mode'],
      caseSensitive: this.caseSensitive,
      ignoreDiacritics: this.ignoreDiacritics,
      memoize: this.memoizeFilter,
      cacheSize: this.filterCacheSize,
      incremental: this.incrementalRendering,
      chunkSize: this.chunkSize,
      frameBudgetMs: this.frameBudgetMs,
      worker: this.filterWorker,
      createWorker: this.workerFactory,
    };
  }

  /** Milliseconds the main thread spent filtering and indexing. */
  get filterBusyMs(): number {
    return this.fast?.mainBusyMs ?? 0;
  }

  /** Indexing progress, 0 to 1. */
  get indexProgress(): number {
    const total = this.optionModel.options.length;
    return total === 0 ? 1 : (this.fast?.indexedCount ?? 0) / total;
  }

  /** Statistics of the fast filter, for panels and benchmarks. */
  get filterStats(): {
    cacheSize: number;
    indexing: boolean;
    longestSliceMs: number;
    slices: number;
    workerOn: boolean;
    workerRoundTripMs: number;
    droppedReplies: number;
    busyMs: number;
  } {
    const fast = this.fast;
    return {
      cacheSize: fast?.cache.size ?? 0,
      indexing: fast?.indexing ?? false,
      longestSliceMs: fast?.longestSliceMs ?? 0,
      slices: fast?.slices ?? 0,
      workerOn: fast?.workerOn ?? false,
      workerRoundTripMs: fast?.workerRoundTripMs ?? 0,
      droppedReplies: fast?.droppedReplies ?? 0,
      busyMs: fast?.mainBusyMs ?? 0,
    };
  }

  /** Stops the worker. Filtering continues on the main thread. */
  terminateWorker(): void {
    this.fast?.terminateWorker();
  }

  /** Simulates a worker that failed, to show the fallback. */
  failWorker(): void {
    if (this.fast) this.fast.failWorker();
    else this.emit('worker-error', { message: 'Worker failure simulated' });
  }

  /** Empties the filter and measurement caches. */
  clearCaches(): void {
    this.fast?.clearCaches();
    this.heightById.clear();
    this.layout?.forget();
    this.rowSignature.clear();
    this.rowRenders.clear();
    this.requestUpdate();
  }

  /** Releases workers, observers, timers, caches and listeners. */
  destroy(): void {
    this.removePlugins();
    this.debug.clear();
    this.fast?.destroy();
    clearTimeout(this.filterTimer);
    this.filterTimer = undefined;
    this.watchWidth?.disconnect();
    this.watchWidth = undefined;
    this.heightById.clear();
    this.layout = undefined;
    this.layoutRows = [];
    this.rowSignature.clear();
    this.rowRenders.clear();
    this.cleanupPopup?.();
    this.emit('destroy', {});
  }

  /** The query the filter should use now: later than the typing when it is scheduled. */
  protected scheduledQuery(query: string): string {
    const wait = Math.max(0, this.filterDebounceMs || 0);
    if (!wait && this.filterScheduling === 'sync') {
      this.appliedQuery = query;
      return query;
    }
    if (query === this.appliedQuery || query === '') {
      this.appliedQuery = query;
      return query;
    }
    clearTimeout(this.filterTimer);
    const apply = () => {
      this.appliedQuery = query;
      this.filterTimer = undefined;
      this.requestUpdate();
    };
    const view = this.ownerDocument.defaultView as
      (Window & { requestIdleCallback?: (f: () => void) => number }) | null;
    this.filterTimer = setTimeout(() => {
      if (this.filterScheduling === 'idle' && view?.requestIdleCallback)
        view.requestIdleCallback(apply);
      else apply();
    }, wait);
    return this.appliedQuery;
  }

  protected fastMatch(query: string): readonly OptionItem<unknown>[] {
    const all = this.optionModel.options;
    const config = this.fastConfig();
    const fast = this.fast!;
    fast.update(all, () => all.map((o) => o.label), config);
    const answer = fast.search(query, config);
    if (
      answer.outcome &&
      !(answer.outcome.cached && this.lastFilter?.query === query)
    )
      this.lastFilter = {
        query,
        ms: answer.outcome.ms,
        cached: answer.outcome.cached,
        ...(answer.outcome.narrowedFrom === undefined
          ? {}
          : { narrowedFrom: answer.outcome.narrowedFrom }),
      };
    if (!answer.indices) return all;
    return answer.indices.map((i) => all[i]!);
  }

  /** How many times each row's content changed (rows that stayed the same do not count). */
  get rowRenderCounts(): ReadonlyMap<string, number> {
    return this.rowRenders;
  }
}
