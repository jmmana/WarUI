import { type TransferEntry } from './transfer-model.js';
import { TransferCache } from './transfer-load.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { type TransferLoadRequest } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferLoadingInternals {
  loadingInternal: boolean;
  loadError: unknown;
  requestId: number;
  abort: AbortController | undefined;
  loadedPage: number;
  pages: TransferCache<readonly unknown[]> | undefined;
  lastParams: TransferLoadRequest | undefined;
  total: number | undefined;
  loadTimer: ReturnType<typeof setTimeout> | undefined;
  delayed: boolean;
  excluded: Set<unknown>;
  allMatching: boolean;
  serverTimer: ReturnType<typeof setTimeout> | undefined;
  renderText(side: string, e: TransferEntry): WarTransferListTemplateResult;
  renderLabel(side: string, e: TransferEntry): WarTransferListTemplateResult | string;
}
