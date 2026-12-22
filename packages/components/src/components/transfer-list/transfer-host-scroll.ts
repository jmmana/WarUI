import { TransferCache } from './transfer-load.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferScrollInternals {
  scrollTopInternal: Map<string, number>;
  isListScrolling: boolean;
  scrollTimer: ReturnType<typeof setTimeout> | undefined;
  heights: TransferCache<number> | undefined;
  perfLog: Array<Record<string, unknown>>;
  perfN: number;
}
