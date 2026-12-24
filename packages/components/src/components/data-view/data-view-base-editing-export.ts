import { unseenCount, prefetch, applyTransaction, applySelection, focusItem } from './data-view-scroll-state-export.js';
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
import { loadStateAnswer, handlePartCall } from './data-view-feature-calls.js';
import type { WarDataViewClipboardOptions } from './clipboard.js';
import type { WarDataViewRevealOptions } from './stateitems.js';
import type { WarDataViewShareLinkOptions } from './statelink.js';
import type { WarDataViewPrintOptions } from './themeprint.js';
import type { WarDataViewDataProvider, WarDataViewTemplate } from './types.js';
import { DataViewExpansionVirtualBase } from './data-view-base-expansion-virtual.js';

/** What a copy answers: the copied text, or nothing when it did not happen. */
type CopyAnswer = { text: string; html: string; rowCount: number } | undefined;

/** How often each view was told to close its editor: an open asked before that is dropped. */
const editorCloses = new WeakMap<object, number>();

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

  /** Opens the editor the edit mode asks for; the same answer as beginEdit. */
  openEditor(key: WarDataViewKey): boolean {
    return this.beginEdit(key);
  }

  /** Closes the open editor and drops its draft. */
  closeEditor(): void {
    const host = getDataViewHost(this);
    editorCloses.set(this, (editorCloses.get(this) ?? 0) + 1);
    F.closeEditorForm?.(host, 'cancel');
    F.cancelEdit?.(host);
  }

  /** Puts one item's changed fields back; false when it has none. */
  resetItem(key: WarDataViewKey): boolean {
    return F.resetItem?.(getDataViewHost(this), key) ?? false;
  }

  /** The same as `dataProvider`. */
  get dataAdapter(): WarDataViewDataProvider | undefined {
    return this.dataProvider;
  }

  set dataAdapter(value: WarDataViewDataProvider | undefined) {
    this.dataProvider = value;
  }

  /** The same as `loadingTemplate`. */
  get loadingIndicator(): WarDataViewTemplate {
    return this.loadingTemplate;
  }

  set loadingIndicator(value: WarDataViewTemplate) {
    this.loadingTemplate = value;
  }

  /** The same as `keyField`. */
  get itemKey(): string {
    return this.keyField;
  }

  set itemKey(value: string) {
    this.keyField = value;
  }

  /** The same as `optimistic`. */
  get optimisticUpdates(): boolean {
    return this.optimistic;
  }

  set optimisticUpdates(value: boolean) {
    this.optimistic = value;
  }

  beginEdit(key: WarDataViewKey, field?: string): boolean {
    const host = getDataViewHost(this);
    const closes = editorCloses.get(this);
    const open = () => (editorCloses.get(this) === closes ? F.beginEdit?.(host, key, field) : false);
    return applyFeatureCall(host, 'editing', open, false);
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

  /**
   * The current state. Its code arrives with `stateOptions`, before the first draw, or on the first call of a state or export method.
   * Without `stateOptions`, the first call answers `{ v: 1, schemaVersion: 1 }`.
   */
  getState(select?: WarDataViewStateSelect): WarDataViewState {
    return handlePartCall(getDataViewHost(this), 'state', 'getState', { v: 1, schemaVersion: 1 }, select);
  }

  /**
   * Applies a saved state and answers the slices applied. Its code arrives with `stateOptions`, before the first draw, or on the first call of a state or export method.
   * Without `stateOptions`, the first call answers `[]`; the state is applied when the code arrives.
   */
  setState(state: WarDataViewState, select?: WarDataViewStateSelect): WarDataViewStateSlice[] {
    return handlePartCall(getDataViewHost(this), 'state', 'setState', [] as WarDataViewStateSlice[], state, select);
  }

  clearPersistedState(): Promise<void> {
    return loadStateAnswer(getDataViewHost(this), 'clearPersistedState', undefined as void);
  }

  /**
   * Exports the list now. Its code arrives with `stateOptions`, before the first draw, or on the first call of a state or export method.
   * Without `stateOptions`, the first call answers `undefined`, as the first XLSX export always does: use `exportDataAsync`.
   */
  exportData(options?: WarDataViewExportOptions): WarDataViewExportResult | undefined {
    return handlePartCall(getDataViewHost(this), 'state', 'exportData', undefined as WarDataViewExportResult | undefined, options);
  }

  /** Exports the list and answers once its code is here, so the first call gets the result too. */
  exportDataAsync(options?: WarDataViewAsyncExportOptions): Promise<WarDataViewExportResult | undefined> {
    return loadStateAnswer(getDataViewHost(this), 'exportDataAsync', undefined as WarDataViewExportResult | undefined, options);
  }

  /** Rows an export would write. Without `stateOptions`, the first call answers `0`. */
  getExportRowCount(options?: WarDataViewExportOptions): number {
    return handlePartCall(getDataViewHost(this), 'state', 'getExportRowCount', 0, options);
  }

  copySelection(options?: WarDataViewClipboardOptions): Promise<CopyAnswer> {
    return loadStateAnswer(getDataViewHost(this), 'copySelection', undefined as CopyAnswer, options);
  }

  getItemLink(key: WarDataViewKey): string {
    return handlePartCall(getDataViewHost(this), 'state', 'getItemLink', '', key);
  }

  revealItem(key: WarDataViewKey, options?: WarDataViewRevealOptions): Promise<boolean> {
    return loadStateAnswer(getDataViewHost(this), 'revealItem', false, key, options);
  }

  saveView(name: string): string | undefined {
    return handlePartCall(getDataViewHost(this), 'state', 'saveView', undefined as string | undefined, name);
  }

  applyView(id: string): boolean {
    return handlePartCall(getDataViewHost(this), 'state', 'applyView', false, id);
  }

  deleteView(id: string): boolean {
    return handlePartCall(getDataViewHost(this), 'state', 'deleteView', false, id);
  }

  listViews(): { id: string; name: string }[] {
    return handlePartCall(getDataViewHost(this), 'state', 'listViews', [] as { id: string; name: string }[]);
  }

  getShareLink(options?: WarDataViewShareLinkOptions): Promise<string> {
    return loadStateAnswer(getDataViewHost(this), 'getShareLink', '', options);
  }

  applyShareLink(link?: string, options?: WarDataViewShareLinkOptions): Promise<boolean> {
    return loadStateAnswer(getDataViewHost(this), 'applyShareLink', false, link, options);
  }

  print(options?: WarDataViewPrintOptions): void {
    handlePartCall(getDataViewHost(this), 'look', 'printView', undefined as void, options);
  }
}
