import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTreeData } from './grouptree.js';
import type { WarDataViewItem } from './types.js';

type Key = string | number;

export interface WarDataViewChildrenLoad {
  key: Key;
  count: number;
  cached: boolean;
}
export interface WarDataViewChildrenLoadError {
  key: Key;
  error: unknown;
}
export type WarDataViewChildrenState = 'loading' | 'error' | 'empty' | 'loaded';

interface LazyHost extends HTMLElement {
  treeData?: WarDataViewTreeData & {
    loadChildren?: (
      item: WarDataViewItem,
      context: { signal: AbortSignal },
    ) => Promise<WarDataViewItem[]>;
    childrenCache?: 'session' | 'none' | { ttl: number };
  };
  data?: WarDataViewItem[];
  getItemByKey(key: Key): WarDataViewItem | undefined;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface Slot {
  state: WarDataViewChildrenState;
  controller?: AbortController;
  at?: number;
  items?: WarDataViewItem[];
}

const slots = new WeakMap<object, Map<Key, Slot>>();
const slotsOf = (host: object): Map<Key, Slot> => {
  let map = slots.get(host);
  if (!map) slots.set(host, (map = new Map<Key, Slot>()));
  return map;
};

export const childrenStateOf = (
  host: object,
  key: Key,
): WarDataViewChildrenState | undefined => slots.get(host)?.get(key)?.state;

function insert(host: LazyHost, key: Key, items: WarDataViewItem[]): void {
  const config = host.treeData!;
  const parent = host.getItemByKey(key)!;
  const rows = host.data ?? [];
  if (config.childrenField) {
    (parent as Record<string, unknown>)[config.childrenField] = items;
  } else if (config.parentIdField && config.idField) {
    const id = parent[config.idField];
    const kids = items.map((item) => ({
      ...item,
      [config.parentIdField!]: id,
    }));
    const old = slotsOf(host).get(key)?.items ?? [];
    host.data = [...rows.filter((r) => !old.includes(r)), ...kids];
    slotsOf(host).get(key)!.items = kids;
    return;
  }
  host.data = [...rows];
}

/** Loads the children of a lazy node once per cache lifetime; collapse aborts. */
export function loadChildren(host: LazyHost, key: Key, force = false): void {
  const config = host.treeData;
  const loader = config?.loadChildren;
  const item = host.getItemByKey(key);
  if (!loader || !item) return;
  const slot = slotsOf(host).get(key);
  const cache = config.childrenCache ?? 'session';
  const fresh =
    slot?.state === 'loaded' &&
    (cache === 'session' ||
      (typeof cache === 'object' && Date.now() - (slot.at ?? 0) < cache.ttl));
  if (!force && (slot?.state === 'loading' || fresh || slot?.state === 'empty'))
    return;
  const controller = new AbortController();
  const next: Slot = { state: 'loading', controller, items: slot?.items };
  slotsOf(host).set(key, next);
  host.requestUpdate();
  loader(item, { signal: controller.signal }).then(
    (items) => {
      if (controller.signal.aborted) return;
      next.state = items.length ? 'loaded' : 'empty';
      next.at = Date.now();
      if (items.length) insert(host, key, items);
      host.emit('children-load', { key, count: items.length, cached: false });
      host.requestUpdate();
    },
    (error: unknown) => {
      if (controller.signal.aborted) return;
      next.state = 'error';
      host.emit('children-load-error', { key, error });
      host.requestUpdate();
    },
  );
}

/** Aborts a pending load when its node collapses. */
export function cancelChildren(host: object, key: Key): void {
  const slot = slots.get(host)?.get(key);
  if (slot?.state === 'loading') {
    slot.controller?.abort();
    slots.get(host)!.delete(key);
  }
}

/** Invalidates the cache of one node and fetches again. */
export function reloadChildren(host: LazyHost, key: Key): void {
  loadChildren(host, key, true);
}

registerDataViewFeatures({ loadChildren, cancelChildren, reloadChildren });
