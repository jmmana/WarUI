import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewLazyGroupState } from './grouplazysource.js';
import { dataViewFeatures as F } from './features.js';
import { handleMethod } from './data-view-forward.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { applyFeatureCall, handlePartCall, getFeatureState, loadFeatureAnswer } from './data-view-feature-calls.js';
import type {
  WarDataViewGroupExportOptions,
  WarDataViewViewState,
} from './groupexport.js';
import type { WarDataViewGroupExportAllOptions } from './groupserver-export.js';
import type { WarDataViewItem, WarDataViewKey } from './types.js';
import type { WarDataViewSelectionModel } from './selection.js';

/** Executes getLazyGroups for WarDataView. */
export function getLazyGroups(host: DataViewHost): WarDataViewLazyGroupState[] {
  return F.lazyGroupsOf?.(host) ?? [];
}
/** Executes expandLazyGroup for WarDataView. */
function openLazyGroup(host: DataViewHost, keyPath: string[]): void {
  handlePartCall(host, 'localGroups', 'expandLazyGroup', undefined, keyPath);
}
/** Executes collapseLazyGroup for WarDataView. */
function closeLazyGroup(host: DataViewHost, keyPath: string[]): void {
  handlePartCall(host, 'localGroups', 'collapseLazyGroup', undefined, keyPath);
}
/** Executes loadMoreGroup for WarDataView. */
export function loadMoreGroup(host: DataViewHost, keyPath: string[]): void {
  handlePartCall(host, 'localGroups', 'loadMoreGroup', undefined, keyPath);
}
/** Executes exportGroupedView for WarDataView. */
function formatGroupedView(
  host: DataViewHost,
  options: WarDataViewGroupExportOptions,
): string {
  return handlePartCall(host, 'localGroups', 'exportGroupedView', '', options);
}
/** Executes exportAllGroups for WarDataView. */
function handleExportAll(
  host: DataViewHost,
  options: WarDataViewGroupExportAllOptions,
): Promise<string> {
  return loadFeatureAnswer(host, 'localGroups', () => F.exportAllGroups?.(host, options), '');
}
/** Executes getViewState for WarDataView. */
export function getViewState(
  host: DataViewHost,
): WarDataViewViewState | undefined {
  return handlePartCall(host, 'localGroups', 'getViewState', undefined);
}
/** Executes setViewState for WarDataView. */
export function setViewState(
  host: DataViewHost,
  state: WarDataViewViewState,
): void {
  handlePartCall(host, 'localGroups', 'setViewState', undefined, state);
}
/** Executes parseValue for WarDataView. */
export function parseValue(
  host: DataViewHost,
  kind: 'number' | 'date',
  text: string,
  options?: { strict?: boolean },
): { ok: boolean; value?: number | string; error?: string } {
  return (
    F.parseValue?.(host, kind, text, options) ?? {
      ok: false,
      error: 'format.parseNumber',
    }
  );
}
/** Executes getMessageKeys for WarDataView. */
export function getMessageKeys(): string[] {
  return F.getMessageKeys?.() ?? [];
}
/** Executes openShortcutHelp for WarDataView. */
export function openShortcutHelp(host: DataViewHost): void {
  applyFeatureCall(host, 'a11y', () => F.openShortcutHelp?.(host), undefined);
}
/** Executes getActiveItem for WarDataView. */
export function getActiveItem(host: DataViewHost): WarDataViewItem | undefined {
  return getFeatureState(host, 'a11y', () => F.getActiveItem?.(host), undefined);
}
/** Executes announce for WarDataView. */
export function applyAnnouncement(
  host: DataViewHost,
  message: string,
  politeness: 'polite' | 'assertive' = 'polite',
): void {
  applyFeatureCall(host, 'a11y', () => F.announce?.(host, message, politeness), undefined);
}
/** Executes getColumnCount for WarDataView. */
export function getColumnCount(host: DataViewHost): number {
  return getFeatureState(host, 'a11y', () => F.getColumnCount?.(host), 1);
}
/** Executes getA11yIssues for WarDataView. */
export function getA11yIssues(host: DataViewHost): string[] {
  return getFeatureState(host, 'a11y', () => F.auditNames?.(host), []);
}
/** Executes getResolvedRole for WarDataView. */
export function getResolvedRole(
  host: DataViewHost,
): 'list' | 'listbox' | 'grid' {
  return getFeatureState(host, 'a11y', () => F.resolveRole?.(host), 'grid');
}
/** Executes selectKeys for WarDataView. */
export function applyKeySelection(host: DataViewHost, keys: WarDataViewKey[]): number {
  return applySelectionCall(host, () => F.selectKeys?.(host as never, keys), 0);
}
/** Executes deselectKeys for WarDataView. */
export function applyKeyDeselection(
  host: DataViewHost,
  keys: WarDataViewKey[],
): number {
  return applySelectionCall(host, () => F.deselectKeys?.(host as never, keys), 0);
}
/** Executes selectWhere for WarDataView. */
export function applyMatchSelection(
  host: DataViewHost,
  predicate: (item: WarDataViewItem, key: WarDataViewKey) => boolean,
  options?: { respectFilter?: boolean },
): number {
  return applySelectionCall(host, () => F.selectWhere?.(host as never, predicate as never, options), 0);
}
/** Executes invertSelection for WarDataView. */
export function applySelectionInversion(
  host: DataViewHost,
  options?: { respectFilter?: boolean },
): boolean {
  return applySelectionCall(host, () => F.invertSelection?.(host as never, options), false);
}
/** Executes scrollToSelectedKey for WarDataView. */
export function handleScrollToSelected(
  host: DataViewHost,
  key?: WarDataViewKey,
): Promise<boolean> {
  return loadFeatureAnswer(host, 'selection', () => F.scrollToSelectedKey?.(host as never, key), false);
}
/** Executes batchSelection for WarDataView. */
export function applySelectionBatch(host: DataViewHost, fn: () => void): boolean {
  return applySelectionCall(host, () => F.batchSelection?.(host, fn), false);
}
/** Computes selectAllState for WarDataView. */
export function getSelectAllState(host: DataViewHost): 'none' | 'mixed' | 'all' {
  return getFeatureState(host, 'selection', () => F.selectAllState?.(host), 'none');
}
/** Executes toggleSelectAll for WarDataView. */
export function toggleSelectAll(host: DataViewHost): boolean {
  return applySelectionCall(host, () => F.toggleSelectAll?.(host), false);
}
/** Executes selectAll for WarDataView. */
export function applySelectAll(host: DataViewHost): boolean {
  return applySelectionCall(host, () => F.selectAll?.(host), false);
}
/** Executes clearSelection for WarDataView. */
export function applySelectionClear(host: DataViewHost): boolean {
  return applySelectionCall(host, () => F.clearSelection?.(host), false);
}
/** Executes selectEntireDataset for WarDataView. */
export function applyDatasetSelection(host: DataViewHost): void {
  applySelectionCall(host, () => F.selectEntireDataset?.(host), undefined);
}
/** Executes getSelectionModel for WarDataView. */
export function getSelectionModel(
  host: DataViewHost,
): WarDataViewSelectionModel | undefined {
  return getFeatureState(host, 'selection', () => F.getSelectionModel?.(host), undefined);
}
/** Executes isSelected for WarDataView. */
export function isSelected(host: DataViewHost, key: WarDataViewKey): boolean {
  return getFeatureState(host, 'selection', () => F.isSelected?.(host, key), host.selectedKeys.includes(key));
}
/** Computes anchorKey for WarDataView. */
export function getAnchorKey(host: DataViewHost): WarDataViewKey | undefined {
  return getFeatureState(host, 'selection', () => F.anchorKeyOf?.(host), undefined);
}
/** Executes focusIndex for WarDataView. */
export function focusIndex(host: DataViewHost, index: number): Promise<void> {
  return loadFeatureAnswer(host, 'a11y', () => F.focusIndex?.(host, index), undefined);
}
/** Executes retryBatch for WarDataView. */
export function retryBatch(host: DataViewHost): void {
  F.runRetry?.(host as never);
}
/** Executes loadNextCursor for WarDataView. */
export function loadNextCursor(host: DataViewHost): void {
  F.loadNextCursor?.(host as never);
}
/** Executes loadMore for WarDataView. */
export function loadMore(host: DataViewHost): void {
  F.loadMore?.(host as never);
}
/** Computes hasMore for WarDataView. */
export function hasMore(host: DataViewHost): boolean {
  return F.hasMore?.(host as never) ?? false;
}
/** Executes refreshPage for WarDataView. */
export function refreshPage(host: DataViewHost): void {
  F.refreshPaging?.(host as never);
}
/** Executes setPagerContainerWidth for WarDataView. */
export function setPagerContainerWidth(
  host: DataViewHost,
  width: number,
): void {
  F.setPagerContainerWidth?.(host as never, width);
}
/** Executes setPageSize for WarDataView. */
export function setPageSize(host: DataViewHost, size: number | 'all'): void {
  F.setPageSize?.(host as never, size);
}
/** Executes goToPagerPage for WarDataView. */
export function goToPagerPage(host: DataViewHost, page: number): void {
  F.goToPagerPage?.(host as never, page, 'api');
}

// The editing calls stay importable from this path (deep imports of `./components/*`).
export const moveItem = /* @__PURE__ */ handleMethod('moveItem');
export const retrySave = /* @__PURE__ */ handleMethod('retrySave');
export const itemState = /* @__PURE__ */ handleMethod('itemState');
export const undo = /* @__PURE__ */ handleMethod('undo');
export const redo = /* @__PURE__ */ handleMethod('redo');
export const clearHistory = /* @__PURE__ */ handleMethod('clearHistory');
export const saveChanges = /* @__PURE__ */ handleMethod('saveChanges');
export const cancelChanges = /* @__PURE__ */ handleMethod('cancelChanges');
export const getChangeSet = /* @__PURE__ */ handleMethod('getChangeSet');
export const deleteItems = /* @__PURE__ */ handleMethod('deleteItems');
export const addItem = /* @__PURE__ */ handleMethod('addItem');
export const cancelEdit = /* @__PURE__ */ handleMethod('cancelEdit');
/** Computes canUndo for WarDataView. */
function isUndoable(host: DataViewHost): boolean {
  return host.canUndo;
}
/** Computes canRedo for WarDataView. */
function isRedoable(host: DataViewHost): boolean {
  return host.canRedo;
}
export { isUndoable as canUndo, isRedoable as canRedo };

export { openLazyGroup as expandLazyGroup, closeLazyGroup as collapseLazyGroup, formatGroupedView as exportGroupedView };
export { handleExportAll as exportAllGroups };
