import { DataListBaseSelectionRender } from './data-list-base-selection-render.js';
import { getDataListHost } from './data-list-host.js';
import { applyAbortPending, load, handleRetry, handleRetryQuery, setServerError, setServerResult } from './data-list-server-query.js';
import type { WarDataListItem } from './types.js';

export class DataListBaseServerQuery extends DataListBaseSelectionRender {

  setServerResult(result: { items: WarDataListItem[]; total?: number; facetCounts?: Record<string, { value: unknown; count: number }[]>; requestId?: number; }): boolean { return setServerResult(getDataListHost(this), result); }

  setServerError(error: unknown, requestId?: number): void { setServerError(getDataListHost(this), error, requestId); }

  retryQuery(): void { handleRetryQuery(getDataListHost(this)); }

  abortPending(): void { applyAbortPending(getDataListHost(this)); }

  retry(): void { handleRetry(getDataListHost(this)); }

  private load(append = false): void { load(getDataListHost(this), append); }
}
