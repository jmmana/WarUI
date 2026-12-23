import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewPageInfo } from './paging.js';
import { dataViewFeatures as F } from './features.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import { applyFeatureCall, handlePartCall, loadStateAnswer } from './data-view-feature-calls.js';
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

/** What a copy answers: the copied text, or nothing when it did not happen. */
type CopyAnswer = { text: string; html: string; rowCount: number } | undefined;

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
/** Executes focusItem for WarDataView. */
export function focusItem(host: DataViewHost, key: WarDataViewKey): boolean {
  return applyFeatureCall(host, 'a11y', () => F.focusItem?.(host, key), false);
}
/** Executes getState for WarDataView. */
export function getState(host: DataViewHost, select?: WarDataViewStateSelect): WarDataViewState {
  return handlePartCall(host, 'state', 'getState', { v: 1 }, select);
}
/** Executes setState for WarDataView. */
export function setState(host: DataViewHost, state: WarDataViewState, select?: WarDataViewStateSelect): WarDataViewStateSlice[] {
  return handlePartCall(host, 'state', 'setState', [] as WarDataViewStateSlice[], state, select);
}
/** Executes clearPersistedState for WarDataView. */
export function clearPersistedState(host: DataViewHost): Promise<void> {
  return loadStateAnswer(host, 'clearPersistedState', undefined as void);
}
/** Executes exportData for WarDataView. */
export function exportData(host: DataViewHost, options?: WarDataViewExportOptions): WarDataViewExportResult | undefined {
  return handlePartCall(host, 'state', 'exportData', undefined as WarDataViewExportResult | undefined, options);
}
/** Executes exportDataAsync for WarDataView. */
export function exportDataAsync(host: DataViewHost, options?: WarDataViewAsyncExportOptions): Promise<WarDataViewExportResult | undefined> {
  return loadStateAnswer(host, 'exportDataAsync', undefined as WarDataViewExportResult | undefined, options);
}
/** Executes getExportRowCount for WarDataView. */
export function getExportRowCount(host: DataViewHost, options?: WarDataViewExportOptions): number {
  return handlePartCall(host, 'state', 'getExportRowCount', 0, options);
}
/** Executes copySelection for WarDataView. */
export function copySelection(host: DataViewHost, options?: WarDataViewClipboardOptions): Promise<CopyAnswer> {
  return loadStateAnswer(host, 'copySelection', undefined as CopyAnswer, options);
}
/** Executes getItemLink for WarDataView. */
export function getItemLink(host: DataViewHost, key: WarDataViewKey): string {
  return handlePartCall(host, 'state', 'getItemLink', '', key);
}
/** Executes revealItem for WarDataView. */
export function revealItem(host: DataViewHost, key: WarDataViewKey, options?: WarDataViewRevealOptions): Promise<boolean> {
  return loadStateAnswer(host, 'revealItem', false, key, options);
}
/** Executes saveView for WarDataView. */
export function saveView(host: DataViewHost, name: string): string | undefined {
  return handlePartCall(host, 'state', 'saveView', undefined as string | undefined, name);
}
/** Executes applyView for WarDataView. */
export function applyView(host: DataViewHost, id: string): boolean {
  return handlePartCall(host, 'state', 'applyView', false, id);
}
/** Executes deleteView for WarDataView. */
export function deleteView(host: DataViewHost, id: string): boolean {
  return handlePartCall(host, 'state', 'deleteView', false, id);
}
/** Executes listViews for WarDataView. */
export function listViews(host: DataViewHost): { id: string; name: string }[] {
  return handlePartCall(host, 'state', 'listViews', [] as { id: string; name: string }[]);
}
/** Executes getShareLink for WarDataView. */
export function getShareLink(host: DataViewHost, options?: WarDataViewShareLinkOptions): Promise<string> {
  return loadStateAnswer(host, 'getShareLink', '', options);
}
/** Executes applyShareLink for WarDataView. */
export function applyShareLink(host: DataViewHost, link?: string, options?: WarDataViewShareLinkOptions): Promise<boolean> {
  return loadStateAnswer(host, 'applyShareLink', false, link, options);
}
/** Executes print for WarDataView. */
function handlePrint(host: DataViewHost, options?: WarDataViewPrintOptions): void {
  handlePartCall(host, 'look', 'printView', undefined as void, options);
}
export { handlePrint as print };
