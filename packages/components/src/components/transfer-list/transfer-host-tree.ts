import { type TransferFieldNames } from './transfer-model.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferTreeInternals {
  tree: Map<unknown, { depth: number; parent: unknown; children: unknown[]; }>;
  flatten(items: readonly unknown[], fn: TransferFieldNames): unknown[];
}
