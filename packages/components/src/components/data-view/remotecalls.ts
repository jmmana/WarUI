/** Provider calls and write bookkeeping of the data view; travels with the remote code. */
import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewError,
  WarDataViewKey,
  WarDataViewMutation,
  WarDataViewDataProvider,
  WarDataViewRequest,
} from './types.js';

/** Records a pending, committed or rolled back write and reports it. */
export function applySettle(
  host: DataViewHost,
  kind: WarDataViewMutation['kind'],
  keys: WarDataViewKey[],
  outcome: 'pending' | 'commit' | 'rollback',
  error?: WarDataViewError,
  extra?: Partial<WarDataViewMutation>,
): void {
  for (const key of keys) {
    if (outcome === 'pending' && !host.pending.has(key))
      host.baseline.set(key, host.keyed.get(key));
    const count =
      (host.pending.get(key) ?? 0) + (outcome === 'pending' ? 1 : -1);
    if (count > 0) host.pending.set(key, count);
    else host.pending.delete(key);
  }
  const detail: WarDataViewMutation = {
    kind,
    keys,
    ...(error ? { error } : {}),
    ...extra,
  };
  const handler =
    outcome === 'pending'
      ? host.onMutationPending
      : outcome === 'commit'
        ? host.onMutationCommit
        : host.onMutationRollback;
  handler?.(detail);
  host.emit(`mutation-${outcome}`, detail);
  host.requestUpdate();
}
/** One page from the data provider, with the view's query. */
export function loadFromProvider(
  host: DataViewHost,
  provider: WarDataViewDataProvider,
  request: WarDataViewRequest,
): Promise<WarDataViewItem[]> {
  const query = { version: 1, ...request.query, ...host.remoteQuery() };
  const reason = host.reason;
  host.reason = 'refresh';
  host.onQueryChange?.(query);
  host.emit('query-change', query);
  return Promise.resolve(
    provider.load({ signal: request.signal, query }, { reason }),
  ).then((response) => {
    const items = Array.isArray(response) ? response : response?.items;
    if (!Array.isArray(items))
      throw Object.assign(
        new Error('WarDataView dataProvider.load must resolve { items }'),
        { code: 'schema' },
      );
    host.total = Array.isArray(response) ? null : (response.total ?? null);
    if (!Array.isArray(response) && response.facets) {
      host.serverFacets = response.facets;
      host.facetCountsLoading = false;
      host.onFacetCountsChange?.(response.facets);
    }
    return items;
  });
}
