import { setLoadState, key, reindex, getItemByKey } from './data-view-masonry-strip-index.js';
import type {
  WarDataViewLoadState,
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewQuery,
  WarDataViewDataProvider,
  WarDataViewRequest,
  WarDataViewLoadReason,
  WarDataViewTemplateResult,
  WarDataViewProvider,
  WarDataViewError,
  WarDataViewCallback,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { visible, accept, invalidateCache, remoteQuery, callProvider, requery } from './data-view-remote-requery.js';
import { willUpdate } from './data-view-will-update.js';
import type { PropertyValues } from 'lit';
import { request, start, remoteModule, remoteLoaded, fail, cancel, detachSource, notifyChanged, setItemField, batchUpdates } from './data-view-remote-mutations.js';
import { refresh, loadFacetOptions, retryQuery, retry } from './data-view-group-paging-polling.js';
import { runRequery, grouped } from './data-view-remote-requery.js';
import { loadGroup, toggleGroup, groupRows, pageCount, hasNextPage, goToPage, nextPage, previousPage, lastPage, pausePolling, resumePolling, polling, clearPoll, schedulePoll, load, reload } from './data-view-group-paging-polling.js';
import { error } from './data-view-sort-data-state.js';
import type { WarDataView } from './war-data-view.js';
import { DataViewLayoutScrollBase } from './data-view-base-layout-scroll.js';

/** Holds the load state, key index, remote query, grouping, paging, polling and retry handling of the data view. */
export class DataViewRemoteQueryBase extends DataViewLayoutScrollBase {
  protected setLoadState(current: WarDataViewLoadState, reason: string): void {
    setLoadState(getDataViewHost(this), current, reason);
  }

  protected key(item: WarDataViewItem, index: number): WarDataViewKey {
    return key(getDataViewHost(this), item, index);
  }

  protected reindex(): void {
    reindex(getDataViewHost(this));
  }

  getItemByKey(key: WarDataViewKey): WarDataViewItem | undefined {
    return getItemByKey(getDataViewHost(this), key);
  }

  /** @internal */ visible(): [WarDataViewKey, WarDataViewItem][] {
    return visible(getDataViewHost(this));
  }

  protected accept(rows: WarDataViewItem[], reason: string): void {
    accept(getDataViewHost(this), rows, reason);
  }

  protected override willUpdate(changes: PropertyValues<WarDataView>): void {
    willUpdate(getDataViewHost(this), changes);
  }

  invalidateCache(): void {
    invalidateCache(getDataViewHost(this));
  }

  /** Query actually forwarded to a provider: versioned and limited to remote operations. */
  protected remoteQuery(): WarDataViewQuery {
    return remoteQuery(getDataViewHost(this));
  }

  protected callProvider(
    provider: WarDataViewDataProvider,
    request: WarDataViewRequest,
  ): Promise<WarDataViewItem[]> {
    return callProvider(getDataViewHost(this), provider, request);
  }

  /** Coalesces same-tick query changes into a single provider request. */
  protected requery(reason: WarDataViewLoadReason, delay = 0): void {
    requery(getDataViewHost(this), reason, delay);
  }

  protected runRequery(): void {
    runRequery(getDataViewHost(this));
  }

  get grouped(): boolean {
    return grouped(getDataViewHost(this));
  }

  /** Loads the contents of one remote group; other groups stay interactive. */
  loadGroup(key: string): Promise<void> {
    return loadGroup(getDataViewHost(this), key);
  }

  toggleGroup(key: string | string[]): void {
    toggleGroup(getDataViewHost(this), key);
  }

  protected groupRows(): WarDataViewTemplateResult {
    return groupRows(getDataViewHost(this));
  }

  get pageCount(): number | null {
    return pageCount(getDataViewHost(this));
  }

  /** With an unknown total, a full page implies that another page may exist. */
  get hasNextPage(): boolean {
    return hasNextPage(getDataViewHost(this));
  }

  goToPage(index: number): void {
    goToPage(getDataViewHost(this), index);
  }

  nextPage(): void {
    nextPage(getDataViewHost(this));
  }

  previousPage(): void {
    previousPage(getDataViewHost(this));
  }

  lastPage(): void {
    lastPage(getDataViewHost(this));
  }

  pausePolling(): void {
    pausePolling(getDataViewHost(this));
  }

  resumePolling(): void {
    resumePolling(getDataViewHost(this));
  }

  get polling(): boolean {
    return polling(getDataViewHost(this));
  }

  protected clearPoll(): void {
    clearPoll(getDataViewHost(this));
  }

  protected schedulePoll(): void {
    schedulePoll(getDataViewHost(this));
  }

  load(): Promise<void> {
    return load(getDataViewHost(this));
  }

  reload(): Promise<void> {
    return reload(getDataViewHost(this));
  }

  refresh(): Promise<void> {
    return refresh(getDataViewHost(this));
  }

  /** Fetches facet options matching a query from the server and merges them in. */
  loadFacetOptions(id: string, query: string): Promise<void> {
    return loadFacetOptions(getDataViewHost(this), id, query);
  }

  /** Repeats the last server query. */
  retryQuery(): Promise<void> {
    return retryQuery(getDataViewHost(this));
  }

  retry(): Promise<void> {
    return retry(getDataViewHost(this));
  }

  protected start(refresh: boolean, query: WarDataViewQuery): Promise<void> {
    return start(getDataViewHost(this), refresh, query);
  }

  /** Loaded remote-data module (sync once loaded; set by `data` and `dataProvider`). */
  protected remoteModule(): Promise<typeof import('./features/remote.js')> {
    return remoteModule(getDataViewHost(this));
  }

  protected remoteLoaded() {
    return remoteLoaded(getDataViewHost(this));
  }

  protected request(
    source: Promise<WarDataViewItem[]> | WarDataViewProvider,
    refresh: boolean,
    query: WarDataViewQuery,
    revalidate = false,
  ): Promise<void> {
    return request(getDataViewHost(this), source, refresh, query, revalidate);
  }

  protected fail(error: WarDataViewError): void {
    fail(getDataViewHost(this), error);
  }

  cancel(): void {
    cancel(getDataViewHost(this));
  }

  protected detachSource(): void {
    detachSource(getDataViewHost(this));
  }

  notifyChanged(keys: WarDataViewKey | readonly WarDataViewKey[]): void {
    notifyChanged(getDataViewHost(this), keys);
  }

  setItemField(key: WarDataViewKey, field: string, value: unknown): void {
    setItemField(getDataViewHost(this), key, field, value);
  }

  /** All batches queued before the next animation frame share one render. */
  batchUpdates(fn: WarDataViewCallback): void {
    batchUpdates(getDataViewHost(this), fn);
  }

  protected override async scheduleUpdate(): Promise<void> {
    if (this.batchFrame) {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      this.batchFrame = false;
    }
    await super.scheduleUpdate();
  }
}
