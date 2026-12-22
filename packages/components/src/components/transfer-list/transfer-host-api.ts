import { type TransferKey } from './transfer-model.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { type TransferMiddleware, type TransferListPlugin, type TransferApi } from './transfer-api-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferApiInternals {
  bus: Map<string, Set<(...a: unknown[]) => void>>;
  api: TransferApi | undefined;
  isReady: boolean;
  silent: number;
  tx: number;
  txId: number;
  isTxDirty: boolean;
  txGate: Promise<void> | undefined;
  txRelease: (() => void) | undefined;
  pluginMap: Map<string, { plugin: TransferListPlugin; offs: (() => void)[]; slots: string[]; teardown?: (() => void) | undefined; }>;
  slots: Map<string, () => string | WarTransferListTemplateResult>;
  isInMiddleware: boolean;
  mw: Record<string, TransferMiddleware[]>;
  isWarned: boolean;
  lastQuery: Map<string, string>;
  lastPick?: TransferKey;
  searchSource: 'user' | 'api';
  sortSource: 'user' | 'api';
}
