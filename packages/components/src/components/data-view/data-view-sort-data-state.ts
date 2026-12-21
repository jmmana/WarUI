import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewData,
  WarDataViewLoadState,
  WarDataViewError,
  WarDataViewSignal,
  WarDataViewItem,
  WarDataViewSortDescriptor,
  WarDataViewComparator,
  WarDataViewCollation,
  WarDataViewSortChange,
  WarDataViewTemplateResult,
  WarDataViewToolbarContext,
} from './types.js';
import { display } from './data-view-constants.js';
import { dataViewFeatures as F } from './features.js';
import { nothing } from 'lit';

/** Computes data for WarDataView. */
export function data(host: DataViewHost): WarDataViewData {
  return host.source;
}
/** Computes loadState for WarDataView. */
export function loadState(host: DataViewHost): WarDataViewLoadState {
  return host.state;
}
/** Computes error for WarDataView. */
export function error(host: DataViewHost): WarDataViewError | undefined {
  return host.failure;
}
/** Computes signal for WarDataView. */
export function signal(host: DataViewHost): WarDataViewSignal {
  return host.currentSignal;
}
/** Computes items for WarDataView. */
export function items(host: DataViewHost): readonly WarDataViewItem[] {
  return host.rows;
}
/** Executes getSort for WarDataView. */
export function getSort(host: DataViewHost): WarDataViewSortDescriptor[] {
  return host.sortDescriptors.map((entry) => ({ ...entry }));
}
/** Executes registerComparator for WarDataView. */
export function registerComparator(
  host: DataViewHost,
  name: string,
  comparator: WarDataViewComparator,
): void {
  host.comparators = { ...host.comparators, [name]: comparator };
}
/** Executes collatorFor for WarDataView. */
export function collatorFor(
  host: DataViewHost,
  option: WarDataViewCollation | undefined,
): Intl.Collator | undefined {
  const merged = { ...host.collation, ...option };
  if (!Object.keys(merged).length && !host.locale) return undefined;
  merged.locale ??= host.locale || undefined;
  if (merged.variant && merged.locale)
    merged.locale = `${merged.locale}-u-co-${merged.variant}`;
  const id = JSON.stringify(merged);
  let collator = host.collators.get(id);
  if (collator === undefined) {
    try {
      const { locale, ...rest } = merged;
      delete rest.variant;
      delete rest.nullsPosition;
      collator = new Intl.Collator(locale, rest);
      if (locale && Intl.Collator.supportedLocalesOf(locale).length === 0)
        console.warn(`WarDataView: collation locale "${locale}" unsupported`);
    } catch {
      console.warn('WarDataView: invalid collation options');
      collator = null;
    }
    host.collators.set(id, collator);
  }
  return collator ?? undefined;
}
/** Executes compareField for WarDataView. */
export function getCompareField(
  host: DataViewHost,
  field: string,
  direction: 'asc' | 'desc',
  a: WarDataViewItem,
  b: WarDataViewItem,
): number {
  const option = host.sortOptions.find((o) => o.field === field);
  const custom =
    typeof option?.comparator === 'string'
      ? host.comparators[option.comparator]
      : option?.comparator;
  const locale = host.collation?.locale ?? option?.collation?.locale;
  const x = option?.sortValue && !custom ? option.sortValue(a) : a[field];
  const y = option?.sortValue && !custom ? option.sortValue(b) : b[field];
  if (custom) {
    try {
      const result = custom(a[field], b[field], { field, direction, locale });
      if (typeof result === 'number' && !Number.isNaN(result)) return result;
      console.warn('WarDataView: comparator returned a non-number');
      return 0;
    } catch (error) {
      console.error('WarDataView: comparator failed', error);
    }
  }
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  if (typeof x === 'number') return -1;
  if (typeof y === 'number') return 1;
  const collator = collatorFor(host, option?.collation);
  return collator
    ? collator.compare(display(x), display(y))
    : display(x).localeCompare(display(y));
}
/** Executes setSort for WarDataView. */
export function setSort(
  host: DataViewHost,
  next: WarDataViewSortDescriptor | WarDataViewSortDescriptor[] | null,
  source: 'user' | 'api' = 'api',
): void {
  const list = next === null ? [] : Array.isArray(next) ? next : [next];
  if (
    host.sortOptions.length &&
    list.some((entry) => !host.sortOptions.some((o) => o.field === entry.field))
  ) {
    console.warn('WarDataView: setSort field is not in sortOptions');
    return;
  }
  if (new Set(list.map((entry) => entry.field)).size !== list.length) {
    console.warn('WarDataView: setSort fields must be unique');
    return;
  }
  const previousSort = host.getSort();
  if (JSON.stringify(previousSort) === JSON.stringify(list)) return;
  host.sortDescriptors = list.map((entry) => ({ ...entry }));
  const first = list[0];
  const label = first
    ? (host.sortOptions.find((o) => o.field === first.field)?.label ??
      first.field)
    : '';
  host.announcement = first
    ? `Sorted by ${label}, ${first.direction === 'desc' ? 'descending' : 'ascending'}`
    : 'Sorting cleared';
  const detail: WarDataViewSortChange = {
    sort: host.getSort(),
    previousSort,
    source,
  };
  host.onSortChange?.(detail);
  host.emit('sort-change', detail);
}
/** Executes clearSort for WarDataView. */
export function clearSort(host: DataViewHost): void {
  host.setSort(null, 'api');
}
/** Executes addSortLevel for WarDataView. */
export function addSortLevel(
  host: DataViewHost,
  field?: string,
  direction: 'asc' | 'desc' = 'asc',
  source: 'user' | 'api' = 'api',
): void {
  const levels = host.getSort();
  const chosen =
    field ??
    host.sortOptions.find((o) => !levels.some((l) => l.field === o.field))
      ?.field;
  if (!chosen || levels.some((l) => l.field === chosen)) {
    console.warn('WarDataView: addSortLevel needs an unused field');
    return;
  }
  if (levels.length >= Math.max(1, host.maxSortLevels)) {
    console.warn('WarDataView: addSortLevel exceeds maxSortLevels');
    return;
  }
  host.setSort([...levels, { field: chosen, direction }], source);
}
/** Executes removeSortLevel for WarDataView. */
export function removeSortLevel(
  host: DataViewHost,
  index: number,
  source: 'user' | 'api' = 'api',
): void {
  const levels = host.getSort();
  if (index < 0 || index >= levels.length) return;
  levels.splice(index, 1);
  host.setSort(levels, source);
}
/** Executes moveSortLevel for WarDataView. */
export function moveSortLevel(
  host: DataViewHost,
  from: number,
  to: number,
  source: 'user' | 'api' = 'api',
): void {
  const levels = host.getSort();
  if (from < 0 || from >= levels.length || to < 0 || to >= levels.length)
    return;
  levels.splice(to, 0, ...levels.splice(from, 1));
  host.setSort(levels, source);
  host.announcement = `Sort level moved to position ${to + 1} of ${levels.length}`;
}
/** Executes rankingActive for WarDataView. */
export function rankingActive(host: DataViewHost): boolean {
  return Boolean(
    host.fuzzy?.enabled &&
    host.fuzzy.rankResults !== false &&
    host.searchText.trim() &&
    !host.sortDescriptors.length,
  );
}
/** Executes getMatchRanges for WarDataView. */
export function getMatchRanges(
  host: DataViewHost,
  item: WarDataViewItem,
  field: string,
): [number, number][] {
  const query = host.searchText.trim();
  const text = display(host.getFieldValue(item, field));
  if (!query || !text) return [];
  if (host.fuzzy?.enabled && query.length > 2) {
    const merged: [number, number][] = [];
    for (const range of (
      F.fuzzyMatch?.(text, query, host.fuzzy)?.ranges ?? []
    ).sort((a, b) => a[0] - b[0])) {
      const last = merged.at(-1);
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push([...range]);
    }
    return merged;
  }
  const lower = text.toLowerCase();
  const needle = query.toLowerCase();
  const ranges: [number, number][] = [];
  for (
    let at = lower.indexOf(needle);
    at !== -1;
    at = lower.indexOf(needle, at + needle.length)
  )
    ranges.push([at, at + needle.length]);
  return ranges;
}
/** Executes sortLabel for WarDataView. */
export function getSortLabel(host: DataViewHost): string {
  const first = host.sortDescriptors[0];
  if (!first && rankingActive(host))
    return `${host.sortDropdownLabel}: Relevance`;
  if (!first) return `${host.sortDropdownLabel}: Unsorted`;
  const label =
    host.sortOptions.find((o) => o.field === first.field)?.label ?? first.field;
  const more =
    host.sortDescriptors.length > 1
      ? ` +${host.sortDescriptors.length - 1}`
      : '';
  return `${host.sortDropdownLabel}: ${label} ${first.direction === 'desc' ? '↓' : '↑'}${more}`;
}
/** Executes sortTemplate for WarDataView. */
export function sortTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('sort') as
    WarDataViewTemplateResult | typeof nothing;
}
/** Computes toolbarContext for WarDataView. */
export function toolbarContext(host: DataViewHost): WarDataViewToolbarContext {
  return {
    layout: host.layout,
    selectedCount: host.selectedKeys.length,
    query: host.searchText,
    sort: host.sortDescriptors,
    setLayout: (layout) => host.setLayout(layout, 'user'),
    setSort: (field, direction = 'asc') =>
      host.setSort(field ? { field, direction } : null, 'user'),
    setQuery: (text) => host.setSearch(text, 'user'),
  };
}
