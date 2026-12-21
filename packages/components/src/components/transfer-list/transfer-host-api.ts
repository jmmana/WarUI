import { type TransferKey } from './transfer-model.js';
import { type TransferMiddleware } from './transfer-api-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferApiInternals {
  silent: number;
  tx: number;
  txId: number;
  inMw: boolean;
  mw: Record<string, TransferMiddleware[]>;
  lastQuery: Map<string, string>;
  lastPick?: TransferKey;
  searchSource: 'user' | 'api';
  sortSource: 'user' | 'api';
  emitBus(name: string, detail: unknown): void;
  stateChanged(cause: string): void;
  runMw(stage: string, items: TransferKey[], from: string, to: string, meta: Record<string, unknown>): Promise<{ aborted?: string; items: TransferKey[] }>;
}
