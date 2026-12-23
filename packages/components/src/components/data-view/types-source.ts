import type { TemplateResult } from 'lit';
import type { WarDataViewLayout } from './types-provider.js';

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
