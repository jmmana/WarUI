import {
  LruCache,
  type LruCacheOptions,
  type ResultStore,
} from './result-cache.js';

export type FetchReason = 'input' | 'focus' | 'retry' | 'loadMore';
export type Cursor = string | number;

export interface FetchContext {
  query: string;
  /** Aborted when a newer request supersedes this one or the query drops below `minLength`. */
  signal: AbortSignal;
  reason: FetchReason;
  /** The cursor returned as `nextCursor` by the previous page, when paging by cursor. */
  cursor?: Cursor;
  /** Number of items already loaded, when paging by offset. */
  offset: number;
  pageSize?: number;
  /** The `params` option, when set. */
  params?: unknown;
}

/** A page of results. `total` lets the host announce "Showing 40 of 500". */
export interface Page<T> {
  items: readonly T[];
  nextCursor?: Cursor | null;
  total?: number;
  /** Non-fatal problems that came with usable data, for example GraphQL partial errors. */
  warnings?: readonly unknown[];
}

/** Any object with `subscribe(observer)`, such as an RxJS Observable. No library is required. */
export interface Subscribable<V> {
  subscribe(observer: {
    next: (value: V) => void;
    error?: (error: unknown) => void;
    complete?: () => void;
  }): { unsubscribe(): void } | (() => void) | void;
}

export type SourceResult<T> =
  | readonly T[]
  | Page<T>
  | Subscribable<readonly T[] | Page<T>>
  | AsyncIterable<readonly T[]>;

export type DataSourceFn<T> = (
  context: FetchContext,
) => SourceResult<T> | PromiseLike<SourceResult<T>>;

/** What a cache stores for one query: the first page and its paging metadata. */
export type CachedPage<T> = Page<T>;

/** The value of the `data-state` attribute. `idle` and `short` have no results to show. */
export type AsyncState =
  'idle' | 'short' | 'loading' | 'ready' | 'empty' | 'error';

export interface RetryOptions {
  /** Retries after the first attempt. Default 0. */
  attempts?: number;
  /** Delay before the first retry. Default 200. */
  baseMs?: number;
  /** Backoff multiplier. Default 2. */
  factor?: number;
  /** Upper bound for a single delay. Default 5000. */
  maxMs?: number;
  /** Return `false` to stop retrying for this error (for example a 4xx). */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

export interface AsyncMessages {
  loading: string;
  empty: string;
  error: string;
  results: (count: number) => string;
}

/** The network is unavailable and nothing was cached for the query. */
export class OfflineError extends Error {
  constructor() {
    super('The network is unavailable.');
    this.name = 'OfflineError';
  }
}

/** The request exceeded `timeoutMs`. */
export class RequestTimeoutError extends Error {
  constructor(readonly timeoutMs: number) {
    super(`The request timed out after ${timeoutMs} ms.`);
    this.name = 'RequestTimeoutError';
  }
}

export interface AsyncSourceOptions<T> {
  dataSource: DataSourceFn<T> | Subscribable<readonly T[] | Page<T>>;
  /** Wait after the last input before calling the source. `0` calls on every input. Default 250. */
  debounceMs?: number;
  /** Queries shorter than this (after trimming) make no call. Default 0. */
  minLength?: number;
  minLengthMessage?: string;
  /** Fetch the current query when the control gains focus. */
  fetchOnFocus?: boolean;
  /** Items per page, passed to the source as `context.pageSize`. */
  pageSize?: number;
  /** `append` (default) adds each streamed batch; `replace` shows only the latest batch. */
  streamMode?: 'append' | 'replace';
  /** Opt in to caching: `true` for defaults, or LRU options, or `{ store }` to inject a store. */
  cache?: boolean | (LruCacheOptions & { store?: ResultStore<CachedPage<T>> });
  /** Overrides the default key (the trimmed, lower-cased query), which also includes `params`. Include external filters here. */
  cacheKey?: (query: string, context: FetchContext) => string;
  /** `debounce` (default) waits for a pause; `throttle` runs at most once per `debounceMs`. */
  inputRateMode?: 'debounce' | 'throttle';
  /** Throttle only: run immediately when the interval has elapsed. Default `true`. */
  throttleLeading?: boolean;
  /** Throttle only: run once more with the latest text after the interval. Default `true`. */
  throttleTrailing?: boolean;
  /** Delay before the loading indicator shows, to avoid flicker. Invalid values mean `0`. */
  loadingDelayMs?: number;
  /** Fails a request that takes longer than this. `0` or unset: no timeout. */
  timeoutMs?: number;
  /** Automatic retries with exponential backoff. Manual `retry()` is separate. */
  retry?: RetryOptions;
  /** Extra request parameters (a filter, a tenant). Part of the cache key; see `setParams`. */
  params?: unknown;
  /** Identity of an item. When set, pages loaded with `loadMore` never repeat an item. */
  dedupeKey?: (item: T) => unknown;
  /** Show the last known results for a query while it is fetched again. */
  staleWhileRevalidate?: boolean;
  /**
   * Narrows already loaded results locally when the new query extends the previous one and the
   * previous results were complete (no more pages). Skips the request.
   */
  refine?: (items: readonly T[], query: string) => readonly T[];
  /** Reports whether the network is unavailable. Defaults to `navigator.onLine === false`. */
  isOffline?: () => boolean;
  /**
   * Adapts the debounce to the observed latency: `factor` times the average latency, kept
   * between `minMs` and `maxMs`. Starts at `debounceMs`.
   */
  adaptiveDebounce?: { minMs: number; maxMs: number; factor?: number };
  /** Reuse the in-flight request when the same query is asked again. Default `true`. */
  dedupe?: boolean;
  /** Texts for screen-reader announcements. */
  messages?: Partial<AsyncMessages>;
  /** Receives each announcement for a shared live region. */
  onAnnounce?: (text: string) => void;
  /** Fires only when `loading` actually changes. */
  onLoadingChange?: (loading: boolean) => void;
  /** Fires when a query is scheduled (debounce/throttle) with the planned run time. */
  onQueryScheduled?: (detail: { query: string; scheduledAt: number }) => void;
  onRetryAttempt?: (detail: {
    query: string;
    attempt: number;
    delayMs: number;
    error: unknown;
  }) => void;
  onRequestStart?: (detail: { query: string }) => void;
  onRequestEnd?: (detail: { query: string; ok: boolean }) => void;
  onRequestError?: (detail: { query: string; error: unknown }) => void;
  /** Fires for each streamed batch with the batch and the cumulative count. */
  onBatchReceived?: (detail: { batch: readonly T[]; count: number }) => void;
  /** Fires once per detected change of the results (reference or content), with the new items. */
  onDataChange?: (items: readonly T[]) => void;
  /** Fires when a subscribable or streaming source completes. */
  onSourceComplete?: () => void;
}

type Listener = () => void;

function isSubscribable(value: unknown): value is Subscribable<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { subscribe?: unknown }).subscribe === 'function'
  );
}

function isAsyncIterable(value: unknown): value is AsyncIterable<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<symbol, unknown>)[Symbol.asyncIterator] ===
      'function'
  );
}

function isPage(value: unknown): value is Page<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as { items?: unknown }).items)
  );
}

/**
 * Debounced, cancelable, cacheable async data source for a listbox. Only the latest request can
 * update the results; superseded and aborted requests are discarded without surfacing errors.
 * Supports promises, subscribables, async iterables and cursor/offset paging.
 */
export class AsyncSource<T> {
  private options: AsyncSourceOptions<T>;
  private readonly store: ResultStore<CachedPage<T>> | undefined;
  private readonly listeners = new Set<Listener>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | undefined;
  private teardown: (() => void) | undefined;
  private requestId = 0;
  private lastQuery = '';
  private composing = false;
  private currentState: AsyncState = 'idle';
  private currentResults: readonly T[] = [];
  private currentError: unknown;
  private cursor: Cursor | undefined;
  private more = false;
  private totalCount: number | undefined;
  private loadingMore = false;
  private lastPageError: unknown;
  private streaming = false;
  private pageWarnings: readonly unknown[] = [];
  private pendingReason: FetchReason = 'input';
  private lastRunAt = Number.NEGATIVE_INFINITY;
  private indicator = false;
  private indicatorTimer: ReturnType<typeof setTimeout> | undefined;
  private inflightKey: string | undefined;
  private lastAnnouncement = '';
  private readonly staleStore = new LruCache<CachedPage<T>>({
    maxEntries: 100,
  });
  private revalidatingNow = false;
  private offlineFallbackNow = false;
  private lastComplete: { query: string; items: readonly T[] } | undefined;
  private latencyAverage: number | undefined;
  private startedAt = 0;
  private readonly prefetching = new Set<string>();

  constructor(options: AsyncSourceOptions<T>) {
    this.options = options;
    const cache = options.cache;
    if (cache) {
      const config = cache === true ? {} : cache;
      this.store = config.store ?? new LruCache<CachedPage<T>>(config);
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

  /** More pages can be loaded. */
  get hasMore(): boolean {
    return this.more;
  }

  /** The total reported by the source, when it provides one. */
  get total(): number | undefined {
    return this.totalCount;
  }

  /** A `loadMore()` request is in flight. */
  get loadingMoreItems(): boolean {
    return this.loadingMore;
  }

  /** The last page failed to load; the loaded pages are kept. Cleared by the next `loadMore()`. */
  get pageError(): unknown {
    return this.lastPageError;
  }

  /** Non-fatal problems reported with the current results (the "warning state"). */
  get warnings(): readonly unknown[] {
    return this.pageWarnings;
  }

  /** A streamed or subscribed source has not finished yet (`partialLoading`). */
  get partialLoading(): boolean {
    return this.streaming;
  }

  /** Results shown are from an earlier request while a fresh one is in flight. */
  get revalidating(): boolean {
    return this.revalidatingNow;
  }

  /** The results come from the cache because the network is unavailable. */
  get offlineFallback(): boolean {
    return this.offlineFallbackNow;
  }

  /** The debounce currently in effect (changes when `adaptiveDebounce` is set). */
  get effectiveDebounceMs(): number {
    const base = Math.max(0, this.options.debounceMs ?? 250);
    const adaptive = this.options.adaptiveDebounce;
    if (!adaptive || this.latencyAverage === undefined) return base;
    const wanted = this.latencyAverage * (adaptive.factor ?? 0.5);
    return Math.min(adaptive.maxMs, Math.max(adaptive.minMs, wanted));
  }

  /** Fetches a query into the cache without touching the visible state. Needs `cache`. */
  prefetch(text: string): void {
    const query = text.trim();
    const key = this.defaultKey(query);
    if (!this.store || this.store.get(key) || this.prefetching.has(key)) return;
    this.prefetching.add(key);
    const controller = new AbortController();
    const context = this.context(query, controller.signal, 'focus');
    void this.call(context)
      .then(
        (value) => {
          const page = this.toPage(value);
          if (page) this.store?.set(key, page);
        },
        () => undefined,
      )
      .finally(() => this.prefetching.delete(key));
  }

  /** The loading indicator should be visible: loading for longer than `loadingDelayMs`. */
  get showLoading(): boolean {
    return this.indicator;
  }

  /** The text a live region should announce for the current state. */
  get announcement(): string {
    return this.textFor(this.currentState);
  }

  /** Runs the scheduled (debounced or throttled) query now. Returns `false` if none is pending. */
  flushPending(): boolean {
    if (this.timer === undefined) return false;
    this.clearTimer();
    this.lastRunAt = Date.now();
    this.run(this.lastQuery, this.pendingReason, false);
    return true;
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

  /**
   * Changes the request parameters. When they differ, the results are discarded and the last
   * query is fetched again (parameters are part of the cache key, so each set has its own cache).
   */
  setParams(params: unknown): void {
    if (JSON.stringify(params) === JSON.stringify(this.options.params)) return;
    this.options = { ...this.options, params };
    this.lastComplete = undefined;
    if (this.currentState !== 'idle') this.run(this.lastQuery, 'retry', false);
  }

  /** Repeats the last query immediately and bypasses the cache. */
  retry(): void {
    this.clearTimer();
    this.run(this.lastQuery, 'retry', true);
  }

  /**
   * Loads the next page and appends it. Ignored while a page or the first request is loading and
   * when there is nothing more. A failure keeps the loaded pages and sets `pageError`.
   */
  loadMore(): void {
    if (!this.more || this.loadingMore || this.currentState === 'loading')
      return;
    this.loadingMore = true;
    this.lastPageError = undefined;
    this.notify();
    const query = this.lastQuery.trim();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.requestId;
    const context = this.context(query, controller.signal, 'loadMore');
    this.call(context).then(
      (value) => {
        if (id !== this.requestId) return;
        const page = this.toPage(value);
        this.loadingMore = false;
        if (!page) {
          this.lastPageError = new TypeError(
            'A paged dataSource must resolve to an array or a page.',
          );
        } else {
          this.currentResults = this.appendUnique(page.items);
          this.applyPaging(page);
        }
        this.notify();
      },
      (error: unknown) => {
        if (id !== this.requestId || controller.signal.aborted) return;
        this.loadingMore = false;
        this.lastPageError = error;
        this.options.onRequestError?.({ query, error });
        this.notify();
      },
    );
  }

  clearCache(): void {
    this.store?.clear();
  }

  /** Clears the cache without fetching. Same as {@link clearCache}. */
  invalidate(): void {
    this.clearCache();
  }

  /**
   * Re-runs the last query now, bypassing the cache. The typed query is kept, and so is the
   * host's selection (matched by `trackBy` in the option model).
   */
  refresh(): void {
    this.clearTimer();
    this.run(this.lastQuery, 'retry', true);
  }

  /** Replaces the source: aborts and unsubscribes the old one, then repeats the last query. */
  setDataSource(
    dataSource: DataSourceFn<T> | Subscribable<readonly T[] | Page<T>>,
  ): void {
    this.stop();
    this.options = { ...this.options, dataSource };
    if (this.currentState !== 'idle') this.run(this.lastQuery, 'retry', true);
  }

  /** Aborts any request and pending debounce and returns to idle. */
  cancel(): void {
    this.clearTimer();
    this.stop();
    this.requestId++;
    this.setState('idle');
  }

  /** Cancels and releases subscriptions and listeners. Call when the control is destroyed. */
  dispose(): void {
    this.cancel();
    this.stopIndicator();
    this.listeners.clear();
  }

  private context(
    query: string,
    signal: AbortSignal,
    reason: FetchReason,
  ): FetchContext {
    const context: FetchContext = {
      query,
      signal,
      reason,
      offset: reason === 'loadMore' ? this.currentResults.length : 0,
    };
    if (reason === 'loadMore' && this.cursor !== undefined)
      context.cursor = this.cursor;
    if (this.options.pageSize !== undefined)
      context.pageSize = this.options.pageSize;
    if (this.options.params !== undefined) context.params = this.options.params;
    return context;
  }

  private async call(context: FetchContext): Promise<unknown> {
    const retry = this.options.retry;
    const total = 1 + Math.max(0, Math.floor(retry?.attempts ?? 0));
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.attempt(context);
      } catch (error) {
        if (
          context.signal.aborted ||
          attempt >= total ||
          retry?.shouldRetry?.(error, attempt) === false
        ) {
          throw error;
        }
        const delayMs = Math.min(
          retry?.maxMs ?? 5000,
          (retry?.baseMs ?? 200) * (retry?.factor ?? 2) ** (attempt - 1),
        );
        this.options.onRetryAttempt?.({
          query: context.query,
          attempt,
          delayMs,
          error,
        });
        await this.pause(delayMs, context.signal);
        if (context.signal.aborted) throw error;
      }
    }
  }

  private pause(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      const done = (): void => {
        clearTimeout(timer);
        signal.removeEventListener('abort', done);
        resolve();
      };
      const timer = setTimeout(done, ms);
      signal.addEventListener('abort', done, { once: true });
    });
  }

  /** One attempt, with its own abort signal so a timeout can cancel just this attempt. */
  private async attempt(context: FetchContext): Promise<unknown> {
    const { dataSource, timeoutMs } = this.options;
    const link = new AbortController();
    const forward = (): void => link.abort();
    context.signal.addEventListener('abort', forward, { once: true });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      // The async wrapper also turns a synchronous throw into a rejection.
      const call = (async () =>
        typeof dataSource === 'function'
          ? dataSource({ ...context, signal: link.signal })
          : dataSource)();
      if (!timeoutMs || timeoutMs <= 0) return await call;
      call.catch(() => undefined); // a late rejection after a timeout is not unhandled
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          link.abort();
          reject(new RequestTimeoutError(timeoutMs));
        }, timeoutMs);
      });
      return await Promise.race([call, timeout]);
    } finally {
      clearTimeout(timer);
      context.signal.removeEventListener('abort', forward);
    }
  }

  private schedule(
    text: string,
    reason: FetchReason,
    immediate: boolean,
  ): void {
    this.lastQuery = text;
    const query = text.trim();
    if (this.options.inputRateMode !== 'throttle') this.clearTimer();
    if (query.length < (this.options.minLength ?? 0)) {
      this.clearTimer();
      this.stop();
      this.requestId++;
      this.currentResults = [];
      this.currentError = undefined;
      this.resetPaging();
      this.setState('short');
      return;
    }
    const interval = this.effectiveDebounceMs;
    this.pendingReason = reason;
    if (immediate || interval <= 0) {
      this.lastRunAt = Date.now();
      this.run(text, reason, false);
      return;
    }
    if (this.options.inputRateMode === 'throttle') {
      this.throttle(text, reason, interval);
      return;
    }
    this.startTimer(text, reason, interval);
  }

  private startTimer(text: string, reason: FetchReason, wait: number): void {
    this.options.onQueryScheduled?.({
      query: text.trim(),
      scheduledAt: Date.now() + wait,
    });
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (this.composing) return;
      this.lastRunAt = Date.now();
      this.run(this.lastQuery, reason, false);
    }, wait);
  }

  private throttle(text: string, reason: FetchReason, interval: number): void {
    const elapsed = Date.now() - this.lastRunAt;
    if (this.timer !== undefined) return; // the trailing run will use the latest text
    if (elapsed >= interval) {
      if (this.options.throttleLeading !== false) {
        this.lastRunAt = Date.now();
        this.run(text, reason, false);
        return;
      }
      if (this.options.throttleTrailing !== false) {
        this.startTimer(text, reason, interval);
      }
      return;
    }
    if (this.options.throttleTrailing !== false) {
      this.startTimer(text, reason, interval - elapsed);
    }
  }

  private run(text: string, reason: FetchReason, bypassCache: boolean): void {
    const query = text.trim();
    const probe = this.context(query, new AbortController().signal, reason);
    const key = this.options.cacheKey
      ? this.options.cacheKey(query, probe)
      : this.defaultKey(query);
    if (
      !bypassCache &&
      this.options.dedupe !== false &&
      this.inflightKey === key &&
      (this.currentState === 'loading' || this.revalidatingNow) &&
      this.controller
    ) {
      return;
    }
    this.stop();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.requestId;
    const context = this.context(query, controller.signal, reason);
    this.inflightKey = key;
    this.offlineFallbackNow = false;
    this.startedAt = Date.now();
    const complete = this.lastComplete;
    if (
      !bypassCache &&
      this.options.refine &&
      complete &&
      query !== '' &&
      query.toLowerCase().startsWith(complete.query.toLowerCase()) &&
      query.length > complete.query.length
    ) {
      this.inflightKey = undefined;
      this.resetPaging();
      this.replaceResults(this.options.refine(complete.items, query));
      this.currentError = undefined;
      this.setState(this.currentResults.length > 0 ? 'ready' : 'empty');
      return;
    }
    this.resetPaging();
    if (this.store && !bypassCache) {
      const hit = this.store.get(key);
      if (hit) {
        this.offlineFallbackNow = this.isOffline();
        this.replaceResults(hit.items);
        this.applyPaging(hit);
        this.currentError = undefined;
        this.setState(hit.items.length > 0 ? 'ready' : 'empty');
        return;
      }
    }
    this.currentError = undefined;
    if (this.isOffline()) {
      this.inflightKey = undefined;
      const saved = this.store?.get(key) ?? this.staleStore.get(key);
      if (saved) {
        this.offlineFallbackNow = true;
        this.replaceResults(saved.items);
        this.applyPaging(saved);
        this.setState(saved.items.length > 0 ? 'ready' : 'empty');
      } else {
        this.fail(id, query, new OfflineError());
      }
      return;
    }
    const stale = this.options.staleWhileRevalidate
      ? this.staleStore.get(key)
      : undefined;
    if (stale) {
      this.revalidatingNow = true;
      this.replaceResults(stale.items);
      this.applyPaging(stale);
      this.setState(stale.items.length > 0 ? 'ready' : 'empty');
    } else {
      this.setState('loading');
    }
    this.options.onRequestStart?.({ query });
    this.call(context).then(
      (value) => {
        if (id !== this.requestId) return;
        if (isSubscribable(value)) {
          this.subscribeTo(value, id, query);
        } else if (isAsyncIterable(value)) {
          void this.stream(value as AsyncIterable<readonly T[]>, id, query);
        } else {
          const page = this.toPage(value);
          if (!page) {
            this.fail(
              id,
              query,
              new TypeError('dataSource must resolve to an array or a page.'),
            );
            return;
          }
          this.inflightKey = undefined;
          this.revalidatingNow = false;
          this.store?.set(key, page);
          this.staleStore.set(key, page);
          this.recordLatency();
          this.lastComplete = page.nextCursor
            ? undefined
            : { query, items: page.items };
          this.options.onRequestEnd?.({ query, ok: true });
          this.replaceResults(page.items);
          this.applyPaging(page);
          this.currentError = undefined;
          this.setState(page.items.length > 0 ? 'ready' : 'empty');
        }
      },
      (error: unknown) => {
        // An abort, or a result for a superseded request, is not an error.
        if (id !== this.requestId || controller.signal.aborted) return;
        this.fail(id, query, error);
      },
    );
  }

  private appendUnique(items: readonly T[]): readonly T[] {
    const key = this.options.dedupeKey;
    if (!key) return [...this.currentResults, ...items];
    const seen = new Set(this.currentResults.map(key));
    return [...this.currentResults, ...items.filter((i) => !seen.has(key(i)))];
  }

  private toPage(value: unknown): Page<T> | undefined {
    if (Array.isArray(value)) return { items: value as readonly T[] };
    if (isPage(value)) return value as Page<T>;
    return undefined;
  }

  private applyPaging(page: Page<T>): void {
    this.cursor =
      page.nextCursor === null || page.nextCursor === undefined
        ? undefined
        : page.nextCursor;
    this.more = this.cursor !== undefined;
    this.totalCount = page.total;
    this.pageWarnings = page.warnings ?? [];
  }

  /** Replaces the results and reports a change when the content differs from the previous. */
  private replaceResults(items: readonly T[]): void {
    const previous = this.currentResults;
    this.currentResults = items;
    const same =
      previous === items ||
      (previous.length === items.length &&
        previous.every((item, index) => Object.is(item, items[index])));
    if (!same) this.options.onDataChange?.(items);
  }

  private resetPaging(): void {
    this.cursor = undefined;
    this.more = false;
    this.totalCount = undefined;
    this.loadingMore = false;
    this.lastPageError = undefined;
    this.streaming = false;
    this.pageWarnings = [];
  }

  /** Only the latest emission is rendered; nothing is merged. */
  private subscribeTo(
    source: Subscribable<unknown>,
    id: number,
    query: string,
  ): void {
    this.streaming = true;
    let released = false;
    const subscription: {
      handle?: ReturnType<Subscribable<unknown>['subscribe']>;
    } = {};
    const release = (): void => {
      if (released) return;
      released = true;
      const { handle } = subscription;
      if (typeof handle === 'function') handle();
      else handle?.unsubscribe();
    };
    this.teardown = release;
    subscription.handle = source.subscribe({
      next: (value) => {
        if (id !== this.requestId) return release();
        const page = this.toPage(value);
        if (!page) {
          this.fail(
            id,
            query,
            new TypeError('A subscribable must emit arrays or pages.'),
          );
          return release();
        }
        this.currentResults = page.items;
        this.applyPaging(page);
        this.setState(page.items.length > 0 ? 'ready' : 'empty');
      },
      error: (error) => {
        if (id !== this.requestId) return;
        this.streaming = false;
        this.fail(id, query, error);
        release();
      },
      complete: () => {
        if (id !== this.requestId) return;
        this.streaming = false;
        this.options.onRequestEnd?.({ query, ok: true });
        if (this.currentState === 'loading') this.setState('empty');
        else this.notify();
        this.options.onSourceComplete?.();
      },
    });
    if (released) {
      // The source emitted or failed synchronously, before the handle existed.
      const { handle } = subscription;
      if (typeof handle === 'function') handle();
      else handle?.unsubscribe();
    }
  }

  private async stream(
    source: AsyncIterable<readonly T[]>,
    id: number,
    query: string,
  ): Promise<void> {
    const iterator = source[Symbol.asyncIterator]();
    let closed = false;
    const close = (): void => {
      if (closed) return;
      closed = true;
      void Promise.resolve(iterator.return?.()).catch(() => undefined);
    };
    this.teardown = close;
    this.streaming = true;
    this.currentResults = [];
    const replace = this.options.streamMode === 'replace';
    try {
      for (;;) {
        const step = await iterator.next();
        if (id !== this.requestId) return close();
        if (step.done) break;
        const batch = step.value;
        this.currentResults = replace
          ? batch
          : [...this.currentResults, ...batch];
        this.options.onBatchReceived?.({
          batch,
          count: this.currentResults.length,
        });
        this.setState(this.currentResults.length > 0 ? 'ready' : 'loading');
      }
      closed = true;
      this.streaming = false;
      this.options.onRequestEnd?.({ query, ok: true });
      this.setState(this.currentResults.length > 0 ? 'ready' : 'empty');
      this.options.onSourceComplete?.();
    } catch (error) {
      if (id !== this.requestId) return;
      this.streaming = false;
      this.fail(id, query, error);
    }
  }

  /** Keeps any earlier results visible; the typed text is never touched. */
  private fail(id: number, query: string, error: unknown): void {
    if (id !== this.requestId) return;
    this.inflightKey = undefined;
    this.revalidatingNow = false;
    this.currentError = error;
    this.options.onRequestEnd?.({ query, ok: false });
    this.options.onRequestError?.({ query, error });
    this.setState('error');
  }

  /** Aborts the in-flight request and releases a subscription or iterator. */
  private stop(): void {
    this.controller?.abort();
    this.controller = undefined;
    this.inflightKey = undefined;
    this.revalidatingNow = false;
    const teardown = this.teardown;
    this.teardown = undefined;
    teardown?.();
    this.streaming = false;
  }

  private defaultKey(query: string): string {
    const base = query.toLowerCase();
    return this.options.params === undefined
      ? base
      : `${base}\u0000${JSON.stringify(this.options.params)}`;
  }

  private isOffline(): boolean {
    if (this.options.isOffline) return this.options.isOffline();
    const nav = (globalThis as { navigator?: { onLine?: boolean } }).navigator;
    return nav?.onLine === false;
  }

  private recordLatency(): void {
    const latency = Date.now() - this.startedAt;
    this.latencyAverage =
      this.latencyAverage === undefined
        ? latency
        : (this.latencyAverage + latency) / 2;
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private setState(state: AsyncState): void {
    const previous = this.currentState;
    this.currentState = state;
    if (state === 'loading' && previous !== 'loading') {
      this.startIndicator();
      this.options.onLoadingChange?.(true);
    } else if (state !== 'loading' && previous === 'loading') {
      this.stopIndicator();
      this.options.onLoadingChange?.(false);
    }
    this.notify();
    if (state !== previous && state !== 'loading') this.announce(state);
  }

  private startIndicator(): void {
    const delay = this.options.loadingDelayMs;
    const wait =
      typeof delay === 'number' && Number.isFinite(delay) ? delay : 0;
    this.indicator = false;
    if (wait <= 0) {
      this.indicator = true;
      this.announce('loading');
      return;
    }
    this.indicatorTimer = setTimeout(() => {
      this.indicatorTimer = undefined;
      this.indicator = true;
      this.announce('loading');
      this.notify();
    }, wait);
  }

  private stopIndicator(): void {
    if (this.indicatorTimer !== undefined) clearTimeout(this.indicatorTimer);
    this.indicatorTimer = undefined;
    this.indicator = false;
  }

  private textFor(state: AsyncState): string {
    const messages = this.options.messages;
    switch (state) {
      case 'loading':
        return messages?.loading ?? 'Loading…';
      case 'empty':
        return messages?.empty ?? 'No results';
      case 'error':
        return messages?.error ?? 'Results could not be loaded';
      case 'short':
        return this.options.minLengthMessage ?? '';
      case 'ready': {
        const count = this.currentResults.length;
        return messages?.results
          ? messages.results(count)
          : `${count} ${count === 1 ? 'result' : 'results'} available`;
      }
      default:
        return '';
    }
  }

  private announce(state: AsyncState): void {
    const text = this.textFor(state);
    if (text === '' || text === this.lastAnnouncement) return;
    this.lastAnnouncement = text;
    this.options.onAnnounce?.(text);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
