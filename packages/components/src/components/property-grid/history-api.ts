/** The history and transaction methods of `war-property-grid`. */
import { featureModule } from '../../base/features.js';
import type * as Grid from './features/grid.js';
import { PropertyGridApi } from './property-grid-api.js';
import type {
  WarPropertyHistoryEntry,
  WarPropertyHistoryExport,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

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
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.getHistoryLength(this as unknown as WarPropertyGrid) ?? 0;
  }

  /** Every step, the newest first, as frozen data; empty until drawn. */
  getHistory(): readonly WarPropertyHistoryEntry[] {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.getHistory(this as unknown as WarPropertyGrid) ?? [];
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
    const grid = featureModule<typeof Grid>(this, 'grid');
    grid?.setSavePoint(this as unknown as WarPropertyGrid);
  }

  /** The steps as data to keep; empty until drawn. */
  exportHistory(): WarPropertyHistoryExport {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return (
      grid?.getHistoryExport(this as unknown as WarPropertyGrid) ?? {
        version: 1,
        index: 0,
        entries: [],
      }
    );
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
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.isInTransaction(this as unknown as WarPropertyGrid) ?? false;
  }
}
