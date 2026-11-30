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
  /** Overrides the default key (the trimmed, lower-cased query). Include external filters here. */
  cacheKey?: (query: string, context: FetchContext) => string;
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
          this.currentResults = [...this.currentResults, ...page.items];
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
    return context;
  }

  private call(context: FetchContext): Promise<unknown> {
    const { dataSource } = this.options;
    // The async wrapper also turns a synchronous throw into a rejection.
    return (async () =>
      typeof dataSource === 'function' ? dataSource(context) : dataSource)();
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
      this.stop();
      this.requestId++;
      this.currentResults = [];
      this.currentError = undefined;
      this.resetPaging();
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
    this.stop();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.requestId;
    const context = this.context(query, controller.signal, reason);
    const key = this.options.cacheKey
      ? this.options.cacheKey(query, context)
      : query.toLowerCase();
    this.resetPaging();
    if (this.store && !bypassCache) {
      const hit = this.store.get(key);
      if (hit) {
        this.replaceResults(hit.items);
        this.applyPaging(hit);
        this.currentError = undefined;
        this.setState(hit.items.length > 0 ? 'ready' : 'empty');
        return;
      }
    }
    this.currentError = undefined;
    this.setState('loading');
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
          this.store?.set(key, page);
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
    this.currentError = error;
    this.options.onRequestEnd?.({ query, ok: false });
    this.options.onRequestError?.({ query, error });
    this.setState('error');
  }

  /** Aborts the in-flight request and releases a subscription or iterator. */
  private stop(): void {
    this.controller?.abort();
    this.controller = undefined;
    const teardown = this.teardown;
    this.teardown = undefined;
    teardown?.();
    this.streaming = false;
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private setState(state: AsyncState): void {
    this.currentState = state;
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
