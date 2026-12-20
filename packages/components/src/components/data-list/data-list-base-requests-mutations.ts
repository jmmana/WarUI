import { DataListBaseRequestRetry } from './data-list-base-request-retry.js';
import { getDataListHost } from './data-list-host.js';
import { accept,cached,clientCount,decideMode,finish,indexOfKey,invalidateCache,mutate,request,runMutation,settleMutation } from './data-list-requests-mutations.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListKey,WarDataListMutation,WarDataListMutationResult,WarDataListProvider,WarDataListRequest,WarDataListResponse } from './types.js';

export class DataListBaseRequestsMutations extends DataListBaseRequestRetry {
  private request(run: RequestRun): WarDataListRequest { return request(getDataListHost(this), run); }

  private clientCount(): number { return clientCount(getDataListHost(this)); }

  /** Auto mode decides from the first response total; unknown totals use the server. */
  private decideMode(response: WarDataListResponse, run: RequestRun): boolean { return decideMode(getDataListHost(this), response, run); }

  private finish(run: RequestRun): void { finish(getDataListHost(this), run); }

  private accept(value: unknown): void { accept(getDataListHost(this), value); }

  private cached(run: RequestRun, provider: WarDataListProvider, request: WarDataListRequest,): Promise<WarDataListResponse> { return cached(getDataListHost(this), run, provider, request); }

  /**
   * Applies a change at once and runs `commit`. If commit rejects, exactly that
   * change is reverted. Mutations on one key run in order; different keys are independent.
   */
  mutate(mutation: WarDataListMutation): Promise<WarDataListMutationResult> { return mutate(getDataListHost(this), mutation); }

  private indexOfKey(key: WarDataListKey): number { return indexOfKey(getDataListHost(this), key); }

  private runMutation(mutation: WarDataListMutation,): Promise<WarDataListMutationResult> { return runMutation(getDataListHost(this), mutation); }

  private settleMutation(result: WarDataListMutationResult,): WarDataListMutationResult { return settleMutation(getDataListHost(this), result); }

  /** Removes cached pages; with a predicate only entries whose params match. */
  invalidateCache(predicate?: (params: unknown, key: string) => boolean,): number { return invalidateCache(getDataListHost(this), predicate); }
}
