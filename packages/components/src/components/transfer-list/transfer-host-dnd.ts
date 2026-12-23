import { type TransferKey } from './transfer-model.js';
import { type DragState, type DragOver, type Buckets } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferDndInternals {
  drag: DragState | undefined;
  over: DragOver | undefined;
  grab: | {
        side: string;
        canon: unknown;
        key: TransferKey;
        snapshot: Buckets;
        start: number;
      }
    | undefined;
  sourceOrder: unknown[];
  announcedAt: number;
  ghostX: number;
  ghostY: number;
  listeners: Array<[string, EventListener]>;
  getPinnedKey: (k: unknown) => boolean;
  log: string[];
}
