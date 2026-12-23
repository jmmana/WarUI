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
/** Executes focusItem for WarDataView. */
export function focusItem(host: DataViewHost, key: WarDataViewKey): boolean {
  return applyFeatureCall(host, 'a11y', () => F.focusItem?.(host, key), false);
}
