import { dataViewFeatures as F } from './features.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import { setLoadState, key, getItemByKey } from './data-view-masonry-strip-index.js';
import type { WarDataViewLoadState, WarDataViewItem, WarDataViewKey, WarDataViewQuery, WarDataViewProvider, WarDataViewError, WarDataViewCallback } from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { visible, applyAcceptedRows, invalidateCache, remoteQuery } from './data-view-remote-requery.js';
import { handleFirstPaint, handlePartsLoad, getPendingParts } from './data-view-first-paint.js';
import { willUpdate } from './data-view-will-update.js';
import type { PropertyValues } from 'lit';
import { handleRequest, openSrc, fail, cancel, detachSource, notifyChanged, setItemField, batchUpdates } from './data-view-remote-mutations.js';
import { handleRemoteCall } from './data-view-remote-load.js';
import { refresh, retryQuery, retry } from './data-view-group-paging-polling.js';
import { grouped } from './data-view-remote-requery.js';
import { toggleGroup, pageCount, hasNextPage, goToPage, nextPage, previousPage, lastPage, togglePolling, resumePolling, polling, syncPoll, load, reload } from './data-view-group-paging-polling.js';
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

  getItemByKey(key: WarDataViewKey): WarDataViewItem | undefined {
    return getItemByKey(getDataViewHost(this), key);
  }

  /** @internal */ visible(): [WarDataViewKey, WarDataViewItem][] {
    return visible(getDataViewHost(this));
  }

  protected accept(rows: WarDataViewItem[], reason: string): void {
    applyAcceptedRows(getDataViewHost(this), rows, reason);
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

  get grouped(): boolean {
    return grouped(getDataViewHost(this));
  }

  /** Loads the contents of one remote group; other groups stay interactive. */
  loadGroup(key: string): Promise<void> {
    const host = getDataViewHost(this);
    return handleRemoteCall(host, (remote) => remote.loadGroup(host, key));
  }

  toggleGroup(key: string | string[]): void {
    toggleGroup(getDataViewHost(this), key);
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
    togglePolling(getDataViewHost(this));
  }

  resumePolling(): void {
    resumePolling(getDataViewHost(this));
  }

  get polling(): boolean {
    return polling(getDataViewHost(this));
  }

  protected schedulePoll(): void {
    syncPoll(getDataViewHost(this));
  }

  load(): Promise<void> {
    return load(getDataViewHost(this));
  }

  reload(): Promise<void> {
    return reload(getDataViewHost(this));
  }

  refresh(): Promise<void> {
    // A paged loader keeps its own cache: drop it and load the page again.
    const host = getDataViewHost(this);
    if (host.paging?.load) applyFeatureCall(host, 'paging', () => F.refreshPaging?.(host as never), undefined);
    return refresh(host);
  }

  /** Fetches facet options matching a query from the server and merges them in. */
  loadFacetOptions(id: string, query: string): Promise<void> {
    const host = getDataViewHost(this);
    return handleRemoteCall(host, (remote) => remote.loadFacetOptions(host, id, query));
  }

  /** Repeats the last server query. */
  retryQuery(): Promise<void> {
    return retryQuery(getDataViewHost(this));
  }

  retry(): Promise<void> {
    return retry(getDataViewHost(this));
  }

  protected start(refresh: boolean, query: WarDataViewQuery): Promise<void> {
    return openSrc(getDataViewHost(this), refresh, query);
  }

  protected request(
    source: Promise<WarDataViewItem[]> | WarDataViewProvider,
    refresh: boolean,
    query: WarDataViewQuery,
    revalidate = false,
  ): Promise<void> {
    return handleRequest(getDataViewHost(this), source, refresh, query, revalidate);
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
    if (!this.hasUpdated && (this.persistLayout || this.breakpoints))
      await handleFirstPaint(getDataViewHost(this));
    const pending = getPendingParts(getDataViewHost(this));
    if (pending.length) await handlePartsLoad(getDataViewHost(this), pending);
    await super.scheduleUpdate();
  }
}
