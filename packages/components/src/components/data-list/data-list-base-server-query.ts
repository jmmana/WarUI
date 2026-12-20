import { DataListBaseSelectionRender } from './data-list-base-selection-render.js';
import { getDataListHost } from './data-list-host.js';
import { abortPending,applyRestored,cancel,emptyStateView,load,requestServer,retry,retryQuery,setServerError,setServerResult,syncUrl } from './data-list-server-query.js';
import type { WarDataListItem } from './types.js';
import type { WarDataList } from './war-data-list.js';

export class DataListBaseServerQuery extends DataListBaseSelectionRender {
  private applyRestored(query: Partial<ReturnType<WarDataList['getQuery']>>,): void { applyRestored(getDataListHost(this), query); }

  private syncUrl(): void { syncUrl(getDataListHost(this)); }

  private requestServer(): void { requestServer(getDataListHost(this)); }

  setServerResult(result: { items: WarDataListItem[]; total?: number; facetCounts?: Record<string, { value: unknown; count: number }[]>; requestId?: number; }): boolean { return setServerResult(getDataListHost(this), result); }

  setServerError(error: unknown, requestId?: number): void { setServerError(getDataListHost(this), error, requestId); }

  retryQuery(): void { retryQuery(getDataListHost(this)); }

  private emptyStateView() { return emptyStateView(getDataListHost(this)); }

  private cancel(reason: 'superseded' | 'manual' | 'unmount'): void { cancel(getDataListHost(this), reason); }

  abortPending(): void { abortPending(getDataListHost(this)); }

  retry(): void { retry(getDataListHost(this)); }

  private load(append = false): void { load(getDataListHost(this), append); }
}
