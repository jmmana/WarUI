import type { DataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import type {
  WarDataViewGroupState,
  WarDataViewTemplateResult,
  WarDataViewGroup,
} from './types.js';
import { normalizeError } from './errors.js';
import { html, nothing } from 'lit';
import { error } from './data-view-sort-data-state.js';

/** Executes loadGroup for WarDataView. */
export async function loadGroup(
  host: DataViewHost,
  key: string,
): Promise<void> {
  const provider = host.dataProvider;
  const existing = host.groupStates.get(key);
  if (
    !provider ||
    existing?.state === 'loading' ||
    existing?.state === 'loaded'
  )
    return;
  const entry: WarDataViewGroupState = { state: 'loading', items: [] };
  host.groupStates.set(key, entry);
  host.requestUpdate();
  try {
    const response = await provider.load(
      {
        signal: new AbortController().signal,
        query: {
          version: 1,
          ...host.query,
          ...host.remoteQuery(),
          groupKey: key,
        },
      },
      { reason: 'group' },
    );
    entry.items = Array.isArray(response) ? response : response.items;
    entry.state = 'loaded';
  } catch (cause) {
    entry.state = 'error';
    entry.error = normalizeError(cause);
  }
  host.requestUpdate();
}
/** Executes toggleGroup for WarDataView. */
export function toggleGroup(host: DataViewHost, key: string | string[]): void {
  if (Array.isArray(key)) return host.setGroups([key], 'toggle', 'api');
  const open = host.expandedGroupKeys.includes(key);
  host.expandedGroupKeys = open
    ? host.expandedGroupKeys.filter((entry) => entry !== key)
    : [...host.expandedGroupKeys, key];
  if (!open) {
    host.onGroupExpand?.(key);
    host.emit('group-expand', { key });
    void host.loadGroup(key);
  }
}
/** Executes groupRows for WarDataView. */
export function groupRows(host: DataViewHost): WarDataViewTemplateResult {
  return html`${host.rows.map((item) => {
    const group = item as unknown as WarDataViewGroup;
    const key = String(group.groupKey);
    const open = host.expandedGroupKeys.includes(key);
    const entry = host.groupStates.get(key);
    return html`<div role="row" aria-expanded=${String(open)}>
        <div role="gridcell">
          <button type="button" @click=${() => host.toggleGroup(key)}>
            ${key} (${group.count ?? 0})
          </button>
          ${
            group.aggregates
              ? html`<span data-part="aggregates"
                  >${Object.entries(group.aggregates)
                    .map(([name, value]) => `${name}: ${value}`)
                    .join(', ')}</span
                >`
              : nothing
          }
        </div>
      </div>
      ${
        open && entry?.state === 'loading'
          ? html`<div role="status">
              ${host.safeTemplate(host.loadingTemplate)}
            </div>`
          : nothing
      }
      ${
        open && entry?.state === 'error'
          ? html`<div role="alert">${entry.error?.message}</div>`
          : nothing
      }
      ${
        open && entry?.state === 'loaded'
          ? entry.items.map(
              (child, index) =>
                html`<div role="row">
                  <div role="gridcell">
                    ${host.itemTemplate(child, index, host.templateContext(child, index))}
                  </div>
                </div>`,
            )
          : nothing
      }`;
  })}`;
}
/** Computes pageCount for WarDataView. */
export function pageCount(host: DataViewHost): number | null {
  return host.total === null
    ? null
    : Math.max(1, Math.ceil(host.total / host.pageSize));
}
/** Computes hasNextPage for WarDataView. */
export function hasNextPage(host: DataViewHost): boolean {
  if (host.total !== null) return host.pageIndex + 1 < host.pageCount!;
  return host.rows.length >= host.pageSize;
}
/** Executes goToPage for WarDataView. */
export function goToPage(host: DataViewHost, index: number): void {
  const last = host.pageCount === null ? Infinity : host.pageCount - 1;
  host.pageIndex = Math.max(0, Math.min(last, Math.floor(index) || 0));
}
/** Executes nextPage for WarDataView. */
export function nextPage(host: DataViewHost): void {
  if (host.hasNextPage) host.goToPage(host.pageIndex + 1);
}
/** Executes previousPage for WarDataView. */
export function previousPage(host: DataViewHost): void {
  host.goToPage(host.pageIndex - 1);
}
/** Executes lastPage for WarDataView. */
export function lastPage(host: DataViewHost): void {
  if (host.pageCount !== null) host.goToPage(host.pageCount - 1);
}
/** Executes pausePolling for WarDataView. */
export function pausePolling(host: DataViewHost): void {
  host.pollPaused = true;
  host.clearPoll();
}
/** Executes resumePolling for WarDataView. */
export function resumePolling(host: DataViewHost): void {
  host.pollPaused = false;
  host.schedulePoll();
}
/** Computes polling for WarDataView. */
export function polling(host: DataViewHost): boolean {
  return host.pollTimer !== undefined;
}
/** Executes clearPoll for WarDataView. */
export function clearPoll(host: DataViewHost): void {
  if (host.pollTimer !== undefined) clearTimeout(host.pollTimer);
  host.pollTimer = undefined;
}
/** Executes schedulePoll for WarDataView. */
export function schedulePoll(host: DataViewHost): void {
  host.clearPoll();
  const source = host.source;
  const interval = Number(host.pollingInterval);
  if (
    !(interval > 0) ||
    host.pollPaused ||
    !host.isConnected ||
    host.runs.size ||
    typeof source !== 'function' ||
    (host.pauseWhenHidden && document.hidden)
  )
    return;
  host.pollTimer = setTimeout(() => {
    host.pollTimer = undefined;
    if (host.runs.size) return;
    host.pollCount++;
    host.onPoll?.(host.pollCount);
    host.emit('poll', { count: host.pollCount });
    void host.start(true, host.query);
  }, interval);
}
/** Executes load for WarDataView. */
export function load(host: DataViewHost): Promise<void> {
  host.reason = host.state === 'idle' ? 'initial' : 'refresh';
  return host.start(false, host.query);
}
/** Executes reload for WarDataView. */
export function reload(host: DataViewHost): Promise<void> {
  return host.load();
}
/** Executes refresh for WarDataView. */
export function refresh(host: DataViewHost): Promise<void> {
  return host.start(
    host.state === 'loaded' ||
      host.state === 'empty' ||
      host.state === 'refreshing',
    host.query,
  );
}
/** Executes loadFacetOptions for WarDataView. */
export async function loadFacetOptions(
  host: DataViewHost,
  id: string,
  query: string,
): Promise<void> {
  if (host.mode !== 'server' || !host.dataSource) return;
  try {
    const response = await host.dataSource.query(
      { facetOptions: { facet: id, query } },
      { signal: new AbortController().signal },
    );
    const options = response.facets?.[id]?.options;
    if (options)
      host.serverFacets = {
        ...host.serverFacets,
        [id]: { ...host.serverFacets[id], options },
      };
  } catch (error) {
    host.onQueryError?.(error);
  }
}
/** Executes retryQuery for WarDataView. */
export function retryQuery(host: DataViewHost): Promise<void> {
  return host.retry();
}
/** Executes retry for WarDataView. */
export function retry(host: DataViewHost): Promise<void> {
  if (host.runs.size) return Promise.resolve();
  return host.start(false, host.lastQuery);
}
