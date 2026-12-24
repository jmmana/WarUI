/** The history and transaction methods of `war-property-grid`. */
import { PropertyGridApi } from './property-grid-api.js';
import type {
  WarPropertyHistoryEntry,
  WarPropertyHistoryExport,
} from './property-grid-types.js';

export abstract class PropertyGridHistoryApi extends PropertyGridApi {
  /** Takes back the last change. */
  abstract undo(): Promise<boolean>;

  /** Applies again the last change that was taken back. */
  abstract redo(): Promise<boolean>;

  /** The steps held, to undo and to redo. */
  abstract getHistoryLength(): number;

  /** Every step, the newest first, as frozen data; empty until drawn. */
  abstract getHistory(): readonly WarPropertyHistoryEntry[];

  /** Undoes or redoes, as one change, until `index` steps are applied. */
  abstract goTo(index: number): Promise<boolean>;

  /** Drops the steps to undo and to redo. */
  abstract clearHistory(): Promise<void>;

  /**
   * Says the values are saved: `isDirty` is false until the values or the
   * place in the history leave this one. `markClean` compares values only.
   */
  markSavePoint(): void {
    this.markClean();
    this.getFromGrid((grid, host) => grid.setSavePoint(host), undefined);
  }

  /** The steps as data to keep; empty until drawn. */
  exportHistory(): WarPropertyHistoryExport {
    return this.getFromGrid((grid, host) => grid.getHistoryExport(host), {
      version: 1,
      index: 0,
      entries: [],
    });
  }

  /**
   * Puts exported steps back; the values are not touched. Rejects, changing
   * nothing, when the data does not fit these objects.
   */
  abstract importHistory(data: unknown): Promise<boolean>;

  /** Runs `run`; its writes are one change, one undo step, or nothing. */
  abstract transaction(run: () => unknown): Promise<boolean>;
  /** The same, with a name for the step. */
  abstract transaction(label: string, run: () => unknown): Promise<boolean>;
  /** Makes one undo step of the writes up to `commitTransaction`. */
  abstract beginTransaction(label?: string): Promise<boolean>;

  /** Ends the open transaction; false when there is none. */
  abstract commitTransaction(): Promise<boolean>;

  /** Writes back what the open transaction changed; false without one. */
  abstract rollbackTransaction(): Promise<boolean>;

  /** True between `beginTransaction` and its end. */
  abstract isInTransaction(): boolean;
}
