import type {
  TreeView,
  Criteria,
  TreeQueryProps,
  TreeFilterMode,
  TreeServerRequest,
  TreeServerResponse,
} from './tree-query-types.js';
import type { TreeNode } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeQueryState } from './tree-query-state.js';

/** State, column lookups and announcements of the query controller. */
export abstract class TreeQueryBase extends TreeQueryState {
  protected viewKey = '';

  protected cachedView: TreeView | undefined;

  protected lastEval:
    { key: string; criteria: Criteria; direct: Set<string> } | undefined;

  protected sortKey = '';

  protected sortCache = new Map<string, readonly TreeNode[]>();

  protected lastGood = new Map<string, readonly TreeNode[]>();

  protected comparatorFailed = false;

  protected criteriaKey = '';

  protected sortApplied = '[]';

  protected timer: ReturnType<typeof setTimeout> | undefined;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected metrics: {
    operation: string;
    durationMs: number;
    nodes: number;
  }[] = [];

  protected snapshot: string[] | undefined;

  protected searchKey = '';

  protected searchList: string[] = [];

  protected searchSet = new Set<string>();

  protected collatorCache = new Map<string, Intl.Collator>();

  protected requestId = 0;

  protected abort: AbortController | undefined;

  protected serverKey = '';

  protected serverMatchCount: number | undefined;

  protected lastExpandKey = '';

  protected searchTerm = '';

  constructor(protected readonly grid: WarTreeGrid) {
    super();
    grid.model.viewVersion = () =>
      `${this.version}:${grid.selection.version}:${this.g.page ?? 0}:${this.g.pageSize ?? 25}:${this.g.pagination ? 1 : 0}:${this.g.showSelectedOnly ? 1 : 0}:${grid.sortModel.length}`;
    grid.model.viewIdentity = () =>
      !this.server &&
      !this.view()?.visible &&
      !this.grid.sortModel.length &&
      !(this.g.showSelectedOnly && this.grid.selection.mode !== 'none') &&
      !this.rootsPaged();
    grid.model.view = {
      list: (list, parent) => this.list(list, parent),
    };
  }

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.announceTimer);
    this.abort?.abort();
  }

  protected fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }

  // ----------------------------------------------------------- settings

  protected get g(): WarTreeGrid & TreeQueryProps {
    return this.grid;
  }

  protected get mode(): TreeFilterMode {
    const m = this.g.filterMode;
    return m === 'descendants' || m === 'leaves' ? m : 'ancestors';
  }

  protected get server(): boolean {
    return this.g.operationsMode === 'server' && !!this.serverSource;
  }

  protected get serverSource():
    | { getChildren(r: TreeServerRequest): Promise<TreeServerResponse> }
    | undefined {
    const ds = this.grid.dataSource as
      { getChildren?: unknown } | null | undefined;
    return typeof ds?.getChildren === 'function'
      ? (ds as {
          getChildren(r: TreeServerRequest): Promise<TreeServerResponse>;
        })
      : undefined;
  }
}
