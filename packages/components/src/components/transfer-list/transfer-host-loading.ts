import { TransferCache } from './transfer-load.js';
import { type TransferLoadRequest } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferLoadingInternals {
  isLoadingInternal: boolean;
  loadError: unknown;
  requestId: number;
  abort: AbortController | undefined;
  loadedPage: number;
  pages: TransferCache<readonly unknown[]> | undefined;
  lastParams: TransferLoadRequest | undefined;
  total: number | undefined;
  loadTimer: ReturnType<typeof setTimeout> | undefined;
  isDelayed: boolean;
  excluded: Set<unknown>;
  isAllMatching: boolean;
  serverTimer: ReturnType<typeof setTimeout> | undefined;
}
