import { unseenCount, prefetch, applyTransaction, applySelection, focusItem, getState, setState, clearPersistedState, exportData, exportDataAsync } from './data-view-scroll-state-export.js';
import { getDataViewHost } from './data-view-host.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import { dataViewFeatures as F } from './features.js';
import type { WarDataViewTransaction } from './perfharness.js';
import type { WarDataViewKey } from './types.js';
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
import { getExportRowCount, copySelection, getItemLink, revealItem, saveView, applyView, deleteView, listViews, getShareLink, applyShareLink, print } from './data-view-scroll-state-export.js';
import type { WarDataViewClipboardOptions } from './clipboard.js';
import type { WarDataViewRevealOptions } from './stateitems.js';
import type { WarDataViewShareLinkOptions } from './statelink.js';
import type { WarDataViewPrintOptions } from './themeprint.js';
import { DataViewExpansionVirtualBase } from './data-view-base-expansion-virtual.js';

/** Holds the transactions, editing, state, export, saved view, share link and print handling of the data view. */
export class DataViewEditingExportBase extends DataViewExpansionVirtualBase {
  get unseenCount(): number {
    return unseenCount(getDataViewHost(this));
  }

  prefetch(direction: 1 | -1 = 1, velocity = 0): void {
    prefetch(getDataViewHost(this), direction, velocity);
  }

  applyTransaction(transaction: WarDataViewTransaction): {
    added: number;
    updated: number;
    removed: number;
  } {
    return applyTransaction(getDataViewHost(this), transaction);
  }

  applySelection(
    key: WarDataViewKey,
    event: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean } = {},
    source: 'pointer' | 'keyboard' | 'checkbox' | 'api' = 'pointer',
  ): boolean {
    return applySelection(getDataViewHost(this), key, event, source);
  }

  beginEdit(key: WarDataViewKey, field?: string): boolean {
    const host = getDataViewHost(this);
    return applyFeatureCall(host, 'editing', () => F.beginEdit?.(host, key, field), false);
  }

  commitEdit(): { ok: boolean; errors: { field: string; message: string }[] } {
    const host = getDataViewHost(this);
    const ok = F.commitEdit?.(host) ?? false;
    return { ok, errors: ok ? [] : (F.editErrors?.(host) ?? []) };
  }

  getChanges(): {
    key: WarDataViewKey;
    fields: Record<string, { original: unknown; current: unknown }>;
  }[] {
    return F.getChanges?.(getDataViewHost(this)) ?? [];
  }

  isDirty(key?: WarDataViewKey): boolean {
    return F.isDirty?.(getDataViewHost(this), key) ?? false;
  }

  validate(): Promise<{ field: string; message: string }[] | null> {
    return F.validateEdit?.(getDataViewHost(this)) ?? Promise.resolve([]);
  }

  focusItem(key: WarDataViewKey): boolean {
    return focusItem(getDataViewHost(this), key);
  }

  getState(select?: WarDataViewStateSelect): WarDataViewState {
    return getState(getDataViewHost(this), select);
  }

  setState(
    state: WarDataViewState,
    select?: WarDataViewStateSelect,
  ): WarDataViewStateSlice[] {
    return setState(getDataViewHost(this), state, select);
  }

  clearPersistedState(): Promise<void> {
    return clearPersistedState(getDataViewHost(this));
  }

  exportData(
    options?: WarDataViewExportOptions,
  ): WarDataViewExportResult | undefined {
    return exportData(getDataViewHost(this), options);
  }

  exportDataAsync(
    options?: WarDataViewAsyncExportOptions,
  ): Promise<WarDataViewExportResult | undefined> {
    return exportDataAsync(getDataViewHost(this), options);
  }

  getExportRowCount(options?: WarDataViewExportOptions): number {
    return getExportRowCount(getDataViewHost(this), options);
  }

  copySelection(options?: WarDataViewClipboardOptions) {
    return copySelection(getDataViewHost(this), options);
  }

  getItemLink(key: WarDataViewKey): string {
    return getItemLink(getDataViewHost(this), key);
  }

  revealItem(
    key: WarDataViewKey,
    options?: WarDataViewRevealOptions,
  ): Promise<boolean> {
    return revealItem(getDataViewHost(this), key, options);
  }

  saveView(name: string): string | undefined {
    return saveView(getDataViewHost(this), name);
  }

  applyView(id: string): boolean {
    return applyView(getDataViewHost(this), id);
  }

  deleteView(id: string): boolean {
    return deleteView(getDataViewHost(this), id);
  }

  listViews(): { id: string; name: string }[] {
    return listViews(getDataViewHost(this));
  }

  getShareLink(options?: WarDataViewShareLinkOptions): Promise<string> {
    return getShareLink(getDataViewHost(this), options);
  }

  applyShareLink(
    link?: string,
    options?: WarDataViewShareLinkOptions,
  ): Promise<boolean> {
    return applyShareLink(getDataViewHost(this), link, options);
  }

  print(options?: WarDataViewPrintOptions): void {
    print(getDataViewHost(this), options);
  }
}
