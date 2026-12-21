import { TransferHistory, type TransferSnapshot } from './transfer-state.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferSelectionInternals {
  cancelled: boolean;
  filterInited: boolean;
  touchedInternal: boolean;
  submittedInternal: boolean;
  custom: string;
  base: TransferSnapshot | undefined;
  shown: Array<{ type: string; message: string }> | undefined;
  vErr: Array<{ type: string; message: string }>;
  aErr: Array<{ type: string; message: string }>;
  vSig: string;
  vState: string;
  aSeq: number;
  aTimer: ReturnType<typeof setTimeout> | undefined;
  aPending: boolean;
  stateSig: string;
  hist: TransferHistory;
  replaying: boolean;
  restoring: boolean;
  pendingScroll: Record<string, unknown> | undefined;
  readonly minN: number | undefined;
  readonly maxN: number | undefined;
}
