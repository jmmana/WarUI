import type { TreeColumnDef } from './tree-columns.js';
import type {
  TreeQueryColumn,
  TreeSortState,
  TreeSortItem,
} from './tree-query-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeQuerySearch } from './tree-query-search.js';

/** Sort model, cycling and header activation. */
export abstract class TreeQuerySortModel extends TreeQuerySearch {
  // ------------------------------------------------------------- sorting

  protected cycleOf(def: TreeColumnDef & TreeQueryColumn): TreeSortState[] {
    const raw = def.sortCycle ?? this.g.sortCycle;
    const list =
      typeof raw === 'string'
        ? raw.split(/[,>\s]+|→/).filter(Boolean)
        : raw
          ? [...raw]
          : ['asc', 'desc', 'none'];
    const ok = list.filter(
      (x): x is TreeSortState => x === 'asc' || x === 'desc' || x === 'none',
    );
    return ok.length ? ok : ['asc', 'desc', 'none'];
  }

  sortStateOf(colId: string): TreeSortState {
    return (
      (this.grid.sortModel as TreeSortItem[]).find((s) => s.colId === colId)
        ?.sort ?? 'none'
    );
  }

  priorityOf(colId: string): number {
    return (
      (this.grid.sortModel as TreeSortItem[]).findIndex(
        (s) => s.colId === colId,
      ) + 1
    );
  }

  /** The state a header activation moves a column to. */
  nextSort(colId: string): TreeSortState {
    const cycle = this.cycleOf(this.columnDef(colId));
    const at = cycle.indexOf(this.sortStateOf(colId));
    return cycle[(at + 1) % cycle.length]!;
  }

  protected normalizeSort(
    model: readonly unknown[],
    warn: boolean,
  ): TreeSortItem[] {
    const out: TreeSortItem[] = [];
    for (const raw of model) {
      const item = raw as Partial<TreeSortItem>;
      if (!item || typeof item.colId !== 'string') continue;
      if (!this.knownColumn(item.colId)) {
        if (warn)
          devWarn(
            'war-tree-grid',
            `sort model names unknown column "${item.colId}"; ignored.`,
            true,
          );
        continue;
      }
      if (item.sort !== 'asc' && item.sort !== 'desc') {
        if (warn)
          devWarn(
            'war-tree-grid',
            `invalid sort direction "${String(item.sort)}" for "${item.colId}"; ignored.`,
            true,
          );
        continue;
      }
      if (out.some((o) => o.colId === item.colId)) continue;
      out.push({ colId: item.colId, sort: item.sort });
    }
    const max = this.g.multiSort ? (this.g.maxSortColumns ?? 3) : 1;
    if (out.length > max) {
      if (warn)
        devWarn(
          'war-tree-grid',
          `sort model has ${out.length} keys; only ${max} are kept.`,
          true,
        );
      out.length = max;
    }
    return out;
  }

  getSortModel(): TreeSortItem[] {
    return (this.grid.sortModel as TreeSortItem[]).map((s) => ({ ...s }));
  }

  setSortModel(
    model: readonly unknown[],
    source: 'user' | 'api' | 'reset' = 'api',
  ): boolean {
    const next = this.normalizeSort(model ?? [], true);
    return this.commitSort(next, source);
  }

  clearSort(): boolean {
    return this.commitSort([], 'reset');
  }

  protected commitSort(
    next: TreeSortItem[],
    source: 'user' | 'api' | 'reset',
  ): boolean {
    const g = this.grid;
    const previous = this.getSortModel();
    if (JSON.stringify(next) === JSON.stringify(previous)) return false;
    const detail = { sortModel: next, previous, source };
    if (!this.fire('sort-changing', detail, true)) return false;
    if (this.grid.apiState.guard('sortChange', detail) !== true) return false;
    if (this.g.controlledSort && source === 'user') {
      this.fire('sort-changed', {
        ...detail,
        controlled: true,
      });
      return false;
    }
    g.sortModel = next;
    this.sortApplied = JSON.stringify(next);
    this.version++;
    this.fire('sort-changed', detail);
    g.requestUpdate();
    this.announce(`Sorted by ${this.describeSort(next)}`, true);
    return true;
  }

  protected describeSort(model: readonly TreeSortItem[]): string {
    if (!model.length) return 'none';
    return model
      .map((s) => {
        const def = this.columnDef(s.colId);
        return `${def.header ?? s.colId} ${s.sort === 'asc' ? 'ascending' : 'descending'}`;
      })
      .join(', then ');
  }

  /** A header activation; `multi` is true when the modifier is held. */
  activateHeader(colId: string, multi: boolean): void {
    const def = this.columnDef(colId);
    if (!this.isSortable(def)) return;
    const grid = this.g;
    const next = this.nextSort(colId);
    const model = this.getSortModel();
    const asMulti = grid.multiSort && (multi || grid.multiSortKey === 'always');
    const at = model.findIndex((s) => s.colId === colId);
    let result: TreeSortItem[];
    if (asMulti) {
      result = model;
      if (at >= 0) {
        if (next === 'none') result.splice(at, 1);
        else result[at] = { colId, sort: next };
      } else if (next !== 'none') {
        const max = grid.maxSortColumns ?? 3;
        while (result.length >= max) result.pop();
        result.push({ colId, sort: next });
      }
    } else result = next === 'none' ? [] : [{ colId, sort: next }];
    this.commitSort(result, 'user');
  }
}
