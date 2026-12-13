import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { expandedSet } from './groupexpand.js';
import type {
  WarDataViewExpansionAdapter,
  WarDataViewExpansionPersistence,
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';

export interface WarDataViewExpansionRestore {
  restored: boolean;
  reason?: 'none' | 'version' | 'error';
}

interface StoreHost {
  collapsedGroups: string[];
  groupOptions?: WarDataViewGroupOptions;
  getGroups(): WarDataViewGroupInfo[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface Stored {
  v: number;
  collapsed: string[];
  expanded: string[];
}

const memory = new Map<string, string>();
const restoredFor = new WeakMap<object, string>();
const timers = new WeakMap<object, ReturnType<typeof setTimeout>>();

function adapterOf(
  config: WarDataViewExpansionPersistence,
): WarDataViewExpansionAdapter {
  if (typeof config.storage === 'object') return config.storage;
  const area = (): Storage =>
    config.storage === 'session' ? sessionStorage : localStorage;
  return {
    get: (key) => {
      try {
        return area().getItem(key) ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    set: (key, value) => {
      memory.set(key, value);
      try {
        area().setItem(key, value);
      } catch {
        /* quota or private mode: memory only */
      }
    },
    remove: (key) => {
      memory.delete(key);
      try {
        area().removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

/** Applies stored expansion once per storage key, before the first grouped paint. */
export function restoreExpansion(host: StoreHost): void {
  const config = host.groupOptions?.expansionPersistence;
  if (!config || restoredFor.get(host) === config.key) return;
  restoredFor.set(host, config.key);
  const report = (detail: WarDataViewExpansionRestore): void =>
    host.emit('expansion-restore', detail);
  let raw: string | null = null;
  try {
    raw = adapterOf(config).get(config.key);
  } catch {
    report({ restored: false, reason: 'error' });
    return;
  }
  if (raw == null) return report({ restored: false, reason: 'none' });
  try {
    const stored = JSON.parse(raw) as Stored;
    if (stored.v !== (config.version ?? 1))
      return report({ restored: false, reason: 'version' });
    host.collapsedGroups = [...stored.collapsed];
    const expanded = expandedSet(host);
    for (const key of stored.expanded) expanded.add(key);
    report({ restored: true });
  } catch {
    report({ restored: false, reason: 'error' });
  }
}

/** Debounced write; keys of groups that no longer exist are pruned. */
export function persistExpansion(host: StoreHost): void {
  const config = host.groupOptions?.expansionPersistence;
  if (!config || dataViewFeatures.isAutoExpanded?.(host)) return;
  clearTimeout(timers.get(host));
  timers.set(
    host,
    setTimeout(() => {
      const live = new Set(host.getGroups().map((g) => g.key));
      const keep = (key: string): boolean => !live.size || live.has(key);
      const stored: Stored = {
        v: config.version ?? 1,
        collapsed: host.collapsedGroups.filter(keep),
        expanded: [...expandedSet(host)].filter(keep),
      };
      try {
        adapterOf(config).set(config.key, JSON.stringify(stored));
      } catch {
        /* adapter failure keeps in-memory state */
      }
    }, config.debounce ?? 250),
  );
}

export function clearPersistedExpansion(host: StoreHost): void {
  const config = host.groupOptions?.expansionPersistence;
  clearTimeout(timers.get(host));
  if (config) adapterOf(config).remove(config.key);
}

registerDataViewFeatures({
  persistExpansion,
  restoreExpansion,
  clearPersistedExpansion,
});
