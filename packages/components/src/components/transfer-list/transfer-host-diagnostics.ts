import { type TransferKey } from './transfer-model.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferDiagnosticsInternals {
  warn(code: string, message: string): void;
  focusPlan(from: string, to: string, keys: readonly TransferKey[], trigger: string): { side: string; canon: unknown; button?: string } | undefined;
  movedMark(to: string, keys: readonly TransferKey[]): void;
}
