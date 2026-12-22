import type { DataViewHost } from './data-view-host.js';
import { setGroups } from './data-view-virtual-groups-detail.js';

/** Executes toggleGroup for WarDataView. */
export function toggleGroup(host: DataViewHost, key: string | string[]): void {
  if (Array.isArray(key)) return setGroups(host, [key], 'toggle', 'api');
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
export function togglePolling(host: DataViewHost): void {
  host.pollPaused = true;
  clearPoll(host);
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
export function syncPoll(host: DataViewHost): void {
  clearPoll(host);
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
/** Executes retryQuery for WarDataView. */
export function retryQuery(host: DataViewHost): Promise<void> {
  return host.retry();
}
/** Executes retry for WarDataView. */
export function retry(host: DataViewHost): Promise<void> {
  if (host.runs.size) return Promise.resolve();
  return host.start(false, host.lastQuery);
}

// The old names stay importable from this path (deep imports of `./components/*`).
export {
  loadGroup,
  renderGroupRows as groupRows,
  loadFacetOptions,
} from './data-view-remote-groups.js';
