/**
 * Stale-response guard and request cancellation for a search source (COMM-A03-F21).
 *
 * Every search gets an `AbortSignal` and only the latest search may update the results, even
 * when the source ignores the signal. A new search or `close()` aborts the previous request.
 */

export interface LatestSearchContext {
  /** Aborted when a newer search starts or the palette closes. */
  signal: AbortSignal;
}

export type LatestSearchSource<T> = (
  query: string,
  context: LatestSearchContext,
) => readonly T[] | PromiseLike<readonly T[]>;

export interface SearchDiscardDetail {
  query: string;
  /** `aborted`: the source rejected with an AbortError. `stale`: a newer search had started. */
  reason: 'aborted' | 'stale';
}

export interface LatestSearchOptions<T> {
  source: LatestSearchSource<T>;
  /** The only place results are rendered from. Called for the latest search only. */
  onResults?: (items: readonly T[], query: string) => void;
  /** Real failures of the latest search. AbortError is never reported. */
  onSearchError?: (error: unknown, query: string) => void;
  /** Fires only when `loading` actually changes. */
  onLoadingChange?: (loading: boolean) => void;
  /** A response or failure was dropped because it was not the latest. */
  onDiscard?: (detail: SearchDiscardDetail) => void;
}

function isPromiseLike<V>(value: V | PromiseLike<V>): value is PromiseLike<V> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

export class LatestSearch<T> {
  private readonly options: LatestSearchOptions<T>;
  private requestId = 0;
  private controller: AbortController | undefined;
  private isLoading = false;
  private current: readonly T[] = [];
  private currentQuery = '';

  constructor(options: LatestSearchOptions<T>) {
    this.options = options;
  }

  /** A request is in flight. */
  get loading(): boolean {
    return this.isLoading;
  }

  /** The results of the latest completed search. */
  get results(): readonly T[] {
    return this.current;
  }

  /** The query the current results belong to. */
  get query(): string {
    return this.currentQuery;
  }

  /**
   * Starts a search and aborts the previous one. Searching the same query again also starts a
   * new request; the earlier one is discarded. The returned promise settles when this search
   * has finished or been discarded; it never rejects.
   */
  search(query: string): Promise<void> {
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const id = ++this.requestId;
    this.setLoading(true);

    let pending: readonly T[] | PromiseLike<readonly T[]>;
    try {
      pending = this.options.source(query, { signal: controller.signal });
    } catch (error) {
      this.fail(id, query, error);
      return Promise.resolve();
    }
    if (!isPromiseLike(pending)) {
      this.succeed(id, query, pending);
      return Promise.resolve();
    }
    return Promise.resolve(pending).then(
      (items) => this.succeed(id, query, items),
      (error: unknown) => this.fail(id, query, error),
    );
  }

  /** Aborts any in-flight request and drops its response. Call when the palette closes. */
  close(): void {
    this.requestId++;
    this.controller?.abort();
    this.controller = undefined;
    this.setLoading(false);
  }

  private succeed(id: number, query: string, items: readonly T[]): void {
    if (id !== this.requestId) {
      this.options.onDiscard?.({ query, reason: 'stale' });
      return;
    }
    this.controller = undefined;
    this.current = items;
    this.currentQuery = query;
    this.setLoading(false);
    this.options.onResults?.(items, query);
  }

  private fail(id: number, query: string, error: unknown): void {
    const aborted = isAbortError(error);
    if (id !== this.requestId) {
      this.options.onDiscard?.({ query, reason: aborted ? 'aborted' : 'stale' });
      return;
    }
    this.controller = undefined;
    this.setLoading(false);
    if (!aborted) this.options.onSearchError?.(error, query);
  }

  private setLoading(loading: boolean): void {
    if (this.isLoading === loading) return;
    this.isLoading = loading;
    this.options.onLoadingChange?.(loading);
  }
}
