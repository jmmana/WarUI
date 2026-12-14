import { registerDataViewFeatures } from './features.js';

export interface WarDataViewServerGroup {
  key: string;
  label?: string;
  count: number;
  aggregates?: Record<string, number>;
  /** True when the group has subgroups fetched with a longer key path. */
  hasChildren?: boolean;
}

export interface WarDataViewGroupsParams {
  keyPath: string[];
  sort: unknown;
  filter: unknown;
  signal: AbortSignal;
}

export interface WarDataViewGroupItemsParams {
  offset: number;
  limit: number;
  sort: unknown;
  filter: unknown;
  signal: AbortSignal;
}

export interface WarDataViewGroupItemsPage<T = Record<string, unknown>> {
  items: T[];
  /** Optional corrected server count. */
  total?: number;
}

export interface WarDataViewGroupDataSource<T = Record<string, unknown>> {
  getGroups(params: WarDataViewGroupsParams): Promise<WarDataViewServerGroup[]>;
  getGroupItems(
    keyPath: string[],
    params: WarDataViewGroupItemsParams,
  ): Promise<WarDataViewGroupItemsPage<T> | T[]>;
}

export type WarDataViewGroupLoadMode = 'paged' | 'infinite';

export interface WarDataViewLazyGroupState {
  keyPath: string[];
  label: string;
  count: number;
  aggregates: Record<string, number>;
  items: Record<string, unknown>[];
  status: 'idle' | 'loading' | 'error' | 'done';
  /** True when no further page can be requested. */
  exhausted: boolean;
  children: WarDataViewLazyGroupState[];
  hasChildren: boolean;
}

interface LazyHost extends HTMLElement {
  groupDataSource?: WarDataViewGroupDataSource;
  groupPageSize?: number;
  groupLoadMode?: WarDataViewGroupLoadMode;
  sortDescriptors?: unknown;
  searchText?: string;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

interface Store {
  roots: WarDataViewLazyGroupState[];
  nodes: Map<string, WarDataViewLazyGroupState>;
  controllers: Map<string, AbortController>;
  signature: string;
  started: boolean;
  rootsStatus: 'idle' | 'loading' | 'error' | 'done';
  generation: number;
  pending: Set<string>;
}

const stores = new WeakMap<object, Store>();
const idOf = (keyPath: readonly string[]): string => JSON.stringify(keyPath);

function storeOf(host: object): Store {
  let store = stores.get(host);
  if (!store)
    stores.set(
      host,
      (store = {
        roots: [],
        nodes: new Map(),
        controllers: new Map(),
        signature: '',
        started: false,
        rootsStatus: 'idle',
        generation: 0,
        pending: new Set(),
      }),
    );
  return store;
}

const pageSize = (host: LazyHost): number =>
  Math.max(1, Math.floor(host.groupPageSize ?? 50));

const signatureOf = (host: LazyHost): string =>
  JSON.stringify([host.sortDescriptors ?? null, host.searchText ?? '']);

function abortAll(store: Store): void {
  for (const controller of store.controllers.values()) controller.abort();
  store.controllers.clear();
}

function makeNode(
  parent: string[],
  group: WarDataViewServerGroup,
): WarDataViewLazyGroupState {
  return {
    keyPath: [...parent, group.key],
    label: group.label ?? group.key,
    count: group.count,
    aggregates: { ...group.aggregates },
    items: [],
    status: 'idle',
    exhausted: group.count === 0,
    children: [],
    hasChildren: group.hasChildren === true,
  };
}

/** Fetches the root headers, or the subgroups of a parent key path. */
export async function loadGroupHeaders(
  host: LazyHost,
  parentPath: string[] = [],
): Promise<void> {
  const source = host.groupDataSource;
  if (!source) return;
  const store = storeOf(host);
  const id = `groups:${idOf(parentPath)}`;
  if (store.controllers.has(id)) return;
  const controller = new AbortController();
  store.controllers.set(id, controller);
  const generation = store.generation;
  const parent = parentPath.length
    ? store.nodes.get(idOf(parentPath))
    : undefined;
  if (!parentPath.length) store.rootsStatus = 'loading';
  host.requestUpdate();
  try {
    const groups = await source.getGroups({
      keyPath: parentPath,
      sort: host.sortDescriptors ?? [],
      filter: host.searchText ?? '',
      signal: controller.signal,
    });
    if (controller.signal.aborted || generation !== store.generation) return;
    const nodes = groups.map((group) => makeNode(parentPath, group));
    for (const node of nodes) store.nodes.set(idOf(node.keyPath), node);
    if (parent) parent.children = nodes;
    else {
      store.roots = nodes;
      store.rootsStatus = 'done';
    }
    host.emit('group-load', {
      keyPath: parentPath,
      kind: 'groups',
      count: nodes.length,
    });
  } catch (error) {
    if (controller.signal.aborted || generation !== store.generation) return;
    if (!parentPath.length) store.rootsStatus = 'error';
    host.emit('group-load-error', { keyPath: parentPath, error });
  } finally {
    if (store.controllers.get(id) === controller) store.controllers.delete(id);
    host.requestUpdate();
  }
}

/** Fetches the next page of a group, sequentially and without duplicates. */
export async function loadGroupPage(
  host: LazyHost,
  keyPath: string[],
): Promise<void> {
  const source = host.groupDataSource;
  const store = storeOf(host);
  const node = store.nodes.get(idOf(keyPath));
  if (!source || !node) return;
  const id = `items:${idOf(keyPath)}`;
  if (node.exhausted || store.controllers.has(id)) return;
  const controller = new AbortController();
  store.controllers.set(id, controller);
  const generation = store.generation;
  const offset = node.items.length;
  node.status = 'loading';
  host.requestUpdate();
  try {
    const result = await source.getGroupItems(keyPath, {
      offset,
      limit: pageSize(host),
      sort: host.sortDescriptors ?? [],
      filter: host.searchText ?? '',
      signal: controller.signal,
    });
    if (controller.signal.aborted || generation !== store.generation) return;
    const page = Array.isArray(result) ? { items: result } : result;
    if (typeof page.total === 'number') node.count = page.total;
    node.items = [...node.items, ...page.items];
    if (page.items.length === 0 && node.items.length < node.count) {
      console.warn(
        `[war-data-view] empty page for group ${idOf(keyPath)} before reaching count`,
      );
      node.count = node.items.length;
    }
    if (node.items.length > node.count) node.count = node.items.length;
    node.exhausted = node.items.length >= node.count;
    node.status = 'done';
    host.emit('group-load', {
      keyPath,
      kind: 'items',
      offset,
      count: page.items.length,
    });
  } catch (error) {
    if (controller.signal.aborted || generation !== store.generation) return;
    node.status = 'error';
    host.emit('group-load-error', { keyPath, error });
  } finally {
    if (store.controllers.get(id) === controller) store.controllers.delete(id);
    host.requestUpdate();
  }
}

/** Called when a group expands; loads its first page and, if nested, subgroups. */
export function expandLazyGroup(host: LazyHost, keyPath: string[]): void {
  const store = storeOf(host);
  const node = store.nodes.get(idOf(keyPath));
  if (!node) return;
  if (node.hasChildren && !node.children.length)
    void loadGroupHeaders(host, keyPath);
  else if (!node.hasChildren && node.items.length === 0)
    void loadGroupPage(host, keyPath);
}

/** Marks a group as collapsed: an in-flight page request is aborted. */
export function collapseLazyGroup(host: LazyHost, keyPath: string[]): void {
  const store = storeOf(host);
  const id = `items:${idOf(keyPath)}`;
  store.controllers.get(id)?.abort();
  store.controllers.delete(id);
  const node = store.nodes.get(idOf(keyPath));
  if (node?.status === 'loading') node.status = 'idle';
}

/** Loads the next page ('Load more' button or infinite scroll sentinel). */
export function loadMoreGroup(host: LazyHost, keyPath: string[]): void {
  void loadGroupPage(host, keyPath);
}

/** Remaining label for the load-more control, e.g. "Load 50 more of 1,240". */
export function loadMoreLabel(host: LazyHost, keyPath: string[]): string {
  const node = storeOf(host).nodes.get(idOf(keyPath));
  if (!node || node.exhausted) return '';
  const remaining = node.count - node.items.length;
  return `Load ${Math.min(pageSize(host), remaining).toLocaleString('en-US')} more of ${remaining.toLocaleString('en-US')}`;
}

/** Drops one group's items and fetches its first page again. */
export function refreshGroup(host: LazyHost, keyPath: string[]): void {
  const store = storeOf(host);
  const node = store.nodes.get(idOf(keyPath));
  if (!node) return;
  store.controllers.get(`items:${idOf(keyPath)}`)?.abort();
  store.controllers.delete(`items:${idOf(keyPath)}`);
  node.items = [];
  node.exhausted = false;
  node.status = 'idle';
  void loadGroupPage(host, keyPath);
}

/** Aborts everything in flight and refetches the group headers. */
export function refreshGroups(host: LazyHost): void {
  const store = storeOf(host);
  abortAll(store);
  store.generation++;
  store.roots = [];
  store.nodes.clear();
  store.rootsStatus = 'idle';
  store.started = true;
  void loadGroupHeaders(host, []);
}

/** Snapshot of the lazy tree (roots with their loaded items and aggregates). */
export function lazyGroupsOf(host: object): WarDataViewLazyGroupState[] {
  return storeOf(host).roots;
}

export function lazyGroupState(
  host: object,
  keyPath: string[],
): WarDataViewLazyGroupState | undefined {
  return storeOf(host).nodes.get(idOf(keyPath));
}

/** Runs after each render: first fetch, and refetch when sort or filter change. */
export function syncLazyGroups(host: LazyHost): void {
  if (!host.groupDataSource) return;
  const store = storeOf(host);
  const signature = signatureOf(host);
  if (!store.started) {
    store.started = true;
    store.signature = signature;
    void loadGroupHeaders(host, []);
  } else if (signature !== store.signature) {
    store.signature = signature;
    refreshGroups(host);
  }
}

registerDataViewFeatures({
  syncLazyGroups,
  expandLazyGroup,
  collapseLazyGroup,
  loadMoreGroup,
  loadMoreLabel,
  refreshGroup,
  refreshGroups,
  lazyGroupsOf,
  lazyGroupState,
});
