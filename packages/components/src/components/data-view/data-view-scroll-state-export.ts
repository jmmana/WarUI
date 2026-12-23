import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewPageInfo } from './paging.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewScrollToItemOptions } from './scrolltokey.js';
import type { WarDataViewScrollState } from './scrollrestore.js';
import type { WarDataViewRange } from './virtualengine.js';
import type { WarDataViewTransaction } from './perfharness.js';
import type {
  WarDataViewStateSelect,
  WarDataViewState,
  WarDataViewStateSlice,
} from './state.js';
import type {
  WarDataViewExportOptions,
  WarDataViewExportResult,
  WarDataViewAsyncExportOptions,
} from './exportdata.js';
import type { WarDataViewClipboardOptions } from './clipboard.js';
import type { WarDataViewRevealOptions } from './stateitems.js';
import type { WarDataViewShareLinkOptions } from './statelink.js';
import type { WarDataViewPrintOptions } from './themeprint.js';

/** Executes getPageInfo for WarDataView. */
export function getPageInfo(
  host: DataViewHost,
): WarDataViewPageInfo | undefined {
  return F.getPageInfo?.(host as never);
}
/** Executes scrollToItemKey for WarDataView. */
export function scrollToItemKey(
  host: DataViewHost,
  key: WarDataViewKey,
  options?: WarDataViewScrollToItemOptions,
): Promise<void> {
  return F.scrollToItemKey?.(host as never, key, options) ?? Promise.resolve();
}
/** Executes getScrollState for WarDataView. */
export function getScrollState(
  host: DataViewHost,
): WarDataViewScrollState | undefined {
  return F.getScrollState?.(host);
}
/** Executes restoreScrollState for WarDataView. */
export function restoreScrollState(
  host: DataViewHost,
  state: WarDataViewScrollState,
): boolean {
  return F.restoreScrollState?.(host, state) ?? false;
}
/** Executes remeasure for WarDataView. */
export function remeasure(host: DataViewHost): void {
  F.remeasure?.(host);
}
/** Executes measureVirtualItem for WarDataView. */
export function measureVirtualItem(
  host: DataViewHost,
  key: WarDataViewKey,
  height: number,
): number {
  return F.measureItemHeight?.(host, key, height) ?? 0;
}
/** Executes getItemOffset for WarDataView. */
export function getItemOffset(host: DataViewHost, index: number): number {
  return F.getItemOffset?.(host, index) ?? 0;
}
/** Executes resetItemSizes for WarDataView. */
export function resetItemSizes(host: DataViewHost, fromIndex = 0): void {
  F.resetItemSizes?.(host, fromIndex);
}
/** Executes getVisibleRange for WarDataView. */
export function getVisibleRange(
  host: DataViewHost,
): WarDataViewRange | undefined {
  return F.getVisibleRange?.(host);
}
/** Computes hasMoreBefore for WarDataView. */
export function hasMoreBefore(host: DataViewHost): boolean {
  return F.hasMoreBefore?.(host) ?? false;
}
/** Computes hasMoreAfter for WarDataView. */
export function hasMoreAfter(host: DataViewHost): boolean {
  return F.hasMoreAfter?.(host) ?? false;
}
/** Computes unseenCount for WarDataView. */
export function unseenCount(host: DataViewHost): number {
  return F.unseenCount?.(host) ?? 0;
}
/** Executes prefetch for WarDataView. */
export function prefetch(
  host: DataViewHost,
  direction: 1 | -1 = 1,
  velocity = 0,
): void {
  F.prefetchPages?.(host as never, direction, velocity);
}
/** Executes applyTransaction for WarDataView. */
export function applyTransaction(
  host: DataViewHost,
  transaction: WarDataViewTransaction,
): { added: number; updated: number; removed: number } {
  return (
    F.applyTransaction?.(host as never, transaction) ?? {
      added: 0,
      updated: 0,
      removed: 0,
    }
  );
}
/** Executes applySelection for WarDataView. */
export function applySelection(
  host: DataViewHost,
  key: WarDataViewKey,
  event: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean } = {},
  source: 'pointer' | 'keyboard' | 'checkbox' | 'api' = 'pointer',
): boolean {
  return applySelectionCall(host, () => F.applySelection?.(host, key, event, source), false);
}
/** Executes beginEdit for WarDataView. */
export function beginEdit(
  host: DataViewHost,
  key: WarDataViewKey,
  field?: string,
): boolean {
  return F.beginEdit?.(host, key, field) ?? false;
}
/** Executes commitEdit for WarDataView. */
export function commitEdit(host: DataViewHost): {
  ok: boolean;
  errors: { field: string; message: string }[];
} {
  const ok = F.commitEdit?.(host) ?? false;
  return { ok, errors: ok ? [] : (F.editErrors?.(host) ?? []) };
}
/** Executes getChanges for WarDataView. */
export function getChanges(host: DataViewHost): {
  key: WarDataViewKey;
  fields: Record<string, { original: unknown; current: unknown }>;
}[] {
  return F.getChanges?.(host) ?? [];
}
/** Executes isDirty for WarDataView. */
export function isDirty(host: DataViewHost, key?: WarDataViewKey): boolean {
  return F.isDirty?.(host, key) ?? false;
}
/** Executes validate for WarDataView. */
export function validate(
  host: DataViewHost,
): Promise<{ field: string; message: string }[] | null> {
  return F.validateEdit?.(host) ?? Promise.resolve([]);
}
/** Executes focusItem for WarDataView. */
export function focusItem(host: DataViewHost, key: WarDataViewKey): boolean {
  return applyFeatureCall(host, 'a11y', () => F.focusItem?.(host, key), false);
}
/** Executes getState for WarDataView. */
export function getState(
  host: DataViewHost,
  select?: WarDataViewStateSelect,
): WarDataViewState {
  return F.getState?.(host, select) ?? { v: 1 };
}
/** Executes setState for WarDataView. */
export function setState(
  host: DataViewHost,
  state: WarDataViewState,
  select?: WarDataViewStateSelect,
): WarDataViewStateSlice[] {
  return F.setState?.(host, state, select) ?? [];
}
/** Executes clearPersistedState for WarDataView. */
export function clearPersistedState(host: DataViewHost): Promise<void> {
  return F.clearPersistedState?.(host) ?? Promise.resolve();
}
/** Executes exportData for WarDataView. */
export function exportData(
  host: DataViewHost,
  options?: WarDataViewExportOptions,
): WarDataViewExportResult | undefined {
  return F.exportData?.(host, options);
}
/** Executes exportDataAsync for WarDataView. */
export function exportDataAsync(
  host: DataViewHost,
  options?: WarDataViewAsyncExportOptions,
): Promise<WarDataViewExportResult | undefined> {
  return F.exportDataAsync?.(host, options) ?? Promise.resolve(undefined);
}
/** Executes getExportRowCount for WarDataView. */
export function getExportRowCount(
  host: DataViewHost,
  options?: WarDataViewExportOptions,
): number {
  return F.getExportRowCount?.(host, options) ?? 0;
}
/** Executes copySelection for WarDataView. */
export function copySelection(
  host: DataViewHost,
  options?: WarDataViewClipboardOptions,
) {
  return F.copySelection?.(host, options) ?? Promise.resolve(undefined);
}
/** Executes getItemLink for WarDataView. */
export function getItemLink(host: DataViewHost, key: WarDataViewKey): string {
  return F.getItemLink?.(host, key) ?? '';
}
/** Executes revealItem for WarDataView. */
export function revealItem(
  host: DataViewHost,
  key: WarDataViewKey,
  options?: WarDataViewRevealOptions,
): Promise<boolean> {
  return F.revealItem?.(host, key, options) ?? Promise.resolve(false);
}
/** Executes saveView for WarDataView. */
export function saveView(host: DataViewHost, name: string): string | undefined {
  return F.saveView?.(host, name);
}
/** Executes applyView for WarDataView. */
export function applyView(host: DataViewHost, id: string): boolean {
  return F.applyView?.(host, id) ?? false;
}
/** Executes deleteView for WarDataView. */
export function deleteView(host: DataViewHost, id: string): boolean {
  return F.deleteView?.(host, id) ?? false;
}
/** Executes listViews for WarDataView. */
export function listViews(host: DataViewHost): { id: string; name: string }[] {
  return F.listViews?.(host) ?? [];
}
/** Executes getShareLink for WarDataView. */
export function getShareLink(
  host: DataViewHost,
  options?: WarDataViewShareLinkOptions,
): Promise<string> {
  return F.getShareLink?.(host, options) ?? Promise.resolve('');
}
/** Executes applyShareLink for WarDataView. */
export function applyShareLink(
  host: DataViewHost,
  link?: string,
  options?: WarDataViewShareLinkOptions,
): Promise<boolean> {
  return F.applyShareLink?.(host, link, options) ?? Promise.resolve(false);
}
/** Executes print for WarDataView. */
export function print(
  host: DataViewHost,
  options?: WarDataViewPrintOptions,
): void {
  const run = () => F.printView?.(host, options);
  if (F.printView) run();
  else applyFeatureCall(host, 'theme', run, undefined);
}
