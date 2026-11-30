import {
  LruCache,
  type LruCacheOptions,
  type ResultStore,
} from './result-cache.js';

export type FetchReason = 'input' | 'focus' | 'retry';

export interface FetchContext {
  query: string;
  /** Aborted when a newer request supersedes this one or the query drops below `minLength`. */
  signal: AbortSignal;
  reason: FetchReason;
}

export type DataSourceFn<T> = (
  context: FetchContext,
) => readonly T[] | PromiseLike<readonly T[]>;

/** The value of the `data-state` attribute. `idle` and `short` have no results to show. */
export type AsyncState =
  'idle' | 'short' | 'loading' | 'ready' | 'empty' | 'error';

export interface AsyncSourceOptions<T> {
  dataSource: DataSourceFn<T>;
  /** Wait after the last input before calling the source. `0` calls on every input. Default 250. */
  debounceMs?: number;
  /** Queries shorter than this (after trimming) make no call. Default 0. */
  minLength?: number;
  minLengthMessage?: string;
  /** Fetch the current query when the control gains focus. */
  fetchOnFocus?: boolean;
  /** Opt in to caching: `true` for defaults, or LRU options, or `{ store }` to inject a store. */
  cache?: boolean | (LruCacheOptions & { store?: ResultStore<readonly T[]> });
  /** Overrides the default key (the trimmed, lower-cased query). Include external filters here. */
  cacheKey?: (query: string, context: FetchContext) => string;
  onRequestStart?: (detail: { query: string }) => void;
  onRequestEnd?: (detail: { query: string; ok: boolean }) => void;
  onRequestError?: (detail: { query: string; error: unknown }) => void;
}

type Listener = () => void;

/**
 * Debounced, cancelable, cacheable async data source for a listbox. Only the latest request can
 * update the results; superseded and aborted requests are discarded without surfacing errors.
 */
export class AsyncSource<T> {
  private readonly options: AsyncSourceOptions<T>;
  private readonly store: ResultStore<readonly T[]> | undefined;
  private readonly listeners = new Set<Listener>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | undefined;
  private requestId = 0;
  private lastQuery = '';
  private composing = false;
  private currentState: AsyncState = 'idle';
  private currentResults: readonly T[] = [];
  private currentError: unknown;

  constructor(options: AsyncSourceOptions<T>) {
    this.options = options;
    const cache = options.cache;
    if (cache) {
      const config = cache === true ? {} : cache;
      this.store = config.store ?? new LruCache<readonly T[]>(config);
    }
  }

  get state(): AsyncState {
    return this.currentState;
  }

  get results(): readonly T[] {
    return this.currentResults;
  }

  /** `true` from request start until the latest request ends. */
  get loading(): boolean {
    return this.currentState === 'loading';
  }

  get error(): unknown {
    return this.currentError;
  }

  /** The message to show for the current state, if any (the minimum-length hint). */
  get message(): string {
    return this.currentState === 'short'
      ? (this.options.minLengthMessage ?? '')
      : '';
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Feeds typed or pasted text through the same debounce path. While `composing` (IME) nothing is
   * fetched; call again with the final text when composition ends.
   */
  input(text: string, composing = false): void {
    this.composing = composing;
    if (composing) return;
    this.schedule(text, 'input', false);
  }

  /** Fetches the current query immediately when `fetchOnFocus` is set. */
  focus(): void {
    if (this.options.fetchOnFocus) this.schedule(this.lastQuery, 'focus', true);
  }

  /** Repeats the last query immediately and bypasses the cache. */
  retry(): void {
    this.clearTimer();
    this.run(this.lastQuery, 'retry', true);
  }

  clearCache(): void {
    this.store?.clear();
  }

  /** Aborts any request and pending debounce and returns to idle. */
  cancel(): void {
    this.clearTimer();
    this.abort();
    this.requestId++;
    this.setState('idle');
  }

  private schedule(
    text: string,
    reason: FetchReason,
    immediate: boolean,
  ): void {
    this.lastQuery = text;
    const query = text.trim();
    this.clearTimer();
    if (query.length < (this.options.minLength ?? 0)) {
      this.abort();
      this.requestId++;
      this.currentResults = [];
      this.currentError = undefined;
      this.setState('short');
      return;
    }
    const wait = immediate ? 0 : (this.options.debounceMs ?? 250);
    if (wait <= 0) {
      this.run(text, reason, false);
      return;
    }
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!this.composing) this.run(text, reason, false);
    }, wait);
  }

  private run(text: string, reason: FetchReason, bypassCache: boolean): void {
    const query = text.trim();
    this.abort();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.requestId;
    const context: FetchContext = { query, signal: controller.signal, reason };
    const key = this.options.cacheKey
      ? this.options.cacheKey(query, context)
      : query.toLowerCase();
    if (this.store && !bypassCache) {
      const hit = this.store.get(key);
      if (hit) {
        this.finish(hit);
        return;
      }
    }
    this.currentError = undefined;
    this.setState('loading');
    this.options.onRequestStart?.({ query });
    // The async wrapper also turns a synchronous throw into a rejection.
    const call = (async () => this.options.dataSource(context))();
    call.then(
      (value) => {
        if (id !== this.requestId) return;
        if (!Array.isArray(value)) {
          this.fail(
            id,
            query,
            new TypeError('dataSource must resolve to an array.'),
          );
          return;
        }
        const items = value as readonly T[];
        this.store?.set(key, items);
        this.options.onRequestEnd?.({ query, ok: true });
        this.finish(items);
      },
      (error: unknown) => {
        // An abort, or a result for a superseded request, is not an error.
        if (id !== this.requestId || controller.signal.aborted) return;
        this.fail(id, query, error);
      },
    );
  }

  private finish(items: readonly T[]): void {
    this.currentResults = items;
    this.currentError = undefined;
    this.setState(items.length > 0 ? 'ready' : 'empty');
  }

  /** Keeps any earlier results visible; the typed text is never touched. */
  private fail(id: number, query: string, error: unknown): void {
    if (id !== this.requestId) return;
    this.currentError = error;
    this.options.onRequestEnd?.({ query, ok: false });
    this.options.onRequestError?.({ query, error });
    this.setState('error');
  }

  private abort(): void {
    this.controller?.abort();
    this.controller = undefined;
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private setState(state: AsyncState): void {
    this.currentState = state;
    for (const listener of this.listeners) listener();
  }
}
