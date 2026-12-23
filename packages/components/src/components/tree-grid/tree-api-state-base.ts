import { TreeApi } from './tree-api.js';
import type { ExpansionChangeDetail, TreeApiProps } from './tree-api-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeApiState } from './tree-api-state.js';

/** Fields and wiring of the api state: batching counters, guards and callbacks. */
export abstract class TreeApiStateBase {
  abstract guard(
    kind:
      | 'expand'
      | 'collapse'
      | 'select'
      | 'editStart'
      | 'sortChange'
      | 'editCommit',
    detail: unknown,
    key?: string,
  ): boolean | Promise<boolean>;
  protected abstract listenExpansion(grid: WarTreeGrid): void;
  protected abstract listenSort(grid: WarTreeGrid): void;
  protected abstract listenSelection(grid: WarTreeGrid): void;
  protected abstract listenEdits(grid: WarTreeGrid): void;
  /** Runs a change without reporting it through the change callbacks. */
  silently<T>(fn: () => T): T {
    return this.quiet(fn);
  }



  protected handle: TreeApi | undefined;



  protected ready = false;



  protected defaultsApplied = false;



  protected applying = false;



  protected notifyExpanded(detail: ExpansionChangeDetail): void {
    this.g.onExpandedChange?.(detail);
    this.g.onExpandedKeysChange?.(detail);
  }



  protected controlledExp: boolean | undefined;



  protected controlledSel: boolean | undefined;



  protected warnedSwitch = new Set<string>();




  constructor(protected readonly grid: WarTreeGrid) {
    (grid.model.opt as Record<string, unknown>)['guard'] = (
      kind: Parameters<TreeApiState['guard']>[0],
      detail: unknown,
      key?: string,
    ) => this.guard(kind, detail, key);
    this.listenExpansion(grid);
    this.listenSort(grid);
    this.listenSelection(grid);
    this.listenEdits(grid);
  }




  protected get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }




  /** The imperative handle, available from construction. */
  get api(): TreeApi {
    return (this.handle ??= new TreeApi(this.grid, this as unknown as TreeApiState));
  }




  dispose(): void {
    if (this.g.apiRef) this.g.apiRef.current = null;
    this.ready = false;
  }




  protected mwOffs: (() => void)[] = [];




  protected pendingGuards = new Map<string, Promise<unknown>>();



  silentDepth = 0;




  // ------------------------------------------------------------- batches
  protected batchDepth = 0;



  protected batchRollback = false;



  batchId: string | undefined;



  protected batchSeq = 0;



  protected batchQueue = new Map<string, { detail: unknown; count: number }>();



  protected batchSnapshot: ReturnType<WarTreeGrid['getState']> | undefined;



  protected flushing = false;



  rollingBack = false;



  pendingAnnounce = false;



  get batching(): boolean {
    return this.batchDepth > 0 || this.rollingBack;
  }




  protected quiet<T>(fn: () => T): T {
    const was = this.applying;
    this.applying = true;
    try {
      return fn();
    } finally {
      this.applying = was;
    }
  }
}
