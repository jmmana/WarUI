/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-redundant-type-constituents */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { applyKeptColumns, getKeptColumns, handleKeptColumnsClear, syncStateColumns } from './statecolumns.js';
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
}

type Host = any;

interface Envelope {
  version: number;
  state: WarDataViewState;
}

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

function fail(host: Host, phase: string, error: unknown): void {
  host.emit('persist-error', {
    phase,
    message: error instanceof Error ? error.message : String(error),
  });
}

/** The state `migrate` makes of an old one; nothing when there is none or it fails. */
function createMigratedState(
  host: Host,
  config: WarDataViewPersistence,
  raw: Envelope,
  current: number,
): WarDataViewState | undefined {
  if (!config.migrate) return undefined;
  const from = raw.version ?? 1;
  try {
    const state = config.migrate(raw.state, from);
    if (!state) throw new Error('migrate returned nothing');
    host.emit('state-migrated', { from, to: current });
    return state;
  } catch (error) {
    fail(host, 'migrate', error);
    return undefined;
  }
}

/** Keeps the slices of an old state that still have the shape a view applies. */
function createCompatibleState(old: WarDataViewState): WarDataViewState {
  type Value = { keys?: unknown; page?: unknown; pageSize?: unknown } | undefined;
  const isObject = (value: unknown): boolean => !!value && typeof value === 'object' && !Array.isArray(value);
  const fits: Partial<Record<string, (value: Value) => boolean>> = {
    v: () => true,
    schemaVersion: () => true,
    sort: (value) => Array.isArray(value),
    selection: (value) => Array.isArray(value?.keys),
    page: (value) => Number.isFinite(value?.page) && Number.isFinite(value?.pageSize),
  };
  return Object.fromEntries(
    Object.entries(old ?? {}).filter(([slice, value]) => (fits[slice] ?? isObject)(value as Value)),
  ) as unknown as WarDataViewState;
}

/** Brings an envelope to the current version and applies it. */
function applyEnvelope(host: Host, raw: Envelope | null): boolean | Promise<boolean> {
  const config: WarDataViewPersistence = host.stateOptions.persistence;
  if (!raw || typeof raw !== 'object') return false;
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
  applyKeptColumns(host, { columns, columnOrder });
  const rest = state?.layout ? { ...state, layout } : state;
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
  fail(host, 'load', error);
  return false;
}

/** Loads, migrates and applies the persisted state once. */
export async function handlePersistedRestore(host: Host): Promise<boolean> {
  const config = host.stateOptions?.persistence;
  const adapter = adapterOf(host);
  if (!config || !adapter) return false;
  const block = config.loadingBehavior === 'block';
  if (block) host.setAttribute('aria-busy', 'true');
  try {
    return await applyEnvelope(host, (await adapter.load(keyOf(host))) as Envelope | null);
  } catch (error) {
    return handleLoadError(host, error);
  } finally {
    if (block) host.removeAttribute('aria-busy');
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
    void applyEnvelope(host, adapterOf(host)!.load(keyOf(host)) as Envelope | null);
  } catch (error) {
    handleLoadError(host, error);
  }
}

/** Writes the view to the store now; false when there is none or the write fails. */
export async function handlePersistNow(host: Host): Promise<boolean> {
  const config = host.stateOptions?.persistence;
  const adapter = adapterOf(host);
  if (!config || !adapter) return false;
  const envelope: Envelope = {
    version: config.version ?? 1,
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
    fail(host, 'save', error);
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
    void handlePersistedRestore(host);
    return;
  }
  // The first drawing changes nothing, so it writes nothing.
  if (!changed.length) return;
  const included = config.include;
  if (included && !changed.some((slice) => included.includes(slice))) return;
  clearTimeout(timers.get(host));
  timers.set(
    host,
    setTimeout(() => void persistNow(host), config.debounceMs ?? 250),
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
    fail(host, 'remove', error);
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
