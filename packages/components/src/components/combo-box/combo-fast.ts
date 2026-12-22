import {
  FilterCache,
  FilterWorkerClient,
  IncrementalIndex,
  getFilteredLabels,
  formatFoldedText,
  type FastMode,
  type FilterOutcome,
  type WorkerLike,
} from './combo-filter.js';

export interface FastConfig {
  mode: FastMode;
  caseSensitive: boolean;
  ignoreDiacritics: boolean;
  memoize: boolean;
  cacheSize: number;
  incremental: boolean;
  chunkSize: number;
  frameBudgetMs: number;
  worker: boolean;
  createWorker: (() => WorkerLike) | undefined;
}

export interface FastHooks {
  /** Something finished later (index slice, worker answer): render again. */
  changed(): void;
  progress(done: number, total: number): void;
  ready(): void;
  workerError(reason: unknown): void;
}

export interface FastAnswer {
  /** Matching option positions, or `undefined` for "all of them". */
  indices: readonly number[] | undefined;
  outcome: FilterOutcome | undefined;
  /** Answered by the worker (or still waiting for it). */
  viaWorker: boolean;
}

/**
 * The fast filter behind `WarComboBox`: memoized narrowing, time-sliced indexing and an
 * optional worker. It owns every cache, timer and worker it creates and releases them in
 * `destroy()`.
 */
export class FastFilter {
  readonly cache = new FilterCache();
  private source: readonly unknown[] | undefined;
  private key = '';
  private folded: string[] = [];
  private index: IncrementalIndex | undefined;
  private client: FilterWorkerClient | undefined;
  private reply: { query: string; indices: readonly number[] } | undefined;
  private asked = '';
  private fallback = false;
  indexing = false;
  mainBusyMs = 0;

  constructor(private readonly hooks: FastHooks) {}

  get indexedCount(): number {
    return this.index ? this.index.labels.length : this.folded.length;
  }

  get workerOn(): boolean {
    return this.client?.alive === true;
  }

  get workerRoundTripMs(): number {
    return this.client?.roundTripMs ?? 0;
  }

  get droppedReplies(): number {
    return this.client?.dropped ?? 0;
  }

  get longestSliceMs(): number {
    return this.index?.longestSliceMs ?? 0;
  }

  get slices(): number {
    return this.index?.slices ?? 0;
  }

  /** Prepares for these labels; cheap when nothing changed. */
  update(
    identity: readonly unknown[],
    labelsOf: () => readonly string[],
    config: FastConfig,
  ): void {
    const key = [
      config.caseSensitive,
      config.ignoreDiacritics,
      config.incremental,
      config.chunkSize,
      config.frameBudgetMs,
      config.worker,
    ].join(':');
    this.cache.setLimit(config.cacheSize);
    if (identity === this.source && key === this.key) return;
    const labels = labelsOf();
    this.release();
    this.source = identity;
    this.key = key;
    this.cache.clear();
    this.reply = undefined;
    this.asked = '';
    this.fallback = false;
    const fold = {
      caseSensitive: config.caseSensitive,
      ignoreDiacritics: config.ignoreDiacritics,
    };
    if (config.incremental) {
      this.createIncrementalIndex(labels, fold, config);
    } else {
      const started = performance.now();
      this.folded = labels.map((label) => formatFoldedText(label, fold));
      this.mainBusyMs += performance.now() - started;
    }
    if (config.worker) this.startWorker(config);
  }

  /** Builds the incremental index in slices and reports progress. */
  private createIncrementalIndex(
    labels: readonly string[],
    fold: { caseSensitive: boolean; ignoreDiacritics: boolean },
    config: FastConfig,
  ): void {
    const index = new IncrementalIndex(labels);
    this.index = index;
    this.indexing = true;
    void index
      .build({
        ...fold,
        chunkSize: config.chunkSize,
        frameBudgetMs: config.frameBudgetMs,
        onProgress: (done, total) => {
          this.cache.clear();
          this.hooks.progress(done, total);
          this.hooks.changed();
        },
      })
      .then(() => {
        if (this.index !== index || !index.ready) return;
        this.indexing = false;
        this.hooks.ready();
        this.hooks.changed();
      });
    this.folded = index.labels;
  }

  private startWorker(config: FastConfig): void {
    if (!config.createWorker) {
      this.fallback = true;
      this.hooks.workerError(new Error('No worker was provided'));
      return;
    }
    this.client = new FilterWorkerClient(config.createWorker, (reason) => {
      this.fallback = true;
      this.client?.terminate();
      this.client = undefined;
      this.hooks.workerError(reason);
      this.hooks.changed();
    });
    this.client.load(this.folded);
  }

  /** Forces the failure path, as when a worker script cannot be loaded. */
  failWorker(reason: unknown = new Error('Worker failure simulated')): void {
    this.fallback = true;
    this.client?.terminate();
    this.client = undefined;
    this.hooks.workerError(reason);
    this.hooks.changed();
  }

  search(text: string, config: FastConfig): FastAnswer {
    const needle = formatFoldedText(text, config);
    if (needle === '')
      return { indices: undefined, outcome: undefined, viaWorker: false };
    const client = this.client;
    if (config.worker && client?.alive && !this.fallback) {
      if (this.reply?.query === needle)
        return {
          indices: this.reply.indices,
          outcome: undefined,
          viaWorker: true,
        };
      if (this.asked !== needle) {
        this.asked = needle;
        void client.filter(needle, config.mode).then((indices) => {
          if (!indices || this.asked !== needle) return;
          this.reply = { query: needle, indices };
          this.hooks.changed();
        });
      }
      return {
        indices: this.reply?.indices,
        outcome: undefined,
        viaWorker: true,
      };
    }
    const started = performance.now();
    const outcome = this.indexing
      ? this.getPartialResult(needle, config.mode)
      : this.cache.search(this.folded, needle, config.mode, config.memoize);
    this.mainBusyMs += performance.now() - started;
    return { indices: outcome.indices, outcome, viaWorker: false };
  }

  /** While the index is still being built, search the part that is ready. */
  private getPartialResult(needle: string, mode: FastMode): FilterOutcome {
    const started = performance.now();
    const indices = getFilteredLabels(this.folded, needle, mode);
    return {
      indices,
      cached: false,
      narrowedFrom: undefined,
      examined: this.folded.length,
      ms: performance.now() - started,
    };
  }

  private release(): void {
    this.index?.cancel();
    this.index = undefined;
    this.client?.terminate();
    this.client = undefined;
    this.indexing = false;
  }

  terminateWorker(): void {
    this.client?.terminate();
    this.client = undefined;
  }

  clearCaches(): void {
    this.cache.clear();
    this.reply = undefined;
  }

  destroy(): void {
    this.release();
    this.clearCaches();
    this.source = undefined;
    this.folded = [];
    this.key = '';
  }
}
