import { type TransferEntry } from './transfer-model.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferMemoInternals {
  rev: number;
  memo: Map<string, { sig: string; result: TransferEntry[]; query: string; }>;
  workerResult: Map<string, { query: string; keys: Set<unknown>; }>;
  readonly loc: string | undefined;
}
