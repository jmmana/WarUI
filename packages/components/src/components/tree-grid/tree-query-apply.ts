import type { TreeFilterModel, TreeColumnFilter } from './tree-query-types.js';
import { TreeQuerySort } from './tree-query-sort.js';

/** Applying filter models and expanding for the results. */
export abstract class TreeQueryApply extends TreeQuerySort {
  setFilterModel(
    raw: unknown,
    source: 'user' | 'api' | 'reset' = 'api',
  ): boolean {
    const m = this.normalizeFilter(raw, true);
    this.drafts.clear();
    for (const [id, f] of Object.entries(m.columns))
      if (f.custom !== undefined)
        this.customOf(this.columnDef(id))?.setModel?.(f.custom);
    const quick =
      typeof (raw as TreeFilterModel | undefined)?.quickSearch === 'string'
        ? (raw as TreeFilterModel).quickSearch!
        : (this.g.quickSearch ?? '');
    return this.applyFilter(m.columns, quick, source);
  }

  clearFilters(): boolean {
    this.drafts.clear();
    return this.applyFilter({}, '', 'reset');
  }

  /** Applies columns and quick search; emits the events once. */
  applyFilter(
    columns: Record<string, TreeColumnFilter>,
    quick: string,
    source: 'user' | 'api' | 'reset',
  ): boolean {
    const g = this.g;
    const previous = this.getFilterModel();
    const next: TreeFilterModel = {
      version: 1,
      columns: JSON.parse(
        JSON.stringify(columns),
      ) as TreeFilterModel['columns'],
      ...(quick ? { quickSearch: quick } : {}),
    };
    if (JSON.stringify(previous) === JSON.stringify(next)) return false;
    const emit = this.fire.bind(this);
    if (!emit('filter-changing', { filterModel: next, previous, source }, true))
      return false;
    this.prepareExpansion(next);
    g.filterModel = next;
    g.quickSearch = quick;
    this.criteriaKey = this.currentKey();
    this.version++;
    this.afterApply(source, next);
    g.requestUpdate();
    return true;
  }

  protected currentKey(): string {
    const g = this.g;
    return JSON.stringify([
      g.filterModel,
      g.quickSearch ?? '',
      g.filterMode,
      g.quickSearchBehavior,
      g.caseSensitive,
      g.diacriticSensitive,
      g.pruneEmptyParents,
      g.quickSearchColumns,
    ]);
  }

  /** Keeps the expansion from before the first filter, to restore it later. */
  protected prepareExpansion(next: TreeFilterModel): void {
    const had = this.filterActive();
    const will =
      Object.keys(next.columns).length > 0 ||
      (!!next.quickSearch &&
        (this.g.quickSearchBehavior ?? 'filter') === 'filter') ||
      !!this.g.externalFilter;
    if (!had && will) this.snapshot = [...this.grid.model.expanded];
  }

  protected afterApply(
    source: 'user' | 'api' | 'reset',
    model?: TreeFilterModel,
  ): void {
    const emit = this.fire.bind(this);
    const m = model ?? this.getFilterModel();
    const active = this.filterActive();
    this.expandForFilter(active);
    const count = this.getMatchCount();
    emit('filter-changed', { filterModel: m, source, ...count });
    this.activeIndex = -1;
    this.refreshSearch(true);
    this.grid.selection.onFilterApplied();
    this.announce(this.formatCount(count), false);
    if (active && count.visibleRows === 0) this.focusEmpty = true;
  }

  protected expandForFilter(active: boolean): void {
    const model = this.grid.model;
    if (!active) {
      if (this.snapshot && this.g.restoreExpansionOnClear) {
        const keep = new Set(this.snapshot);
        const open = [...model.expanded].filter((id) => !keep.has(id));
        if (open.length) model.setMany('filter', false, open, 'filter');
        const close = [...keep].filter((id) => !model.expanded.has(id));
        if (close.length) model.setMany('filter', true, close, 'filter');
      }
      this.snapshot = undefined;
      return;
    }
    const v = this.view();
    const mode = this.g.filterExpandMode ?? 'expand-to-matches';
    if (!v) return;
    if (mode === 'expand-all') {
      const ids = [...v.state.keys()].filter((id) => {
        const n = model.getNode(id);
        return n && !model.isLeafNode(n);
      });
      model.setMany('filter', true, ids, 'filter');
    } else if (mode === 'expand-to-matches') {
      const ids = [...v.state.entries()]
        .filter(([, s]) => s === 'context')
        .map(([id]) => id);
      model.setMany('filter', true, ids, 'filter');
    }
  }
}
