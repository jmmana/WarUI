import { type TransferEntry } from './transfer-model.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferViewInternals {
  remote: Map<string, TransferEntry[]>;
}
