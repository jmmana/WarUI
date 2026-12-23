import { DataListBaseLifecycle } from './data-list-base-lifecycle.js';
import { getDataListHost } from './data-list-host.js';
import { loadMore } from './data-list-loading-pages.js';

export class DataListBaseLoadingPages extends DataListBaseLifecycle {

  /** Loads the next chunk; concurrent calls and calls after the end are ignored. */
  loadMore(): void { loadMore(getDataListHost(this)); }
}
