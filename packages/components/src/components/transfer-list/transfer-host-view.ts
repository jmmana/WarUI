import { type TransferEntry } from './transfer-model.js';
import { type TransferViewState } from './transfer-types.js';
import { type TransferWorkerLike } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferViewInternals {
  view: Record<string, TransferViewState>;
  raw: Map<string, string>;
  timers: Map<string, number>;
  pinned: Map<string, Set<unknown>>;
  lastCounts: Map<string, string>;
  remote: Map<string, TransferEntry[]>;
  remoteTotal: Map<string, number>;
  aborts: Map<string, AbortController>;
  viewTouched: Set<string>;
  worker: TransferWorkerLike | undefined;
  isWorkerFailed: boolean;
  workerId: number;
}
