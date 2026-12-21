import { DataListBaseRequestRetry } from './data-list-base-request-retry.js';
import { getDataListHost } from './data-list-host.js';
import { applyAccept, invalidateCache, applyMutate, handleRequest } from './data-list-requests-mutations.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListMutation, WarDataListMutationResult, WarDataListRequest } from './types.js';

export class DataListBaseRequestsMutations extends DataListBaseRequestRetry {
  private createRequest(run: RequestRun): WarDataListRequest { return handleRequest(getDataListHost(this), run); }

  private applySource(value: unknown): void { applyAccept(getDataListHost(this), value); }

  /**
   * Applies a change at once and runs `commit`. If commit rejects, exactly that
   * change is reverted. Mutations on one key run in order; different keys are independent.
   */
  mutate(mutation: WarDataListMutation): Promise<WarDataListMutationResult> { return applyMutate(getDataListHost(this), mutation); }

  /** Removes cached pages; with a predicate only entries whose params match. */
  invalidateCache(predicate?: (params: unknown, key: string) => boolean,): number { return invalidateCache(getDataListHost(this), predicate); }
}
