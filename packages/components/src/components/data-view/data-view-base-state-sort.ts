import type { PropertyDeclarations } from 'lit';
import { data, loadState, error, signal, items, getSort, registerComparator, collatorFor, compareField, setSort, clearSort, addSortLevel, removeSortLevel, moveSortLevel, rankingActive } from './data-view-sort-data-state.js';
import { setData } from './data-view-render-setters.js';
import type {
  WarDataViewData,
  WarDataViewLoadState,
  WarDataViewError,
  WarDataViewSignal,
  WarDataViewItem,
  WarDataViewSortDescriptor,
  WarDataViewComparator,
  WarDataViewCollation,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { DataViewInternalStateBase } from './data-view-base-internal-state.js';

/** Holds the visibility, data, load state, signal and sort handling of the data view. */
export class DataViewStateSortBase extends DataViewInternalStateBase {
  static override properties: PropertyDeclarations = {
    data: { attribute: false, noAccessor: true },
  };

  protected onVisibility!: () => void;

  get data(): WarDataViewData {
    return data(getDataViewHost(this));
  }

  set data(value: WarDataViewData) {
    setData(getDataViewHost(this), value);
  }

  get loadState(): WarDataViewLoadState {
    return loadState(getDataViewHost(this));
  }

  get error(): WarDataViewError | undefined {
    return error(getDataViewHost(this));
  }

  get signal(): WarDataViewSignal {
    return signal(getDataViewHost(this));
  }

  get items(): readonly WarDataViewItem[] {
    return items(getDataViewHost(this));
  }

  /** Sort state shown in the dropdown. */
  getSort(): WarDataViewSortDescriptor[] {
    return getSort(getDataViewHost(this));
  }

  registerComparator(name: string, comparator: WarDataViewComparator): void {
    registerComparator(getDataViewHost(this), name, comparator);
  }

  protected collators = new Map<string, Intl.Collator | null>();

  protected collatorFor(
    option: WarDataViewCollation | undefined,
  ): Intl.Collator | undefined {
    return collatorFor(getDataViewHost(this), option);
  }

  /** Compares two items ascending for one sort level; nulls are handled by the caller. */
  protected compareField(
    field: string,
    direction: 'asc' | 'desc',
    a: WarDataViewItem,
    b: WarDataViewItem,
  ): number {
    return compareField(getDataViewHost(this), field, direction, a, b);
  }

  /** Sets (or with null clears) the sort; fires onSortChange once per change. */
  setSort(
    next: WarDataViewSortDescriptor | WarDataViewSortDescriptor[] | null,
    source: 'user' | 'api' = 'api',
  ): void {
    setSort(getDataViewHost(this), next, source);
  }

  clearSort(): void {
    clearSort(getDataViewHost(this));
  }

  /** Appends a sort level (first unused option when no field is given); rejected past maxSortLevels. */
  addSortLevel(
    field?: string,
    direction: 'asc' | 'desc' = 'asc',
    source: 'user' | 'api' = 'api',
  ): void {
    addSortLevel(getDataViewHost(this), field, direction, source);
  }

  removeSortLevel(index: number, source: 'user' | 'api' = 'api'): void {
    removeSortLevel(getDataViewHost(this), index, source);
  }

  moveSortLevel(
    from: number,
    to: number,
    source: 'user' | 'api' = 'api',
  ): void {
    moveSortLevel(getDataViewHost(this), from, to, source);
  }

  protected rankingActive(): boolean {
    return rankingActive(getDataViewHost(this));
  }
}
