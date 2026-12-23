import { registerDataViewFeatures } from './features.js';
import { type LazyHost, storeOf, idOf, pageSize, loadGroupHeaders, abortAll, type WarDataViewLazyGroupState, signatureOf, type WarDataViewGroupItemsPage } from './grouplazysource-headers.js';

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
    computePage(result, node, keyPath, host, offset);
  } catch (error) {
    if (controller.signal.aborted || generation !== store.generation) return;
    node.status = 'error';
    host.emit('group-load-error', { keyPath, error });
  } finally {
    if (store.controllers.get(id) === controller) store.controllers.delete(id);
    host.requestUpdate();
  }
}


/** Computes page for loadGroupPage. */
function computePage(result: Record<string, unknown>[] | WarDataViewGroupItemsPage<Record<string, unknown>>, node: WarDataViewLazyGroupState, keyPath: string[], host: LazyHost, offset: number) {
  const page = Array.isArray(result) ? { items: result } : result;
  if (typeof page.total === 'number') node.count = page.total;
  node.items = [...node.items, ...page.items];
  if (page.items.length === 0 && node.items.length < node.count) {
    console.warn(
      `[war-data-view] empty page for group ${idOf(keyPath)} before reaching count`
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
}

/** Called when a group expands; loads its first page and, if nested, subgroups. */
function openLazyGroup(host: LazyHost, keyPath: string[]): void {
  const store = storeOf(host);
  const node = store.nodes.get(idOf(keyPath));
  if (!node) return;
  store.open.add(idOf(keyPath));
  host.requestUpdate();
  if (node.hasChildren && !node.children.length)
    void loadGroupHeaders(host, keyPath);
  else if (!node.hasChildren && node.items.length === 0)
    void loadGroupPage(host, keyPath);
}


/** Marks a group as collapsed: an in-flight page request is aborted. */
function closeLazyGroup(host: LazyHost, keyPath: string[]): void {
  const store = storeOf(host);
  const id = `items:${idOf(keyPath)}`;
  store.open.delete(idOf(keyPath));
  store.controllers.get(id)?.abort();
  store.controllers.delete(id);
  const node = store.nodes.get(idOf(keyPath));
  if (node?.status === 'loading') node.status = 'idle';
  host.requestUpdate();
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
  expandLazyGroup: openLazyGroup,
  collapseLazyGroup: closeLazyGroup,
  loadMoreGroup,
  loadMoreLabel,
  refreshGroup,
  refreshGroups,
  lazyGroupsOf,
  lazyGroupState,
});

export { openLazyGroup as expandLazyGroup, closeLazyGroup as collapseLazyGroup };
