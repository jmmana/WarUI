import { getA11yIssues, getResolvedRole } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import { loadFeature } from '../../base/features.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import { dataViewFeatures as F } from './features.js';
import { applyKeySelection, applyKeyDeselection, applyMatchSelection, applySelectionInversion, handleScrollToSelected, applySelectionBatch, getSelectAllState, toggleSelectAll, applySelectAll, applySelectionClear, applyDatasetSelection, getSelectionModel, isSelected, getAnchorKey, focusIndex } from './data-view-lazy-groups-view-state.js';
import { setAnchorKey } from './data-view-render-setters.js';
import type { WarDataViewKey, WarDataViewItem } from './types.js';
import type { WarDataViewSelectionModel } from './selection.js';
import { DataViewThemeLocaleBase } from './data-view-base-theme-locale.js';

/** Holds the accessibility, undo, redo, change set and selection handling of the data view. */
export class DataViewHistorySelectionBase extends DataViewThemeLocaleBase {
  getA11yIssues(): string[] {
    return getA11yIssues(getDataViewHost(this));
  }

  getResolvedRole(): 'list' | 'listbox' | 'grid' {
    return getResolvedRole(getDataViewHost(this));
  }

  moveItem(key: WarDataViewKey, toIndex: number): boolean {
    const host = getDataViewHost(this);
    // Without `reorderable` the code is not there yet: it moves when it arrives.
    return F.moveItem?.(host, key, toIndex) ?? applyFeatureCall(host, 'editing', () => F.moveItem?.(host, key, toIndex), false);
  }

  retrySave(key?: WarDataViewKey): boolean {
    return F.retrySave?.(getDataViewHost(this), key) ?? false;
  }

  itemState(key: WarDataViewKey): 'idle' | 'pending' | 'error' {
    return F.itemState?.(getDataViewHost(this), key) ?? 'idle';
  }

  undo(): boolean {
    return F.undo?.(getDataViewHost(this)) ?? false;
  }

  redo(): boolean {
    return F.redo?.(getDataViewHost(this)) ?? false;
  }

  get canUndo(): boolean {
    return F.canUndo?.(getDataViewHost(this)) ?? false;
  }

  get canRedo(): boolean {
    return F.canRedo?.(getDataViewHost(this)) ?? false;
  }

  clearHistory(): void {
    F.clearHistory?.(getDataViewHost(this));
  }

  saveChanges(): Promise<boolean> {
    return F.saveChanges?.(getDataViewHost(this)) ?? Promise.resolve(false);
  }

  cancelChanges(): void {
    F.cancelChanges?.(getDataViewHost(this));
  }

  getChangeSet(): unknown {
    return F.getChangeSet?.(getDataViewHost(this));
  }

  deleteItems(keys?: WarDataViewKey[]): boolean {
    const host = getDataViewHost(this);
    return applyFeatureCall(host, 'editing', () => F.deleteItems?.(host, keys), false);
  }

  addItem(values?: WarDataViewItem): WarDataViewKey | null {
    const host = getDataViewHost(this);
    return applyFeatureCall(host, 'editing', () => F.addItem?.(host, values), null);
  }

  cancelEdit(): boolean {
    return F.cancelEdit?.(getDataViewHost(this)) ?? false;
  }

  /**
   * Resolves once the selection code is here. Before that, the selection calls
   * answer `0` or `false` and are applied on arrival; after it they answer at once.
   */
  loadSelection(): Promise<void> {
    return loadFeature(getDataViewHost(this), 'selection').then(() => undefined);
  }

  selectKeys(keys: WarDataViewKey[]): number {
    return applyKeySelection(getDataViewHost(this), keys);
  }

  deselectKeys(keys: WarDataViewKey[]): number {
    return applyKeyDeselection(getDataViewHost(this), keys);
  }

  selectWhere(
    predicate: (item: WarDataViewItem, key: WarDataViewKey) => boolean,
    options?: { respectFilter?: boolean },
  ): number {
    return applyMatchSelection(getDataViewHost(this), predicate, options);
  }

  invertSelection(options?: { respectFilter?: boolean }): boolean {
    return applySelectionInversion(getDataViewHost(this), options);
  }

  scrollToSelectedKey(key?: WarDataViewKey): Promise<boolean> {
    return handleScrollToSelected(getDataViewHost(this), key);
  }

  /** Runs fn and emits a single combined selection change. */
  batchSelection(fn: () => void): boolean {
    return applySelectionBatch(getDataViewHost(this), fn);
  }

  get selectAllState(): 'none' | 'mixed' | 'all' {
    return getSelectAllState(getDataViewHost(this));
  }

  toggleSelectAll(): boolean {
    return toggleSelectAll(getDataViewHost(this));
  }

  selectAll(): boolean {
    return applySelectAll(getDataViewHost(this));
  }

  clearSelection(): boolean {
    return applySelectionClear(getDataViewHost(this));
  }

  selectEntireDataset(): void {
    applyDatasetSelection(getDataViewHost(this));
  }

  getSelectionModel(): WarDataViewSelectionModel | undefined {
    return getSelectionModel(getDataViewHost(this));
  }

  isSelected(key: WarDataViewKey): boolean {
    return isSelected(getDataViewHost(this), key);
  }

  get anchorKey(): WarDataViewKey | undefined {
    return getAnchorKey(getDataViewHost(this));
  }

  set anchorKey(key: WarDataViewKey | undefined) {
    setAnchorKey(getDataViewHost(this), key);
  }

  focusIndex(index: number): Promise<void> {
    return focusIndex(getDataViewHost(this), index);
  }
}
