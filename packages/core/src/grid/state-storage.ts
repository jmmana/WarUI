/** Promise-based storage contract. Synchronous storage is wrapped. */
export interface StateStorageAdapter {
  load(key: string): Promise<string | null>;
  save(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  list(): Promise<readonly string[]>;
}

export function createMemoryStorageAdapter(): StateStorageAdapter {
  const map = new Map<string, string>();
  return {
    load: (k) => Promise.resolve(map.get(k) ?? null),
    save: (k, v) => { map.set(k, v); return Promise.resolve(); },
    remove: (k) => { map.delete(k); return Promise.resolve(); },
    list: () => Promise.resolve([...map.keys()]),
  };
}

export interface LocalStorageAdapterOptions {
  /** Default key, for convenience. */
  readonly key: string;
  /** Keys are stored as `${namespace}:${key}` so grids on one page never collide. */
  readonly namespace: string;
  /** Defaults to globalThis.localStorage. */
  readonly storage?: Storage;
  readonly onWarning?: (message: string) => void;
  /** Observe the same key changing in another tab. Returns an unsubscribe on the adapter. */
  readonly crossTab?: boolean;
}

export interface LocalStorageAdapter extends StateStorageAdapter {
  /** Cross-tab sync: listener runs when another tab writes the key. */
  onExternalChange(listener: (key: string, value: string | null) => void): () => void;
}

/** When storage is inaccessible (private mode, denied), falls back to memory and reports one warning. */
export function createLocalStorageAdapter(options: LocalStorageAdapterOptions): LocalStorageAdapter {
  let storage: Storage | undefined;
  try {
    storage = options.storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
  } catch {
    storage = undefined;
  }
  const memory = createMemoryStorageAdapter();
  let warned = false;
  const warn = (why: string) => {
    if (warned) return;
    warned = true;
    options.onWarning?.(`state storage unavailable (${why}); using memory`);
  };
  const full = (k: string) => `${options.namespace}:${k}`;
  const prefix = `${options.namespace}:`;
  const guard = async <T>(use: (s: Storage) => T, fallback: () => Promise<T>): Promise<T> => {
    if (!storage) { warn('no storage'); return fallback(); }
    try {
      return use(storage);
    } catch (e) {
      warn(e instanceof Error ? e.message : 'error');
      return fallback();
    }
  };
  return {
    load: (k) => guard((s) => s.getItem(full(k)), () => memory.load(k)),
    async save(k, v) {
      await guard((s) => { s.setItem(full(k), v); }, () => memory.save(k, v));
    },
    async remove(k) {
      await guard((s) => { s.removeItem(full(k)); }, () => memory.remove(k));
    },
    list: () => guard((s) => Array.from({ length: s.length }, (_, i) => s.key(i)).filter((k): k is string => k !== null && k.startsWith(prefix)).map((k) => k.slice(prefix.length)), () => memory.list()),
    onExternalChange(listener) {
      if (!options.crossTab || typeof addEventListener === 'undefined') return () => {};
      const handler = (e: Event) => {
        const ev = e as StorageEvent;
        if (ev.key?.startsWith(prefix)) listener(ev.key.slice(prefix.length), ev.newValue);
      };
      addEventListener('storage', handler);
      return () => removeEventListener('storage', handler);
    },
  };
}

export interface AutoSaveOptions {
  readonly adapter: StateStorageAdapter;
  readonly key: string;
  readonly debounceMs?: number;
  readonly maxWaitMs?: number;
  /** Canonical serialized state at call time. */
  readonly getSerialized: () => string;
  readonly onAutoSave?: (value: string) => void;
  readonly onAutoSaveError?: (error: unknown) => void;
}

export interface AutoSave {
  /** Call after every state change. */
  notify(): void;
  /** Saves now (waits for an in-flight save first). Skips when the state equals the last saved one. */
  flush(): Promise<void>;
  dispose(): void;
}

/** At most one save in flight; states queued during a save collapse to the latest; unchanged states are skipped. */
export function createAutoSave(options: AutoSaveOptions): AutoSave {
  const debounce = options.debounceMs ?? 500;
  const maxWait = options.maxWaitMs ?? 5_000;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let firstPending: number | undefined;
  let inFlight: Promise<void> | undefined;
  let dirtyAgain = false;
  let lastSaved: string | undefined;

  const run = async (): Promise<void> => {
    clearTimeout(timer);
    timer = undefined;
    firstPending = undefined;
    if (inFlight) { dirtyAgain = true; return inFlight; }
    const value = options.getSerialized();
    if (value === lastSaved) return;
    inFlight = (async () => {
      try {
        await options.adapter.save(options.key, value);
        lastSaved = value;
        options.onAutoSave?.(value);
      } catch (error) {
        options.onAutoSaveError?.(error);
      } finally {
        inFlight = undefined;
        if (dirtyAgain) { dirtyAgain = false; await run(); }
      }
    })();
    return inFlight;
  };

  return {
    notify() {
      const now = Date.now();
      firstPending ??= now;
      clearTimeout(timer);
      const wait = Math.max(0, Math.min(debounce, firstPending + maxWait - now));
      timer = setTimeout(() => { void run(); }, wait);
    },
    flush: run,
    dispose() { clearTimeout(timer); timer = undefined; },
  };
}
