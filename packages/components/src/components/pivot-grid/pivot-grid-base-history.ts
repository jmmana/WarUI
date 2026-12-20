import { canUndo, canRedo, handleUndo, handleRedo, handleGoToHistoryIndex, applyHistory, getHistory, handleBeginTransaction, handleCommitTransaction, handleRollbackTransaction, handleClearHistory } from './pivot-grid-history.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridStatePayload, WarPivotGridHistoryEntry, WarPivotGridStateEnvelope, WarPivotGridUrlOptions, WarPivotGridStateSlice, WarPivotGridView, WarPivotGridViewBundle, WarPivotGridSummaryOptions } from './pivot-state.js';
import { handleHistoryKey } from './pivot-grid-keyboard.js';
import type { WarPivotGridStorageAdapter, WarPivotGridChartBindSpec } from './pivot-grid-state-types.js';
import { handleStorage, handleStorageKey, setPersistStatus, getPersistenceStatus, handleQueueSave, handleWhenSaved, handleClearPersistedState } from './pivot-grid-state-saving.js';
import { handleBootState, handleFinishBoot, closeTeardownState } from './pivot-grid-state-boot.js';
import { handleReadUrl, formatToUrlParam, parseFromUrlParam, formatToUrlParamAsync, parseFromUrlParamAsync, handleWriteUrl, syncSetupUrlAndTabs, handleTabPost, handleTabMessage } from './pivot-grid-url-tabs.js';
import { handlePersistViews, handleListViews, getActiveViewId, handleSaveView, loadView, handleRenameView, handleDeleteView, setDefaultView, getDefaultViewId, handleResetState, formatExportViews, handleImportViews, handleRevertToActiveView } from './pivot-grid-saved-views.js';
import { handleActivePayload, getDirtySlices, isDirty, formatDescribeState, renderStateChrome } from './pivot-grid-state-read.js';
import { type TemplateResult, nothing } from 'lit';
import { ChartBinding } from './pivot-chart.js';
import type { WarPivotGridExportTable, WarPivotGridExportFormat, WarPivotGridExportResult, WarPivotGridXlsxBuild, WarPivotGridPdfBuild } from './pivot-export.js';
import type { WarPivotGridExportOptions, WarPivotGridExportReport, WarPivotGridSheetModel, WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { handleReadTable, handleShapeTable } from './pivot-grid-table-source.js';
import { formatExportTable, handleDownload, handleRunExport, handleConfigRows, handleSourceRows, handleLegacy, formatExportToCsv, formatExportToXlsx, formatExportToJson, formatExportToPdf, formatExportAs } from './pivot-grid-export-formats.js';
import { getSelectedRange } from './pivot-grid-selection-range.js';
import type { WarPivotGridRangeInfo } from './pivot-interact.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { RowItem } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridConditionalBase } from './pivot-grid-base-conditional.js';

/** Holds the undo history, saved views and export model behavior of the pivot grid. */
export abstract class PivotGridHistoryBase extends PivotGridConditionalBase {
  canUndo(): boolean { return canUndo(getPivotGridHost(this)); }


  canRedo(): boolean { return canRedo(getPivotGridHost(this)); }


  undo(): boolean { return handleUndo(getPivotGridHost(this)); }


  redo(): boolean { return handleRedo(getPivotGridHost(this)); }


  goToHistoryIndex(index: number): boolean { return handleGoToHistoryIndex(getPivotGridHost(this), index); }


  protected applyHistory(to: WarPivotGridStatePayload | undefined, reason: string,): boolean { return applyHistory(getPivotGridHost(this), to, reason); }


  getHistory(withState = false): WarPivotGridHistoryEntry[] { return getHistory(getPivotGridHost(this), withState); }


  beginTransaction(label = 'Transaction'): void { handleBeginTransaction(getPivotGridHost(this), label); }


  commitTransaction(): void { handleCommitTransaction(getPivotGridHost(this)); }


  rollbackTransaction(): void { handleRollbackTransaction(getPivotGridHost(this)); }


  clearHistory(): void { handleClearHistory(getPivotGridHost(this)); }


  protected onHistoryKey = (e: KeyboardEvent): void => handleHistoryKey(getPivotGridHost(this), e);


  protected storage(): WarPivotGridStorageAdapter | undefined { return handleStorage(getPivotGridHost(this)); }


  protected storageKey(suffix = ''): string { return handleStorageKey(getPivotGridHost(this), suffix); }


  protected setPersistStatus(status: string): void { setPersistStatus(getPivotGridHost(this), status); }


  getPersistenceStatus(): string { return getPersistenceStatus(getPivotGridHost(this)); }


  protected queueSave(env: WarPivotGridStateEnvelope, suffix = ''): void { handleQueueSave(getPivotGridHost(this), env, suffix); }


  protected pendingJobs = new Map<
    string,
    { env: WarPivotGridStateEnvelope; suffix: string }
  >();


  /** Waits until queued saves have finished. */
  async whenSaved(): Promise<void> { return handleWhenSaved(getPivotGridHost(this)); }


  async clearPersistedState(): Promise<void> { return handleClearPersistedState(getPivotGridHost(this)); }


  /** Applies the startup state in the order URL, saved, default view, initial. */
  protected bootState(): void { handleBootState(getPivotGridHost(this)); }


  protected finishBoot(): void { handleFinishBoot(getPivotGridHost(this)); }


  protected readUrl(): string | undefined { return handleReadUrl(getPivotGridHost(this)); }


  toUrlParam(options: WarPivotGridUrlOptions & { include?: readonly WarPivotGridStateSlice[]; } = {},): string { return formatToUrlParam(getPivotGridHost(this), options); }


  fromUrlParam(value: string): WarPivotGridStatePayload { return parseFromUrlParam(getPivotGridHost(this), value); }


  async toUrlParamAsync(options: WarPivotGridUrlOptions = {}): Promise<string> { return formatToUrlParamAsync(getPivotGridHost(this), options); }


  async fromUrlParamAsync(value: string): Promise<WarPivotGridStatePayload> { return parseFromUrlParamAsync(getPivotGridHost(this), value); }


  protected writeUrl(): void { handleWriteUrl(getPivotGridHost(this)); }


  protected setupUrlAndTabs(): void { syncSetupUrlAndTabs(getPivotGridHost(this)); }


  protected teardownState(): void { closeTeardownState(getPivotGridHost(this)); }


  protected tabPost(msg: { kind: string; env?: WarPivotGridStateEnvelope; views?: WarPivotGridView[]; }): void { handleTabPost(getPivotGridHost(this), msg); }


  protected onTabMessage(m: { tab: string; rev: number; kind: string; env?: WarPivotGridStateEnvelope; views?: WarPivotGridView[]; }): void { handleTabMessage(getPivotGridHost(this), m); }


  protected persistViews(): void { handlePersistViews(getPivotGridHost(this)); }


  listViews(): WarPivotGridView[] { return handleListViews(getPivotGridHost(this)); }


  getActiveViewId(): string | undefined { return getActiveViewId(getPivotGridHost(this)); }


  saveView(name: string, options: { id?: string; include?: readonly WarPivotGridStateSlice[] } = {},): WarPivotGridView { return handleSaveView(getPivotGridHost(this), name, options); }


  loadView(id: string): boolean { return loadView(getPivotGridHost(this), id); }


  renameView(id: string, name: string): boolean { return handleRenameView(getPivotGridHost(this), id, name); }


  deleteView(id: string): boolean { return handleDeleteView(getPivotGridHost(this), id); }


  setDefaultView(id: string | undefined): boolean { return setDefaultView(getPivotGridHost(this), id); }


  getDefaultViewId(): string | undefined { return getDefaultViewId(getPivotGridHost(this)); }


  /** Back to the default view, or to the initial state when there is none. */
  resetState(options: { target?: 'initial' | 'defaultView' } = {}): void { handleResetState(getPivotGridHost(this), options); }


  exportViews(ids?: readonly string[]): WarPivotGridViewBundle { return formatExportViews(getPivotGridHost(this), ids); }


  async importViews(source: unknown, options: { onConflict?: 'rename' | 'skip' | 'overwrite' } = {},): Promise<{ added: number; skipped: number; overwritten: number; failed: number; }> { return handleImportViews(getPivotGridHost(this), source, options); }


  protected activePayload(): WarPivotGridStatePayload | undefined { return handleActivePayload(getPivotGridHost(this)); }


  getDirtySlices(): WarPivotGridStateSlice[] { return getDirtySlices(getPivotGridHost(this)); }


  isDirty(): boolean { return isDirty(getPivotGridHost(this)); }


  revertToActiveView(): boolean { return handleRevertToActiveView(getPivotGridHost(this)); }


  describeState(state: unknown = this.getStatePayload(), options: WarPivotGridSummaryOptions = {},): { slice: string; text: string }[] { return formatDescribeState(getPivotGridHost(this), state, options); }


  protected renderStateChrome(): TemplateResult | typeof nothing { return renderStateChrome(getPivotGridHost(this)); }


  /** @internal */
  chartBindings: {
    binding: ChartBinding;
    spec: WarPivotGridChartBindSpec;
    listeners: { target: EventTarget; type: string; fn: EventListener }[];
  }[] = [];


  protected chartTable:
    { table: WarPivotGridExportTable; lis: number[] } | undefined;


  protected chartTypeValue: string | undefined;


  protected chartTypeManual = false;


  protected exportMenuOpen = false;


  protected syncing = false;


  protected readTable(o: WarPivotGridExportOptions, fills = false,): { table: WarPivotGridExportTable; lis: number[] } { return handleReadTable(getPivotGridHost(this), o, fills); }


  /** The table shaped by scope and total options. */
  protected shapeTable(base: { table: WarPivotGridExportTable; lis: number[] }, o: WarPivotGridExportOptions, scope: string,): WarPivotGridExportTable { return handleShapeTable(getPivotGridHost(this), base, o, scope); }


  protected async exportTable(o: WarPivotGridExportOptions, warnings: string[], fills = false,): Promise<WarPivotGridExportTable> { return formatExportTable(getPivotGridHost(this), o, warnings, fills); }


  /** Downloads a blob through a temporary link; a missing DOM API is ignored. */
  protected download(blob: Blob, name: string): void { handleDownload(getPivotGridHost(this), blob, name); }


  protected async runExport(format: WarPivotGridExportFormat, options: WarPivotGridExportOptions,): Promise<WarPivotGridExportResult> { return handleRunExport(getPivotGridHost(this), format, options); }


  /** @internal */
  lastXlsx: WarPivotGridXlsxBuild | undefined;


  /** @internal */
  lastPdf: WarPivotGridPdfBuild | undefined;


  protected configRows(): (string | number | null)[][] { return handleConfigRows(getPivotGridHost(this)); }


  protected sourceRows(): (string | number | null)[][] { return handleSourceRows(getPivotGridHost(this)); }


  protected legacy<T extends object>(format: WarPivotGridExportFormat, options: WarPivotGridExportOptions, extra: T,): Promise<WarPivotGridExportResult> & T { return handleLegacy<T>(getPivotGridHost(this), format, options, extra); }


  /** CSV of the current view; the promise resolves to the file, `csv` is the text right away. */
  exportToCsv(options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> & { csv: string; report: WarPivotGridExportReport; } { return formatExportToCsv(getPivotGridHost(this), options); }


  /** XLSX of the current view; the promise resolves to the file, the rest is the sheet model. */
  exportToXlsx(options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> & WarPivotGridSheetModel { return formatExportToXlsx(getPivotGridHost(this), options); }


  exportToJson(options: WarPivotGridExportOptions & { download?: boolean } = {},): Promise<WarPivotGridExportResult> { return formatExportToJson(getPivotGridHost(this), options); }


  exportToPdf(options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> { return formatExportToPdf(getPivotGridHost(this), options); }


  /** One entry point by format, used by the menu. */
  exportAs(format: WarPivotGridExportFormat, options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> { return formatExportAs(getPivotGridHost(this), format, options); }


  getSelectedRange(): WarPivotGridRangeInfo | undefined { return getSelectedRange(getPivotGridHost(this)); }
}
