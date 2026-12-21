import { type TransferKey } from './transfer-model.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferDndInternals {
  sourceOrder: unknown[];
  say(kind: string, vars?: Record<string, string | number>): void;
  reorder(side: string, keys: readonly TransferKey[], index: number, trigger: string): boolean;
}
