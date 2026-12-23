import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewLazyGroupState } from './grouplazysource.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { applyFeatureCall, getFeatureState, loadFeatureAnswer } from './data-view-feature-calls.js';
import type {
  WarDataViewGroupExportOptions,
  WarDataViewViewState,
} from './groupexport.js';
import type { WarDataViewItem, WarDataViewKey } from './types.js';
import type { WarDataViewSelectionModel } from './selection.js';

/** Executes getLazyGroups for WarDataView. */
export function getLazyGroups(host: DataViewHost): WarDataViewLazyGroupState[] {
  return F.lazyGroupsOf?.(host) ?? [];
}
/** Executes expandLazyGroup for WarDataView. */
export function expandLazyGroup(host: DataViewHost, keyPath: string[]): void {
  F.expandLazyGroup?.(host, keyPath);
}
/** Executes collapseLazyGroup for WarDataView. */
export function collapseLazyGroup(host: DataViewHost, keyPath: string[]): void {
  F.collapseLazyGroup?.(host, keyPath);
}
/** Executes loadMoreGroup for WarDataView. */
export function loadMoreGroup(host: DataViewHost, keyPath: string[]): void {
  F.loadMoreGroup?.(host, keyPath);
}
/** Executes exportGroupedView for WarDataView. */
export function exportGroupedView(
  host: DataViewHost,
  options: WarDataViewGroupExportOptions,
): string {
  return F.exportGroupedView?.(host, options) ?? '';
}
/** Executes getViewState for WarDataView. */
export function getViewState(
  host: DataViewHost,
): WarDataViewViewState | undefined {
  return F.getViewState?.(host);
}
/** Executes setViewState for WarDataView. */
export function setViewState(
  host: DataViewHost,
  state: WarDataViewViewState,
): void {
  F.setViewState?.(host, state);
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
/** Executes moveItem for WarDataView. */
export function moveItem(
  host: DataViewHost,
  key: WarDataViewKey,
  toIndex: number,
): boolean {
  return F.moveItem?.(host, key, toIndex) ?? false;
}
/** Executes retrySave for WarDataView. */
export function retrySave(host: DataViewHost, key?: WarDataViewKey): boolean {
  return F.retrySave?.(host, key) ?? false;
}
/** Executes itemState for WarDataView. */
export function itemState(
  host: DataViewHost,
  key: WarDataViewKey,
): 'idle' | 'pending' | 'error' {
  return F.itemState?.(host, key) ?? 'idle';
}
/** Executes undo for WarDataView. */
export function undo(host: DataViewHost): boolean {
  return F.undo?.(host) ?? false;
}
/** Executes redo for WarDataView. */
export function redo(host: DataViewHost): boolean {
  return F.redo?.(host) ?? false;
}
/** Computes canUndo for WarDataView. */
export function canUndo(host: DataViewHost): boolean {
  return F.canUndo?.(host) ?? false;
}
/** Computes canRedo for WarDataView. */
export function canRedo(host: DataViewHost): boolean {
  return F.canRedo?.(host) ?? false;
}
/** Executes clearHistory for WarDataView. */
export function clearHistory(host: DataViewHost): void {
  F.clearHistory?.(host);
}
/** Executes saveChanges for WarDataView. */
export function saveChanges(host: DataViewHost): Promise<boolean> {
  return F.saveChanges?.(host) ?? Promise.resolve(false);
}
/** Executes cancelChanges for WarDataView. */
export function cancelChanges(host: DataViewHost): void {
  F.cancelChanges?.(host);
}
/** Executes getChangeSet for WarDataView. */
export function getChangeSet(host: DataViewHost): unknown {
  return F.getChangeSet?.(host);
}
/** Executes deleteItems for WarDataView. */
export function deleteItems(
  host: DataViewHost,
  keys?: WarDataViewKey[],
): boolean {
  return F.deleteItems?.(host, keys) ?? false;
}
/** Executes addItem for WarDataView. */
export function addItem(
  host: DataViewHost,
  values?: WarDataViewItem,
): WarDataViewKey | null {
  return F.addItem?.(host, values) ?? null;
}
/** Executes cancelEdit for WarDataView. */
export function cancelEdit(host: DataViewHost): boolean {
  return F.cancelEdit?.(host) ?? false;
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
