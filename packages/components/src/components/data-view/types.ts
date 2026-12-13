import type { TemplateResult } from 'lit';

export type WarDataViewTemplateResult = TemplateResult;
export type WarDataViewKey = string | number;
export type WarDataViewItem = Record<string, unknown>;
export type WarDataViewLoadState =
  'idle' | 'loading' | 'loaded' | 'empty' | 'error' | 'refreshing';
export type WarDataViewEmptyReason = 'no-data' | 'filtered';
export type WarDataViewUpdateMode = 'immutable' | 'mutable';
export type WarDataViewStreamMode = 'snapshot' | 'changeset';
export type WarDataViewConcurrency = 'latest-wins' | 'queue' | 'parallel';
export type WarDataViewInsertPosition = 'sorted' | 'start' | 'end';
export type WarDataViewTemplate = () => WarDataViewTemplateResult;
export interface WarDataViewTemplateContext {
  item: WarDataViewItem;
  index: number;
  layout: WarDataViewLayout;
  density: 'comfortable' | 'standard' | 'compact';
  columns: number;
  selected: boolean;
  focused: boolean;
  templateKey?: string;
  breakpoint?: string;
  group?: string;
  locale?: string;
  actions: WarDataViewItemActions;
  format: WarDataViewFormatHelpers;
  html: (markup: unknown) => WarDataViewTemplateResult;
}
export interface WarDataViewItemActions {
  select(): void;
  toggle(): void;
  remove(): void;
}
export interface WarDataViewFormatHelpers {
  date(value: unknown, options?: Intl.DateTimeFormatOptions): string;
  number(value: unknown, options?: Intl.NumberFormatOptions): string;
  plural(count: number, forms: { one: string; other: string }): string;
}
export type WarDataViewSelectionMode =
  'none' | 'single' | 'multi' | 'multiple' | 'checkbox';
export type WarDataViewTemplateSelector = (
  item: WarDataViewItem,
  index: number,
  layout: WarDataViewLayout,
) => string | undefined | null;
export type WarDataViewItemTemplate = (
  item: WarDataViewItem,
  index: number,
  context: WarDataViewTemplateContext,
) => WarDataViewTemplateResult;
export type WarDataViewErrorMode = 'replace' | 'inline';
export interface WarDataViewErrorContext {
  error: WarDataViewError;
  retry: () => void;
  partial: boolean;
  mode: WarDataViewErrorMode;
}
export type WarDataViewErrorTemplate = (
  error: WarDataViewError,
  retry: () => void,
  context: WarDataViewErrorContext,
) => WarDataViewTemplateResult;
export type WarDataViewKeyFn = (
  item: WarDataViewItem,
  index: number,
) => WarDataViewKey;
export type WarDataViewFilter = (item: WarDataViewItem) => boolean;
export type WarDataViewCompare = (
  a: WarDataViewItem,
  b: WarDataViewItem,
) => number;
export interface WarDataViewColumn {
  field: string;
  label?: string;
}
export interface WarDataViewError {
  message: string;
  status?: number;
  code?: string;
  cause: unknown;
  retryable: boolean;
}
export interface WarDataViewStateChange {
  previous: WarDataViewLoadState;
  current: WarDataViewLoadState;
  reason: string;
}
export interface WarDataViewItemsChanged {
  added: WarDataViewKey[];
  updated: WarDataViewKey[];
  removed: WarDataViewKey[];
}
export interface WarDataViewChangeSet {
  added?: WarDataViewItem[];
  updated?: WarDataViewItem[];
  removed?: WarDataViewKey[];
}
export type WarDataViewEmission = WarDataViewItem[] | WarDataViewChangeSet;
export interface WarDataViewObserver {
  next: (value: WarDataViewEmission) => void;
  error: (error: unknown) => void;
  complete: () => void;
}
export interface WarDataViewSubscription {
  unsubscribe: () => void;
}
export interface WarDataViewSubscribable {
  subscribe: (
    observer: WarDataViewObserver,
  ) => WarDataViewSubscription | (() => void);
}
export interface WarDataViewRequest {
  signal: AbortSignal;
  query: Readonly<Record<string, unknown>>;
}
export type WarDataViewProvider = (
  request: WarDataViewRequest,
) => Promise<WarDataViewItem[]>;
export type WarDataViewData =
  | WarDataViewItem[]
  | null
  | undefined
  | Promise<WarDataViewItem[]>
  | WarDataViewProvider
  | WarDataViewSubscribable
  | AsyncIterable<WarDataViewEmission>;
export interface WarDataViewRetryPolicy {
  maxAttempts: number;
  backoff?: 'none' | 'fixed' | 'exponential';
  baseDelay?: number;
  /** Fraction of the calculated delay, clamped to 0–1. */
  jitter?: boolean | number;
  shouldRetry?: (error: WarDataViewError) => boolean;
}
export interface WarDataViewRetry {
  attempt: number;
  delay: number;
  error: WarDataViewError;
}
export type WarDataViewDataChangeHandler = (count: number) => void;
export type WarDataViewStateChangeHandler = (
  change: WarDataViewStateChange,
) => void;
export type WarDataViewErrorHandler = (error: WarDataViewError) => void;
export type WarDataViewKeyHandler = (key: WarDataViewKey) => void;
export type WarDataViewRowsRenderedHandler = (keys: WarDataViewKey[]) => void;
export type WarDataViewItemsChangedHandler = (
  change: WarDataViewItemsChanged,
) => void;
export type WarDataViewRetryHandler = (retry: WarDataViewRetry) => void;
export type WarDataViewCallback = () => void;
export type WarDataViewQuery = Readonly<Record<string, unknown>>;
export type WarDataViewSignal = AbortSignal | undefined;
export type WarDataViewPollHandler = (count: number) => void;
export interface WarDataViewCacheEntry {
  items: WarDataViewItem[];
  at: number;
}
export interface WarDataViewCacheStore {
  get: (key: string) => WarDataViewCacheEntry | undefined;
  set: (key: string, entry: WarDataViewCacheEntry) => unknown;
  delete: (key: string) => unknown;
  clear: () => void;
}
export interface WarDataViewCacheOptions {
  /** Milliseconds an entry stays fresh; omitted means it never expires. */
  ttl?: number;
  staleWhileRevalidate?: boolean;
  store?: WarDataViewCacheStore;
}
export interface WarDataViewCacheHit {
  key: string;
  stale: boolean;
}
export type WarDataViewCacheHitHandler = (hit: WarDataViewCacheHit) => void;
export type WarDataViewLoadReason =
  'initial' | 'refresh' | 'query' | 'sort' | 'filter' | 'page' | 'group';
export interface WarDataViewProviderRequest {
  signal: AbortSignal;
  query: Readonly<Record<string, unknown>>;
}
export interface WarDataViewProviderContext {
  reason: WarDataViewLoadReason;
}
export interface WarDataViewServerFacet {
  /** checkbox and tag facets: options with counts. */
  options?: { value: string; count: number; label?: string }[];
  /** range facets: bounds and histogram buckets. */
  range?: { min: number; max: number; buckets?: number[] };
  /** date facets: counts per preset. */
  presets?: { presetId: string; count: number }[];
}
export interface WarDataViewServerSource {
  query: (
    query: Readonly<Record<string, unknown>>,
    context: { signal: AbortSignal },
  ) => Promise<WarDataViewProviderResponse>;
}
export interface WarDataViewProviderResponse {
  items: WarDataViewItem[];
  total?: number | null;
  facets?: Record<string, WarDataViewServerFacet>;
}
export interface WarDataViewDataProvider {
  load: (
    request: WarDataViewProviderRequest,
    context: WarDataViewProviderContext,
  ) => Promise<WarDataViewProviderResponse | WarDataViewItem[]>;
  insert?: (item: WarDataViewItem) => Promise<WarDataViewItem>;
  update?: (item: WarDataViewItem) => Promise<WarDataViewItem>;
  remove?: (key: WarDataViewKey) => Promise<void>;
}
export interface WarDataViewRemoteOperations {
  sort?: boolean;
  filter?: boolean;
  paging?: boolean;
  grouping?: boolean;
}
export type WarDataViewQueryChangeHandler = (query: WarDataViewQuery) => void;
export interface WarDataViewRestRequest {
  url: string;
  headers: Record<string, string>;
  signal: AbortSignal;
}
export interface WarDataViewRestOptions {
  url: string;
  /** 'page' sends page and size; 'offset' sends offset and limit. */
  paging?: 'page' | 'offset';
  /** First page number sent in 'page' mode; defaults to 1. */
  pageBase?: number;
  paramMap?: Partial<
    Record<'page' | 'size' | 'offset' | 'limit' | 'sort' | 'filter', string>
  >;
  serializeQuery?: (params: Readonly<Record<string, string>>) => string;
  itemsPath?: string;
  totalPath?: string;
  totalHeader?: string;
  headers?: Record<string, string>;
  beforeRequest?: (
    request: WarDataViewRestRequest,
  ) => WarDataViewRestRequest | void | Promise<WarDataViewRestRequest | void>;
  afterResponse?: (response: Response) => void | Promise<void>;
  fetch?: (
    url: string,
    init: { headers: Record<string, string>; signal: AbortSignal },
  ) => Promise<Response>;
}
export interface WarDataViewGraphQLError {
  message: string;
  path?: (string | number)[];
}
export interface WarDataViewGraphQLOptions {
  endpoint: string;
  document: string;
  paginationStyle?: 'offset' | 'cursor';
  headers?: Record<string, string>;
  mapVariables?: (
    variables: Record<string, unknown>,
    query: WarDataViewQuery,
  ) => Record<string, unknown>;
  selectItems?: (data: unknown) => unknown;
  selectTotal?: (data: unknown) => number | undefined;
  selectCursor?: (data: unknown) => string | null | undefined;
  /** Called with the errors of a response that still carries data. */
  onWarning?: (errors: WarDataViewGraphQLError[]) => void;
  onVariables?: (variables: Record<string, unknown>) => void;
  fetch?: (
    url: string,
    init: {
      method: string;
      headers: Record<string, string>;
      body: string;
      signal: AbortSignal;
    },
  ) => Promise<Response>;
}
export interface WarDataViewPageChange {
  pageIndex: number;
  pageSize: number;
}
export type WarDataViewPageChangeHandler = (
  change: WarDataViewPageChange,
) => void;
export interface WarDataViewSortDescriptor {
  field: string;
  direction: 'asc' | 'desc';
}
export interface WarDataViewFilterCondition {
  field: string;
  operator: string;
  value: unknown;
  /** Inverts the result. */
  negate?: boolean;
}
export interface WarDataViewFilterGroup {
  logic: 'and' | 'or';
  filters: WarDataViewFilterExpression[];
  /** Inverts the result. */
  negate?: boolean;
}
export type WarDataViewFilterExpression =
  WarDataViewFilterCondition | WarDataViewFilterGroup;
export interface WarDataViewGroupDescriptor {
  field: string;
}
export interface WarDataViewGroup {
  groupKey: string | number;
  count?: number;
  aggregates?: Record<string, number | string>;
}
export interface WarDataViewGroupState {
  state: 'loading' | 'loaded' | 'error';
  items: WarDataViewItem[];
  error?: WarDataViewError;
}
export type WarDataViewGroupExpandHandler = (key: string) => void;
export interface WarDataViewMutation {
  kind: 'add' | 'update' | 'remove';
  keys: WarDataViewKey[];
  error?: WarDataViewError;
  /** Payload of a pending mutation (for retry). */
  items?: WarDataViewItem[];
  /** Temporary keys replaced by server-assigned keys. */
  replaced?: [WarDataViewKey, WarDataViewKey][];
}
export type WarDataViewMutationHandler = (
  mutation: WarDataViewMutation,
) => void;
export type WarDataViewFilterSerializer = (
  expression: WarDataViewFilterExpression,
) => string | object;
export type WarDataViewLayout =
  | 'list'
  | 'grid'
  | 'compact'
  | 'dense'
  | 'table'
  | 'strip'
  | 'masonry'
  | (string & Record<never, never>);
export type WarDataViewItemClickHandler = (
  item: WarDataViewItem,
  key: WarDataViewKey,
) => void;
export interface WarDataViewExportContext {
  column: WarDataViewRowColumn;
  format: string;
  values: 'formatted' | 'raw';
}
export interface WarDataViewRowColumn {
  field: string;
  /** Header text used in exports. */
  exportHeader?: string;
  /** Value used in exports; wins over the field. */
  exportValue?: (
    row: Record<string, unknown>,
    context: WarDataViewExportContext,
  ) => unknown;
  /** false leaves the column out of exports. */
  exportable?: boolean;
  /** Export formats this column appears in. */
  exportFormats?: string[];
  /** Excel number format code for xlsx exports. */
  excelFormat?: string;
  header?: string;
  width?: string;
  align?: 'start' | 'center' | 'end';
  priority?: number;
  hideBelow?: number;
  /** Text direction of this field: ltr, rtl or auto (default). */
  dir?: 'ltr' | 'rtl' | 'auto';
  /** Locale-aware display: number, currency, date, relative or duration. */
  format?: 'number' | 'currency' | 'date' | 'relative' | 'duration';
  numberFormatOptions?: Intl.NumberFormatOptions;
  currency?: string;
  currencyField?: string;
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  currencySign?: 'standard' | 'accounting';
  dateTimeFormatOptions?: Intl.DateTimeFormatOptions;
  /** 'date' = calendar date (no zone conversion); 'datetime' = instant. */
  valueType?: 'date' | 'datetime';
  relativeOptions?: {
    numeric?: 'always' | 'auto';
    style?: 'long' | 'short' | 'narrow';
    thresholds?: Record<string, number>;
  };
}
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
