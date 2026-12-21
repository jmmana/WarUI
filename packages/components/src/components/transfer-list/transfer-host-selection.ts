import { TransferHistory, type TransferSnapshot } from './transfer-state.js';
import { type Buckets } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferSelectionInternals {
  cancelled: boolean;
  pruneToVisible(): void;
  touchedInternal: boolean;
  submittedInternal: boolean;
  custom: string;
  base: TransferSnapshot | undefined;
  shown: Array<{ type: string; message: string }> | undefined;
  hist: TransferHistory;
  replaying: boolean;
  snap(b?: Buckets): TransferSnapshot;
  readonly minN: number | undefined;
  readonly maxN: number | undefined;
}
