import type {
  WarDataListProvider,
  WarDataListRequest,
  WarDataListResponse,
} from './types.js';

export interface WarDataListCacheOptions {
  /** Milliseconds an entry stays fresh. 0 or less never expires. */
  ttl?: number;
  /** Maximum stored entries; the least recently used entry is evicted. */
  maxEntries?: number;
  /** Serve an expired entry immediately and refresh it in the background. */
  staleWhileRevalidate?: boolean;
}

export interface WarDataListCacheResult {
  response: WarDataListResponse;
  /** `miss` fetched, `hit` fresh cache, `stale` expired cache served by SWR. */
  status: 'miss' | 'hit' | 'stale';
  /** Settles with fresh data after a stale hit. Never rejects. */
  revalidation?: Promise<WarDataListResponse | undefined>;
}

interface Entry {
  response: WarDataListResponse;
  storedAt: number;
  params: unknown;
}

const normalize = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [
          key,
          normalize((value as Record<string, unknown>)[key]),
        ]),
    );
  return value;
};

/** Stable key; object key order never changes the result. */
export const cacheKey = (
  request: Pick<
    WarDataListRequest,
    'start' | 'count' | 'sort' | 'filter' | 'cursor'
  >,
): string =>
  JSON.stringify(
    normalize({
      start: request.start,
      count: request.count,
      sort: request.sort ?? null,
      filter: request.filter ?? null,
      cursor: request.cursor ?? null,
    }),
  );

export class WarDataListCache {
  options: WarDataListCacheOptions;
  now: () => number;
  hits = 0;
  misses = 0;
  private entries = new Map<string, Entry>();
  private inflight = new Map<string, Promise<WarDataListResponse>>();

  constructor(options: WarDataListCacheOptions, now = () => Date.now()) {
    this.options = options;
    this.now = now;
  }

  get size(): number {
    return this.entries.size;
  }

  invalidate(predicate?: (params: unknown, key: string) => boolean): number {
    let removed = 0;
    for (const [key, entry] of [...this.entries]) {
      if (!predicate || predicate(entry.params, key)) {
        this.entries.delete(key);
        removed++;
      }
    }
    if (!predicate) this.inflight.clear();
    return removed;
  }

  private fetch(
    provider: WarDataListProvider,
    request: WarDataListRequest,
    key: string,
  ): Promise<WarDataListResponse> {
    const existing = this.inflight.get(key);
    if (existing) return existing;
    // The shared request owns its signal so one caller aborting never fails the others.
    const shared = { ...request, signal: new AbortController().signal };
    const promise = Promise.resolve(
      typeof provider === 'function'
        ? provider(shared)
        : provider.getData(shared),
    ).then(
      (response) => {
        this.inflight.delete(key);
        this.store(key, request, response);
        return response;
      },
      (error: unknown) => {
        this.inflight.delete(key);
        throw error;
      },
    );
    this.inflight.set(key, promise);
    return promise;
  }

  private store(
    key: string,
    request: WarDataListRequest,
    response: WarDataListResponse,
  ): void {
    this.entries.delete(key);
    this.entries.set(key, {
      response,
      storedAt: this.now(),
      params: normalize({
        start: request.start,
        count: request.count,
        sort: request.sort,
        filter: request.filter,
        cursor: request.cursor,
      }),
    });
    const max = this.options.maxEntries ?? 50;
    while (this.entries.size > Math.max(1, max))
      this.entries.delete(this.entries.keys().next().value as string);
  }

  async get(
    provider: WarDataListProvider,
    request: WarDataListRequest,
  ): Promise<WarDataListCacheResult> {
    const key = cacheKey(request);
    const entry = this.entries.get(key);
    const ttl = this.options.ttl ?? 0;
    if (entry) {
      const fresh = ttl <= 0 || this.now() - entry.storedAt < ttl;
      if (fresh) {
        this.entries.delete(key);
        this.entries.set(key, entry);
        this.hits++;
        return { response: entry.response, status: 'hit' };
      }
      if (this.options.staleWhileRevalidate) {
        this.hits++;
        return {
          response: entry.response,
          status: 'stale',
          revalidation: this.fetch(provider, request, key).catch(
            () => undefined,
          ),
        };
      }
      this.entries.delete(key);
    }
    this.misses++;
    return {
      response: await raceAbort(this.fetch(provider, request, key), request),
      status: 'miss',
    };
  }
}

const raceAbort = <T>(
  promise: Promise<T>,
  request: WarDataListRequest,
): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const abort = (): void =>
      reject(
        request.signal.reason instanceof Error
          ? request.signal.reason
          : new DOMException('Aborted', 'AbortError'),
      );
    if (request.signal.aborted) return abort();
    request.signal.addEventListener('abort', abort, { once: true });
    promise.then(resolve, reject).finally(() => {
      request.signal.removeEventListener('abort', abort);
    });
  });
