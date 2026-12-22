import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getSideSelection } from './transfer-selection.js';
import { getSinglePointerAlternatives, getTypeAheadBuffer, applySelectRange } from './transfer-move-group.js';
import { measureItem, applyResetMeasurementCache, applyScrollToIndex, applyScrollToKey } from './transfer-scroll.js';
import { getPerfSnapshot } from './transfer-perf.js';
import { applyAbortPending, applyReload, applyRetry, loadMore, setPage, getSelectionDescriptor } from './transfer-load-actions.js';
import { emitAnnounce, getAnnouncementLog } from './transfer-dnd-rules.js';
import { handleCancelDrag } from './transfer-dnd-pointer.js';
import { applyMoveUp, applyMoveDown, applyMoveToTop, applyMoveToBottom, applyMoveItems } from './transfer-reorder.js';
import { TransferListApiMethods } from './transfer-list-api-methods.js';

/** Public drag, reorder, scroll and async-loading methods. */
export class TransferListLoadMethods extends TransferListApiMethods {
  /** The documented single-pointer equivalents of drag and drop. */
  getSinglePointerAlternatives(): string[] {
    return getSinglePointerAlternatives(getWarTransferListHost(this));
  }
  /** The type-ahead buffer while its timeout has not passed. */
  getTypeAheadBuffer(): string {
    return getTypeAheadBuffer(getWarTransferListHost(this));
  }
  /** Checks a range of keys between two items (inclusive). */
  selectRange(
    side: string,
    fromKey: TransferKey,
    toKey: TransferKey,
  ): TransferKey[] {
    return applySelectRange(getWarTransferListHost(this), side, fromKey, toKey);
  }
  /** Speaks a message through the persistent live region. */
  announce(text: string): void {
    return emitAnnounce(getWarTransferListHost(this), text);
  }
  getAnnouncementLog(): string[] {
    return getAnnouncementLog(getWarTransferListHost(this));
  }
  /** Stops the drag in progress without dropping. */
  cancelDrag(
    reason:
      | 'escape'
      | 'outside'
      | 'pointer-lost'
      | 'programmatic'
      | 'rule' = 'programmatic',
  ): void {
    return handleCancelDrag(getWarTransferListHost(this), reason);
  }
  moveUp(side = 'target'): boolean {
    return applyMoveUp(getWarTransferListHost(this), side);
  }
  moveDown(side = 'target'): boolean {
    return applyMoveDown(getWarTransferListHost(this), side);
  }
  moveToTop(side = 'target'): boolean {
    return applyMoveToTop(getWarTransferListHost(this), side);
  }
  moveToBottom(side = 'target'): boolean {
    return applyMoveToBottom(getWarTransferListHost(this), side);
  }
  /** Moves items to a list and index; the result lists what was applied. */
  async moveItems(
    request: { ids: readonly TransferKey[]; to: string; index?: number },
    options: { validate?: boolean } = {},
  ): Promise<{
    applied: TransferKey[];
    rejected: TransferSkipped[];
    reason?: string;
  }> {
    return applyMoveItems(getWarTransferListHost(this), request, options);
  }
  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number {
    return this.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
      .length;
  }
  get isScrolling(): boolean {
    return this.isListScrolling;
  }
  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void {
    return measureItem(getWarTransferListHost(this), key, height);
  }
  resetMeasurementCache(): void {
    return applyResetMeasurementCache(getWarTransferListHost(this));
  }
  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(
    index: number,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<void> {
    return applyScrollToIndex(getWarTransferListHost(this), index, side, align);
  }
  async scrollToKey(
    key: TransferKey,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<boolean> {
    return applyScrollToKey(getWarTransferListHost(this), key, side, align);
  }
  /** The recorded render, filter and transfer samples. */
  getPerfSnapshot(): {
    samples: Array<Record<string, unknown>>;
    enabled: boolean;
  } {
    return getPerfSnapshot(getWarTransferListHost(this));
  }
  get totalCount(): number | undefined {
    return this.total;
  }
  /** Aborts the request in flight, if any. */
  abortPending(): void {
    return applyAbortPending(getWarTransferListHost(this));
  }
  /** Reloads the data from the first request. */
  reload(): Promise<void> {
    return applyReload(getWarTransferListHost(this));
  }
  /** Re-requests the failed request only. */
  retry(): Promise<void> {
    return applyRetry(getWarTransferListHost(this));
  }
  /** Appends the next batch in infinite mode; one request at a time. */
  async loadMore(): Promise<void> {
    return loadMore(getWarTransferListHost(this));
  }
  /** Shows another page in paged mode. */
  setPage(n: number): void {
    return setPage(getWarTransferListHost(this), n);
  }
  /** How many items a transfer of the current selection covers. */
  get selectedCount(): number {
    if (this.isAllMatching)
      return (this.total ?? this.items.length) - this.excluded.size;
    return (getSideSelection(getWarTransferListHost(this))['source'] ?? []).length;
  }
  /** A payload that describes the selection without listing every key. */
  getSelectionDescriptor(): {
    mode: string;
    filter: string;
    excludedKeys: TransferKey[];
  } {
    return getSelectionDescriptor(getWarTransferListHost(this));
  }
}
