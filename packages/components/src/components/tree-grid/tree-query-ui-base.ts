import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeQuery, TreeColumnFilter, TreeFilterCondition } from './tree-query.js';
import { treeStr } from './tree-model.js';

/** Timers, debounce, filter lookups and condition parsing of the query UI. */
export abstract class TreeQueryUiBase {
  protected timer: ReturnType<typeof setTimeout> | undefined;


  protected searchTimer: ReturnType<typeof setTimeout> | undefined;


  constructor(
    protected readonly grid: WarTreeGrid,
    protected readonly q: TreeQuery,
  ) {}


  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.searchTimer);
  }


  protected get debounce(): number {
    return this.grid.filterDebounceMs ?? 200;
  }


  // ------------------------------------------------------------- header

  protected multiKey(event: MouseEvent | KeyboardEvent): boolean {
    return (
      event.shiftKey ||
      (this.grid.multiSortKey === 'ctrl' && (event.ctrlKey || event.metaKey))
    );
  }


  // ------------------------------------------------------- filter model

  columnFilter(id: string): TreeColumnFilter | undefined {
    const c = this.q.normalizeFilter(this.grid.filterModel, false).columns[id];
    return c;
  }


  protected show(id: string, value: unknown): string {
    if (value === undefined || value === null) return '';
    const def = this.q.columnDef(id);
    const type = this.q.filterTypeOf(def);
    if (type === 'date' && typeof value === 'number')
      return new Date(value).toISOString().slice(0, 10);
    if (type === 'number' && typeof value === 'number')
      return new Intl.NumberFormat(this.grid.colsUi.cols.locale, {
        useGrouping: false,
        maximumFractionDigits: 20,
      }).format(value);
    return treeStr(value);
  }


  protected columnFilterRaw(id: string): unknown {
    return (
      this.grid.filterModel as
        { columns?: Record<string, { custom?: unknown }> } | undefined
    )?.columns?.[id]?.custom;
  }


  /** The conditions a draft makes, or undefined when an input is invalid. */
  protected build(
    id: string,
    d: {
      operator?: string;
      value?: string;
      valueTo?: string;
      join?: 'AND' | 'OR';
      operator2?: string;
      value2?: string;
    },
  ): { filter: TreeColumnFilter | null; invalid: boolean } {
    const { first, second } = this.parseConditionDraft(id, d);
    if (first.invalid || second.invalid) return { filter: null, invalid: true };
    const conditions = [first.cond, second.cond].filter(
      (c): c is TreeFilterCondition => !!c,
    );
    if (!conditions.length) return { filter: null, invalid: false };
    return {
      filter: {
        conditions,
        ...(conditions.length > 1 ? { join: d.join ?? 'AND' } : {}),
      },
      invalid: false,
    };
  }


  /** Parses the draft of a condition into a condition or an invalid flag. */
  protected parseConditionDraft(
    id: string,
    d: {
      operator?: string;
      value?: string;
      valueTo?: string;
      join?: 'AND' | 'OR';
      operator2?: string;
      value2?: string;
    },
  ) {
    const def = this.q.columnDef(id);
    const make = (op: string, a?: string, b?: string) => {
      if (op === 'blank' || op === 'notBlank')
        return {
          cond: { operator: op } as TreeFilterCondition,
          invalid: false,
        };
      if (op === 'in') {
        const list = (a ?? '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
        return list.length
          ? { cond: { operator: op, value: list }, invalid: false }
          : { cond: null, invalid: false };
      }
      if (a === undefined || a === '') return { cond: null, invalid: false };
      const v = this.q.parseInput(def, a);
      if (v === null) return { cond: null, invalid: true };
      if (op === 'between') {
        if (b === undefined || b === '') return { cond: null, invalid: false };
        const w = this.q.parseInput(def, b);
        if (w === null) return { cond: null, invalid: true };
        return { cond: { operator: op, value: v, valueTo: w }, invalid: false };
      }
      return { cond: { operator: op, value: v }, invalid: false };
    };
    const first = make(
      d.operator ?? this.q.defaultOperator(def),
      d.value,
      d.valueTo,
    );
    const second = d.operator2
      ? make(d.operator2, d.value2)
      : { cond: null, invalid: false };
    return { first, second };
  }
}
