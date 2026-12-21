import { FILTER_STATE_VERSION } from './pivot-filter-model-types.js';
import type { WarPivotGridFilterState } from './pivot-filter-model-types.js';
import { getFilterError, type WarPivotGridFilter } from './pivot-filter-sort.js';
import { PivotFilterSortStateBase } from './pivot-filter-base-sorts.js';


/** Restoring a saved filter state. */
export class PivotFilterRestoreBase extends PivotFilterSortStateBase {
  /** Validates before applying anything: all or nothing. */
  setFilterState(
    state: unknown,
    known: (field: string) => boolean,
  ): { ok: boolean; errors: string[] } {
    const s = state as Partial<WarPivotGridFilterState> | undefined;
    if (!s || typeof s !== 'object')
      return { ok: false, errors: ['state must be an object'] };
    if (s.version !== FILTER_STATE_VERSION)
      return {
        ok: false,
        errors: [
          `unsupported filter state version ${String(s.version)} (this build reads ${FILTER_STATE_VERSION})`,
        ],
      };
    const errors = this.stateErrors(s, known);
    if (errors.length) {
      this.host.emit('filter-rejected', { reason: 'invalid state', errors });
      return { ok: false, errors };
    }
    if (
      !this.host.emit(
        'before-filter-apply',
        { field: '*', previous: this.filterState(), filters: s },
        true,
      )
    )
      return { ok: false, errors: ['cancelled'] };
    this.snapshot();
    this.restoreFilters(s);
    this.host.emit('filter-change', {
      field: '*',
      previous: undefined,
      current: this.filterState(),
    });
    this.host.changed();
    return { ok: true, errors: [] };
  }


  /** Problems of a filter state: unknown fields, bad lists, invalid filters. */
  protected stateErrors(
    s: Partial<WarPivotGridFilterState>,
    known: (field: string) => boolean,
  ): string[] {
    const errors: string[] = [];
    for (const [f, list] of Object.entries(s.filters ?? {})) {
      if (!known(f)) errors.push(`unknown field "${f}"`);
      if (!Array.isArray(list))
        errors.push(`filters of "${f}" must be an array`);
      else
        for (const x of list) {
          const e = getFilterError(x);
          if (e) errors.push(`${f}: ${e}`);
        }
    }
    return errors;
  }


  /** Replaces every filter and report selection with those of a state. */
  protected restoreFilters(s: Partial<WarPivotGridFilterState>) {
    this.filters.clear();
    for (const f of [...this.host.memberFilters().keys()])
      this.host.setMemberFilter(f, undefined);
    for (const [f, list] of Object.entries(s.filters ?? {})) {
      const rest: WarPivotGridFilter[] = [];
      for (const x of list) {
        if (x.type === 'members') {
          if (x.include)
            this.host.setMemberFilter(f, {
              type: 'include',
              values: [...x.include],
            });
          else if (x.exclude)
            this.host.setMemberFilter(f, {
              type: 'exclude',
              values: [...x.exclude],
            });
        } else rest.push(x);
      }
      if (rest.length) this.filters.set(f, rest);
    }
    this.report = new Map(
      Object.entries(s.report ?? {}).map(([k, v]) => [k, [...v]]),
    );
  }
}
