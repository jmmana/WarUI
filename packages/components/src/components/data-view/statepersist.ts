/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-redundant-type-constituents */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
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
}

type Host = any;

interface Envelope {
  version: number;
  state: WarDataViewState;
}

/** Adapter over Web Storage; storage failures reject so callers can emit persist errors. */
export function webStorageAdapter(
  kind: 'local' | 'session',
): WarDataViewStateStoreAdapter {
  const store = (): Storage =>
    kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
  return {
    load: (key) => {
      const raw = store().getItem(key);
      return raw === null ? null : JSON.parse(raw);
    },
    save: (key, state) => store().setItem(key, JSON.stringify(state)),
    remove: (key) => store().removeItem(key),
  };
}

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

/** Loads, migrates and applies the persisted state once. */
export async function restorePersisted(host: Host): Promise<boolean> {
  const config = host.stateOptions?.persistence;
  const adapter = adapterOf(host);
  if (!config || !adapter) return false;
  const block = config.loadingBehavior === 'block';
  if (block) host.setAttribute('aria-busy', 'true');
  try {
    const raw = (await adapter.load(keyOf(host))) as Envelope | null;
    if (!raw || typeof raw !== 'object') return false;
    const current = config.version ?? 1;
    let state = raw.state;
    if ((raw.version ?? 1) !== current) {
      if (config.migrate) {
        state = config.migrate(raw.state, raw.version ?? 1);
        host.emit('state-migrated', { from: raw.version ?? 1, to: current });
      } else if ((config.onIncompatible ?? 'reset') === 'reset') {
        await adapter.remove(keyOf(host));
        return false;
      }
    }
    dataViewFeatures.setState?.(host, state, { include: config.include });
    return true;
  } catch (error) {
    fail(host, 'load', error);
    return false;
  } finally {
    if (block) host.removeAttribute('aria-busy');
  }
}

export async function persistNow(host: Host): Promise<boolean> {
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
    void restorePersisted(host);
    return;
  }
  const included = config.include;
  if (included && !changed.some((slice) => included.includes(slice))) return;
  clearTimeout(timers.get(host));
  timers.set(
    host,
    setTimeout(() => void persistNow(host), config.debounceMs ?? 250),
  );
}

export async function clearPersistedState(host: Host): Promise<void> {
  clearTimeout(timers.get(host));
  try {
    await adapterOf(host)?.remove(keyOf(host));
  } catch (error) {
    fail(host, 'remove', error);
  }
}

registerDataViewFeatures({
  restorePersisted,
  persistNow,
  syncPersist,
  clearPersistedState,
});
