import { DataListBaseRenderBody } from './data-list-base-render-body.js';
import { getDataListHost } from './data-list-host.js';
import { loadAttempt as attemptMethod,state as stateMethod } from './data-list-request-retry.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListState } from './types.js';

export class DataListBaseRequestRetry extends DataListBaseRenderBody {
  private state(state: WarDataListState): void { stateMethod(getDataListHost(this), state); }

  private attempt(run: RequestRun, attempt: number): Promise<void> { return attemptMethod(getDataListHost(this), run, attempt); }
}
