import {
  CURRENT_STATE_VERSION,
  PersistedStateError,
  hashPersistedState,
  importPersistedState,
  type ImportStateOptions,
  type PersistedState,
} from './persisted-state.js';
import { isDangerousGridKey } from './safe-import.js';

export type GridPersistenceReason =
  | 'disabled'
  | 'quota-exceeded'
  | 'storage-unavailable'
  | 'expired'
  | 'empty'
  | 'corrupt'
  | 'version-mismatch'
  | 'serialize-failed';

export interface GridPersistenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  /** Needed to purge a whole namespace. Without it only this grid's own key is removed. */
  keys?(): readonly string[];
}

export type GridPersistenceStorageChoice =
  'memory' | 'session' | 'local' | GridPersistenceStorage;

export interface GridPersistenceInclude {
  /** Default true. */
  readonly columns?: boolean;
  /** Default true. */
  readonly sort?: boolean;
  /** Field and operator of each filter, without values. Default true. */
  readonly filterStructure?: boolean;
  /** Default false. Also needs excludeFilterValues to be false. */
  readonly filterValues?: boolean;
  /** Selected row ids. Default false. */
  readonly selection?: boolean;
}

export interface GridPersistenceOptions {
  readonly namespace: string;
  readonly gridId?: string;
  /** Off by default: nothing is read or written until enabled. */
  readonly enabled?: boolean;
  readonly storage?: GridPersistenceStorageChoice;
  readonly include?: GridPersistenceInclude;
  /** Defaults to true unless include.filterValues is true. When true, values are never written. */
  readonly excludeFilterValues?: boolean;
  /** Time to live in ms. Omit for no expiry. */
  readonly ttlMs?: number;
  /**
   * Encryption or encoding hook applied to the whole stored text. Keep real
   * encryption keys out of the same storage as the data.
   */
  readonly serialize?: (text: string) => string;
  readonly deserialize?: (text: string) => string;
  readonly now?: () => number;
  readonly stateMigrations?: ImportStateOptions['stateMigrations'];
  readonly currentVersion?: number;
}

export type GridPersistenceSaveResult =
  | {
      readonly ok: true;
      readonly key: string;
      readonly expiresAt: number | null;
    }
  | {
      readonly ok: false;
      readonly reason: GridPersistenceReason;
      readonly message: string;
    };

export type GridPersistenceLoadResult =
  | {
      readonly ok: true;
      readonly state: PersistedState;
      readonly savedAt: number;
      readonly expiresAt: number | null;
      readonly warnings: readonly string[];
    }
  | {
      readonly ok: false;
      readonly reason: GridPersistenceReason;
      readonly message: string;
    };

export interface GridPersistenceClearResult {
  readonly ok: boolean;
  readonly removed: readonly string[];
  readonly reason?: GridPersistenceReason;
  /** Text for a polite live region. */
  readonly message: string;
}

export interface GridPersistence {
  readonly key: string;
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  save(
    state: Omit<PersistedState, 'version'> & { readonly version?: number },
  ): GridPersistenceSaveResult;
  load(): GridPersistenceLoadResult;
  /** Removes every key under the namespace. */
  clear(): GridPersistenceClearResult;
}

const ENVELOPE_VERSION = 1;
const memoryStore = new Map<string, string>();

/** Process-wide in-memory storage used by `storage: 'memory'`. */
export const gridMemoryStorage: GridPersistenceStorage = {
  getItem: (key) => memoryStore.get(key) ?? null,
  setItem: (key, value) => void memoryStore.set(key, value),
  removeItem: (key) => void memoryStore.delete(key),
  keys: () => [...memoryStore.keys()],
};

function webStorage(kind: 'session' | 'local'): GridPersistenceStorage | null {
  try {
    const store =
      kind === 'session' ? globalThis.sessionStorage : globalThis.localStorage;
    if (!store) return null;
    return {
      getItem: (k) => store.getItem(k),
      setItem: (k, v) => store.setItem(k, v),
      removeItem: (k) => store.removeItem(k),
      keys: () => {
        const out: string[] = [];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k !== null) out.push(k);
        }
        return out;
      },
    };
  } catch {
    return null; // private mode or blocked: accessing the property throws
  }
}

function resolveStorage(
  choice: GridPersistenceStorageChoice,
): GridPersistenceStorage | null {
  if (choice === 'memory') return gridMemoryStorage;
  if (choice === 'session' || choice === 'local') return webStorage(choice);
  return choice;
}

const isQuota = (error: unknown): boolean => {
  const e = error as { name?: unknown; code?: unknown } | null;
  return (
    !!e &&
    (e.name === 'QuotaExceededError' ||
      e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      e.code === 22 ||
      e.code === 1014)
  );
};

const prefixFor = (namespace: string): string => {
  // ':' separates namespace and grid id, so one namespace can never be a prefix of another.
  if (typeof namespace !== 'string' || !namespace || namespace.includes(':'))
    throw new RangeError(
      'persistence.namespace must be a non-empty string without ":"',
    );
  return `${namespace}:`;
};

/**
 * Removes every key that starts with `namespace:` and no other key.
 * Never throws; storage errors are reported in the result.
 */
export function clearPersistedState(
  namespace: string,
  storage: GridPersistenceStorageChoice = 'local',
): GridPersistenceClearResult {
  const prefix = prefixFor(namespace);
  const store = resolveStorage(storage);
  if (!store)
    return {
      ok: false,
      removed: [],
      reason: 'storage-unavailable',
      message: 'Storage is not available; nothing was removed.',
    };
  const removed: string[] = [];
  try {
    for (const key of store.keys?.() ?? []) {
      if (key.startsWith(prefix)) {
        store.removeItem(key);
        removed.push(key);
      }
    }
  } catch {
    return {
      ok: false,
      removed,
      reason: 'storage-unavailable',
      message: 'Storage failed while purging; some saved state may remain.',
    };
  }
  return {
    ok: true,
    removed,
    message: `Saved grid state purged: ${removed.length} item(s) removed.`,
  };
}

function stripFilter(
  filter: Readonly<Record<string, unknown>>,
  keepValues: boolean,
): Record<string, unknown> {
  const out: Record<string, unknown> = Object.create(null) as Record<
    string,
    unknown
  >;
  for (const [field, spec] of Object.entries(filter)) {
    if (isDangerousGridKey(field)) continue;
    if (keepValues) {
      out[field] = spec;
      continue;
    }
    const operator =
      spec && typeof spec === 'object'
        ? (spec as { operator?: unknown }).operator
        : undefined;
    out[field] = typeof operator === 'string' ? { operator } : {};
  }
  return out;
}

/** Applies the privacy policy: returns only what the options allow to be stored. */
export function selectPersistableState(
  state: Omit<PersistedState, 'version'> & { readonly version?: number },
  options: Pick<GridPersistenceOptions, 'include' | 'excludeFilterValues'> = {},
): Omit<PersistedState, 'version'> {
  const inc = options.include ?? {};
  const keepValues =
    inc.filterValues === true &&
    (options.excludeFilterValues ?? !inc.filterValues) === false;
  const keepStructure = inc.filterStructure !== false || keepValues;
  const out: Record<string, unknown> = {};
  if (inc.columns !== false && state.columns) out.columns = state.columns;
  const query: Record<string, unknown> = {};
  if (inc.sort !== false && state.query?.sort) query.sort = state.query.sort;
  if (keepStructure && state.query?.filter)
    query.filter = stripFilter(state.query.filter, keepValues);
  if (Object.keys(query).length) out.query = query;
  if (inc.selection === true && state.selection)
    out.selection = state.selection;
  return out;
}

function hasDangerousKey(root: unknown): boolean {
  const stack: unknown[] = [root];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== 'object') continue;
    if (Array.isArray(node)) {
      // A loop, not spread: a huge stored array must not overflow the call stack.
      for (const item of node as unknown[]) stack.push(item);
      continue;
    }
    for (const key of Object.keys(node)) {
      if (isDangerousGridKey(key)) return true;
      stack.push((node as Record<string, unknown>)[key]);
    }
  }
  return false;
}

const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export function createGridPersistence(
  options: GridPersistenceOptions,
): GridPersistence {
  let enabled = options.enabled === true;
  const now = options.now ?? (() => Date.now());
  const key = `${prefixFor(options.namespace)}${options.gridId ?? 'default'}`;
  const fail = (reason: GridPersistenceReason, message: string) =>
    ({ ok: false, reason, message }) as const;

  const store = (): GridPersistenceStorage | null =>
    resolveStorage(options.storage ?? 'memory');
  const discard = (s: GridPersistenceStorage) => {
    try {
      s.removeItem(key);
    } catch {
      /* nothing more can be done */
    }
  };

  return {
    key,
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
    },
    save(state) {
      if (!enabled) return fail('disabled', 'Persistence is disabled.');
      const s = store();
      if (!s) return fail('storage-unavailable', 'Storage is not available.');
      const version = options.currentVersion ?? CURRENT_STATE_VERSION;
      const payload: PersistedState = {
        ...selectPersistableState(state, options),
        version,
      };
      const savedAt = now();
      const expiresAt =
        options.ttlMs !== undefined && options.ttlMs >= 0
          ? savedAt + options.ttlMs
          : null;
      let text: string;
      try {
        text = JSON.stringify({
          v: ENVELOPE_VERSION,
          savedAt,
          expiresAt,
          hash: hashPersistedState(payload),
          state: payload,
        });
        if (options.serialize) text = options.serialize(text);
      } catch {
        return fail('serialize-failed', 'The state could not be serialized.');
      }
      try {
        s.setItem(key, text);
      } catch (error) {
        return isQuota(error)
          ? fail('quota-exceeded', 'Storage is full; the state was not saved.')
          : fail('storage-unavailable', 'Storage rejected the write.');
      }
      return { ok: true, key, expiresAt };
    },
    load() {
      if (!enabled) return fail('disabled', 'Persistence is disabled.');
      const s = store();
      if (!s) return fail('storage-unavailable', 'Storage is not available.');
      let text: string | null;
      try {
        text = s.getItem(key);
      } catch {
        return fail('storage-unavailable', 'Storage could not be read.');
      }
      if (text === null) return fail('empty', 'Nothing saved.');
      const corrupt = () => {
        discard(s);
        return fail('corrupt', 'Saved state was invalid and was discarded.');
      };
      let parsed: unknown;
      try {
        parsed = JSON.parse(
          options.deserialize ? options.deserialize(text) : text,
        );
      } catch {
        return corrupt();
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
        return corrupt();
      if (hasDangerousKey(parsed)) return corrupt();
      const env = parsed as Record<string, unknown>;
      const allowed = new Set(['v', 'savedAt', 'expiresAt', 'hash', 'state']);
      if (Object.keys(env).some((k) => !allowed.has(k))) return corrupt();
      if (
        !isNum(env.savedAt) ||
        !(env.expiresAt === null || isNum(env.expiresAt)) ||
        typeof env.hash !== 'string' ||
        !env.state ||
        typeof env.state !== 'object' ||
        Array.isArray(env.state)
      )
        return corrupt();
      if (env.v !== ENVELOPE_VERSION) {
        discard(s);
        return fail('version-mismatch', 'Saved state format is not supported.');
      }
      if (env.expiresAt !== null && env.expiresAt <= now()) {
        discard(s);
        return fail('expired', 'Saved state expired and was deleted.');
      }
      const stateVersion = (env.state as { version?: unknown }).version;
      if (typeof stateVersion !== 'number') return corrupt();
      // Tamper check runs on the stored shape, before any migration.
      if (hashPersistedState(env.state as PersistedState) !== env.hash)
        return corrupt();
      try {
        const imported = importPersistedState(env.state as PersistedState, {
          include: ['columns', 'query', 'selection'],
          ...(options.currentVersion !== undefined && {
            currentVersion: options.currentVersion,
          }),
          ...(options.stateMigrations && {
            stateMigrations: options.stateMigrations,
          }),
        });
        return {
          ok: true,
          state: imported.state,
          savedAt: env.savedAt,
          expiresAt: env.expiresAt,
          warnings: imported.warnings,
        };
      } catch (error) {
        if (error instanceof PersistedStateError) {
          discard(s);
          return fail(
            'version-mismatch',
            'Saved state version is not supported and was discarded.',
          );
        }
        return corrupt();
      }
    },
    clear() {
      const result = clearPersistedState(
        options.namespace,
        options.storage ?? 'memory',
      );
      // A custom storage without keys(): at least remove this grid's key.
      if (result.ok && !result.removed.includes(key)) {
        const s = store();
        if (s) discard(s);
      }
      return result;
    },
  };
}
