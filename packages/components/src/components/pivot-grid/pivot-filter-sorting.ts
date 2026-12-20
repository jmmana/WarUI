import { type WarPivotGridResult, type PivotAxisNode, pivotCellKey } from './pivot-engine.js';
import { sortNodes, type WarPivotGridSortConfig } from './pivot-filter-sort.js';
import { PivotFilterPredicateBase } from './pivot-filter-base-predicate.js';


/** Filters, sorts, report filters and their state. */
export class PivotFilterModel extends PivotFilterPredicateBase {
  /** Whether any aggregate-based filter or sort needs the data. */
  get hasState(): boolean {
    return this.activeFields().length > 0 || this.sorts.size > 0;
  }


  // ---------------------------------------------------------------- sorting

  /** A copy of the result with the member order of every sorted field. */
  sortResult(
    result: WarPivotGridResult,
    firstIndex: (field: string, key: string, label?: string) => number,
    onError: (field: string, error: unknown) => void,
  ): WarPivotGridResult {
    const autos = [...this.filters].filter(([, l]) =>
      l.some((f) => f.type === 'topN' && f.autoSort),
    );
    if (!this.sorts.size && !autos.length) return result;
    const run = { result, firstIndex, onError };
    return {
      ...result,
      rowTree: this.sortTree(result.rowTree, 'rows', run),
      colTree: this.sortTree(result.colTree, 'columns', run),
    };
  }


  /** A copy of one axis tree with the children of every sorted level ordered. */
  protected sortTree(
    root: PivotAxisNode,
    axis: 'rows' | 'columns',
    run: {
      result: WarPivotGridResult;
      firstIndex: (field: string, key: string, label?: string) => number;
      onError: (field: string, error: unknown) => void;
    },
  ): PivotAxisNode {
    const { result, firstIndex, onError } = run;
    const locale = this.host.locale();
    const copy = (n: PivotAxisNode): PivotAxisNode => {
      const childLevel = n.children[0]?.level ?? '';
      const base = childLevel.includes('.')
        ? childLevel.slice(0, childLevel.indexOf('.'))
        : childLevel;
      const cfg =
        this.sorts.get(childLevel) ?? this.sorts.get(base) ?? this.autoSort(base);
      const kids = n.children.map(copy);
      const first = kids[0];
      if (!cfg || !first || kids.length < 2) return { ...n, children: kids };
      const field = this.sorts.get(childLevel) ? childLevel : base;
      const vi = this.measureIndex(cfg.measure);
      const sorted = sortNodes(kids, cfg, {
        locale,
        measure: (node) => {
          if (axis === 'rows') {
            const col = cfg.columnPath ?? [];
            return result.cells[pivotCellKey(node.path, [...col])]?.[vi];
          }
          return result.cells[pivotCellKey([], node.path)]?.[vi];
        },
        firstIndex: (node) => firstIndex(field, node.key, node.label),
        onError: (e) => onError(field, e),
        warn: (m) => this.host.warn(m),
      });
      return { ...n, children: sorted };
    };
    return copy(root);
  }


  protected autoSort(field: string): WarPivotGridSortConfig | undefined {
    const f = this.filters
      .get(field)
      ?.find((x) => x.type === 'topN' && x.autoSort);
    if (f?.type !== 'topN') return undefined;
    return {
      mode: 'value',
      ...(f.measure ? { measure: f.measure } : {}),
      order: f.direction === 'bottom' ? 'asc' : 'desc',
    };
  }


  /** Drops column paths that no longer exist; returns the fields reverted. */
  validatePaths(result: WarPivotGridResult): string[] {
    const reverted: string[] = [];
    for (const [field, cfg] of this.sorts) {
      if (!cfg.columnPath?.length) continue;
      let node: PivotAxisNode | undefined = result.colTree;
      for (const k of cfg.columnPath)
        node = node?.children.find((c) => c.key === k);
      if (!node) {
        const { columnPath, ...rest } = cfg;
        void columnPath;
        this.sorts.set(field, rest);
        reverted.push(field);
      }
    }
    return reverted;
  }


  notifyReverted(fields: string[]): void {
    for (const f of fields)
      this.host.emit('sort-change', {
        fieldId: f,
        previous: undefined,
        current: this.sorts.get(f),
        reason: 'pathInvalidated',
      });
  }
}
