import type { WarDataViewFilterChange } from './facets-types.js';
import type { WarDataViewGroupToggleDetail } from './groupexpand.js';
import type { WarDataViewViewState } from './groupexport.js';
import type { WarDataViewGroupInfo } from './grouping-describe.js';
import type { WarDataViewExpansionRestore } from './groupstore.js';
import type { WarDataViewTreeError } from './grouptree-visibility.js';
import type { WarDataViewPageSizeChange, WarDataViewPagerChange } from './paging-options.js';
import type { WarDataViewPreset } from './presets.js';
import type { WarDataViewQueryState } from './querystate.js';
import type { WarDataViewScrollState } from './scrollrestore.js';
import type { WarDataViewScrollFailure } from './scrolltokey.js';
import type { WarDataViewSelectionChange } from './selection-apply.js';
import type { WarDataViewActivation } from './selectionactivate.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';
import type { WarDataViewBreakpointOverrides, WarDataViewClearAll, WarDataViewGroupSpec, WarDataViewSearchChange, WarDataViewSortChange } from './types-formatting.js';
import type { WarDataViewLayout, WarDataViewMutation } from './types-provider.js';
import type { WarDataViewError, WarDataViewItem, WarDataViewItemsChanged, WarDataViewKey, WarDataViewLoadState } from './types-source.js';
import type { WarDataViewGridLayout, WarDataViewRange } from './virtualengine-navigation.js';

type Key = string | number;
/** Who asked for a change: the person using the list, or the application. */
type Source = 'user' | 'api';

/**
 * The detail of every event of the data view, by the name of the event without
 * its `war-` prefix. A change here is a change of the public API.
 */
export interface WarDataViewEventDetails {
  'after-export': { format: string; fileName: string; rowCount: number };
  'aggregates-change': { aggregates: Record<string, Record<string, unknown>> };
  'before-copy': { rowCount: number; headers: string[]; rows: unknown[][] };
  'before-export': {
    format: string;
    scope: 'all' | 'page' | 'selection' | 'view';
    rowCount: number;
    headers: string[];
    rows: unknown[][];
  };
  'breakpoint-change': {
    previous: string | undefined;
    next: string | undefined;
    resolvedOptions: WarDataViewBreakpointOverrides;
  };
  'bulk-action-complete': { action: string; succeeded: Key[]; failed: Key[] };
  'cache-hit': { key: string; stale: boolean };
  'children-load': { key: Key; count: number; cached: boolean };
  'children-load-error': { key: Key; error: unknown };
  'clear-all': WarDataViewClearAll;
  'columns-change': { columns: number };
  'context-menu-action': { id: string; keys: Key[] };
  'context-menu-open': { keys: Key[] };
  'copied': { rowCount: number; text: string };
  'copy-error': { message: string };
  'data-change': { count: number };
  'detail-toggle': { key: Key; open: boolean; source: Source };
  'error': WarDataViewError;
  'expansion-restore': WarDataViewExpansionRestore;
  'export-cancelled': { done: number; total: number };
  'export-progress': { done: number; total: number };
  'export-warning': { message: string; field?: string; rowCount?: number };
  'filter-change': WarDataViewFilterChange;
  'focus-change': { key: Key; previous: Key | undefined };
  'focused-index-change': { index: number; previous: number };
  'group-by-change': { groupBy: WarDataViewGroupSpec[]; source: string };
  'group-expand': { key: string };
  'group-export-progress': { loaded: number; total: number };
  'group-load': { keyPath: string[]; kind: string; count: number; offset?: number };
  'group-load-error': { keyPath: string[]; error: unknown };
  'group-toggle': WarDataViewGroupToggleDetail;
  'groups-change': { groups: WarDataViewGroupInfo[] };
  'image-error': { item: WarDataViewItem; src: string; fallback: boolean };
  'image-load': { item: WarDataViewItem; src: string };
  'index-jump': { letter: string; key: string };
  'item-activate': WarDataViewActivation;
  'item-click': { item: WarDataViewItem; key: WarDataViewKey };
  'item-measured': { key: Key; height: number; previous: number };
  'item-not-found': { key: Key; reason?: string };
  'item-revealed': { key: Key; mode: 'highlight' | 'select' | 'focus' };
  'item-size-change': { key: WarDataViewKey; size: number };
  'item-toggle': { key: Key; expanded: boolean; source: Source };
  'items-changed': WarDataViewItemsChanged;
  'lasso-end': { keys: Key[]; cancelled: boolean };
  'lasso-start': { keys: Key[] };
  'layout-change':
    | { previous: WarDataViewLayout; next: WarDataViewLayout; source: Source }
    | WarDataViewGridLayout;
  'load-error': {
    error: unknown;
    request?: Record<string, unknown>;
    page?: number;
    direction?: string | number;
  };
  'load-more': { loaded: number; shown: number; total: number | undefined };
  'load-state-change': {
    previous: WarDataViewLoadState;
    current: WarDataViewLoadState;
    reason: string;
  };
  'mutation-commit': WarDataViewMutation;
  'mutation-pending': WarDataViewMutation;
  'mutation-rollback': WarDataViewMutation;
  'page-change': WarDataViewPagerChange | { pageIndex: number; pageSize: number };
  'page-size-change': WarDataViewPageSizeChange;
  'paging-state-change': { page: number; pageSize: number };
  'persist-error': { phase: string; message: string };
  'poll': { count: number };
  'prefetch': { pages: number[]; direction: 1 | -1 };
  'preset-change': { action: string; preset: WarDataViewPreset };
  'query-change': { version: number };
  'query-state-change': WarDataViewQueryState;
  'reach-end': { loaded: number };
  'reach-start': Record<string, never>;
  'request-cancelled': Record<string, never>;
  'restore': { anchored: boolean; state: WarDataViewScrollState };
  'retry': { attempt: number; delay: number; error: WarDataViewError };
  'scroll-to-complete': { index: number };
  'scroll-to-item': { key: Key; index: number; announcement: string };
  'scroll-to-item-failed': { key: Key; reason: WarDataViewScrollFailure };
  'search-change': WarDataViewSearchChange;
  'search-result-summary': { query: string; matches: number; groups: number };
  'search-scope-change': { scope: string; previousScope: string };
  'selection-change':
    | WarDataViewSelectionChange
    | { keys: Key[]; groupScopes?: string[][]; excludedIds?: Key[] };
  'selection-persist-warning': { length: number; cap: number };
  'selection-rejected':
    | { key: Key; reason: string | undefined }
    | { keys: Key[]; reason: string };
  'selection-restored': { restored: number; missing: number };
  'selection-scope-change': { mode: string; count: number };
  'sort-change': WarDataViewSortChange;
  'state-change': { state: WarDataViewState; changed: string[] };
  'state-migrated': { from: number; to: number };
  'state-persisted': { key: string; state: WarDataViewState };
  'state-rejected': { reasons: string[] };
  'state-restored': { state: WarDataViewState; slices: WarDataViewStateSlice[] };
  'sticky-header-change': { key: string | null; keyPath: string[] | null };
  'transition-end': Record<string, never>;
  'transition-start': Record<string, never>;
  'tree-error': WarDataViewTreeError;
  'url-state-change': { url: string; state: WarDataViewState };
  'view-applied': { id: string; name: string };
  'view-state-change': WarDataViewViewState;
  'views-change': { views: { id: string; name: string }[] };
  'visible-column-range-change': WarDataViewRange;
  'visible-range-change': { start: number; end: number; total: number } | WarDataViewRange;
}

/** The events a `war-data-view` dispatches, by their DOM name. */
export type WarDataViewEventMap = {
  [Name in keyof WarDataViewEventDetails as `war-${Name}`]: CustomEvent<
    WarDataViewEventDetails[Name]
  >;
};

/** The events `preventDefault()` cancels; the rest only report. */
export type WarDataViewCancelableEvent = 'war-before-copy' | 'war-before-export';
