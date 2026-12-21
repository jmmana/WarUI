import { type TransferEntry, type TransferKey } from './transfer-model.js';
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
  dndOn(): boolean;
  canReorder(side: string): boolean;
  inBucket(canon: unknown): boolean;
  say(kind: string, vars?: Record<string, string | number>): void;
  pointerDown(ev: PointerEvent, side: string, entry: TransferEntry): void;
  reorder(side: string, keys: readonly TransferKey[], index: number, trigger: string): boolean;
  grabKey(e: KeyboardEvent, side: string, index: number): boolean;
}
