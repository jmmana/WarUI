/**
 * Pluggable storage adapters and autosave (DOCK-A01-F13, issue #288).
 *
 * Framework-free and DOM-free. Nothing is persisted, read or sent unless a
 * `storage` adapter is passed: with no adapter every method is a no-op and no
 * storage or network API is touched.
 *
 * Contract:
 * - adapter methods may be synchronous or return promises;
 * - values are serialized JSON strings; `read` returns null/undefined when
 *   nothing is stored;
 * - overlapping writes are serialized: at most one write is in flight and
 *   only the newest pending snapshot is written next (last write wins);
 * - failures never throw into the caller or touch the live layout: they are
 *   reported through the `storageError` event;
 * - a stored layout must pass the version check (see versioning.ts) and be a
 *   valid layout; otherwise it is discarded and the default is used.
 */
import { normalizeLayout, type DockLayout, type DockModel } from './layout.js';
import { getVersionInfo, stampVersion, type AppVersion } from './versioning.js';

export type MaybePromise<T> = T | Promise<T>;

export interface StorageAdapter {
  read(key: string): MaybePromise<string | null | undefined>;
  write(key: string, value: string): MaybePromise<void>;
  remove(key: string): MaybePromise<void>;
}

/** The subset of Web Storage used by createWebStorageAdapter. */
export interface WebStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type StorageErrorCode =
  | 'read-failed'
  | 'write-failed'
  | 'invalid-data'
  | 'incompatible-version'
  | 'read-timeout';

export interface StorageErrorEvent {
  code: StorageErrorCode;
  operation: 'read' | 'write';
  key: string;
  message: string;
  error?: unknown;
}

export interface LayoutStorageOptions {
  /** Without an adapter nothing is persisted. */
  storage?: StorageAdapter | undefined;
  /** Default: 'warui-dock-layout'. */
  storageKey?: string | undefined;
  /** Save on every layoutChange of an attached model. Default: false. */
  autosave?: boolean | undefined;
  /** Restore the stored layout in loadInitial(). Default: false. */
  autoload?: boolean | undefined;
  /** Written to snapshots and checked on load. */
  appVersion?: AppVersion | undefined;
  /** Autoload read timeout in ms. Default: 3000. Infinity disables it. */
  autoloadTimeoutMs?: number | undefined;
  /** What to do with a layout that arrives after the timeout. Default: 'apply'. */
  lateLoad?: 'apply' | 'discard' | undefined;
}

export interface LayoutStorage {
  /** Writes a version-stamped snapshot. Resolves when written or superseded. */
  saveToStorage(layout: DockLayout): Promise<void>;
  /** Reads and checks the stored layout; undefined when none is usable. */
  loadFromStorage(): Promise<DockLayout | undefined>;
  /**
   * Resolves to the stored layout, or `defaultLayout` when autoload is off,
   * nothing usable is stored or the read timed out. After a timeout, a stored
   * layout that arrives later is passed to `onLateLoad` (lateLoad: 'apply').
   */
  loadInitial(
    defaultLayout: DockLayout,
    onLateLoad?: (layout: DockLayout) => void,
  ): Promise<DockLayout>;
  /** Connects layoutChange to autosave (when enabled). Returns a disconnect. */
  attach(model: Pick<DockModel, 'on'>): () => void;
  on(
    type: 'storageError',
    listener: (event: StorageErrorEvent) => void,
  ): () => void;
}

const DEFAULT_KEY = 'warui-dock-layout';
const DEFAULT_TIMEOUT_MS = 3000;
const TIMED_OUT = Symbol('timed-out');

function describe(error: unknown): string {
  try {
    return error instanceof Error ? error.message : String(error);
  } catch {
    return 'unknown error';
  }
}

/** Reference adapter: values live in memory only. */
export function createMemoryStorageAdapter(): StorageAdapter {
  const values = new Map<string, string>();
  return {
    read: (key) => values.get(key) ?? null,
    write: (key, value) => {
      values.set(key, value);
    },
    remove: (key) => {
      values.delete(key);
    },
  };
}

/** Reference adapter over localStorage/sessionStorage (passed in explicitly). */
export function createWebStorageAdapter(storage: WebStorageLike): StorageAdapter {
  return {
    read: (key) => storage.getItem(key),
    write: (key, value) => storage.setItem(key, value),
    remove: (key) => storage.removeItem(key),
  };
}

export function createLayoutStorage(
  options: LayoutStorageOptions = {},
): LayoutStorage {
  const adapter = options.storage;
  const key = options.storageKey ?? DEFAULT_KEY;
  const autosave = options.autosave ?? false;
  const autoload = options.autoload ?? false;
  const lateLoad = options.lateLoad ?? 'apply';
  const listeners = new Set<(event: StorageErrorEvent) => void>();

  const fail = (
    code: StorageErrorCode,
    operation: 'read' | 'write',
    message: string,
    error?: unknown,
  ): void => {
    const event: StorageErrorEvent = { code, operation, key, message, error };
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch {
        /* a listener must not break persistence */
      }
    }
  };

  let pending: { value: string; waiters: Array<() => void> } | undefined;
  let draining = false;

  const drain = async (): Promise<void> => {
    draining = true;
    while (pending && adapter) {
      const job = pending;
      pending = undefined;
      try {
        await adapter.write(key, job.value);
      } catch (error) {
        fail('write-failed', 'write', `Writing "${key}" failed: ${describe(error)}`, error);
      }
      for (const waiter of job.waiters) waiter();
    }
    draining = false;
  };

  const saveToStorage = (layout: DockLayout): Promise<void> => {
    if (!adapter) return Promise.resolve();
    let value: string;
    try {
      value = JSON.stringify(stampVersion(layout, { appVersion: options.appVersion }));
    } catch (error) {
      fail('write-failed', 'write', `Serializing the layout failed: ${describe(error)}`, error);
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      if (pending) {
        pending.value = value;
        pending.waiters.push(resolve);
      } else {
        pending = { value, waiters: [resolve] };
      }
      if (!draining) void drain();
    });
  };

  const loadFromStorage = async (): Promise<DockLayout | undefined> => {
    if (!adapter) return undefined;
    let raw: string | null | undefined;
    try {
      raw = await adapter.read(key);
    } catch (error) {
      fail('read-failed', 'read', `Reading "${key}" failed: ${describe(error)}`, error);
      return undefined;
    }
    if (raw === null || raw === undefined) return undefined;
    try {
      if (typeof raw !== 'string') throw new TypeError('The stored value is not a string.');
      const parsed: unknown = JSON.parse(raw);
      const info = getVersionInfo(parsed, { appVersion: options.appVersion });
      if (info.status !== 'compatible') {
        fail(
          'incompatible-version',
          'read',
          `The stored layout is ${info.status}: ${info.reason ?? 'version mismatch'}`,
        );
        return undefined;
      }
      return normalizeLayout(parsed as DockLayout).layout;
    } catch (error) {
      fail('invalid-data', 'read', `The stored layout is unusable: ${describe(error)}`, error);
      return undefined;
    }
  };

  const loadInitial: LayoutStorage['loadInitial'] = async (
    defaultLayout,
    onLateLoad,
  ) => {
    if (!adapter || !autoload) return defaultLayout;
    const read = loadFromStorage();
    const wait = options.autoloadTimeoutMs ?? DEFAULT_TIMEOUT_MS;
    if (!Number.isFinite(wait)) return (await read) ?? defaultLayout;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<typeof TIMED_OUT>((resolve) => {
      timer = setTimeout(() => resolve(TIMED_OUT), wait);
    });
    const result = await Promise.race([read, timeout]);
    clearTimeout(timer);
    if (result === TIMED_OUT) {
      fail(
        'read-timeout',
        'read',
        `Reading "${key}" took longer than ${wait} ms; using the default layout.`,
      );
      void read.then((late) => {
        if (late && lateLoad === 'apply') onLateLoad?.(late);
      });
      return defaultLayout;
    }
    return result ?? defaultLayout;
  };

  return {
    saveToStorage,
    loadFromStorage,
    loadInitial,
    attach(model) {
      if (!adapter || !autosave) return () => undefined;
      return model.on('layoutChange', (event) => {
        void saveToStorage(event.layout);
      });
    },
    on(_type, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}