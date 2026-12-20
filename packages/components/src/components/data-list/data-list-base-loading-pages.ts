import { DataListBaseLifecycle } from './data-list-base-lifecycle.js';
import { getDataListHost } from './data-list-host.js';
import { acceptMore,failure,loadMore,onListScroll,validateResponse } from './data-list-loading-pages.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListRequest,WarDataListResponse } from './types.js';

export class DataListBaseLoadingPages extends DataListBaseLifecycle {
  private acceptMore(response: WarDataListResponse, request: WarDataListRequest,): void { acceptMore(getDataListHost(this), response, request); }

  /** Loads the next chunk; concurrent calls and calls after the end are ignored. */
  loadMore(): void { loadMore(getDataListHost(this)); }

  private onListScroll(event: Event): void { onListScroll(getDataListHost(this), event); }

  private validateResponse(value: unknown, count: number): WarDataListResponse { return validateResponse(getDataListHost(this), value, count); }

  private failure(run: RequestRun, error: unknown, attempt: number): void { failure(getDataListHost(this), run, error, attempt); }
}
