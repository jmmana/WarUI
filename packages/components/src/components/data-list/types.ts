import type { WarDataListChangeSet, WarDataListConflict } from './editing.js';
import type { WarDataListSyncChange } from './war-data-list.js';
import type { WarDataListFormatters } from './i18n.js';
import type { TemplateResult } from 'lit';

export type WarDataListTemplateResult = TemplateResult;
export type WarDataListItem = unknown;
export type WarDataListKey = string | number;
export type WarDataListAccessor =
  string | ((item: WarDataListItem, index: number) => unknown);
export type WarDataListItemTemplate = (
  item: WarDataListItem,
  index: number,
  context?: WarDataListTemplateContext,
) => WarDataListTemplateResult | string;
export type WarDataListState =
  'idle' | 'loading' | 'ready' | 'error' | 'complete';
export type WarDataListTrackingMode = 'immutable' | 'mutable';
export type WarDataListCancelPolicy = 'latest' | 'none';
export type WarDataListDiffStrategy = 'reference' | 'shallow';
export type WarDataListErrorTemplate = (
  error: unknown,
  retry: () => void,
) => WarDataListTemplateResult | string;
export interface WarDataListDiff {
  inserted: WarDataListKey[];
  updated: WarDataListKey[];
  removed: WarDataListKey[];
  moved: { key: WarDataListKey; from: number; to: number }[];
}
export interface WarDataListRequest {
  start: number;
  count: number;
  sort: unknown;
  filter: unknown;
  signal: AbortSignal;
  cursor: unknown;
}
export interface WarDataListResponse {
  items: WarDataListItem[];
  total?: number;
  nextCursor?: unknown;
  hasMore?: boolean;
}
export type WarDataListProvider =
  | ((
      request: WarDataListRequest,
    ) => WarDataListResponse | Promise<WarDataListResponse>)
  | {
      getData(
        request: WarDataListRequest,
      ): WarDataListResponse | Promise<WarDataListResponse>;
    };
export interface WarDataListPatch {
  type: 'add' | 'update' | 'remove' | 'move';
  key: WarDataListKey;
  item?: WarDataListItem;
  index?: number;
  changes?: Record<string, unknown>;
}
export interface WarDataListObserver {
  next(value: WarDataListItem[]): void;
  error(error: unknown): void;
  complete(): void;
}
export interface WarDataListObservable {
  subscribe(
    observer: WarDataListObserver,
  ): (() => void) | { unsubscribe(): void } | void;
}
export type WarDataListSource =
  | Promise<WarDataListItem[]>
  | ((
      request: WarDataListRequest,
    ) => WarDataListItem[] | Promise<WarDataListItem[]>)
  | WarDataListObservable
  | AsyncIterable<WarDataListItem[]>;
export interface WarDataListRetryPolicy {
  maxAttempts: number;
  baseDelay?: number;
  maxDelay?: number;
  jitter?: number;
  retryOn?: (error: unknown) => boolean;
  waitForOnline?: boolean;
}
export type WarDataListMode = 'client' | 'server' | 'auto';
export type WarDataListClientSort = (
  items: WarDataListItem[],
  sort: unknown,
) => WarDataListItem[];
export type WarDataListClientFilter = (
  items: WarDataListItem[],
  filter: unknown,
) => WarDataListItem[];
export type WarDataListLoadMode = 'none' | 'scroll' | 'button';
export interface WarDataListMutation {
  type: 'add' | 'update' | 'remove';
  /** Key of the item; for `add` the temporary key until the server answers. */
  key: WarDataListKey;
  item?: WarDataListItem;
  /** Insert position for `add`; defaults to the end. */
  index?: number;
  /** Performs the real mutation. A returned item replaces the optimistic one. */
  commit: () => unknown;
}
export interface WarDataListMutationResult {
  status: 'committed' | 'rolledBack';
  type: WarDataListMutation['type'];
  key: WarDataListKey;
  error?: unknown;
}
export interface WarDataListPreserveState {
  scroll?: boolean;
  focus?: boolean;
  selection?: boolean;
}
export type WarDataListScrollAnchor = 'key' | 'offset';
export interface WarDataListStateRestore {
  restoredKeys: WarDataListKey[];
  droppedKeys: WarDataListKey[];
  focusKey?: WarDataListKey;
  focusMoved: boolean;
  scrollTop?: number;
}

export type WarDataListLayoutName = 'list' | 'grid' | 'masonry' | (string & {});
export type WarDataListDensity = 'compact' | 'comfortable' | 'spacious';
export type WarDataListDividers = 'none' | 'full' | 'inset' | 'custom';
export type WarDataListSizeMode = 'fixed' | 'variable';
export type WarDataListSkeletonShape = 'line' | 'avatar-line' | 'card';
export type WarDataListErrorPlacement = 'replace' | 'inline' | 'banner';
export type WarDataListMediaLoading = 'lazy' | 'eager';
export interface WarDataListTemplateContext {
  item: WarDataListItem;
  index: number;
  first: boolean;
  last: boolean;
  even: boolean;
  odd: boolean;
  layout?: WarDataListLayoutName;
  fmt?: WarDataListFormatters;
  locale?: string;
  dir?: 'ltr' | 'rtl';
}
export interface WarDataListHeaderContext {
  total: number;
  visibleCount: number;
  layout: WarDataListLayoutName;
}
export type WarDataListHeaderTemplate = (
  context: WarDataListHeaderContext,
) => WarDataListTemplateResult | string;
export interface WarDataListDividerContext {
  previous: WarDataListItem;
  next: WarDataListItem;
}
export type WarDataListDividerTemplate = (
  context: WarDataListDividerContext,
) => WarDataListTemplateResult | string;
export interface WarDataListEmptyContext {
  reason: string;
  query: unknown;
}
export type WarDataListEmptyTemplate = (
  context: WarDataListEmptyContext,
) => WarDataListTemplateResult | string;
export interface WarDataListSkeletonContext {
  index: number;
  layout: WarDataListLayoutName;
}
export type WarDataListSkeletonTemplate = (
  context: WarDataListSkeletonContext,
) => WarDataListTemplateResult | string;
export interface WarDataListItemSlots {
  avatar?: WarDataListAccessor;
  media?: WarDataListAccessor;
  title?: WarDataListAccessor;
  subtitle?: WarDataListAccessor;
  meta?: WarDataListAccessor;
  actions?: WarDataListAccessor;
}
export type WarDataListSizeValue =
  number | ((item: WarDataListItem, index: number) => number);
export interface WarDataListGridOptions {
  columns?: number;
  minTileWidth?: number;
  gap?: number;
  tileAspectRatio?: number;
}
export interface WarDataListMasonryOptions {
  columns?: number;
  minColumnWidth?: number;
  gap?: number;
  placement?: 'shortest' | 'sequential';
}
export interface WarDataListTemplateDefinition {
  render: WarDataListItemTemplate;
  sizeHint?: number;
  layouts?: WarDataListLayoutName[];
}
export interface WarDataListResponsiveLayout {
  breakpoints: { minWidth: number; layout: WarDataListLayoutName }[];
  basis?: 'host' | 'viewport';
}
export interface WarDataListLayoutToggle {
  options: WarDataListLayoutName[];
}
export type WarDataListLayoutReason =
  'responsive' | 'user' | 'api' | 'restore' | 'property';
export interface WarDataListLayoutChange {
  previous: WarDataListLayoutName;
  layout: WarDataListLayoutName;
  reason: WarDataListLayoutReason;
}
export interface WarDataListStateStorage {
  key: string;
  adapter?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
}
export interface WarDataListTransitions {
  duration?: number;
  easing?: string;
  maxAnimatedItems?: number;
}
export interface WarDataListLayoutStrategy {
  measure?(width: number, count: number): { columns: number; gap: number };
  place?(index: number, columns: number): { column: number; row: number };
  navigate?(
    index: number,
    key: string,
    columns: number,
    count: number,
  ): number | undefined;
  role?: 'list' | 'grid' | 'none';
}

export type WarDataListSelectionMode = 'none' | 'single' | 'multiple';
export type WarDataListSelectionBehavior = 'replace' | 'toggle';
export type WarDataListSelectionSource = 'user' | 'api' | 'data' | 'prop';
export type WarDataListSelectAllScope = 'page' | 'loaded' | 'dataset';
export type WarDataListPruneMissing = 'never' | 'onRefresh' | 'immediate';
export type WarDataListActivationMode =
  'none' | 'single-click' | 'double-click';
export type WarDataListContextMenuSelects = 'auto' | 'always' | 'never';
export interface WarDataListSelectionChange {
  keys: WarDataListKey[];
  added: WarDataListKey[];
  removed: WarDataListKey[];
  reason: string;
  source: WarDataListSelectionSource;
}
export interface WarDataListSelectionDescriptor {
  all: boolean;
  keys: WarDataListKey[];
  exceptions: WarDataListKey[];
  filter: unknown;
  count: number;
}
export interface WarDataListSelectionProposal {
  current: WarDataListKey[];
  proposed: WarDataListKey[];
  reason: string;
}
export type WarDataListBeforeSelectionChange = (
  proposal: WarDataListSelectionProposal,
) => boolean | WarDataListKey[];
export type {
  WarDataListGroup,
  WarDataListGroupFn,
  WarDataListGroupKey,
  WarDataListGroupResult,
  WarDataListGroupSpec,
  WarDataListGroupingState,
  WarDataListIndexEntry,
  WarDataListPlanEntry,
  WarDataListTreeNode,
  WarDataListTriState,
} from './grouping.js';
export type {
  WarDataListPagingMode,
  WarDataListScrollAlign,
  WarDataListScrollOptions,
  WarDataListScrollState,
  WarDataListPagerButton,
} from './paging.js';
export type {
  WarDataListChangeSet,
  WarDataListConflict,
  WarDataListValidationErrors,
  WarDataListValidator,
  WarDataListValidators,
} from './editing.js';
export type { WarDataListFormatters, WarDataListCatalog } from './i18n.js';
export type {
  WarDataListA11yReport,
  WarDataListA11yIssue,
  WarDataListAriaRole,
} from './a11y.js';
export type {
  WarDataListThemeName,
  WarDataListSizeName,
  WarDataListPartName,
} from './theme.js';
export type {
  WarDataListStateSnapshot,
  WarDataListStateSlice,
  WarDataListMigration,
} from './state.js';
export type {
  WarDataListPerfBudget,
  WarDataListPerfMetrics,
  WarDataListPerfMode,
  WarDataListDeltaOp,
} from './perf.js';

export type WarDataListBatchSyncHandlerType = (
  changes: WarDataListChangeSet<WarDataListItem>,
) => unknown;
export type WarDataListConflictResolverType = (
  conflict: WarDataListConflict<WarDataListItem>,
) => WarDataListItem;
export type WarDataListErrorType =
  Error | string | Record<string, unknown> | null;
export type WarDataListExternalDropParserType = (data: {
  types: readonly string[];
  getData(type: string): string;
}) => WarDataListItem[] | null | undefined;
export type WarDataListItemHrefType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;
export type WarDataListItemStateType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;
export type WarDataListSyncHandlerType = (
  change: WarDataListSyncChange,
) => unknown;
export type WarDataListTemplateSelectorType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;
export type WarDataListTransformOnTransferType = (
  item: WarDataListItem,
) => WarDataListItem;
