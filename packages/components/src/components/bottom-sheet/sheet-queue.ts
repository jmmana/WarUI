import type {
  WarBottomSheet,
  WarBottomSheetResult,
} from './war-bottom-sheet.js';

export interface WarBottomSheetQueueEntry {
  /** Resolves when the session ends, or as cancelled when removed first. */
  result: Promise<WarBottomSheetResult>;
  /** Removes a request that has not opened yet. */
  cancel(): boolean;
}

/** Opens requests one at a time, in arrival order. */
export function createBottomSheetQueue(): {
  readonly size: number;
  open(sheet: WarBottomSheet, data?: unknown): WarBottomSheetQueueEntry;
} {
  const waiting: (() => Promise<unknown>)[] = [];
  let busy = false;
  const drain = async (): Promise<void> => {
    if (busy) return;
    busy = true;
    for (let job = waiting.shift(); job; job = waiting.shift()) await job();
    busy = false;
  };
  return {
    get size() {
      return waiting.length;
    },
    open(sheet, data) {
      let settle!: (result: WarBottomSheetResult) => void;
      const result = new Promise<WarBottomSheetResult>((resolve) => {
        settle = resolve;
      });
      const job = () => sheet.openForResult(data).then(settle);
      waiting.push(job);
      void drain();
      return {
        result,
        cancel() {
          const index = waiting.indexOf(job);
          if (index < 0) return false;
          waiting.splice(index, 1);
          settle({
            cancelled: true,
            value: undefined,
            getSessionId: 0,
            reason: 'cancelled',
          });
          return true;
        },
      };
    },
  };
}
