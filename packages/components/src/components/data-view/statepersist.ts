/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-redundant-type-constituents */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { applyKeptColumns, getKeptColumns, handleKeptColumnsClear, syncStateColumns } from './statecolumns.js';
import {
  createBusyMark,
  createChangeWatch,
  createTimedLoad,
  createUnchangedState,
  handleFlushOnLeave,
  handleSaveInOrder,
  restoreOutcomes,
} from './statestore.js';
import {
  createCompatibleState,
  createMigratedState,
  handlePersistError,
  type WarDataViewStateEnvelope,
} from './statemigrate.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';

export interface WarDataViewStateStoreAdapter {
  load(key: string): unknown | Promise<unknown>;
  save(key: string, state: unknown): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface WarDataViewPersistence {
  storage?: 'local' | 'session' | 'url' | WarDataViewStateStoreAdapter;
  key?: string;
  debounceMs?: number;
  include?: WarDataViewStateSlice[];
  version?: number;
  migrate?: (old: unknown, fromVersion: number) => WarDataViewState;
  onIncompatible?: 'reset' | 'keep-compatible';
  loadingBehavior?: 'block' | 'defaults-then-apply';
  /**
   * Also keeps the order, width and visibility of the columns by itself. New and
   * off unless set, also when `include` lists `layout`. Only what differs from
   * the app's first `rowColumns` is stored; columns equal to those get it back,
   * columns that really differ win. A stored value never shows a column the app
   * hides, unless `validation.allowedColumns` lists it.
   */
  columns?: boolean;
  /** Gives up on an adapter `load` after this long, with `war-persist-error`. */
  loadTimeoutMs?: number;
  /** A late adapter load also replaces what the user has changed meanwhile. */
  overwriteOnLoad?: boolean;
}

type Host = any;

const memory = new Map<string, string>();
let isWarned = false;

/** The browser storage, or memory for this page where it is switched off. */
function getStore(kind: 'local' | 'session'): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  try {
    const store = kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
    store.getItem('war-data-view-probe');
    return store;
  } catch {
    if (!isWarned) console.warn('war-data-view: storage is unavailable; the view is kept in memory only');
    isWarned = true;
    return {
      getItem: (key) => memory.get(kind + key) ?? null,
      setItem: (key, value) => void memory.set(kind + key, value),
      removeItem: (key) => void memory.delete(kind + key),
    };
  }
}

/** Adapter over Web Storage; storage failures reject so callers can emit persist errors. */
function getStorageAdapter(
  kind: 'local' | 'session',
): WarDataViewStateStoreAdapter {
  const store = () => getStore(kind);
  return {
    load: (key) => {
      const raw = store().getItem(key);
      return raw === null ? null : JSON.parse(raw);
    },
    save: (key, state) => store().setItem(key, JSON.stringify(state)),
    remove: (key) => store().removeItem(key),
  };
}

export const webStorageAdapter = getStorageAdapter;

function adapterOf(host: Host): WarDataViewStateStoreAdapter | undefined {
  const storage = host.stateOptions?.persistence?.storage ?? 'local';
  if (storage === 'url') return undefined;
  if (typeof storage === 'object') return storage;
  return webStorageAdapter(storage);
}

const keyOf = (host: Host): string =>
  `war-data-view-state:${host.stateOptions?.persistence?.key ?? host.persistKey ?? 'default'}`;

const timers = new WeakMap<object, ReturnType<typeof setTimeout>>();
const restored = new WeakSet<object>();
const loading = new WeakSet<object>();

/** Brings an envelope to the current version and applies it, leaving `changed` slices as they are. */
function applyEnvelope(
  host: Host,
  raw: WarDataViewStateEnvelope | null,
  changed: WarDataViewStateSlice[] = [],
): boolean | Promise<boolean> {
  const config: WarDataViewPersistence = host.stateOptions.persistence;
  if (!raw || typeof raw !== 'object') return false;
  if (raw.key !== undefined && raw.key !== keyOf(host)) {
    handlePersistError(host, 'load', new Error(`the stored state belongs to "${raw.key}"`));
    return false;
  }
  const current = config.version ?? 1;
  let state = raw.state;
  if ((raw.version ?? 1) !== current) {
    const migrated = createMigratedState(host, config, raw, current);
    if (migrated) state = migrated;
    else if ((config.onIncompatible ?? 'reset') === 'reset')
      return Promise.resolve(adapterOf(host)!.remove(keyOf(host))).then(() => false);
    else state = createCompatibleState(raw.state);
  }
  const { columns, columnOrder, ...layout } = (state?.layout ?? {}) as NonNullable<
    WarDataViewState['layout']
  > & { columnOrder?: string[] };
  if (!changed.includes('layout')) applyKeptColumns(host, { columns, columnOrder });
  const rest = createUnchangedState(state?.layout ? { ...state, layout } : state, changed);
  dataViewFeatures.applyState?.(host, rest, { include: config.include });
  // The old envelope is replaced once the view has drawn, even if nothing else changes.
  if ((raw.version ?? 1) !== current)
    timers.set(host, setTimeout(() => void persistNow(host), config.debounceMs ?? 250));
  return true;
}

/** A value that is not JSON is removed, so it fails once. */
function handleLoadError(host: Host, error: unknown): false {
  if (error instanceof SyntaxError)
    void Promise.resolve(adapterOf(host)!.remove(keyOf(host))).catch(() => {});
  handlePersistError(host, 'load', error);
  return false;
}

/** Loads, migrates and applies the persisted state once. */
export async function handlePersistedRestore(host: Host): Promise<boolean> {
  const config = host.stateOptions?.persistence;
  const adapter = adapterOf(host);
  if (!config || !adapter) return false;
  const release = config.loadingBehavior === 'block' ? createBusyMark(host) : undefined;
  const getChanged = createChangeWatch(host);
  loading.add(host);
  try {
    const raw = await createTimedLoad(() => adapter.load(keyOf(host)), config.loadTimeoutMs);
    release?.();
    const changed = config.overwriteOnLoad ? [] : getChanged();
    const applied = await applyEnvelope(host, raw as WarDataViewStateEnvelope | null, changed);
    // What the user did while the store was slow is saved over what it had.
    loading.delete(host);
    if (changed.length) syncPersist(host, changed);
    return applied;
  } catch (error) {
    return handleLoadError(host, error);
  } finally {
    loading.delete(host);
    release?.();
  }
}

/**
 * Web storage answers at once, so its view is applied before the next draw.
 * Another adapter is read after the first one, by `syncPersist`.
 */
export function applySavedState(host: Host): void {
  applyStoredView(host);
  syncStateColumns(host);
}

/** The first restore from web storage, which answers at once. */
function applyStoredView(host: Host): void {
  const storage = host.stateOptions?.persistence?.storage ?? 'local';
  if (!host.stateOptions?.persistence || typeof storage !== 'string') return;
  if (storage === 'url' || restored.has(host)) return;
  restored.add(host);
  try {
    restoreOutcomes.set(host, applyEnvelope(host, adapterOf(host)!.load(keyOf(host)) as WarDataViewStateEnvelope | null));
  } catch (error) {
    handleLoadError(host, error);
  }
}

/** Writes the view to the store now; false when there is none or the write fails. */
export function handlePersistNow(host: Host): Promise<boolean> {
  return handleSaveInOrder(host, () => handleStoreWrite(host));
}

async function handleStoreWrite(host: Host): Promise<boolean> {
  const config = host.stateOptions?.persistence;
  const adapter = adapterOf(host);
  if (!config || !adapter) return false;
  const envelope: WarDataViewStateEnvelope = {
    version: config.version ?? 1,
    key: keyOf(host),
    state: dataViewFeatures.getState!(host, {
      include: config.include ?? [
        'layout',
        'sort',
        'filters',
        'grouping',
        'selection',
      ],
    }),
  };
  const { layout } = envelope.state;
  if (layout)
    envelope.state.layout = {
      layout: layout.layout,
      density: layout.density,
      ...getKeptColumns(host),
    };
  try {
    await adapter.save(keyOf(host), envelope);
    host.emit('state-persisted', { key: keyOf(host), state: envelope.state });
    return true;
  } catch (error) {
    handlePersistError(host, 'save', error);
    return false;
  }
}

/** Called from state sync: first call restores, later changes save after the debounce. */
export function syncPersist(host: Host, changed: string[]): void {
  const config = host.stateOptions?.persistence;
  if (!config) return;
  if (config.storage === 'url') {
    dataViewFeatures.syncUrl?.(host, changed);
    return;
  }
  if (!restored.has(host)) {
    restored.add(host);
    restoreOutcomes.set(host, handlePersistedRestore(host));
    return;
  }
  // The first drawing changes nothing, so it writes nothing.
  if (!changed.length || loading.has(host)) return;
  const included = config.include;
  if (included && !changed.some((slice) => included.includes(slice))) return;
  clearTimeout(timers.get(host));
  handleFlushOnLeave(host, () => {
    if (!timers.has(host)) return;
    clearTimeout(timers.get(host));
    timers.delete(host);
    void persistNow(host);
  });
  timers.set(
    host,
    setTimeout(() => {
      timers.delete(host);
      void persistNow(host);
    }, config.debounceMs ?? 250),
  );
}

/** The name 2.0.0 exported. */
export const restorePersisted = handlePersistedRestore;

export const persistNow = handlePersistNow;

/** Removes the stored view and forgets the kept columns. */
export async function handleClearPersisted(host: Host): Promise<void> {
  clearTimeout(timers.get(host));
  handleKeptColumnsClear(host);
  try {
    await adapterOf(host)?.remove(keyOf(host));
  } catch (error) {
    handlePersistError(host, 'remove', error);
  }
}

export const clearPersistedState = handleClearPersisted;

registerDataViewFeatures({
  handlePersistedRestore,
  applySavedState,
  persistNow,
  syncPersist,
  clearPersistedState,
});
