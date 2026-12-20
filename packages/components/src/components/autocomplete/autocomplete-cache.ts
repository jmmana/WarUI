import { LruCache, type ResultStore } from '@warlockcode/warui-core/listbox/result-cache';

/** Storage backend of the result cache (memory, sessionStorage or custom). */
export interface AutoCompleteCacheAdapter<V> {
  get(key: string): V | undefined;
  set(key: string, value: V): void;
  delete(key: string): void;
  clear(): void;
}

export interface AutoCompleteCacheOptions<V> {
  maxEntries?: number;
  ttlMs?: number;
  /** Instances with the same namespace share one cache. */
  namespace?: string;
  /** Replaces the in-memory LRU backend. */
  adapter?: AutoCompleteCacheAdapter<V>;
  onHit?: (key: string) => void;
  onSet?: (key: string) => void;
  onInvalidated?: (keys: readonly string[]) => void;
}

/** A result store that remembers its keys, so entries can be invalidated by predicate. */
export interface AutoCompleteCacheStore<V> extends ResultStore<V> {
  readonly keys: readonly string[];
  invalidate(match: string | ((key: string) => boolean)): number;
}

const shared = new Map<string, AutoCompleteCacheStore<unknown>>();

/** Clears every named shared cache (tests, logout). */
export function autoCompleteResetSharedCaches(): void {
  shared.clear();
}

/** An adapter over `sessionStorage`-like storage; values must be JSON-serializable. */
export function autoCompleteStorageAdapter<V>(
  storage: Pick<
    Storage,
    'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'
  >,
  prefix = 'war-autocomplete:',
): AutoCompleteCacheAdapter<V> {
  return {
    get(key) {
      const raw = storage.getItem(prefix + key);
      if (raw === null) return undefined;
      try {
        return JSON.parse(raw) as V;
      } catch {
        return undefined;
      }
    },
    set(key, value) {
      try {
        storage.setItem(prefix + key, JSON.stringify(value));
      } catch {
        /* quota exceeded: the cache is best effort */
      }
    },
    delete(key) {
      storage.removeItem(prefix + key);
    },
    clear() {
      for (let i = storage.length - 1; i >= 0; i--) {
        const k = storage.key(i);
        if (k?.startsWith(prefix)) storage.removeItem(k);
      }
    },
  };
}

/** Uses the given adapter, or an LRU cache with the size and ttl options. */
function createCacheBackend<V>(
  options: AutoCompleteCacheOptions<V>,
): AutoCompleteCacheAdapter<V> {
  return options.adapter ??
  new LruCache<V>({
    ...(options.maxEntries !== undefined
      ? { maxEntries: options.maxEntries }
      : {}),
    ...(options.ttlMs !== undefined ? { ttlMs: options.ttlMs } : {}),
  });
}

/** Builds the cache store of `AsyncSource`: LRU + TTL, optional shared namespace and backend. */
export function getAutoCompleteCacheStore<V>(
  options: AutoCompleteCacheOptions<V> = {},
): AutoCompleteCacheStore<V> {
  const named = options.namespace
    ? (shared.get(options.namespace) as AutoCompleteCacheStore<V> | undefined)
    : undefined;
  if (named) return named;
  const backend = createCacheBackend(options);
  const keys = new Set<string>();
  const store: AutoCompleteCacheStore<V> = {
    get keys() {
      return [...keys];
    },
    get(key) {
      const hit = backend.get(key);
      if (hit === undefined) keys.delete(key);
      else options.onHit?.(key);
      return hit;
    },
    set(key, value) {
      keys.add(key);
      backend.set(key, value);
      options.onSet?.(key);
    },
    delete(key) {
      keys.delete(key);
      backend.delete(key);
    },
    clear() {
      const gone = [...keys];
      keys.clear();
      backend.clear();
      if (gone.length > 0) options.onInvalidated?.(gone);
    },
    invalidate(match) {
      const gone = [...keys].filter((k) =>
        typeof match === 'string' ? k === match : match(k),
      );
      for (const k of gone) store.delete(k);
      if (gone.length > 0) options.onInvalidated?.(gone);
      return gone.length;
    },
  };
  if (options.namespace) shared.set(options.namespace, store);
  return store;
}
