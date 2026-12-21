import type { WarPivotGridClearOptions } from './pivot-filter-model-types.js';
import { type WarPivotGridFilter, isBoundsSwapped, getFilterError } from './pivot-filter-sort.js';
import { PivotFilterStateBase } from './pivot-filter-base-state.js';


/** Applying and clearing filters and report selections. */
export class PivotFilterApplyBase extends PivotFilterStateBase {
  // -------------------------------------------------------------- filters

  /** Applies one filter (or several) to a field; false when it was refused. */
  applyFilter(
    field: string,
    filter: WarPivotGridFilter | readonly WarPivotGridFilter[],
    options: { force?: boolean } = {},
  ): boolean {
    const list = Array.isArray(filter)
      ? [...(filter as WarPivotGridFilter[])]
      : [filter as WarPivotGridFilter];
    const previous = this.acceptFilters(field, list, options);
    if (!previous) return false;
    this.snapshot();
    const rest = list.filter((f) => f.type !== 'members');
    const replaced = this.storeFilters(field, list, previous);
    this.notice = replaced
      ? `The previous filter on ${this.host.fieldCaption(field)} was replaced.`
      : '';
    const first = rest.find((f) => f.type === 'label');
    if (first?.type === 'label' && isBoundsSwapped(first, this.host.locale())) {
      this.notice = 'The bounds were swapped because From was greater than To.';
      this.host.emit('filter-notice', { field, notice: this.notice });
    }
    if (replaced)
      this.host.emit('filter-notice', { field, notice: this.notice });
    this.host.emit('filter-change', {
      field,
      previous,
      current: this.getFilters(field),
    });
    this.host.changed();
    return true;
  }


  /** Validates, checks the lock and asks listeners; the previous filters when accepted. */
  protected acceptFilters(
    field: string,
    list: WarPivotGridFilter[],
    options: { force?: boolean },
  ): readonly WarPivotGridFilter[] | undefined {
    for (const f of list) {
      const error = getFilterError(f);
      if (error) {
        this.host.emit('filter-rejected', { field, reason: error });
        this.notice = error;
        return undefined;
      }
    }
    if (this.host.locked(field) && !options.force) {
      this.host.emit('filter-rejected', { field, reason: 'locked' });
      return undefined;
    }
    const previous = this.getFilters(field);
    const go = this.host.emit(
      'before-filter-apply',
      { field, previous, filters: list },
      true,
    );
    return go ? previous : undefined;
  }


  /** Stores the filters of a field; true when it replaced a filter of another kind. */
  protected storeFilters(
    field: string,
    list: WarPivotGridFilter[],
    previous: readonly WarPivotGridFilter[],
  ): boolean {
    let isReplaced = false;
    const members = list.filter((f) => f.type === 'members');
    const rest = list.filter((f) => f.type !== 'members');
    if (!this.host.allowMultiple()) {
      const hadOther = previous.length > 0;
      const sameKind =
        previous.length === list.length &&
        previous.every((p, i) => p.type === list[i]?.type);
      isReplaced = hadOther && !sameKind;
      this.filters.delete(field);
      this.host.setMemberFilter(field, undefined);
    } else if (rest.length) {
      const keep = (this.filters.get(field) ?? []).filter(
        (e) => !rest.some((r) => r.type === e.type),
      );
      this.filters.set(field, keep);
    }
    for (const m of members) {
      if (m.type !== 'members') continue;
      if (m.include)
        this.host.setMemberFilter(field, {
          type: 'include',
          values: [...m.include],
        });
      else if (m.exclude)
        this.host.setMemberFilter(field, {
          type: 'exclude',
          values: [...m.exclude],
        });
      else this.host.setMemberFilter(field, undefined);
    }
    if (rest.length)
      this.filters.set(field, [...(this.filters.get(field) ?? []), ...rest]);
    if (!this.filters.get(field)?.length) this.filters.delete(field);
    return isReplaced;
  }


  clearFilter(field: string, options: { force?: boolean } = {}): boolean {
    if (this.host.locked(field) && !options.force) return false;
    if (!this.hasFilter(field)) return false;
    const previous = this.getFilters(field);
    this.snapshot();
    this.filters.delete(field);
    this.report.delete(field);
    this.host.setMemberFilter(field, undefined);
    this.host.emit('filter-change', { field, previous, current: [] });
    this.host.changed();
    return true;
  }


  /** Selects the members of a report filter; an empty list clears it. */
  setReportSelection(field: string, values: readonly unknown[]): boolean {
    const previous = [...(this.report.get(field) ?? [])];
    if (
      !this.host.emit(
        'before-filter-apply',
        { field, previous, filters: [{ type: 'members', include: values }] },
        true,
      )
    )
      return false;
    this.snapshot();
    if (values.length) this.report.set(field, [...values]);
    else this.report.delete(field);
    this.host.emit('filter-change', { field, previous, current: [...values] });
    this.host.changed();
    return true;
  }


  clearAll(options: WarPivotGridClearOptions = {}): string[] {
    const removed: string[] = [];
    const fields = new Set(this.activeFields());
    const reports = new Set(this.host.reportFilters().map((r) => r.field));
    for (const f of fields) {
      if (
        !options.force &&
        options.preserveLocked !== false &&
        this.host.locked(f)
      )
        continue;
      if (
        !options.force &&
        options.includeReportFilters === false &&
        reports.has(f)
      )
        continue;
      removed.push(f);
    }
    if (!removed.length && !(options.includeSorts && this.sorts.size))
      return [];
    this.snapshot();
    for (const f of removed) {
      this.filters.delete(f);
      this.report.delete(f);
      this.host.setMemberFilter(f, undefined);
    }
    if (options.includeSorts) this.sorts.clear();
    this.host.emit('filters-cleared', { fields: removed });
    this.host.changed();
    return removed;
  }
}
