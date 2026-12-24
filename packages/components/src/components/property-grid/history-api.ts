/** The history and transaction methods of `war-property-grid`. */
import { PropertyGridApi } from './property-grid-api.js';
import type {
  WarPropertyHistoryEntry,
  WarPropertyHistoryExport,
} from './property-grid-types.js';

export abstract class PropertyGridHistoryApi extends PropertyGridApi {
  /** Takes back the last change. */
  undo(): Promise<boolean> {
    return this.handle((grid, c) => grid.applyStep(c, 'undo'), false);
  }

  /** Applies again the last change that was taken back. */
  redo(): Promise<boolean> {
    return this.handle((grid, c) => grid.applyStep(c, 'redo'), false);
  }

  /** The steps held, to undo and to redo. */
  getHistoryLength(): number {
    return this.getFromGrid((grid, host) => grid.getHistoryLength(host), 0);
  }

  /** Every step, the newest first, as frozen data; empty until drawn. */
  getHistory(): readonly WarPropertyHistoryEntry[] {
    return this.getFromGrid((grid, host) => grid.getHistory(host), []);
  }

  /** Undoes or redoes, as one change, until `index` steps are applied. */
  goTo(index: number): Promise<boolean> {
    return this.handle((grid, c) => grid.applyJump(c, index), false);
  }

  /** Drops the steps to undo and to redo. */
  clearHistory(): Promise<void> {
    return this.handle((grid, c) => grid.applyClear(c.host), undefined);
  }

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
  importHistory(data: unknown): Promise<boolean> {
    return this.handle((grid, c) => grid.handleImport(c.host, data), false);
  }

  /** Runs `run`; its writes are one change, one undo step, or nothing. */
  transaction(run: () => unknown): Promise<boolean>;
  /** The same, with a name for the step. */
  transaction(label: string, run: () => unknown): Promise<boolean>;
  transaction(
    first: string | (() => unknown),
    second?: () => unknown,
  ): Promise<boolean> {
    return this.handle(
      (grid, c) => grid.applyTransaction(c, first, second),
      false,
    );
  }

  /** Makes one undo step of the writes up to `commitTransaction`. */
  beginTransaction(label?: string): Promise<boolean> {
    return this.handle((grid, c) => grid.openTransaction(c, label), false);
  }

  /** Ends the open transaction; false when there is none. */
  commitTransaction(): Promise<boolean> {
    return this.handle((grid, c) => grid.closeTransaction(c), false);
  }

  /** Writes back what the open transaction changed; false without one. */
  rollbackTransaction(): Promise<boolean> {
    return this.handle((grid, c) => grid.applyRollback(c), false);
  }

  /** True between `beginTransaction` and its end. */
  isInTransaction(): boolean {
    return this.getFromGrid((grid, host) => grid.isInTransaction(host), false);
  }
}
