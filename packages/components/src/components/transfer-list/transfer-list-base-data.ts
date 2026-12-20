import { getValue, setValue } from './transfer-list-model.js';
import { getTransferListHost } from './transfer-list-host.js';
import { type TransferFilterState, type TransferSelection } from './transfer-list-data-types.js';
import { getFilterState, setFilterState, handleRefilter, setSort, setChipFilter } from './transfer-list-filter-state.js';
import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { toggleExpanded, toggleGroup, handleExpandAllGroups, handleCollapseAllGroups } from './transfer-list-tree-groups.js';
import { getCounts } from './transfer-list-labels.js';
import { type TransferRange } from './transfer-search.js';
import { getMatchRanges } from './transfer-list-visible-entries.js';
import { handleFlushSearch, handleClearSearch } from './transfer-list-search.js';
import { getSelection, setSelection, handleClearSelection, handleSelectAll, handleSelectRange, getSelectedCount, getSelectionDescriptor } from './transfer-list-selection.js';
import { focusItem } from './transfer-list-focus.js';
import { getReducedMotionActive, getSinglePointerAlternatives } from './transfer-list-motion.js';
import { getTypeAheadBuffer } from './transfer-list-keyboard.js';
import { handleAnnounce, getAnnouncementLog } from './transfer-list-announcements.js';
import { handleMountedCount, isScrolling, measureItem, handleResetMeasurementCache } from './transfer-list-scrolling.js';
import { WarElement } from '../../base/war-element.js';

/** Reads and changes the value, selection, filter, groups, scrolling, focus and announcements of the transfer list. */
export class TransferListDataBase extends WarElement {
  /** The current value: target keys, or one key list per target list. */
  getValue(): unknown { return getValue(getTransferListHost(this)); }

  /** Replaces the target membership without emitting a change. */
  setValue(value: unknown, options: { emit?: boolean } = {}): void { setValue(getTransferListHost(this), value, options); }

  /** The state of every list's search, chips and sort; versioned. */
  getFilterState(): TransferFilterState { return getFilterState(getTransferListHost(this)); }

  /** Replaces the filter state (emits only when the state is controlled). */
  setFilterState(state: TransferFilterState): void { setFilterState(getTransferListHost(this), state); }

  /** Opens or closes one tree node. */
  toggleExpanded(key: TransferKey, open?: boolean): void { toggleExpanded(getTransferListHost(this), key, open); }

  /** Opens or closes one group header of a list. */
  toggleGroup(side: string, group: string, collapse?: boolean): void { toggleGroup(getTransferListHost(this), side, group, collapse); }

  expandAllGroups(side?: string): void { handleExpandAllGroups(getTransferListHost(this), side); }

  collapseAllGroups(side?: string): void { handleCollapseAllGroups(getTransferListHost(this), side); }

  /** Visible, total and checked counts of one list. */
  getCounts(side: string): Record<string, number | boolean> { return getCounts(getTransferListHost(this), side); }

  /** Ranges of a row's label that match its list's query. */
  getMatchRanges(item: unknown, side = 'source'): TransferRange[] { return getMatchRanges(getTransferListHost(this), item, side); }

  /** Re-runs the filters of one list or of all lists. */
  refilter(side?: string): void { handleRefilter(getTransferListHost(this), side); }

  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void { handleFlushSearch(getTransferListHost(this), side); }

  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void { handleClearSearch(getTransferListHost(this), side); }

  /** Sorts one list. */
  setSort(side: string, field: string | undefined, direction: 'asc' | 'desc' = 'asc',): void { setSort(getTransferListHost(this), side, field, direction); }

  /** Sets the chosen values of one chip field. */
  setChipFilter(side: string, field: string, values: readonly unknown[]): void { setChipFilter(getTransferListHost(this), side, field, values); }

  /** The checked keys of one list, or of every list. */
  getSelection(side?: string): TransferKey[] | TransferSelection { return getSelection(getTransferListHost(this), side); }

  /** Checks exactly these keys; unknown or disabled keys are reported. */
  setSelection(side: string, keys: readonly TransferKey[], trigger = 'api',): { accepted: TransferKey[]; ignored: TransferSkipped[] } { return setSelection(getTransferListHost(this), side, keys, trigger); }

  clearSelection(side?: string): void { handleClearSelection(getTransferListHost(this), side); }

  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void { handleSelectAll(getTransferListHost(this), side); }

  /** Moves the roving focus to one item. */
  focusItem(side: string, key: TransferKey): boolean { return focusItem(getTransferListHost(this), side, key); }

  /** True when motion is reduced by the property or the system. */
  get reducedMotionActive(): boolean { return getReducedMotionActive(getTransferListHost(this)); }

  /** The documented single-pointer equivalents of drag and drop. */
  getSinglePointerAlternatives(): string[] { return getSinglePointerAlternatives(getTransferListHost(this)); }

  /** The type-ahead buffer while its timeout has not passed. */
  getTypeAheadBuffer(): string { return getTypeAheadBuffer(getTransferListHost(this)); }

  /** Checks a range of keys between two items (inclusive). */
  selectRange(side: string, fromKey: TransferKey, toKey: TransferKey,): TransferKey[] { return handleSelectRange(getTransferListHost(this), side, fromKey, toKey); }

  /** Speaks a message through the persistent live region. */
  announce(text: string): void { handleAnnounce(getTransferListHost(this), text); }

  getAnnouncementLog(): string[] { return getAnnouncementLog(getTransferListHost(this)); }

  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number { return handleMountedCount(getTransferListHost(this), side); }

  get isScrolling(): boolean { return isScrolling(getTransferListHost(this)); }

  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void { measureItem(getTransferListHost(this), key, height); }

  resetMeasurementCache(): void { handleResetMeasurementCache(getTransferListHost(this)); }

  /** How many items a transfer of the current selection covers. */
  get selectedCount(): number { return getSelectedCount(getTransferListHost(this)); }

  /** A payload that describes the selection without listing every key. */
  getSelectionDescriptor(): { mode: string; filter: string; excludedKeys: TransferKey[]; } { return getSelectionDescriptor(getTransferListHost(this)); }
}
