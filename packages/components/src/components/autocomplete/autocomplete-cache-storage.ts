/** Storage for the shared caches. */
import { shared } from './autocomplete-cache.js';
import type { AutoCompleteCacheAdapter } from './autocomplete-cache.js';

/** Clears every named shared cache (tests, logout). */
export function applyResetSharedCaches(): void {
  shared.clear();
}

/** An adapter over `sessionStorage`-like storage; values must be JSON-serializable. */
export function createStorageAdapter<V>(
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
