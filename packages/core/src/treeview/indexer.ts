/** `sync` indexes in one go; `chunked` yields to the main thread between slices of work. */
export type IndexingMode = 'sync' | 'chunked';

/** Default time slice, in milliseconds, before a chunked load yields to the main thread. */
export const DEFAULT_CHUNK_BUDGET_MS = 8;

/** The clock is read once per this many rows to keep the check itself cheap. */
const CHECK_EVERY = 32;

export interface IndexEntry<T> {
  readonly key: string;
  readonly item: T;
  /** Key of the parent, or `undefined` for a root row. */
  readonly parentKey: string | undefined;
  /** Position in the source rows. */
  readonly index: number;
}

export interface TreeIndex<T> {
  readonly entries: ReadonlyMap<string, IndexEntry<T>>;
  /** Child keys per parent key in source order. Root rows are under `undefined`. */
  readonly children: ReadonlyMap<string | undefined, readonly string[]>;
}

export interface ReconcileStats {
  /** Rows in the new index. */
  readonly total: number;
  /** Keys that were not in the previous index. */
  readonly added: number;
  /** Keys that were in the previous index and are gone. */
  readonly removed: number;
  /** Keys present in both whose item is no longer equal. */
  readonly updated: number;
  readonly unchanged: number;
  /** Rows skipped because an earlier row already used the key (first wins). */
  readonly duplicates: number;
  /** Rows skipped because the key accessor returned undefined, null or an empty string. */
  readonly invalid: number;
  /** Rows whose parent key is unknown; they are attached to the root. */
  readonly orphans: number;
  readonly durationMs: number;
  /** Number of work slices; `1` when the load never yielded. */
  readonly chunks: number;
}

export interface ReconcileEvent<T> {
  readonly previous: TreeIndex<T> | undefined;
  readonly next: TreeIndex<T>;
  readonly stats: ReconcileStats;
}

/** Receives every applied reconciliation, for example a development diagnostics collector. */
export interface ReconcileObserver<T> {
  record(event: ReconcileEvent<T>): void;
}

export interface TreeIndexerOptions<T> {
  /** Key of a row. Must be stable across reloads for the same logical row. */
  getKey: (item: T, index: number) => unknown;
  /** Key of the parent row, or undefined for roots. Omit for a flat list. */
  getParentKey?: (item: T) => unknown;
  /** Default `sync`. */
  indexingMode?: IndexingMode;
  /** Default {@link DEFAULT_CHUNK_BUDGET_MS}. */
  chunkBudgetMs?: number;
  /** Decides whether a row with a known key changed. Default `Object.is`. */
  isEqual?: (previous: T, next: T) => boolean;
  /** Receives progress from 0 to 1 while indexing. */
  onProgress?: (progress: number) => void;
  diagnostics?: ReconcileObserver<T>;
  /** Clock in milliseconds. Defaults to `performance.now`. Mainly for tests. */
  now?: () => number;
  /** Gives the main thread back. Defaults to a `setTimeout(0)`. Mainly for tests. */
  yieldToMain?: () => Promise<void>;
}

interface Built<T> {
  index: TreeIndex<T>;
  added: number;
  updated: number;
  unchanged: number;
  duplicates: number;
  invalid: number;
  orphans: number;
}

const blank = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

function defaultNow(): number {
  const perf = (globalThis as { performance?: { now(): number } }).performance;
  return perf ? perf.now() : Date.now();
}

function defaultYield(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Indexes flat rows (key plus optional parent key) and reconciles each new snapshot against the
 * previous one. In `chunked` mode the work is split into slices of at most `chunkBudgetMs` so the
 * main thread stays responsive. A newer `load` cancels stale work; the last completed index stays
 * in effect until the new one is ready.
 */
export class TreeIndexer<T> {
  indexingMode: IndexingMode;
  chunkBudgetMs: number;

  private snapshot: TreeIndex<T> | undefined;
  private generation = 0;
  private running = false;
  private progress = 0;
  private lastStats: ReconcileStats | undefined;
  private waiting: (() => void)[] = [];

  constructor(private readonly options: TreeIndexerOptions<T>) {
    this.indexingMode = options.indexingMode ?? 'sync';
    this.chunkBudgetMs = options.chunkBudgetMs ?? DEFAULT_CHUNK_BUDGET_MS;
  }

  /** Progress of the running load from 0 to 1; `1` when idle after a completed load. */
  get indexProgress(): number {
    return this.progress;
  }

  /** An index exists and no load is running. */
  get ready(): boolean {
    return this.snapshot !== undefined && !this.running;
  }

  /** True during the initial index only; bind it to `aria-busy`. */
  get busy(): boolean {
    return this.running && this.snapshot === undefined;
  }

  get index(): TreeIndex<T> | undefined {
    return this.snapshot;
  }

  /** Statistics of the last applied load. */
  get reconcileStats(): ReconcileStats | undefined {
    return this.lastStats;
  }

  /**
   * Indexes and reconciles a snapshot. Resolves `true` once it is applied, or `false` when a newer
   * load or {@link cancel} made it stale.
   */
  async load(rows: readonly T[]): Promise<boolean> {
    const generation = ++this.generation;
    const now = this.options.now ?? defaultNow;
    const yieldToMain = this.options.yieldToMain ?? defaultYield;
    const previous = this.snapshot;
    const started = now();
    this.running = true;
    this.report(0);
    let yields = 0;
    try {
      const job = this.run(rows, previous);
      let step = job.next();
      let sliceStart = started;
      let tick = 0;
      while (!step.done) {
        if (
          this.indexingMode === 'chunked' &&
          ++tick % CHECK_EVERY === 0 &&
          now() - sliceStart >= this.chunkBudgetMs
        ) {
          this.report(step.value);
          yields++;
          await yieldToMain();
          if (generation !== this.generation) return false;
          sliceStart = now();
        }
        step = job.next();
      }
      const built = step.value as Built<T>;
      const kept = built.unchanged + built.updated;
      const stats: ReconcileStats = {
        total: built.index.entries.size,
        added: built.added,
        removed: (previous?.entries.size ?? 0) - kept,
        updated: built.updated,
        unchanged: built.unchanged,
        duplicates: built.duplicates,
        invalid: built.invalid,
        orphans: built.orphans,
        durationMs: now() - started,
        chunks: yields + 1,
      };
      this.snapshot = built.index;
      this.lastStats = stats;
      this.running = false;
      this.report(1);
      this.options.diagnostics?.record({
        previous,
        next: built.index,
        stats,
      });
      this.flush();
      return true;
    } catch (error) {
      if (generation === this.generation) this.running = false;
      throw error;
    }
  }

  /** Stops the running load. Its promise resolves `false` and the previous index is kept. */
  cancel(): void {
    this.generation++;
    this.running = false;
    if (this.snapshot) this.flush();
  }

  /**
   * Runs an action, such as expanding a node or changing the selection, as soon as the index is
   * ready. It runs immediately when the index is already ready.
   */
  whenReady(action: () => void): void {
    if (this.ready) action();
    else this.waiting.push(action);
  }

  private flush(): void {
    const actions = this.waiting;
    this.waiting = [];
    for (const action of actions) action();
  }

  private report(progress: number): void {
    this.progress = progress;
    this.options.onProgress?.(progress);
  }

  private *run(
    rows: readonly T[],
    previous: TreeIndex<T> | undefined,
  ): Generator<number, Built<T>, undefined> {
    const { getKey, getParentKey } = this.options;
    const isEqual = this.options.isEqual ?? Object.is;
    const total = rows.length * 2 || 1;
    const entries = new Map<string, IndexEntry<T>>();
    let added = 0;
    let updated = 0;
    let unchanged = 0;
    let duplicates = 0;
    let invalid = 0;
    let orphans = 0;

    for (let i = 0; i < rows.length; i++) {
      const item = rows[i] as T;
      const raw = getKey(item, i);
      if (blank(raw)) {
        invalid++;
      } else {
        const key = String(raw);
        if (entries.has(key)) {
          duplicates++;
        } else {
          const parentRaw = getParentKey?.(item);
          const parentKey = blank(parentRaw) ? undefined : String(parentRaw);
          entries.set(key, { key, item, parentKey, index: i });
          const before = previous?.entries.get(key);
          if (!before) added++;
          else if (isEqual(before.item, item)) unchanged++;
          else updated++;
        }
      }
      yield (i + 1) / total;
    }

    const children = new Map<string | undefined, string[]>();
    let linked = 0;
    for (const entry of entries.values()) {
      let parent = entry.parentKey;
      if (
        parent !== undefined &&
        (parent === entry.key || !entries.has(parent))
      ) {
        orphans++;
        parent = undefined;
      }
      const list = children.get(parent);
      if (list) list.push(entry.key);
      else children.set(parent, [entry.key]);
      linked++;
      yield (rows.length + linked) / total;
    }

    return {
      index: { entries, children },
      added,
      updated,
      unchanged,
      duplicates,
      invalid,
      orphans,
    };
  }
}