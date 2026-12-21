import { type LayoutDocument, stringifyLayout } from './layout-document-serialize.js';
import { type LayoutDiff, diffLayouts } from './layout-document-diff.js';

/** Deterministic storage key (F10). Separator ':'; segments escape ':' and '%' as percent codes. */
export function resolveStorageKey(namespace: string, scope: readonly (string | number)[] = []): string {
  const esc = (s: string | number) => String(s).replace(/%/g, '%25').replace(/:/g, '%3A');
  return [namespace, ...scope].map(esc).join(':');
}


export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}


export function createMemoryStorage(): StorageLike & { size(): number } {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    size: () => map.size,
  };
}


export interface PersistenceAdapter {
  load(key: string): Promise<string | null> | string | null;
  save(key: string, value: string): Promise<void> | void;
  remove(key: string): Promise<void> | void;
}


/** Wraps localStorage, sessionStorage or any StorageLike (F07, F08, F23). */
export function storageAdapter(storage: StorageLike): PersistenceAdapter {
  return {
    load: (k) => storage.getItem(k),
    save: (k, v) => storage.setItem(k, v),
    remove: (k) => storage.removeItem(k),
  };
}


export interface Persistence {
  /** Schedules a save (debounce mode) or only records it (manual). */
  request(doc: LayoutDocument): void;
  flush(): Promise<void>;
  load(): Promise<LayoutDocument | undefined>;
  setKey(key: string): Promise<void>;
  pending(): boolean;
  writes(): number;
}


export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}


export const realTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};


/**
 * Save timing (F09, F10). `debounce` performs one write per quiet period,
 * `manual` never writes by itself. `flush()` writes the pending document now.
 * `setKey()` flushes pending state to the old key before switching.
 */
export function createPersistence(options: {
  adapter: PersistenceAdapter;
  key: string;
  mode?: 'debounce' | 'manual';
  delay?: number;
  timers?: Timers;
  onSaved?: (doc: LayoutDocument) => void;
}): Persistence {
  const timers = options.timers ?? realTimers;
  let key = options.key;
  let handle: unknown;
  let queued: LayoutDocument | undefined;
  let count = 0;
  const write = async () => {
    if (handle !== undefined) timers.clear(handle);
    handle = undefined;
    if (!queued) return;
    const doc = queued;
    queued = undefined;
    await options.adapter.save(key, stringifyLayout(doc));
    count++;
    options.onSaved?.(doc);
  };
  return {
    request(doc) {
      queued = doc;
      if ((options.mode ?? 'debounce') === 'manual') return;
      if (handle !== undefined) timers.clear(handle);
      handle = timers.set(() => void write(), options.delay ?? 300);
    },
    flush: write,
    async load() {
      const raw = await options.adapter.load(key);
      if (raw === null) return undefined;
      try {
        return JSON.parse(raw) as LayoutDocument;
      } catch {
        return undefined;
      }
    },
    async setKey(next) {
      await write();
      key = next;
    },
    pending: () => queued !== undefined,
    writes: () => count,
  };
}


export interface RemoteRecord {
  revision: number;
  value: string;
}


export interface RemoteBackend {
  get(key: string): Promise<RemoteRecord | undefined>;
  /** Rejects with { conflict: true } when expectedRevision is stale, or { retryable: true } for transient errors. */
  put(key: string, value: string, expectedRevision: number): Promise<RemoteRecord>;
}


export type LayoutConflictStrategy = 'local' | 'remote' | 'prompt';


export interface RemoteSaveResult {
  status: 'saved' | 'conflict' | 'failed';
  revision?: number;
  attempts: number;
  conflict?: { local: LayoutDocument; remote: LayoutDocument; diff: LayoutDiff };
}


/**
 * Remote save with revision check (F21, F22). Retries only retryable errors
 * with exponential backoff and jitter (the delays are returned, `sleep` is
 * injected). A conflict is resolved by `strategy`: 'local' overwrites with the
 * remote revision, 'remote' keeps the remote copy, 'prompt' reports both
 * documents and the diff without discarding either.
 */
export async function saveRemote(
  backend: RemoteBackend,
  key: string,
  local: LayoutDocument,
  knownRevision: number,
  options: { strategy?: LayoutConflictStrategy; maxRetries?: number; baseDelay?: number; random?: () => number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<RemoteSaveResult> {
  const max = options.maxRetries ?? 3;
  const sleep = options.sleep ?? (async () => {});
  const random = options.random ?? Math.random;
  let attempts = 0;
  let revision = knownRevision;
  for (;;) {
    attempts++;
    try {
      const saved = await backend.put(key, stringifyLayout(local), revision);
      return { status: 'saved', revision: saved.revision, attempts };
    } catch (error) {
      const e = error as { conflict?: boolean; retryable?: boolean };
      if (e.conflict) {
        const remote = await backend.get(key);
        const remoteDoc = JSON.parse(remote?.value ?? '{"version":1,"panels":[]}') as LayoutDocument;
        const strategy = options.strategy ?? 'prompt';
        if (strategy === 'local') {
          revision = remote?.revision ?? revision;
          continue;
        }
        if (strategy === 'remote') return { status: 'saved', revision: remote?.revision, attempts };
        return { status: 'conflict', attempts, conflict: { local, remote: remoteDoc, diff: diffLayouts(local.panels, remoteDoc.panels) } };
      }
      if (!e.retryable || attempts > max) return { status: 'failed', attempts };
      await sleep((options.baseDelay ?? 100) * 2 ** (attempts - 1) * (0.5 + random() / 2));
    }
  }
}
