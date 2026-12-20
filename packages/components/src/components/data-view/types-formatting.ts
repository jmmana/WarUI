import type { WarDataViewLayout, WarDataViewSortDescriptor } from './types-provider.js';
import type { WarDataViewItem, WarDataViewTemplateResult, WarDataViewEmptyReason, WarDataViewKey } from './types-source.js';

export interface WarDataViewFormatting {
  numberingSystem?: string;
  timeZone?: string;
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  /** Refetch on locale change: never, auto (server mode only) or always. */
  localeChangeRefetch?: 'never' | 'auto' | 'always';
  /** ms between relative-time refreshes; 0 disables. */
  relativeRefreshInterval?: number;
}

export interface WarDataViewBreakpointOverrides {
  layout?: WarDataViewLayout;
  columns?: number;
  gap?: string;
  density?: 'comfortable' | 'standard' | 'compact';
  mediaAspectRatio?: string | number;
}

export interface WarDataViewStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface WarDataViewLayoutDefinition {
  name: string;
  label: string;
  icon?: string;
  measure?: (row: HTMLElement) => { width: number; height: number };
  place: (
    sizes: { width: number; height: number }[],
    container: { width: number },
  ) => { x: number; y: number }[];
  keyboardMap?: Record<string, 'next' | 'previous' | 'first' | 'last'>;
  ariaRole?: string;
}

export type WarDataViewFieldSource =
  string | ((item: WarDataViewItem) => unknown);

export interface WarDataViewFieldMap {
  title?: WarDataViewFieldSource;
  subtitle?: WarDataViewFieldSource;
  description?: WarDataViewFieldSource;
  image?: WarDataViewFieldSource;
  badge?: WarDataViewFieldSource;
  key?: WarDataViewFieldSource;
}


export interface WarDataViewSlotContext {
  total: number;
  visibleCount: number;
  layout: string;
}

export interface WarDataViewToolbarContext {
  layout: string;
  selectedCount: number;
  query: string;
  sort: WarDataViewSortDescriptor[];
  setLayout(layout: string): boolean;
  setSort(field: string | null, direction?: 'asc' | 'desc'): void;
  setQuery(text: string): void;
}

export interface WarDataViewSlots {
  toolbar?: (context: WarDataViewToolbarContext) => WarDataViewTemplateResult;
  header?: (context: WarDataViewSlotContext) => WarDataViewTemplateResult;
  footer?: (context: WarDataViewSlotContext) => WarDataViewTemplateResult;
}


export interface WarDataViewEmptyContext {
  reason: WarDataViewEmptyReason;
  query: string;
  layout: string;
  clearFilters(): void;
}


export interface WarDataViewGroupContext {
  key: string;
  label: string;
  count: number;
  items: WarDataViewItem[];
  collapsed: boolean;
  toggle(): void;
  expanded?: boolean;
  /** 0-based depth in a multi-level grouping. */
  level?: number;
  parentKey?: string;
  keyPath?: string[];
  leafCount?: number;
  childCount?: number;
  /** Pre-formatted header count, empty when hidden. */
  countText?: string;
  aggregates?: Record<string, unknown>;
  keys?: (string | number)[];
  /** Formatted aggregate summary, empty without groupAggregates. */
  summaryText?: string;
  siblings?: number;
  position?: number;
}

export type WarDataViewGroupSpec =
  string | ((item: WarDataViewItem) => unknown);

export type WarDataViewGroupBy = WarDataViewGroupSpec | WarDataViewGroupSpec[];

export type WarDataViewGroupHeaderTemplate = (
  context: WarDataViewGroupContext,
) => WarDataViewTemplateResult;


export interface WarDataViewSeparatorContext {
  prev: WarDataViewItem;
  next: WarDataViewItem;
  index: number;
}

export type WarDataViewSeparatorTemplate = (
  context: WarDataViewSeparatorContext,
) => WarDataViewTemplateResult | null | undefined;


export interface WarDataViewItemStateContext {
  selected: boolean;
  focused: boolean;
  index: number;
}

export type WarDataViewItemClass =
  string | readonly string[] | Record<string, unknown> | null | undefined;

export type WarDataViewItemClassFn = (
  item: WarDataViewItem,
  context: WarDataViewItemStateContext,
) => WarDataViewItemClass;

export type WarDataViewItemStyleFn = (
  item: WarDataViewItem,
  context: WarDataViewItemStateContext,
) => Record<string, string | number | null | undefined> | null | undefined;


export interface WarDataViewHookContext {
  element: HTMLElement;
  item: WarDataViewItem;
  key: WarDataViewKey;
}

export type WarDataViewItemHook = (context: WarDataViewHookContext) => void;


export interface WarDataViewHighlight {
  fields?: string[];
  caseSensitive?: boolean;
  ignoreDiacritics?: boolean;
  className?: string;
}


export interface WarDataViewSortContext {
  field: string;
  direction: 'asc' | 'desc';
  locale?: string;
}

export type WarDataViewComparator = (
  a: unknown,
  b: unknown,
  context: WarDataViewSortContext,
) => number;

export interface WarDataViewCollation {
  locale?: string;
  sensitivity?: 'base' | 'accent' | 'case' | 'variant';
  numeric?: boolean;
  caseFirst?: 'upper' | 'lower' | 'false';
  ignorePunctuation?: boolean;
  /** Unicode collation variant, e.g. phonebk or eor. */
  variant?: string;
  /** Where empty values sort, whatever the direction. Default last. */
  nullsPosition?: 'first' | 'last';
}

export interface WarDataViewSortOption {
  field: string;
  label?: string;
  defaultDirection?: 'asc' | 'desc';
  /** Comparator function, or the name of one registered with registerComparator(). Wins over sortValue. */
  comparator?: WarDataViewComparator | string;
  /** Derives the value compared with the default comparison. */
  sortValue?: (item: WarDataViewItem) => unknown;
  /** Per-field collation; overrides the element collation. */
  collation?: WarDataViewCollation;
}

export interface WarDataViewSortChange {
  sort: WarDataViewSortDescriptor[];
  previousSort: WarDataViewSortDescriptor[];
  source: 'user' | 'api';
}


export interface WarDataViewSearchField {
  field: string;
  label?: string;
  /** Raises the rank of items that match in this field (fuzzy ranking). */
  weight?: number;
  /** Derives the searched text, for example by joining array values. */
  accessor?: (item: WarDataViewItem) => unknown;
}

export interface WarDataViewSearchChange {
  query: string;
  previousQuery: string;
  source: 'user' | 'api';
}


export interface WarDataViewActiveFilter {
  id: string;
  kind: 'search' | 'facet' | 'expression';
  label: string;
  facetId?: string;
  values?: string[];
}

export interface WarDataViewClearAll {
  scope: ('search' | 'facets' | 'expression' | 'sort')[];
}
