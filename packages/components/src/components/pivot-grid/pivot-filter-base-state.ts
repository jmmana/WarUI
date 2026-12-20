import { type WarPivotGridFilter, type WarPivotGridSortConfig, validateFilter, memberText } from './pivot-filter-sort.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import type { WarPivotGridFilterStep, PivotFilterHost, WarPivotGridClearOptions } from './pivot-filter-model-types.js';
import { clone } from './pivot-filter-model-functions.js';

/** Filter, sort and report state with its queries and undo. */
export class PivotFilterStateBase {
  protected filters = new Map<string, WarPivotGridFilter[]>();

  protected sorts = new Map<string, WarPivotGridSortConfig>();

  /** Selected members of each report filter (include list). */
  protected report = new Map<string, unknown[]>();

  protected undo: {
    filters: Map<string, WarPivotGridFilter[]>;
    sorts: Map<string, WarPivotGridSortConfig>;
    report: Map<string, unknown[]>;
    members: [string, { type: 'include' | 'exclude'; values: unknown[] }][];
  }[] = [];

  protected steps: WarPivotGridFilterStep[] = [];

  notice = '';


  constructor(protected readonly host: PivotFilterHost) {}


  /** Seeds sorts and filters from `fields[]` settings. */
  seed(
    fields: readonly {
      name: string;
      sortOrder?: 'asc' | 'desc' | 'none';
      sortMode?: WarPivotGridSortConfig['mode'];
      sortByMeasure?: string;
      sortByColumnPath?: readonly string[];
      tieBreaker?: 'label' | 'dataOrder';
      unlistedMembersPosition?: 'first' | 'last';
      comparator?: WarPivotGridSortConfig['comparator'];
      customOrder?: readonly unknown[];
      filter?: unknown;
    }[],
  ): void {
    this.sorts.clear();
    for (const f of fields) {
      if (f.sortMode || f.sortOrder === 'none')
        this.sorts.set(f.name, {
          mode: f.sortMode ?? 'label',
          order: f.sortOrder ?? 'asc',
          ...(f.sortByMeasure ? { measure: f.sortByMeasure } : {}),
          ...(f.sortByColumnPath ? { columnPath: f.sortByColumnPath } : {}),
          ...(f.tieBreaker ? { tieBreaker: f.tieBreaker } : {}),
          ...(f.unlistedMembersPosition
            ? { unlistedMembersPosition: f.unlistedMembersPosition }
            : {}),
          ...(f.comparator ? { comparator: f.comparator } : {}),
          ...(f.customOrder ? { customOrder: f.customOrder.map(String) } : {}),
        });
      if (f.filter && !validateFilter(f.filter))
        this.filters.set(f.name, [f.filter as WarPivotGridFilter]);
    }
  }


  // ------------------------------------------------------------- queries

  getFilters(field: string): readonly WarPivotGridFilter[] {
    const list = [...(this.filters.get(field) ?? [])];
    const m = this.host.memberFilters().get(field);
    if (m)
      list.unshift(
        m.type === 'include'
          ? { type: 'members', include: m.values }
          : { type: 'members', exclude: m.values },
      );
    return list;
  }


  activeFields(): string[] {
    const out = new Set<string>([...this.filters.keys()]);
    for (const f of this.host.memberFilters().keys()) out.add(f);
    for (const f of this.report.keys()) out.add(f);
    return [...out].filter(
      (f) => this.getFilters(f).length || this.report.get(f)?.length,
    );
  }


  hasFilter(field: string): boolean {
    return this.activeFields().includes(field);
  }


  getReportSelection(field: string): readonly unknown[] {
    return this.report.get(field) ?? [];
  }


  getSort(field: string): WarPivotGridSortConfig | undefined {
    return this.sorts.get(field);
  }


  sortFields(): string[] {
    return [...this.sorts.keys()];
  }


  clearable(options: WarPivotGridClearOptions = {}): string[] {
    const out = this.activeFields().filter(
      (f) =>
        (options.includeReportFilters !== false ||
          !this.host.reportFilters().some((r) => r.field === f)) &&
        !(options.preserveLocked !== false && this.host.locked(f)),
    );
    if (options.includeSorts) out.push(...this.sortFields());
    return out;
  }


  // ---------------------------------------------------------------- undo

  protected snapshot(): void {
    this.undo.push({
      filters: new Map([...this.filters].map(([k, v]) => [k, clone(v)])),
      sorts: new Map(this.sorts),
      report: new Map([...this.report].map(([k, v]) => [k, [...v]])),
      members: [...this.host.memberFilters()].map(([k, v]) => [
        k,
        { type: v.type, values: [...v.values] },
      ]),
    });
    if (this.undo.length > 50) this.undo.shift();
  }


  canUndo(): boolean {
    return this.undo.length > 0;
  }


  undoLast(): boolean {
    const s = this.undo.pop();
    if (!s) return false;
    this.filters = s.filters;
    this.sorts = s.sorts;
    this.report = s.report;
    const now = [...this.host.memberFilters().keys()];
    for (const f of now) this.host.setMemberFilter(f, undefined);
    for (const [f, v] of s.members) this.host.setMemberFilter(f, v);
    this.host.emit('filter-undo', {});
    this.host.changed();
    return true;
  }
}
