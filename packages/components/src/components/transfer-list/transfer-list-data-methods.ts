import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { transferRegisterLocale, type TransferMessageBundle } from './transfer-i18n.js';
import { type TransferRange } from './transfer-search.js';
import { type TransferTrigger, type TransferResult, type TransferSelection, type TransferFilterState } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getValue, setValue } from './transfer-value.js';
import { setSort, setChipFilter } from './transfer-view.js';
import { getFilterState, setFilterState, applyFlushSearch, applyClearSearch, applyRefilter } from './transfer-filter.js';
import { getCounts, getMatchRanges } from './transfer-visible.js';
import { toggleExpanded, toggleGroup, applyExpandAllGroups, applyCollapseAllGroups } from './transfer-tree.js';
import { getMessageKeys, resolveMessage, formatMessage, getFallbackReport, loadLocale, setLocale } from './transfer-locale.js';
import { getSelection, setSelection, applyClearSelection, applySelectAll } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { TransferListFields } from './transfer-list-fields.js';

/** Public value, view, locale, selection and move methods of the transfer list. */
export class TransferListDataMethods extends TransferListFields {
  /** The current value: target keys, or one key list per target list. */
  getValue(): unknown {
    return getValue(getWarTransferListHost(this));
  }

  /** Replaces the target membership without emitting a change. */
  setValue(value: unknown, options: { emit?: boolean } = {}): void {
    return setValue(getWarTransferListHost(this), value, options);
  }
  /** The state of every list's search, chips and sort; versioned. */
  getFilterState(): TransferFilterState {
    return getFilterState(getWarTransferListHost(this));
  }
  /** Replaces the filter state (emits only when the state is controlled). */
  setFilterState(state: TransferFilterState): void {
    return setFilterState(getWarTransferListHost(this), state);
  }
  /** Opens or closes one tree node. */
  toggleExpanded(key: TransferKey, open?: boolean): void {
    return toggleExpanded(getWarTransferListHost(this), key, open);
  }
  /** Opens or closes one group header of a list. */
  toggleGroup(side: string, group: string, collapse?: boolean): void {
    return toggleGroup(getWarTransferListHost(this), side, group, collapse);
  }
  expandAllGroups(side?: string): void {
    return applyExpandAllGroups(getWarTransferListHost(this), side);
  }
  collapseAllGroups(side?: string): void {
    return applyCollapseAllGroups(getWarTransferListHost(this), side);
  }
  /** Visible, total and checked counts of one list. */
  getCounts(side: string): Record<string, number | boolean> {
    return getCounts(getWarTransferListHost(this), side);
  }
  /** Ranges of a row's label that match its list's query. */
  getMatchRanges(item: unknown, side = 'source'): TransferRange[] {
    return getMatchRanges(getWarTransferListHost(this), item, side);
  }
  /** Re-runs the filters of one list or of all lists. */
  refilter(side?: string): void {
    return applyRefilter(getWarTransferListHost(this), side);
  }
  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void {
    return applyFlushSearch(getWarTransferListHost(this), side);
  }
  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void {
    return applyClearSearch(getWarTransferListHost(this), side);
  }
  /** Sorts one list. */
  setSort(
    side: string,
    field: string | undefined,
    direction: 'asc' | 'desc' = 'asc',
  ): void {
    return setSort(getWarTransferListHost(this), side, field, direction);
  }
  /** Sets the chosen values of one chip field. */
  setChipFilter(side: string, field: string, values: readonly unknown[]): void {
    return setChipFilter(getWarTransferListHost(this), side, field, values);
  }
  /** Every message key of the bundle. */
  getMessageKeys(): string[] {
    return getMessageKeys();
  }
  /** The unformatted pattern a key resolves to. */
  resolveMessage(key: string): string | undefined {
    return resolveMessage(getWarTransferListHost(this), key);
  }
  /** Formats a bundle key, or a raw pattern, with the active locale. */
  formatMessage(
    keyOrPattern: string,
    values: Record<string, string | number> = {},
  ): string {
    return formatMessage(getWarTransferListHost(this), keyOrPattern, values);
  }
  /** The keys that fell back to another locale. */
  getFallbackReport(): Array<{ key: string; requested: string; from: string }> {
    return getFallbackReport(getWarTransferListHost(this));
  }
  static registerLocale(locale: string, messages: TransferMessageBundle): void {
    transferRegisterLocale(locale, messages);
  }
  /** Loads a locale pack on demand; resolves false when it cannot load. */
  async loadLocale(locale: string): Promise<boolean> {
    return loadLocale(getWarTransferListHost(this), locale);
  }
  /** Loads the pack, then switches the locale. */
  async setLocale(locale: string): Promise<void> {
    return setLocale(getWarTransferListHost(this), locale);
  }
  /** The checked keys of one list, or of every list. */
  getSelection(side?: string): TransferKey[] | TransferSelection {
    return getSelection(getWarTransferListHost(this), side);
  }
  /** Checks exactly these keys; unknown or disabled keys are reported. */
  setSelection(
    side: string,
    keys: readonly TransferKey[],
    trigger = 'api',
  ): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
    return setSelection(getWarTransferListHost(this), side, keys, trigger);
  }
  clearSelection(side?: string): void {
    return applyClearSelection(getWarTransferListHost(this), side);
  }
  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void {
    return applySelectAll(getWarTransferListHost(this), side);
  }

  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(
    keys: readonly TransferKey[],
    move: Move,
    trigger: TransferTrigger = 'api',
    action = 'moveKeys',
  ): Promise<TransferResult> {
    return applyMoveKeys(getWarTransferListHost(this), keys, move, trigger, action);
  }
}
