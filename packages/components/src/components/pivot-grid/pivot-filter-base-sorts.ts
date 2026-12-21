import { FILTER_STATE_VERSION, type WarPivotGridSortState, type WarPivotGridFilterState } from './pivot-filter-model-types.js';
import { createClone } from './pivot-filter-model-functions.js';
import type { WarPivotGridSortConfig, WarPivotGridFilter } from './pivot-filter-sort.js';
import { PivotFilterApplyBase } from './pivot-filter-base-filters.js';


/** Sort configuration and the sort and filter state snapshots. */
export class PivotFilterSortStateBase extends PivotFilterApplyBase {
  // ----------------------------------------------------------- sort state

  setSort(
    field: string,
    cfg: WarPivotGridSortConfig | undefined,
    reason = 'api',
  ): boolean {
    const previous = this.sorts.get(field);
    if (
      !this.host.emit(
        'before-sort-change',
        { fieldId: field, previous, current: cfg },
        true,
      )
    )
      return false;
    if (cfg) this.sorts.set(field, cfg);
    else this.sorts.delete(field);
    this.host.emit('sort-change', {
      fieldId: field,
      previous,
      current: cfg,
      reason,
    });
    this.host.changed();
    return true;
  }


  sortState(): WarPivotGridSortState {
    const fields: Record<string, WarPivotGridSortConfig> = {};
    for (const [f, c] of this.sorts) {
      const { comparator, ...rest } = c;
      void comparator;
      fields[f] = createClone(rest);
    }
    return { version: FILTER_STATE_VERSION, fields };
  }


  setSortState(state: unknown, known: (field: string) => boolean): void {
    const s = state as Partial<WarPivotGridSortState> | undefined;
    if (!s || s.version !== FILTER_STATE_VERSION)
      throw new Error(
        `war-pivot-grid: unsupported sort state version ${String(s?.version)} (this build reads ${FILTER_STATE_VERSION})`,
      );
    const next = new Map<string, WarPivotGridSortConfig>();
    for (const [f, c] of Object.entries(s.fields ?? {})) {
      if (!known(f)) {
        this.host.warn(`ignored sort state for unknown field "${f}"`);
        continue;
      }
      const prior = this.sorts.get(f);
      next.set(f, {
        ...c,
        ...(prior?.comparator ? { comparator: prior.comparator } : {}),
      });
    }
    const previous = new Map(this.sorts);
    if (
      !this.host.emit(
        'before-sort-change',
        { fieldId: '*', previous: this.sortState(), current: s },
        true,
      )
    )
      return;
    this.sorts = next;
    this.host.emit('sort-change', {
      fieldId: '*',
      previous: Object.fromEntries(previous),
      current: Object.fromEntries(next),
      reason: 'setState',
    });
    this.host.changed();
  }


  filterState(): WarPivotGridFilterState {
    const filters: Record<string, WarPivotGridFilter[]> = {};
    for (const f of new Set([
      ...this.filters.keys(),
      ...this.host.memberFilters().keys(),
    ])) {
      const list = this.getFilters(f);
      if (list.length) filters[f] = createClone([...list]);
    }
    const report: Record<string, unknown[]> = {};
    for (const [f, v] of this.report) report[f] = [...v];
    return { version: FILTER_STATE_VERSION, filters, report };
  }
}
