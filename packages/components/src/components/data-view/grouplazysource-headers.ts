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


export interface LazyHost extends HTMLElement {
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
  /** Ids of the groups shown open; kept over a refetch. */
  open: Set<string>;
}


const stores = new WeakMap<object, Store>();

export const idOf = (keyPath: readonly string[]): string => JSON.stringify(keyPath);


/** The server groups kept for one list. */
function getStore(host: object): Store {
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
        open: new Set(),
      }),
    );
  return store;
}


export const pageSize = (host: LazyHost): number =>
  Math.max(1, Math.floor(host.groupPageSize ?? 50));


export const signatureOf = (host: LazyHost): string =>
  JSON.stringify([host.sortDescriptors ?? null, host.searchText ?? '']);


export function abortAll(store: Store): void {
  for (const controller of store.controllers.values()) controller.abort();
  store.controllers.clear();
}


/** The state of a server group that nothing was asked about yet. */
function createNode(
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
  const store = getStore(host);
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
    const nodes = groups.map((group) => createNode(parentPath, group));
    for (const node of nodes) store.nodes.set(idOf(node.keyPath), node);
    if (parent) {
      parent.children = nodes;
      parent.status = 'done';
    } else {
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
    if (parent) parent.status = 'error';
    host.emit('group-load-error', { keyPath: parentPath, error });
  } finally {
    if (store.controllers.get(id) === controller) store.controllers.delete(id);
    host.requestUpdate();
  }
}

export { getStore as storeOf };

export { createNode };
