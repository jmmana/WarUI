import type { WarDataViewResolvedRole } from './a11yroles.js';
import type { WarDataViewBatchChanges } from './editbatch.js';
import type { WarDataViewValidationError } from './editvalidate.js';
import type { WarDataViewFilterChange } from './facets-types.js';
import type { WarDataViewFileRejection } from './filedrop-add.js';
import type { WarDataViewGroupToggleDetail } from './groupexpand.js';
import type { WarDataViewViewState } from './groupexport.js';
import type { WarDataViewGroupInfo } from './grouping-describe.js';
import type { WarDataViewExpansionRestore } from './groupstore.js';
import type { WarDataViewTreeError } from './grouptree-visibility.js';
import type { WarDataViewPageSizeChange, WarDataViewPagerChange } from './paging-options.js';
import type { WarDataViewPreset } from './presets.js';
import type { WarDataViewQueryState } from './querystate.js';
import type { WarDataViewDrop } from './reorder-hit-test.js';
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
 * its `war-` prefix. A change here is a change of the public API. The two
 * `zone-*` events are dispatched on the element of the drop zone.
 */
export interface WarDataViewEventDetails {
  'action-mode-change': { key: Key | null; mode: string };
  'active-item-change': { key: Key | undefined; previous: Key | undefined };
  'after-export': { format: string; fileName: string; rowCount: number };
  'after-print': { rowCount: number } | null;
  'aggregates-change': { aggregates: Record<string, Record<string, unknown>> };
  'animation-end': { part: string };
  'animation-start': { part: string };
  'batch-save': { changes: WarDataViewBatchChanges; rejected: { key: Key; message?: string }[] };
  'batch-save-error': { error: unknown; changes: WarDataViewBatchChanges };
  'before-batch-save': WarDataViewBatchChanges;
  'before-copy': { rowCount: number; headers: string[]; rows: unknown[][] };
  'before-export': {
    format: string;
    scope: 'all' | 'page' | 'selection' | 'view';
    rowCount: number;
    headers: string[];
    rows: unknown[][];
  };
  'before-item-create': { item: Record<string, unknown>; defaults: Record<string, unknown> };
  'before-item-drop': WarDataViewDrop & { transferId?: string };
  'before-items-delete': { keys: Key[]; items: Record<string, unknown>[] };
  'before-print': { rowCount: number } | null;
  'breakpoint-change': {
    previous: string | undefined;
    next: string | undefined;
    resolvedOptions: WarDataViewBreakpointOverrides;
  };
  'bulk-action-complete': { action: string; succeeded: Key[]; failed: Key[] };
  'bus-error': { topic: string; message: string };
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
  'density-change': {
    from: 'compact' | 'standard' | 'comfortable';
    to: 'compact' | 'standard' | 'comfortable';
    rowHeight: number;
  };
  'detail-toggle': { key: Key; open: boolean; source: Source };
  'dirty-change': { dirty: boolean; count: number };
  'drag-cancel': { key: Key };
  'drag-end': { key?: Key; dropped: boolean; dropEffect?: string; target?: HTMLElement | string };
  'drag-over': {
    targetItem: Record<string, unknown> | undefined;
    position: 'before' | 'after' | 'inside';
    allowed: boolean;
    reason: string | undefined;
    dropEffect: 'move' | 'copy';
  };
  'drag-start': { key: Key; item: unknown };
  'edit-cancel': { key: Key; field: string; value: unknown };
  'edit-commit':
    | { item: Record<string, unknown>; key: Key; field: string; oldValue: unknown; newValue: unknown; changed: boolean }
    | {
        item: Record<string, unknown>;
        key: Key;
        changes: Record<string, { oldValue: unknown; newValue: unknown }>;
        changed: boolean;
      };
  'edit-start': { item: Record<string, unknown>; key: Key; field?: string; value?: unknown };
  'editor-close': { key: Key; reason: 'cancel' | 'save' };
  'editor-guard': { from: Key; to: Key };
  'editor-open': { key: Key; item: Record<string, unknown> };
  'error': WarDataViewError;
  'expansion-restore': WarDataViewExpansionRestore;
  'export-cancelled': { done: number; total: number };
  'export-error': { done: number; total: number; message: string };
  'export-progress': { done: number; total: number; remainingMs?: number };
  'export-warning': { message: string; field?: string; rowCount?: number };
  'external-drop': { zone: string; keys: Key[]; items: Record<string, unknown>[]; data: Record<string, string> };
  'file-drop-rejected': WarDataViewFileRejection;
  'files-drop': { items: Record<string, unknown>[]; keys: Key[]; rejected: WarDataViewFileRejection[] };
  'filter-change': WarDataViewFilterChange;
  'focus-change': { key: Key; previous: Key | undefined };
  'focus-restored': { key: Key | undefined; reason: string };
  'focused-index-change': { index: number; previous: number };
  'group-by-change': { groupBy: WarDataViewGroupSpec[]; source: string };
  'group-expand': { key: string };
  'group-export-progress': { loaded: number; total: number };
  'group-load': { keyPath: string[]; kind: string; count: number; offset?: number };
  'group-load-error': { keyPath: string[]; error: unknown };
  'group-toggle': WarDataViewGroupToggleDetail;
  'groups-change': { groups: WarDataViewGroupInfo[] };
  'history-change': {
    label: string | undefined;
    canUndo: boolean;
    canRedo: boolean;
    undoLabel: string | undefined;
    redoLabel: string | undefined;
  };
  'history-conflict': { label: string };
  'image-error': { item: WarDataViewItem; src: string; fallback: boolean };
  'image-load': { item: WarDataViewItem; src: string };
  'index-jump': { letter: string; key: string } | { letter: string; key: Key; count: number };
  'item-activate': WarDataViewActivation;
  'item-click': { item: WarDataViewItem; key: WarDataViewKey };
  'item-create': { item: unknown; key: Key; temporary: boolean };
  'item-drop-inside': WarDataViewDrop;
  'item-hidden': { key: Key; reason: string };
  'item-measured': { key: Key; height: number; previous: number };
  'item-not-found': { key: Key; reason?: string; clearFilters?: () => Promise<boolean> };
  'item-receive': { items: Record<string, unknown>[]; keys: Key[]; transferId: string; source: HTMLElement; index: number; copy: boolean };
  'item-remove': { keys: Key[]; items: Record<string, unknown>[]; transferId: string; target: HTMLElement };
  'item-reorder': {
    item: Record<string, unknown> | undefined;
    key: Key | undefined;
    fromIndex: number;
    toIndex: number;
    items?: Record<string, unknown>[];
    keys?: Key[];
  };
  'item-revealed': { key: Key; mode: 'highlight' | 'select' | 'focus' };
  'item-saved': { key: Key; id: Key; item: Record<string, unknown> };
  'item-saving': { keys: Key[]; kind: string };
  'item-size-change': { key: WarDataViewKey; size: number };
  'item-toggle': { key: Key; expanded: boolean; source: Source };
  'item-transfer': {
    keys: Key[];
    items: Record<string, unknown>[];
    transferId: string;
    source: HTMLElement;
    target: HTMLElement;
    copy: boolean;
  };
  'items-changed': WarDataViewItemsChanged;
  'items-delete': { keys: Key[]; items: Record<string, unknown>[]; soft: boolean; indexes: number[] };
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
  'locale-change': {
    previous: string | undefined;
    locale: string;
    resolved: string;
    previousDir: 'ltr' | 'rtl' | undefined;
    dir: 'ltr' | 'rtl' | undefined;
  };
  'locale-pack-load': { requested: string; resolved: string; status: 'loaded' | 'error' | (string & {}); error?: unknown };
  'missing-message': { key: string; requested: string; locale: string; served: string };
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
  'print-warning': { rowCount: number };
  'query-change': { version: number };
  'query-state-change': WarDataViewQueryState;
  'reach-end': { loaded: number };
  'reach-start': Record<string, never>;
  'request-cancelled': Record<string, never>;
  'restore': { anchored: boolean; state: WarDataViewScrollState };
  'results-announced': { message: string };
  'retry': { attempt: number; delay: number; error: WarDataViewError };
  'role-change': { previous: WarDataViewResolvedRole; role: WarDataViewResolvedRole };
  'save-error': { keys: Key[]; kind: string; error: unknown };
  'scroll-to-complete': { index: number };
  'scroll-to-item': { key: Key; index: number; announcement: string };
  'scroll-to-item-failed': { key: Key; reason: WarDataViewScrollFailure };
  'search-change': WarDataViewSearchChange;
  'search-result-summary': { query: string; matches: number; groups: number };
  'search-scope-change': { scope: string; previousScope: string };
  'transaction-applied': { added: number; updated: number; removed: number };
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
  'state-restored': {
    state: WarDataViewState;
    slices: WarDataViewStateSlice[];
    missingKeys?: Key[];
  };
  'sticky-header-change': { key: string | null; keyPath: string[] | null };
  'theme-change': { from: string | undefined; to: string };
  'transition-end': Record<string, never>;
  'transition-start': Record<string, never>;
  'tree-error': WarDataViewTreeError;
  'type-ahead-match': { buffer: string; key: Key };
  'upload-complete': { key: Key };
  'upload-progress': { key: Key; progress: number };
  'url-state-change': { url: string; state: WarDataViewState; isLong?: boolean };
  'validation-change': { errors: WarDataViewValidationError[] };
  'validation-error': {
    kind: 'number' | 'date';
    input: string;
    key: 'format.parseNumber' | 'format.parseDate' | 'format.parseRange';
    message: string;
  };
  'view-applied': { id: string; name: string };
  'view-state-change': WarDataViewViewState;
  'views-change': { views: { id: string; name: string }[]; defaultId?: string };
  'visible-column-range-change': WarDataViewRange;
  'visible-range-change': { start: number; end: number; total: number } | WarDataViewRange;
  'zone-dragenter': { zone: string };
  'zone-dragleave': { zone: string };
}

/** The events a `war-data-view` dispatches, by their DOM name. */
export type WarDataViewEventMap = {
  [Name in keyof WarDataViewEventDetails as `war-${Name}`]: CustomEvent<
    WarDataViewEventDetails[Name]
  >;
};

/** The events `preventDefault()` cancels; the rest only report. */
export type WarDataViewCancelableEvent =
  | 'war-before-batch-save'
  | 'war-before-copy'
  | 'war-before-export'
  | 'war-before-item-create'
  | 'war-before-item-drop'
  | 'war-before-items-delete'
  | 'war-drag-start'
  | 'war-edit-start'
  | 'war-editor-guard'
  | 'war-print-warning';
