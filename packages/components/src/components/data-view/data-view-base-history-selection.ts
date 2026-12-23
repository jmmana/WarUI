import { getA11yIssues, getResolvedRole } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import { moveItem, retrySave, itemState, undo, redo, canUndo, canRedo, clearHistory, saveChanges, cancelChanges, getChangeSet, deleteItems, addItem, cancelEdit, applyKeySelection, applyKeyDeselection, applyMatchSelection, applySelectionInversion, handleScrollToSelected, applySelectionBatch, getSelectAllState, toggleSelectAll, applySelectAll, applySelectionClear, applyDatasetSelection, getSelectionModel, isSelected, getAnchorKey, focusIndex } from './data-view-lazy-groups-view-state.js';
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
    return moveItem(getDataViewHost(this), key, toIndex);
  }

  retrySave(key?: WarDataViewKey): boolean {
    return retrySave(getDataViewHost(this), key);
  }

  itemState(key: WarDataViewKey): 'idle' | 'pending' | 'error' {
    return itemState(getDataViewHost(this), key);
  }

  undo(): boolean {
    return undo(getDataViewHost(this));
  }

  redo(): boolean {
    return redo(getDataViewHost(this));
  }

  get canUndo(): boolean {
    return canUndo(getDataViewHost(this));
  }

  get canRedo(): boolean {
    return canRedo(getDataViewHost(this));
  }

  clearHistory(): void {
    clearHistory(getDataViewHost(this));
  }

  saveChanges(): Promise<boolean> {
    return saveChanges(getDataViewHost(this));
  }

  cancelChanges(): void {
    cancelChanges(getDataViewHost(this));
  }

  getChangeSet(): unknown {
    return getChangeSet(getDataViewHost(this));
  }

  deleteItems(keys?: WarDataViewKey[]): boolean {
    return deleteItems(getDataViewHost(this), keys);
  }

  addItem(values?: WarDataViewItem): WarDataViewKey | null {
    return addItem(getDataViewHost(this), values);
  }

  cancelEdit(): boolean {
    return cancelEdit(getDataViewHost(this));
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
