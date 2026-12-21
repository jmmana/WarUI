import { type TransferEntry } from './transfer-model.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferLoadingInternals {
  loadedPage: number;
  excluded: Set<unknown>;
  allMatching: boolean;
  serverFilter(q: string): void;
  load(kind: 'initial' | 'page' | 'filter' | 'more' | 'retry', attempt?: number): Promise<void>;
  renderText(side: string, e: TransferEntry): WarTransferListTemplateResult;
  renderLabel(side: string, e: TransferEntry): WarTransferListTemplateResult | string;
}
