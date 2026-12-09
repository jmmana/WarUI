import { createValueCache, type ValueCacheOptions } from './value-cache.js';
import { createStorageApi, storeRemoteSource } from './storage-wiring.js';
import {
  runPrint,
  type GridPrintOptions,
  type GridPrintResult,
} from './print-layout.js';
import {
  createImportCommit,
  type ImportBatchChange,
  type ImportCommitOptions,
  type ImportCommitSummary,
  type ImportUndoState,
} from './import-commit.js';
import {
  buildDroppedReport,
  DroppedFeaturesError,
  type DroppedFeature,
  type DroppedReport,
  type DroppedReportOptions,
} from './dropped-features.js';
import {
  buildExportState,
  runServerExport,
  type ServerExportOptions,
  type ServerExportState,
} from './server-export.js';
import type { ImportCell, ImportTable } from './import-table.js';
import type { XlsxImageColumnOptions } from './xlsx-images.js';
import {
  inferColumnTypes,
  type InferTypesOptions,
  type TypeInference,
} from './type-inference.js';
import {
  createFeatureHost,
  type FeatureApi,
  type GridFeature,
} from './features.js';
import {
  jsonEquals,
  type FilterSlice,
  type GridSliceName,
  type GridStateAtoms,
  type GridStateSlices,
  type StateAtom,
} from './state-atoms.js';
import {
  createInputRouter,
  type InputRoutingOptions,
  type InputTarget,
} from './input-router.js';
import {
  createDiagnostics,
  type DiagnosticsReport,
  type StageTiming,
} from './dev-diagnostics.js';
import {
  getDefaultGridEnvironment,
  type GridEnvironment,
} from './grid-environment.js';
import { aggregateGroup, type GridAggregator } from './aggregation.js';
import {
  getExportAdapter,
  getExportAdapters,
  isBuiltinExportAdapter,
  runAdapterExport,
  type ExportAdapter,
} from './export-adapters.js';
import {
  createJsonExport,
  createJsonLinesExport,
  type JsonExportOptions,
} from './json-export.js';
import type { StreamWorkerLike } from './stream-worker.js';
import type { StreamExportOptions } from './streaming-export.js';
import type {
  StreamImportInput,
  StreamImportOptions,
  StreamImportResult,
} from './streaming-import.js';
import {
  runExport,
  type ExportResult,
  type ExportStartOptions,
} from './export-output.js';
import type { GridCellRenderMode } from './trusted-cell-html.js';
import {
  createXlsxExport,
  downloadXlsx,
  type XlsxCellType,
  type XlsxExport,
  type XlsxExportOptions,
} from './xlsx-export.js';
import {
  createGroupReader,
  hasGroupPath,
  findGroup,
  sameGroupPath,
  type GridGroupPath,
  type GridGroupExpansion,
  type GridGroupingOptions,
  type GridRowGroup,
} from './grouping.js';
import {
  createCsvExport,
  downloadCsv,
  type CsvExport,
  type GridExportOptions,
  type GridExportScope,
  type GridExportValueContext,
} from './csv-export.js';
import { isDevelopment } from '../listbox/dev.js';
import {
  createGridState,
  type FocusPosition,
  type GridSort,
  type GridBatching,
  type GridState,
  type SubscribeOptions,
  type Unsubscribe,
} from './state.js';

import {
  createGridEvents,
  type GridEventMap,
  type GridListener,
  type ListenerOptions,
} from './events.js';
import {
  indexRows,
  type DuplicateRowIdInfo,
  type RowNode,
} from './identity.js';
import {
  createPipeline,
  sortRows,
  type GridPipeline,
  type GridRowModel,
  type RowModelStage,
} from './pipeline.js';

import {
  createLifecycle,
  type GridAttachment,
  type GridLifecyclePhase,
} from './lifecycle.js';

import { VERSION } from '../version.js';
import {
  buildErrorBand,
  type BlockErrorBand,
  type ErrorRowRenderer,
} from './block-error.js';
import { checkFieldPath, resolveFieldPath } from './field-path.js';
import {
  createRemote,
  virtualHeight,
  type CountKind,
  type RemoteSource,
  type BlockInfo,
  type CacheState,
  type EvictionPolicy,
  type RemoteFocusRestore,
  type RefreshMode,
  type RefreshDisplay,
  type RefreshOptions,
  type InvalidateOptions,
  type PrefetchIssued,
  type RetryOptions,
  type RequestRetry,
  type BlockFailed,
} from './remote.js';
import {
  createSelectionEngine,
  type GridSelectionMode,
  type GridSelectionState,
} from './selection-engine.js';
import {
  createHistoryEngine,
  type HistoryHandler,
  type HistoryKeyEvent,
  type HistoryOptions,
} from './history-engine.js';
import {
  createValidationEngine,
  type CellValidationResult,
  type GridValidationError,
  type ValidationEngineOptions,
  type ValidationSummary,
} from './validation-engine.js';
import {
  createPluginGuard,
  type ErrorPolicy,
  type GridPluginError,
} from './plugin-guard.js';
import {
  createViewportModel,
  type ScrollAlign,
  type ScrollTarget,
  type ViewportState,
} from './viewport.js';
import {
  createExpressionColumns,
  type GridExpressionColumnError,
  type GridExpressionColumns,
  type GridExpressionEngineOptions,
} from './expression-engine.js';
import {
  exportPersistedState,
  importPersistedState,
  type ImportStateResult,
  type PersistedState,
  type StatePersistOptions,
  type StateMigration,
} from './persisted-state.js';
import {
  CapabilityMissingError,
  createGridCapabilities,
  type CapabilityProvider,
  type GridCapability,
} from './capabilities.js';

import {
  createRenderers,
  renderValue,
  type RendererAdapter,
  type RenderFrame,
  type Intent,
} from './renderer.js';

import {
  buildPlaceholder,
  type PlaceholderRenderer,
  type PlaceholderStyle,
  type RemoteRowNode,
  type RowPlaceholder,
} from './placeholder.js';

import {
  createCommandLog,
  type CommandLogOptions,
  type GridCommandBatch,
} from './command-log.js';

import {
  ClientDataSource,
  isThenable,
  type DataRequest,
  type DataResponse,
  type DataSource,
  type DataTransaction,
  type GridDataState,
} from './data-source.js';

import {
  descriptorFromState,
  mergeQuery,
  pipelineFromQuery,
  validateQuery,
  type QueryDescriptor,
  type QueryPatch,
} from './query.js';

import {
  createPluginEngine,
  type GridPlugin,
  type PluginContext,
  type PluginInfo,
} from './plugin.js';
import {
  astFromDescriptor,
  deepFreeze,
  descriptorFromAst,
  type WarQueryAst,
} from './query-ast.js';

/** A named projection from a top-level row field or a computed value. */
export interface ColumnDef<TRow extends object> {
  readonly id: string;
  readonly header?: string;
  readonly exportable?: boolean;
  readonly exportHeader?: string;
  readonly exportType?: XlsxCellType;
  readonly allowFormula?: boolean;
  readonly exportValueGetter?: (
    context: GridExportValueContext<TRow>,
  ) => unknown;
  readonly exportFormatter?: (value: unknown) => string;
  /** GRID-A20-F32: pictures embedded in exported Excel cells. */
  readonly exportImage?: XlsxImageColumnOptions<TRow>;
  /** GRID-A20-F33: exported cells become hyperlinks; unsafe protocols are dropped. */
  readonly exportLink?: {
    readonly href: (row: TRow) => string | undefined;
    readonly text?: (row: TRow) => string | undefined;
  };
  readonly hidden?: boolean;
  readonly exportOrder?: number;
  /** Excel number format code for exported numbers and dates, such as `$#,##0.00`. */
  readonly exportNumberFormat?: string;
  /** Exported column width in characters; overrides auto width. */
  readonly exportWidth?: number;
  /** Custom aggregate for export subtotals and totals; evaluated, never exported as a function. */
  readonly exportAggregate?: (values: readonly unknown[]) => unknown;
  /** Formula for XLSX subtotal and total cells; return undefined to fall back to the static value. */
  readonly exportFormula?: (context: {
    readonly range: string;
    readonly column: string;
    readonly firstRow: number;
    readonly lastRow: number;
    readonly kind: 'subtotal' | 'total';
    readonly nested: boolean;
  }) => string | undefined;
  readonly utility?: 'selection' | 'drag-handle' | 'actions';
  readonly width?: number;
  readonly groupable?: boolean;
  readonly aggregate?: GridAggregator;
  /** A top-level key or a dot path such as `address.city` rooted at a key. */
  readonly field?:
    Extract<keyof TRow, string> | `${Extract<keyof TRow, string>}.${string}`;
  readonly valueGetter?: (row: TRow) => unknown;
  /**
   * Keeps the `valueGetter` result per row. `true` caches this column;
   * `false` leaves it out of a grid-wide `valueCache`.
   */
  readonly cacheValue?: boolean;
  /**
   * Safe expression over other columns, such as `price * qty` or
   * `IF(stock < 5, "low", "ok")`. Identifiers name column ids; parsed by the
   * eval-free engine configured with `expressionEngine`. Cannot be combined
   * with `field` or `valueGetter`.
   */
  readonly expression?: string;
  /** Whether a header click sorts this column. Falls back to `defaultColDef.sortable`, then false. */
  readonly sortable?: boolean;
  /** Header-click cycle for this column. Overrides the grid-level `sortingOrder`. */
  readonly sortingOrder?: readonly SortCycleStep[];
  readonly renderMode?: GridCellRenderMode;
  readonly valueFormatter?: (value: unknown, row: TRow) => string;
}

/** One step of a sort cycle: a direction, or `null` for unsorted. */
export type SortCycleStep = 'asc' | 'desc' | null;

/** Aria sort state of a column header. */
export type AriaSortValue = 'ascending' | 'descending' | 'none';

export interface GridOptions<TRow extends object> {
  /** Unique id of this instance within its environment. Generated when omitted. */
  readonly instanceId?: string;
  /** Features registered at creation; their typed methods appear on the returned grid. */
  readonly features?: readonly GridFeature[];
  /** Host-owned atoms that are the shared source of truth for individual state slices. */
  readonly stateAtoms?: GridStateAtoms;
  /** Explicit event target that routes keyboard and pointer input to this grid. */
  readonly inputTarget?: InputTarget;
  /** Called after `setInputTarget` replaces the target. */
  readonly onInputTargetChange?: InputRoutingOptions<TRow>['onInputTargetChange'];
  /** Opt-in invariant checks and local performance marks (`wargrid:*`). Nothing is sent anywhere. */
  readonly devMode?: boolean;
  /** Registry for instance ids, shared listeners and name checks. Defaults to the shared one. */
  readonly environment?: GridEnvironment;
  /** Accessible name of the grid. A dev warning appears when two grids share it. */
  readonly accessibleName?: string;
  /** Treat dots in `field` as literal key characters. Defaults to false. */
  readonly suppressFieldDotNotation?: boolean;
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  /** Reject fields absent from all supplied rows. Defaults to false. */
  readonly strict?: boolean;
  readonly batching?: GridBatching;
  /** Defaults merged into every column definition. */
  readonly defaultColDef?: { readonly sortable?: boolean };
  /** Default BCP 47 locale for exports; `exportOptions.locale` overrides it. */
  readonly locale?: string;
  /** Header-click cycle. Defaults to `['asc', 'desc', null]`. */
  readonly sortingOrder?: readonly SortCycleStep[];
  /** Maximum number of sort keys. Defaults to 3. */
  readonly maxSortKeys?: number;
  /** Null placement for sort keys that do not set `nulls`. Defaults to 'backend-default'. */
  readonly defaultNullsOrder?: 'first' | 'last' | 'backend-default';
  readonly commandLog?: boolean | CommandLogOptions;
  /**
   * When a refresh removes the focused row, move focus to the next surviving
   * row (or the previous one at the end). Defaults to false, which clears focus.
   */
  readonly focusRestoreOnRefresh?: boolean;
  /** Rows arrive already sorted (server-side sorting): the sort model changes but rows are not reordered. */
  readonly manualSorting?: boolean;
  /** Caches value getter results. See `ValueCacheOptions`. */
  readonly valueCache?: boolean | ValueCacheOptions;
  readonly pipeline?: GridPipeline<TRow>;
  readonly grouping?: GridGroupingOptions;
  /** `remote` loads rows by index window from `remoteSource`. Defaults to `local`. */
  readonly rowModel?: 'local' | 'remote';
  readonly remoteSource?: RemoteSource<TRow>;
  /** GRID-A01-F29: opened column store used as the remote row source. Pass `rows: []`. */
  readonly columnStore?: import('./column-store/column-store.js').ColumnStore;
  /** GRID-A01-F30: columnar engine used by `aggregateColumn` (wasm64, wasm32 or TypeScript fallback). */
  readonly columnarEngine?: import('./columnar-engine/columnar-engine.js').ColumnarEngine;
  /** GRID-A20-F25: creates the worker that streaming exports and imports use with `useWorker`. */
  readonly createExportWorker?: () => StreamWorkerLike;
  /** How very large row counts map to scroll height. Defaults to 'scale'. */
  readonly maxVirtualHeightStrategy?: 'scale' | 'clamp';
  /** Fixed block size for aligned remote requests. Enables infinite-scroll blocks. */
  readonly blockSize?: number;
  /** Rows added to the scrollable area beyond the loaded rows while the total is unknown. Defaults to blockSize or 100. */
  readonly infiniteGrowthRows?: number;
  /** Maximum unprotected loaded blocks kept. Requires blockSize. Unset means unlimited. Not applied in cursor mode. */
  readonly maxCachedBlocks?: number;
  /** Which unprotected block is evicted first. Defaults to 'lru'. */
  readonly evictionPolicy?: EvictionPolicy;
  /** Abort in-flight requests whose range left the viewport. Defaults to true. */
  readonly cancelOutOfRangeRequests?: boolean;
  /** Blocks fetched ahead of the viewport with `prefetch` priority. Requires blockSize. Defaults to 0 (off). */
  readonly prefetchBlocks?: number;
  /** Prefetch follows the scroll direction. Defaults to true; false always prefetches downward. */
  readonly prefetchDirectionAware?: boolean;
  /** Called for every prefetch-priority request. */
  readonly onPrefetchIssued?: (info: PrefetchIssued) => void;
  /** Automatic retry with exponential backoff for failed remote requests. Off by default. */
  readonly retry?: RetryOptions;
  /** Called before each retry wait with the attempt number and delay. */
  readonly onRequestRetry?: (info: RequestRetry) => void;
  /** Called once when a block request fails for good. */
  readonly onBlockFailed?: (info: BlockFailed) => void;
  /** Supplies the text of the error band of a failed block. */
  readonly errorRowRenderer?: ErrorRowRenderer;
  /** What refreshing rows show: old values or placeholders. Defaults to 'staleWhileRevalidate'. */
  readonly refreshDisplay?: RefreshDisplay;
  /** Return true to keep a block in the cache. Viewport blocks are always kept. */
  readonly protectBlock?: (info: BlockInfo) => boolean;
  /** How unloaded remote rows look. Defaults to 'skeleton'. */
  readonly placeholderStyle?: PlaceholderStyle;
  /** Supplies the text of a placeholder row from its index and load state. */
  readonly placeholderRenderer?: PlaceholderRenderer;
  readonly getRowId?: (
    row: TRow,
    index: number,
  ) => string | number | bigint | boolean;
  /**
   * Called for each row whose id repeats an earlier one. When set, the first
   * occurrence wins and later duplicates are ignored instead of rejecting the data.
   */
  readonly onDuplicateRowId?: (info: DuplicateRowIdInfo) => void;
  /** Receives configuration warnings outside strict mode. */
  readonly onWarning?: (message: string) => void;
  /** Override snapshot freezing, which defaults to the development setting. */
  readonly development?: boolean;
  /** Receives errors from subscription callbacks and selectors. */
  readonly onSubscriptionError?: (error: unknown) => void;
  readonly onEventError?: (error: unknown) => void;
  readonly onRendererError?: (error: unknown) => void;
  /** Plugins registered at creation, initialised in dependency order. */
  readonly plugins?: readonly GridPlugin<TRow>[];
  /** Selection engine settings. */
  readonly selection?: { readonly mode?: GridSelectionMode };
  /** Providing this enables the `history` capability (undo and redo). */
  readonly history?: HistoryOptions;
  /** Receives the batch change request when `commitImport` runs on a server-side data source. */
  readonly onBatchChange?: (request: ImportBatchChange<TRow>) => void;
  /** Providing this enables the `validation` capability. */
  readonly validation?: ValidationEngineOptions<TRow>;
  /** What happens when a plugin hook throws. Defaults to `quarantine`. */
  readonly errorPolicy?: ErrorPolicy;
  /** Logical viewport settings. Row height defaults to 32 pixels. */
  readonly viewport?: {
    readonly rowHeight?: number | ((rowId: string) => number);
  };
  /** Persisted state applied once at creation. */
  readonly initialState?: PersistedState | string;
  /** Function allowlist and limits for `columns[].expression`. */
  readonly expressionEngine?: GridExpressionEngineOptions;
  /** Parse, cycle and step-limit errors of expression columns, once per column and code. */
  readonly onExpressionError?: (error: GridExpressionColumnError) => void;
  /** Migrations for older persisted states, keyed by the version they upgrade from. */
  readonly stateMigrations?: Readonly<Record<number, StateMigration>>;
}

export class GridDisposedError extends Error {
  override name = 'GridDisposedError';

  constructor() {
    super('This grid instance has been disposed.');
  }
}

export class GridConfigError extends Error {
  override name = 'GridConfigError';

  constructor(
    readonly path: string,
    message: string,
  ) {
    super(`${path}: ${message}`);
  }
}

export interface GridApi<TRow extends object> {
  readonly version: typeof VERSION;
  /** The unique id of this instance. */
  getInstanceId(this: void): string;
  /**
   * Registers a feature after creation and returns its methods, which are also
   * added to this grid at runtime. Types widen only for features given at creation.
   */
  registerFeature<A extends object>(
    this: void,
    feature: GridFeature<string, A>,
  ): A;
  /** Subscribes to one state slice only; other slices never notify the listener. */
  subscribeSlice<K extends GridSliceName>(
    this: void,
    slice: K,
    listener: (value: GridStateSlices[K], previous: GridStateSlices[K]) => void,
  ): Unsubscribe;
  /** Rebinds input routing to another target, or unbinds with undefined. Focus is preserved. */
  setInputTarget(this: void, target: InputTarget | undefined): void;
  getInputTarget(this: void): InputTarget | undefined;
  /** Turns local diagnostics on or off at runtime. Off adds no overhead and clears all marks. */
  setDevMode(this: void, enabled: boolean): void;
  /** Local-only diagnostics: stage timings, frame timings and invariant violations. */
  getDiagnostics(this: void): DiagnosticsReport;
  getStageTimings(this: void): readonly StageTiming[];
  /** Renderers report the number of elements carrying tabindex=0; more than one is a violation. */
  reportTabStops(this: void, count: number): void;
  /** Renderers report the duration of a render frame in milliseconds. */
  reportRenderFrame(this: void, ms: number): void;
  getCapabilities(this: void): readonly GridCapability[];
  hasCapability(this: void, capability: GridCapability): boolean;
  provideCapability(provider: CapabilityProvider): Unsubscribe;
  undo(this: void): void;
  redo(this: void): void;
  canUndo(this: void): boolean;
  canRedo(this: void): boolean;
  /** Ends the open history entry so following changes undo separately. */
  historyCheckpoint(this: void): void;
  /** Registers the inverse of a custom command type. Requires the history option. */
  registerHistoryHandler<TPayload>(
    type: string,
    handler: HistoryHandler<TPayload>,
  ): void;
  /** Records a custom reversible command. Returns false when excluded. */
  recordHistory<TPayload>(type: string, payload: TPayload): boolean;
  /** Handles Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z. Returns true when handled. */
  handleHistoryKeydown(event: HistoryKeyEvent): boolean;
  selectRows(rowIds: readonly string[]): void;
  deselectRows(rowIds: readonly string[]): void;
  /** Selects every row matching the query as "all except these ids". */
  selectAll(): void;
  clearSelection(): void;
  getSelection(): GridSelectionState;
  /** Number of selected rows, without enumerating them. */
  getSelectedCount(): number;
  /** Diff summary of an import for the given mode, without changing anything. */
  previewImport(
    rows: readonly TRow[],
    options: ImportCommitOptions,
  ): ImportCommitSummary;
  /** Applies an import as one batch and one history entry. Remote sources get `onBatchChange`. */
  commitImport(
    rows: readonly TRow[],
    options: ImportCommitOptions,
  ): ImportCommitSummary;
  /**
   * GRID-A20-F28: emits `fileDrop` for a dropped or browsed file and returns
   * true when a listener called preventDefault() (the default load is skipped).
   */
  notifyFileDrop(file: File): boolean;
  /** Reverts the last import (rows, order, selection). Returns false when unavailable. */
  undoImport(): boolean;
  /** GRID-A20-F41: proposes a type for each imported column and emits `typesInferred`. */
  inferColumnTypes(
    data: ImportTable | readonly (readonly ImportCell[])[],
    options?: InferTypesOptions,
  ): TypeInference;
  /**
   * GRID-A20-F42: groups what an import or export could not carry over, logs it
   * in development builds, emits `featuresDropped` and returns the report.
   * With `failOnDrop` it throws `DroppedFeaturesError` (the event still fires).
   */
  reportDroppedFeatures(
    operation: 'import' | 'export',
    items: readonly DroppedFeature[],
    options?: DroppedReportOptions,
  ): DroppedReport;
  /** GRID-A20-F52: the visible view as a plain, JSON-safe description for a server export. */
  getExportState(
    options?: Pick<ServerExportOptions, 'mode' | 'filter' | 'maxRows'>,
  ): ServerExportState;
  /** GRID-A20-F52: posts the view state to `url`, delivers the file the server returns, emits `serverExportStart` and `serverExportEnd`. */
  exportOnServer(options: ServerExportOptions): Promise<{
    readonly blob: Blob;
    readonly fileName: string;
    readonly status: number;
  }>;
  getImportUndoState(): ImportUndoState;
  validate(): Promise<ValidationSummary>;
  validateCell(
    rowId: string,
    columnId: string,
    value: unknown,
  ): Promise<CellValidationResult>;
  getValidationErrors(): readonly GridValidationError[];
  getQuarantinedPlugins(): readonly string[];
  reenablePlugin(pluginId: string): boolean;
  getViewport(): ViewportState;
  scrollToRow(rowId: string, align?: ScrollAlign): boolean;
  scrollToColumn(columnId: string): void;
  /** The renderer hands over the container it owns. Pending scrolls apply now. */
  attachScrollContainer(target: ScrollTarget): void;
  /** Call from the container scroll event. `viewport:changed` is coalesced per frame. */
  notifyScroll(): void;
  exportState(options?: StatePersistOptions): PersistedState;
  /** Atomic: an invalid payload throws and changes nothing. */
  importState(
    input: string | PersistedState,
    options?: StatePersistOptions,
  ): ImportStateResult;
  getVisibleRows(): readonly TRow[];
  exportData(options: GridExportOptions | JsonExportOptions): CsvExport;
  getExportRowCount(scope?: GridExportScope): number;
  exportData(options: XlsxExportOptions): XlsxExport;
  /**
   * Exports with lifecycle events and an output target: resolves with the
   * file as a Blob, text or chunks, or downloads it. Rejects with
   * `ExportCancelledError` or an `AbortError`.
   */
  runExport(
    options:
      | GridExportOptions
      | JsonExportOptions
      | XlsxExportOptions
      | ExportStartOptions,
  ): Promise<ExportResult>;
  getRowCount(): number;
  /**
   * GRID-A20-F25: streams a CSV or JSON Lines file into the grid in batches.
   * Each batch is validated, then committed with `commitImport` (one history
   * entry per batch; `replace` applies to the first batch only). Progress is
   * reported through `importProgress`.
   */
  importStream(
    input: StreamImportInput,
    options?: StreamImportOptions & {
      readonly mode?: 'append' | 'replace' | 'upsert';
      readonly keyField?: string;
    },
  ): Promise<StreamImportResult>;
  /** GRID-A20-F14: prints every scoped row in a separate non-virtualized table. Settles after `afterPrint`. */
  print(options?: GridPrintOptions): Promise<GridPrintResult>;
  getColumns(): readonly ColumnDef<TRow>[];
  getCellValue(row: TRow, columnId: string): unknown;
  /** Forgets cached getter results of these rows, or of all rows. */
  clearValueCache(rowIds?: readonly string[]): void;
  getState(): GridState<TRow>;
  getRowModel(): GridRowModel<TRow>;
  getGroupBy(): readonly string[];
  setGroupBy(columns: readonly string[]): void;
  getGroupedRows(): readonly GridRowGroup<TRow>[];
  getGroupAggregate(path: GridGroupPath, columnId: string): number | undefined;
  expandGroup(path: GridGroupPath): void;
  collapseGroup(path: GridGroupPath): void;
  isGroupExpanded(path: GridGroupPath): boolean;
  getGroupingOptions(): Readonly<GridGroupingOptions>;
  getStageRows(stage: RowModelStage): readonly TRow[];
  getRowById(id: string): RowNode<TRow> | undefined;
  /** Looks up a row node by its id in constant time. */
  getRowNode(id: string): RowNode<TRow> | undefined;
  getRowIndex(id: string): number;
  setRows(rows: readonly TRow[]): void;
  setPipeline(config: GridPipeline<TRow>): void;
  setColumnWidth(id: string, width: number): void;
  /**
   * Shows or hides columns without replacing the grid: sorting, widths,
   * filters, selection and scroll are kept. Unknown ids are ignored.
   */
  setColumnsHidden(hidden: Readonly<Record<string, boolean>>): void;
  focusCell(rowId: string, columnId: string): void;
  /** Logical focus position, or undefined when nothing is focused. */
  getFocusedCell(): FocusPosition | undefined;
  /** Sets or clears (undefined) the logical focus. Never moves DOM focus. */
  setFocusedCell(position: FocusPosition | undefined): void;
  /** Ensures a logical focus position exists (first visible cell) and returns it. */
  focusGrid(): FocusPosition | undefined;
  on<K extends keyof GridEventMap>(
    event: K,
    listener: GridListener<K>,
    options?: ListenerOptions,
  ): Unsubscribe;
  off<K extends keyof GridEventMap>(event: K, listener: GridListener<K>): void;
  once<K extends keyof GridEventMap>(
    event: K,
    listener: GridListener<K>,
    options?: ListenerOptions,
  ): Unsubscribe;
  setSort(sort: readonly GridSort[]): void;
  /** Returns the current sort model: an ordered list of sort keys. */
  getSortModel(): readonly GridSort[];
  /** True when a header click may sort the column. Throws for an unknown column. */
  isSortable(columnId: string): boolean;
  /**
   * Applies a header click: sorts ascending, flips an only-sorted column to
   * descending, and replaces any other sort. Returns false and changes nothing
   * for a non-sortable column.
   */
  toggleSort(columnId: string): boolean;
  /** The state the next header click will produce (`null` is unsorted). */
  getNextSort(columnId: string): SortCycleStep;
  /** The `aria-sort` value for a column header. */
  getAriaSort(columnId: string): AriaSortValue;
  setSelection(rowIds: readonly string[]): void;
  batch<T>(work: () => T): T;
  flush(): void;
  getCommandLog(): readonly GridCommandBatch[];
  clearCommandLog(): void;
  setCommandLogLimit(maxBatches: number): void;
  replay(batches: readonly GridCommandBatch[]): void;
  /**
   * Sets or removes the row source. Columns, widths, sort and pipeline are kept.
   * Selection, focus and scroll are reset. Rows are replaced when the new source responds.
   */
  setDataSource(source: DataSource<TRow> | undefined): void;
  /** Fetches the first page again from the current source. */
  refreshData(): void;
  /** Fetches and appends the next page when more rows are available. */
  loadMoreData(): void;
  /** Applies add, update and remove changes. Requires a client data source. */
  applyTransaction(transaction: DataTransaction<TRow>): void;
  getDataState(): GridDataState;
  /** Registers a plugin at runtime and resolves after its setup hook completes. */
  registerPlugin(plugin: GridPlugin<TRow>): Promise<void>;
  /** Runs the teardown hook. Rejected while another plugin depends on it. */
  unregisterPlugin(id: string): Promise<void>;
  /** Registered plugins in resolved (dependency) order. */
  getPlugins(): readonly PluginInfo[];
  /** Loads the missing rows of [startIndex, endIndex) from the remote source. */
  requestWindow(startIndex: number, endIndex: number): void;
  getRemoteRow(index: number): TRow | undefined;
  /** Known total of the remote dataset, or undefined until the source reports it. */
  getRemoteRowCount(): number | undefined;
  isRemoteLoading(): boolean;
  /** Server-reported total, or undefined while unknown. */
  getTotalCount(): number | undefined;
  getCountKind(): CountKind;
  /** Scroll height for the known total under maxVirtualHeightStrategy. */
  getVirtualHeight(
    rowHeight: number,
    maxHeight?: number,
  ): { height: number; scale: number };
  /** Discards cached remote rows and ignores in-flight responses. */
  resetRemote(): void;
  /** Aborts every pending remote request with reason 'manual'. */
  cancelPendingRequests(): void;
  /** Rows the scroll area covers: the known total, or loaded rows plus the growth zone. */
  getScrollableRowCount(): number;
  /** Cached blocks with index, state and lastAccess. */
  getCacheState(): CacheState;
  /** One band per failed block, in block order. Needs blockSize. */
  getErrorBands(): readonly BlockErrorBand[];
  /** Re-requests every block in the error state. Returns how many were requested. */
  retryFailedBlocks(): number;
  /** Re-requests one failed block. Returns false when it is not in the error state. */
  retryBlock(index: number): boolean;
  /** Loaded remote row by id, or undefined when it is not loaded. Needs the remote row model. */
  getRowNodeById(id: string): RowNode<TRow> | undefined;
  /** Remembers a logical focus position of a remote row by index, with its id when loaded. */
  setRemoteFocus(index: number, columnId: string): void;
  /** Resolves the remembered focus: the same id if loaded, otherwise the same index. */
  resolveRemoteFocus(): RemoteFocusRestore | undefined;
  /** Refreshes the remote cache. Calls in the same tick are coalesced. Scroll and focus are kept. */
  refreshRemote(options?: RefreshOptions): void;
  /** Marks [startIndex, endIndex) stale and refetches the part in view. */
  invalidateRange(
    startIndex: number,
    endIndex: number,
    options?: InvalidateOptions,
  ): void;
  /** Invalidates the rows of a group path, resolved by the source's groupRange. */
  invalidateGroup(
    groupPath: readonly string[],
    options?: InvalidateOptions,
  ): void;
  /** True while a refreshRemote call is queued or still reloading. */
  isRemoteRefreshing(): boolean;
  /** Returns the current sort, text filter, grouping and page as a plain descriptor. */
  getQuery(): QueryDescriptor;
  /** Validates and applies a descriptor. Function filters and groupers are replaced. */
  setQuery(query: QueryDescriptor): void;
  /** Shallow merge: present keys replace, `null` clears. */
  patchQuery(patch: QueryPatch): void;
  /** Load state of a remote row index, with its data once loaded. */
  getRemoteRowNode(index: number): RemoteRowNode<TRow>;
  /** Placeholder description for an index that is not loaded, otherwise undefined. */
  getPlaceholder(index: number): RowPlaceholder | undefined;
  /** Returns a deep-frozen copy of the current query AST. */
  getQueryAst(): WarQueryAst;
  /** Validates and applies a query AST. Nothing changes on failure. */
  setQueryAst(ast: WarQueryAst): void;
  select<T>(selector: (snapshot: GridState<TRow>) => T): T;
  subscribe<T>(
    selector: (snapshot: GridState<TRow>) => T,
    listener: (current: T, previous: T) => void,
    options?: SubscribeOptions<T>,
  ): Unsubscribe;
  attachRenderer(renderer: RendererAdapter): Promise<void>;
  detachRenderer(renderer: RendererAdapter): void;
  getLifecyclePhase(): GridLifecyclePhase;
  attach(attachment: GridAttachment): Promise<void>;
  detach(): void;
  whenReady(): Promise<void>;
  isDisposed(): boolean;
  onDispose(release: () => void): Unsubscribe;
  dispose(): void;
  /** GRID-A01-F29: the injected column store, if any. */
  getColumnStore():
    import('./column-store/column-store.js').ColumnStore | undefined;
  /** GRID-A01-F30: the injected columnar engine, if any. */
  getColumnarEngine():
    import('./columnar-engine/columnar-engine.js').ColumnarEngine | undefined;
  /** Aggregates a numeric column over all rows through the columnar engine, or in TypeScript when none is set. */
  aggregateColumn(
    op: 'sum' | 'min' | 'max' | 'count',
    columnId: string,
  ): Promise<import('./storage-wiring.js').AggregateOutcome>;
}

const isArray: (value: unknown) => boolean = Array.isArray;

/** Creates an isolated instance without a renderer or access to the DOM. */
export function createGrid<
  TRow extends object,
  const F extends readonly GridFeature[],
>(
  options: GridOptions<TRow> & { readonly features: F },
): GridApi<TRow> & FeatureApi<F>;
export function createGrid<TRow extends object>(
  options: GridOptions<TRow>,
): GridApi<TRow>;
export function createGrid<TRow extends object>(
  options: GridOptions<TRow>,
): GridApi<TRow> {
  const environment = options.environment ?? getDefaultGridEnvironment();
  const instanceId = environment.claimInstanceId(options.instanceId);
  try {
    const coreOptions =
      options.columnStore && !options.remoteSource
        ? {
            ...options,
            rowModel: 'remote' as const,
            remoteSource: storeRemoteSource<TRow>(options.columnStore),
          }
        : options;
    const api = createGridCore(coreOptions, { id: instanceId, environment });
    api.onDispose(() => environment.releaseInstanceId(instanceId));
    const host = createFeatureHost(api, api);
    api.onDispose(() => host.dispose());
    Object.assign(api, {
      registerFeature(feature: GridFeature) {
        if (api.isDisposed()) throw new GridDisposedError();
        return host.register([feature]);
      },
    });
    if (options.features !== undefined) {
      if (!Array.isArray(options.features))
        throw new GridConfigError('features', 'expected an array');
      host.register(options.features);
    }
    return api;
  } catch (error) {
    environment.releaseInstanceId(instanceId);
    throw error;
  }
}

interface InstanceContext {
  readonly id: string;
  readonly environment: GridEnvironment;
}

function createGridCore<TRow extends object>(
  options: GridOptions<TRow>,
  instance: InstanceContext,
): GridApi<TRow> {
  if (!isArray(options.rows)) {
    throw new GridConfigError('rows', 'expected an array');
  }
  if (!isArray(options.columns)) {
    throw new GridConfigError('columns', 'expected an array');
  }

  const development = options.development ?? isDevelopment();
  const freeze = <T extends object>(value: T): T =>
    development ? Object.freeze(value) : value;
  const rows: readonly TRow[] = freeze([...options.rows]);
  const identities = new WeakMap<
    readonly TRow[],
    ReadonlyMap<string, RowNode<TRow>>
  >();
  const columnLookup = new Map<string, ColumnDef<TRow>>();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  if (
    options.suppressFieldDotNotation !== undefined &&
    typeof options.suppressFieldDotNotation !== 'boolean'
  )
    throw new GridConfigError('suppressFieldDotNotation', 'expected a boolean');
  const suppressDots = options.suppressFieldDotNotation === true;
  const defaultCycle: readonly SortCycleStep[] = ['asc', 'desc', null];
  const validCycle = (value: unknown, path: string): boolean => {
    const ok =
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((step) => step === 'asc' || step === 'desc' || step === null);
    if (!ok && development)
      warn(
        `${path}: expected a non-empty array of "asc", "desc" or null; using the default cycle`,
      );
    return ok;
  };
  const globalCycle: readonly SortCycleStep[] =
    options.sortingOrder !== undefined &&
    validCycle(options.sortingOrder, 'sortingOrder')
      ? options.sortingOrder
      : defaultCycle;
  const columnCycles = new Map<string, readonly SortCycleStep[]>();
  const cyclePosition = new Map<string, number>();
  const cycleFor = (columnId: string): readonly SortCycleStep[] =>
    columnCycles.get(columnId) ?? globalCycle;
  const columns = freeze(
    options.columns.map((column, index) => {
      const path = `columns[${index}]`;
      if (typeof column?.id !== 'string' || !column.id.trim()) {
        throw new GridConfigError(`${path}.id`, 'expected a non-empty string');
      }
      if (columnLookup.has(column.id)) {
        throw new GridConfigError(
          `${path}.id`,
          `duplicate column id "${column.id}"`,
        );
      }
      if (
        column.valueGetter !== undefined &&
        typeof column.valueGetter !== 'function'
      ) {
        throw new GridConfigError(`${path}.valueGetter`, 'expected a function');
      }
      if (column.expression !== undefined) {
        if (typeof column.expression !== 'string')
          throw new GridConfigError(`${path}.expression`, 'expected a string');
        if (column.valueGetter !== undefined || column.field !== undefined)
          throw new GridConfigError(
            `${path}.expression`,
            'cannot be combined with field or valueGetter',
          );
      }
      const field = column.field;
      if (field !== undefined) {
        if (typeof field !== 'string' || !field.trim()) {
          throw new GridConfigError(
            `${path}.field`,
            'expected a non-empty string',
          );
        }
        const problem = checkFieldPath(field, suppressDots);
        if (problem) throw new GridConfigError(`${path}.field`, problem);
        const root = suppressDots ? field : (field.split('.')[0] ?? field);
        if (rows.length && !rows.some((row) => root in row)) {
          const error = new GridConfigError(
            `${path}.field`,
            `unknown field "${field}"`,
          );
          if (options.strict) throw error;
          if (development) warn(error.message);
        }
      }
      if (column.sortable !== undefined && typeof column.sortable !== 'boolean')
        throw new GridConfigError(`${path}.sortable`, 'expected a boolean');
      if (column.sortingOrder !== undefined) {
        columnCycles.set(
          column.id,
          validCycle(column.sortingOrder, `${path}.sortingOrder`)
            ? column.sortingOrder
            : globalCycle,
        );
      }
      const definition = freeze({ ...column });
      columnLookup.set(definition.id, definition);
      return definition;
    }),
  );
  // Expression columns: identifiers name column ids; other columns are read
  // through getCellValue (defined below, only called after creation).
  const expressionDefs = columns.flatMap((column) =>
    column.expression === undefined
      ? []
      : [{ id: column.id, expression: column.expression }],
  );
  const expressionColumns: GridExpressionColumns<TRow> | undefined =
    expressionDefs.length
      ? createExpressionColumns<TRow>({
          columns: expressionDefs,
          fields: columns
            .filter((column) => column.utility === undefined)
            .map((column) => column.id),
          ...(options.expressionEngine && {
            expressionEngine: options.expressionEngine,
          }),
          getFieldValue: (row, columnId) => getCellValue(row, columnId),
          onExpressionError:
            options.onExpressionError ??
            ((problem) => {
              if (development)
                warn(
                  `columns.${problem.columnId}.expression: ${problem.error.message} (${problem.error.line}:${problem.error.column})`,
                );
            }),
        })
      : undefined;

  const emptyGroupBy: readonly string[] = Object.freeze([]);
  const normalizeGroupBy = (ids: readonly string[]) => {
    const accepted = new Set<string>();
    for (const id of ids) {
      const column = columnLookup.get(id);
      if (!column || column.groupable === false) {
        warn(
          `WarGrid: cannot group by column "${id}" because it is unknown or not groupable`,
        );
      } else if (accepted.has(id)) {
        warn(`WarGrid: duplicate grouping column "${id}" ignored`);
      } else {
        accepted.add(id);
      }
    }
    return accepted.size ? Object.freeze([...accepted]) : emptyGroupBy;
  };
  const initialGroupBy = normalizeGroupBy(options.grouping?.groupBy ?? []);
  const grouping = Object.freeze({
    showChildCount: options.grouping?.showChildCount ?? true,
    indentPerLevel: options.grouping?.indentPerLevel ?? 16,
    defaultExpanded: options.grouping?.defaultExpanded ?? false,
    aggregateOnlyVisibleLevels:
      options.grouping?.aggregateOnlyVisibleLevels ?? false,
    ...(options.grouping?.panel && {
      panel: Object.freeze({ ...options.grouping.panel }),
    }),
  });

  const report =
    options.onSubscriptionError ?? ((error: unknown) => console.error(error));
  const events = createGridEvents(options.onEventError ?? report);
  const lifecycle = createLifecycle(
    (phase) => events.emit(`lifecycle:${phase}`, { phase }),
    () => new GridDisposedError(),
  );
  const capabilities = createGridCapabilities();
  const diagnostics = createDiagnostics({
    enabled: options.devMode === true,
    onViolation: (violation) =>
      events.emit('diagnostics:invariantViolation', violation),
  });
  lifecycle.onDispose(() => diagnostics.dispose());
  const commandLog = createCommandLog(options.commandLog ?? false, report);
  const validateLogLimit = (limit: number) => {
    if (!Number.isSafeInteger(limit) || limit < 1)
      throw new GridConfigError(
        'commandLog.maxBatches',
        'expected a positive safe integer',
      );
  };
  if (
    typeof options.commandLog === 'object' &&
    options.commandLog.maxBatches !== undefined
  )
    validateLogLimit(options.commandLog.maxBatches);
  if (
    options.rowModel !== undefined &&
    options.rowModel !== 'local' &&
    options.rowModel !== 'remote'
  )
    throw new GridConfigError('rowModel', 'expected "local" or "remote"');
  if (
    options.rowModel === 'remote' &&
    typeof options.remoteSource?.fetchWindow !== 'function'
  )
    throw new GridConfigError(
      'remoteSource',
      'expected an object with a fetchWindow function',
    );
  if (
    options.maxVirtualHeightStrategy !== undefined &&
    options.maxVirtualHeightStrategy !== 'scale' &&
    options.maxVirtualHeightStrategy !== 'clamp'
  )
    throw new GridConfigError(
      'maxVirtualHeightStrategy',
      'expected "scale" or "clamp"',
    );
  if (
    options.placeholderStyle !== undefined &&
    options.placeholderStyle !== 'skeleton' &&
    options.placeholderStyle !== 'text' &&
    options.placeholderStyle !== 'none'
  )
    throw new GridConfigError(
      'placeholderStyle',
      'expected "skeleton", "text" or "none"',
    );
  if (
    options.placeholderRenderer !== undefined &&
    typeof options.placeholderRenderer !== 'function'
  )
    throw new GridConfigError('placeholderRenderer', 'expected a function');
  if (
    options.blockSize !== undefined &&
    (!Number.isSafeInteger(options.blockSize) || options.blockSize < 1)
  )
    throw new GridConfigError('blockSize', 'expected a positive safe integer');
  if (
    options.infiniteGrowthRows !== undefined &&
    (!Number.isSafeInteger(options.infiniteGrowthRows) ||
      options.infiniteGrowthRows < 0)
  )
    throw new GridConfigError(
      'infiniteGrowthRows',
      'expected a non-negative safe integer',
    );
  if (options.maxCachedBlocks !== undefined) {
    if (
      !Number.isSafeInteger(options.maxCachedBlocks) ||
      options.maxCachedBlocks < 1
    )
      throw new GridConfigError(
        'maxCachedBlocks',
        'expected a positive safe integer',
      );
    if (options.blockSize === undefined)
      throw new GridConfigError('maxCachedBlocks', 'requires blockSize');
  }
  if (
    options.evictionPolicy !== undefined &&
    options.evictionPolicy !== 'lru' &&
    options.evictionPolicy !== 'distance'
  )
    throw new GridConfigError('evictionPolicy', 'expected "lru" or "distance"');
  if (
    options.cancelOutOfRangeRequests !== undefined &&
    typeof options.cancelOutOfRangeRequests !== 'boolean'
  )
    throw new GridConfigError('cancelOutOfRangeRequests', 'expected a boolean');
  if (options.prefetchBlocks !== undefined) {
    if (
      !Number.isSafeInteger(options.prefetchBlocks) ||
      options.prefetchBlocks < 0
    )
      throw new GridConfigError(
        'prefetchBlocks',
        'expected a non-negative safe integer',
      );
    if (options.prefetchBlocks > 0 && options.blockSize === undefined)
      throw new GridConfigError('prefetchBlocks', 'requires blockSize');
  }
  if (
    options.prefetchDirectionAware !== undefined &&
    typeof options.prefetchDirectionAware !== 'boolean'
  )
    throw new GridConfigError('prefetchDirectionAware', 'expected a boolean');
  if (
    options.onPrefetchIssued !== undefined &&
    typeof options.onPrefetchIssued !== 'function'
  )
    throw new GridConfigError('onPrefetchIssued', 'expected a function');
  if (options.retry !== undefined) {
    const r = options.retry;
    if (
      r.maxAttempts !== undefined &&
      (!Number.isSafeInteger(r.maxAttempts) || r.maxAttempts < 0)
    )
      throw new GridConfigError(
        'retry.maxAttempts',
        'expected a non-negative safe integer',
      );
    for (const [name, value] of [
      ['retry.baseDelayMs', r.baseDelayMs],
      ['retry.maxDelayMs', r.maxDelayMs],
    ] as const)
      if (value !== undefined && (!Number.isFinite(value) || value < 0))
        throw new GridConfigError(name, 'expected a non-negative number');
    if (r.jitter !== undefined && typeof r.jitter !== 'boolean')
      throw new GridConfigError('retry.jitter', 'expected a boolean');
    if (r.isRetryable !== undefined && typeof r.isRetryable !== 'function')
      throw new GridConfigError('retry.isRetryable', 'expected a function');
  }
  if (
    options.onRequestRetry !== undefined &&
    typeof options.onRequestRetry !== 'function'
  )
    throw new GridConfigError('onRequestRetry', 'expected a function');
  if (
    options.protectBlock !== undefined &&
    typeof options.protectBlock !== 'function'
  )
    throw new GridConfigError('protectBlock', 'expected a function');
  if (
    options.maxSortKeys !== undefined &&
    (!Number.isSafeInteger(options.maxSortKeys) || options.maxSortKeys < 1)
  )
    throw new GridConfigError(
      'maxSortKeys',
      'expected a positive safe integer',
    );
  if (
    options.defaultNullsOrder !== undefined &&
    options.defaultNullsOrder !== 'first' &&
    options.defaultNullsOrder !== 'last' &&
    options.defaultNullsOrder !== 'backend-default'
  )
    throw new GridConfigError(
      'defaultNullsOrder',
      'expected "first", "last" or "backend-default"',
    );
  const displayFor = (value: RefreshDisplay | undefined): RefreshDisplay => {
    const display = value ?? options.refreshDisplay ?? 'staleWhileRevalidate';
    if (display !== 'staleWhileRevalidate' && display !== 'placeholders')
      throw new GridConfigError(
        'refreshDisplay',
        'expected "staleWhileRevalidate" or "placeholders"',
      );
    return display;
  };
  displayFor(undefined);
  const maxSortKeys = options.maxSortKeys ?? 3;
  for (const [name, value] of [
    ['defaultColDef.sortable', options.defaultColDef?.sortable],
  ] as const)
    if (value !== undefined && typeof value !== 'boolean')
      throw new GridConfigError(name, 'expected a boolean');
  const defaultNulls =
    options.defaultNullsOrder === 'first' ||
    options.defaultNullsOrder === 'last'
      ? options.defaultNullsOrder
      : undefined;
  const nullsFor = (direction: 'asc' | 'desc'): 'first' | 'last' =>
    defaultNulls ?? (direction === 'asc' ? 'last' : 'first');
  // GRID-A20-F25: streaming export/import read these grid options inside
  // `runExport`/`importStream`, whose parameter is also named `options`.
  const streamRemoteSource =
    options.rowModel === 'remote' ? options.remoteSource : undefined;
  const createExportWorker = options.createExportWorker;
  const remote =
    options.rowModel === 'remote' && options.remoteSource
      ? createRemote<TRow>(options.remoteSource, {
          evicted: (payload) => events.emit('blockEvicted', payload),
          cancelled: (payload) => events.emit('requestCancelled', payload),
          cancelOutOfRange: options.cancelOutOfRangeRequests ?? true,
          ...(options.retry !== undefined && { retry: options.retry }),
          ...(options.onBlockFailed !== undefined && {
            blockFailed: (payload: BlockFailed) => {
              try {
                options.onBlockFailed?.(payload);
              } catch (error) {
                report(error);
              }
            },
          }),
          ...(options.onRequestRetry !== undefined && {
            retried: (payload: RequestRetry) => {
              try {
                options.onRequestRetry?.(payload);
              } catch (error) {
                report(error);
              }
            },
          }),
          ...(options.prefetchBlocks !== undefined && {
            prefetchBlocks: options.prefetchBlocks,
          }),
          ...(options.prefetchDirectionAware !== undefined && {
            prefetchDirectionAware: options.prefetchDirectionAware,
          }),
          ...(options.onPrefetchIssued !== undefined && {
            prefetchIssued: (payload: PrefetchIssued) => {
              try {
                options.onPrefetchIssued?.(payload);
              } catch (error) {
                report(error);
              }
            },
          }),
          ...(options.getRowId !== undefined && {
            getId: (row: TRow, position: number) => {
              const id = options.getRowId?.(row, position) as unknown;
              return typeof id === 'string' ||
                typeof id === 'number' ||
                typeof id === 'bigint' ||
                typeof id === 'boolean'
                ? String(id)
                : undefined;
            },
          }),
          ...(options.maxCachedBlocks !== undefined && {
            maxCachedBlocks: options.maxCachedBlocks,
          }),
          ...(options.evictionPolicy !== undefined && {
            evictionPolicy: options.evictionPolicy,
          }),
          ...(options.protectBlock !== undefined && {
            protectBlock: options.protectBlock,
          }),
          loaded: (payload) => {
            events.emit('remoteWindowLoaded', payload);
            queueMicrotask(settleRefresh);
          },
          failed: (payload) => {
            events.emit('remoteWindowFailed', payload);
            queueMicrotask(settleRefresh);
          },
          countChanged: (payload) => events.emit('totalCountChanged', payload),
          ended: (payload) => events.emit('endOfDataReached', payload),
          ...(options.blockSize !== undefined && {
            blockSize: options.blockSize,
          }),
          warn: (message) => {
            if (development) warn(message);
          },
        })
      : undefined;
  const needRemote = () => {
    if (!remote)
      throw new GridConfigError(
        'rowModel',
        'the remote row model is not enabled',
      );
    return remote;
  };
  interface RefreshJob {
    mode: RefreshMode;
    display: RefreshDisplay;
    calls: number;
  }
  const refreshModes: readonly RefreshMode[] = ['visible', 'all', 'purge'];
  let queuedRefresh: RefreshJob | undefined;
  let refreshing: RefreshJob | undefined;
  function settleRefresh(): void {
    if (!refreshing || !remote || remote.loading()) return;
    const done = refreshing;
    refreshing = undefined;
    events.emit('remoteRefreshed', { ...done });
  }
  function flushRefresh(): void {
    const job = queuedRefresh;
    queuedRefresh = undefined;
    const phase = lifecycle.phase();
    if (!job || !remote || phase === 'disposing' || phase === 'disposed')
      return;
    refreshing = { ...job, calls: job.calls + (refreshing?.calls ?? 0) };
    remote.refresh(job.mode, job.display);
    queueMicrotask(settleRefresh);
  }
  const getRowId = options.getRowId;
  let warned = false;
  const index = (next: readonly TRow[]) => {
    identities.set(
      next,
      indexRows(next, getRowId, {
        strictId: development,
        ...(options.onDuplicateRowId && {
          onDuplicate: (info: DuplicateRowIdInfo) => {
            if (development)
              warn(
                `Duplicate row id "${info.id}" at index ${info.index} was ignored. The first occurrence at index ${info.firstIndex} wins.`,
              );
            try {
              options.onDuplicateRowId?.(info);
            } catch (error) {
              report(error);
            }
          },
        }),
      }),
    );
    if (development && !getRowId && !warned && next.length) {
      warned = true;
      warn(
        'WarGrid is using source indexes for row identity. Supply getRowId for stable IDs.',
      );
    }
  };
  index(rows);
  function pipelineConfig(config: GridPipeline<TRow>) {
    if (
      config.pageSize !== undefined &&
      (!Number.isSafeInteger(config.pageSize) || config.pageSize <= 0)
    )
      throw new GridConfigError(
        'pipeline.pageSize',
        'expected a positive safe integer',
      );
    if (
      config.pageIndex !== undefined &&
      (!Number.isSafeInteger(config.pageIndex) || config.pageIndex < 0)
    )
      throw new GridConfigError(
        'pipeline.pageIndex',
        'expected a non-negative safe integer',
      );
    if (commandLog.enabled && (config.filter || config.groupBy))
      throw new GridConfigError(
        'pipeline',
        'command logging requires declarative filterText and groupColumn',
      );
    if (config.filterText && !columnLookup.has(config.filterText.columnId))
      throw new GridConfigError(
        'pipeline.filterText',
        'expected an existing column',
      );
    if (
      config.groupColumn !== undefined &&
      !columnLookup.has(config.groupColumn)
    )
      throw new GridConfigError(
        'pipeline.groupColumn',
        'expected an existing column',
      );
    return freeze({
      ...config,
      ...(config.filterText && {
        filterText: freeze({ ...config.filterText }),
      }),
    });
  }
  const store = createGridState<TRow>(
    {
      version: 0,
      columns,
      rows,
      scroll: freeze({ top: 0, left: 0 }),
      query: freeze({
        sort: freeze([]),
        pipeline: pipelineConfig(options.pipeline ?? {}),
        ...(initialGroupBy.length && { groupBy: initialGroupBy }),
      }),
      selection: freeze({ rowIds: freeze([]) }),
    },
    freeze,
    report,
    options.batching ?? 'microtask',
    (info, commands) => {
      commandLog.commit(commands);
      events.emit('batch:committed', info);
    },
  );
  const active = () => {
    const snapshot = store.read();
    if (
      !snapshot ||
      lifecycle.phase() === 'disposing' ||
      lifecycle.phase() === 'disposed'
    )
      throw new GridDisposedError();
    return snapshot;
  };
  const expireOn =
    (typeof options.valueCache === 'object' && options.valueCache.expireOn) ||
    'rowChange';
  if (expireOn === 'manual' && !options.getRowId)
    throw new GridConfigError(
      'valueCache.expireOn',
      "'manual' requires getRowId",
    );
  const valueCache = createValueCache<TRow>(
    expireOn,
    options.getRowId && ((row) => options.getRowId!(row, 0)),
  );
  const getCellValue = (row: TRow, columnId: string): unknown => {
    const snapshot = active();
    const column = columnLookup.get(columnId);
    if (!column)
      throw new GridConfigError('columnId', `unknown column "${columnId}"`);
    if (column.expression !== undefined && expressionColumns)
      return expressionColumns.getValue(row, column.id);
    if (column.valueGetter) {
      const getter = column.valueGetter;
      const compute = () =>
        diagnostics.isEnabled()
          ? diagnostics.checkGetter(column.id, row, () => getter(row))
          : getter(row);
      return (column.cacheValue ?? Boolean(options.valueCache))
        ? valueCache.read(row, column.id, snapshot.rows, compute)
        : compute();
    }
    return column.field === undefined
      ? undefined
      : resolveFieldPath(row, column.field, suppressDots);
  };

  let recomputes = 0;
  const pipeline = createPipeline<TRow>(
    getCellValue,
    (stages) => {
      recomputes++;
      store.afterBatch(() => events.emit('rowModel:recomputed', { stages }));
    },
    freeze,
    defaultNulls,
    options.manualSorting === true,
  );
  let warnedAboutUnsafeExport = false;
  const gridLocale = options.locale;
  const getRowModel = () => {
    const { rows, query } = active();
    if (!diagnostics.isEnabled())
      return pipeline.read(rows, query.sort, query.pipeline);
    const before = recomputes;
    const startedAt = diagnostics.start();
    const model = pipeline.read(rows, query.sort, query.pipeline);
    if (recomputes !== before) diagnostics.record('rowModel', startedAt);
    return model;
  };

  const groupReader = createGroupReader(getCellValue);
  const getGroupBy = () => active().query.groupBy ?? emptyGroupBy;
  const getGroupedRows = () => {
    const groupBy = getGroupBy();
    return groupReader.read(groupBy.length ? getRowModel().sort : [], groupBy);
  };

  function getExportRows(scope: GridExportScope = 'visible'): readonly TRow[] {
    const snapshot = active();
    if (scope === 'visible') return getRowModel().visible;
    if (scope === 'filtered') return getRowModel().sort;
    const rows = snapshot.rows;
    if (scope === 'all') {
      return sortRows(rows, snapshot.query.sort, getCellValue, defaultNulls);
    }
    const selectedIds = new Set(snapshot.selection.rowIds);
    const selectedRows = [...(identities.get(rows)?.values() ?? [])]
      .filter(({ id }) => selectedIds.has(id))
      .map(({ data }) => data);
    return sortRows(
      selectedRows,
      snapshot.query.sort,
      getCellValue,
      defaultNulls,
    );
  }

  function runAdapterForGrid(
    adapter: ExportAdapter,
    current: ExportStartOptions,
    warn: (code: string, columnId?: string) => void,
  ) {
    const rows = getExportRows(current.scope);
    if (current.scope === 'selected' && rows.length === 0) {
      events.emit('export:warning', { code: 'empty-selection' });
      warn('empty-selection');
    }
    return runAdapterExport(
      adapter,
      {
        grid: api,
        rows,
        gridLocale,
        getRowId: (row, position) => getRowId?.(row, position),
        onError: (columnId, error) =>
          events.emit('exportError', { columnId, error }),
        onDuplicate: (columnIds) => {
          events.emit('export:duplicate-columns', { columnIds });
          warn('duplicate-columns');
        },
      },
      current,
      warn,
    );
  }

  function buildExport(
    options: GridExportOptions | JsonExportOptions | XlsxExportOptions,
    report: (code: string, columnId?: string) => void = () => undefined,
  ):
    | { kind: 'xlsx'; file: XlsxExport; rowCount: number }
    | {
        kind: 'text';
        file: CsvExport;
        format: 'csv' | 'json';
        rowCount: number;
      } {
    active();
    if (
      options.format !== 'json' &&
      (options.sanitizeFormulas === false || options.formulaGuard === 'off') &&
      !warnedAboutUnsafeExport
    ) {
      warnedAboutUnsafeExport = true;
      console.warn('WarGrid spreadsheet formula sanitization is disabled.');
    }
    const rows = getExportRows(options.scope);
    if (options.format === 'xlsx') {
      const file = createXlsxExport(
        api,
        options,
        (columnId, error) => events.emit('exportError', { columnId, error }),
        (code, columnId) => {
          events.emit('export:xlsx-warning', {
            code,
            ...(columnId !== undefined && { columnId }),
          });
          report(code, columnId);
        },
        rows,
      );
      return { kind: 'xlsx', file, rowCount: rows.length };
    }
    const onError = (columnId: string, error: unknown) =>
      events.emit('exportError', { columnId, error });
    const file =
      options.format === 'json'
        ? createJsonExport(
            api,
            options,
            onError,
            (columnId) => {
              events.emit('export:non-finite', { columnId });
              report('non-finite', columnId);
            },
            rows,
          )
        : createCsvExport(
            api,
            rows,
            options,
            onError,
            (columnIds) => {
              events.emit('export:duplicate-columns', { columnIds });
              report('duplicate-columns');
            },
            (code) => report(code),
            gridLocale,
          );
    if (
      options.format === 'csv' &&
      options.scope === 'selected' &&
      rows.length === 0
    ) {
      events.emit('export:warning', { code: 'empty-selection' });
      report('empty-selection');
    }
    return {
      kind: 'text',
      file,
      format: options.format === 'json' ? 'json' : 'csv',
      rowCount: rows.length,
    };
  }

  function expandedAt(
    path: GridGroupPath,
    overrides: readonly GridGroupExpansion[],
  ): boolean {
    const configured = grouping.defaultExpanded;
    const defaultExpanded =
      configured === true ||
      (typeof configured === 'number' && path.length <= configured);
    return (
      overrides.find((entry) => sameGroupPath(entry.path, path))?.expanded ??
      defaultExpanded
    );
  }

  function changeGroupExpansion(path: GridGroupPath, expanded: boolean): void {
    active();
    const keyPath = Object.freeze([...path]);
    let changes: GridGroupExpansion[] = [];
    store.change(
      (snapshot) => {
        const groupBy = snapshot.query.groupBy ?? emptyGroupBy;
        const sorted = pipeline.read(
          snapshot.rows,
          snapshot.query.sort,
          snapshot.query.pipeline,
        ).sort;
        const groups = groupReader.read(sorted, groupBy);
        if (!hasGroupPath(groups, keyPath)) return snapshot;
        let overrides = [...(snapshot.query.groupExpansion ?? [])];
        const paths = expanded
          ? keyPath.map((_, index) =>
              Object.freeze(keyPath.slice(0, index + 1)),
            )
          : [keyPath];
        for (const level of paths) {
          if (expandedAt(level, overrides) === expanded) continue;
          const change = Object.freeze({ path: level, expanded });
          changes.push(change);
          overrides = [
            ...overrides.filter((entry) => !sameGroupPath(entry.path, level)),
            change,
          ];
        }
        if (!changes.length) return snapshot;
        return {
          ...snapshot,
          query: freeze({
            ...snapshot.query,
            groupExpansion: Object.freeze(overrides),
          }),
        };
      },
      () => {
        for (const change of changes)
          events.emit('groupExpandedChanged', change);
        changes = [];
      },
    );
  }

  function frame(): RenderFrame {
    const snapshot = active();
    const model = getRowModel();
    const ids = identities.get(snapshot.rows)?.values() ?? [];
    const byRow = new Map<TRow, RowNode<TRow>[]>();
    for (const node of ids) {
      const occurrences = byRow.get(node.data);
      if (occurrences) occurrences.push(node);
      else byRow.set(node.data, [node]);
    }
    const occurrences = new Map<TRow, number>();
    const page = snapshot.query.pipeline;
    const offset = (page.pageIndex ?? 0) * (page.pageSize ?? 0);
    const visibleIds = model.flatten
      .slice(0, offset + model.visible.length)
      .map((row) => {
        const position = occurrences.get(row) ?? 0;
        occurrences.set(row, position + 1);
        return byRow.get(row)?.[position]?.id ?? '';
      })
      .slice(offset);
    const selected = new Set(snapshot.selection.rowIds);
    const rows = model.visible.map((row, index) => {
      const id = visibleIds[index] ?? '';
      return freeze({
        id,
        selected: selected.has(id),
        cells: freeze(
          snapshot.columns.map((column) => {
            const value = getCellValue(row, column.id);
            return renderValue(
              column.valueFormatter ? column.valueFormatter(value, row) : value,
            );
          }),
        ),
      });
    });
    return freeze({
      version: snapshot.version,
      columns: freeze(
        snapshot.columns.map(({ id, width, renderMode }) =>
          freeze({
            id,
            ...(width === undefined ? {} : { width }),
            ...(renderMode && { renderMode }),
          }),
        ),
      ),
      rows: freeze(rows),
      scroll: freeze({ ...snapshot.scroll }),
      ...(snapshot.focusedCell && {
        focusedCell: freeze({ ...snapshot.focusedCell }),
      }),
    });
  }
  function dispatch(intent: Intent): void {
    switch (intent.type) {
      case 'sort':
        api.setSort(intent.sort);
        break;
      case 'select':
        api.setSelection(intent.rowIds);
        break;
      case 'focus':
        api.focusCell(intent.rowId, intent.columnId);
        break;
      case 'filter': {
        const pipeline = { ...active().query.pipeline };
        delete pipeline.filter;
        delete pipeline.filterText;
        api.setPipeline({
          ...pipeline,
          ...(intent.text && {
            filterText: { columnId: intent.columnId, text: intent.text },
          }),
        });
        break;
      }
      case 'scroll': {
        const { top, left } = intent;
        if (!Number.isFinite(top) || !Number.isFinite(left))
          throw new GridConfigError('scroll', 'expected finite offsets');
        store.change(
          (snapshot) => {
            if (snapshot.scroll.top === top && snapshot.scroll.left === left)
              return snapshot;
            return { ...snapshot, scroll: freeze({ top, left }) };
          },
          undefined,
          commandLog.enabled ? { type: 'scroll', top, left } : undefined,
        );
        break;
      }
    }
  }
  const renderers = createRenderers(
    frame,
    dispatch,
    options.onRendererError ?? report,
  );
  let dataSource: DataSource<TRow> | undefined;
  let dataAbort: AbortController | undefined;
  let requestSeq = 0;
  let dataState: GridDataState = {
    loading: false,
    error: undefined,
    hasMore: false,
    totalCount: undefined,
  };
  function fetchData(append: boolean): void {
    const source = dataSource;
    if (!source) return;
    dataAbort?.abort();
    const controller = new AbortController();
    dataAbort = controller;
    const requestId = ++requestSeq;
    const snapshot = active();
    const filterText = snapshot.query.pipeline.filterText;
    const request: DataRequest = {
      requestId,
      signal: controller.signal,
      startRow: append ? snapshot.rows.length : 0,
      sort: snapshot.query.sort,
      ...(source.pageSize !== undefined && { pageSize: source.pageSize }),
      ...(filterText && { filterText }),
    };
    const stale = () => requestId !== requestSeq || controller.signal.aborted;
    dataState = { ...dataState, loading: true, error: undefined };
    events.emit('data:loading', { requestId });
    const fail = (error: unknown) => {
      if (stale()) return;
      dataAbort = undefined;
      dataState = { ...dataState, loading: false, error };
      events.emit('data:error', { requestId, error });
    };
    const done = (response: DataResponse<TRow>) => {
      if (stale()) return;
      try {
        if (!isArray((response as { rows?: unknown } | undefined)?.rows))
          throw new TypeError(
            'A data source must return an object with a rows array.',
          );
        const next = append
          ? [...active().rows, ...response.rows]
          : response.rows;
        const total = response.totalCount;
        const hasMore =
          total !== undefined
            ? response.rows.length > 0 && next.length < total
            : source.pageSize !== undefined &&
              response.rows.length >= source.pageSize;
        api.setRows(next);
        dataAbort = undefined;
        dataState = {
          loading: false,
          error: undefined,
          hasMore,
          totalCount: total,
        };
        store.afterBatch(() =>
          events.emit('data:loaded', {
            requestId,
            rowCount: next.length,
            totalCount: total,
            hasMore,
          }),
        );
      } catch (error) {
        fail(error);
      }
    };
    let result: DataResponse<TRow> | PromiseLike<DataResponse<TRow>>;
    try {
      result = source.getRows(request);
    } catch (error) {
      fail(error);
      return;
    }
    if (isThenable(result)) result.then(done, fail);
    else done(result);
  }
  const queryFail = (path: string, message: string): never => {
    throw new GridConfigError(path, message);
  };
  const applyQuery = (input: unknown): void => {
    const next = validateQuery(
      input,
      (id) => columnLookup.has(id),
      queryFail,
      maxSortKeys,
    );
    if (JSON.stringify(api.getQuery()) === JSON.stringify(next)) return;
    store.batch(() => {
      api.setSort(next.sort);
      api.setPipeline(pipelineFromQuery(next));
      store.afterBatch(() => events.emit('query:changed', { query: next }));
    });
  };
  let selectionSync = false;
  let replaying = false;
  const replayResult = <T>(run: () => T): T => {
    const was = replaying;
    replaying = true;
    try {
      return run();
    } finally {
      replaying = was;
    }
  };
  let restoredViewport: ViewportState | undefined;
  let pendingSelection: readonly string[] = [];
  const selectionEngine = createSelectionEngine({
    mode: options.selection?.mode,
  });
  const allRowIds = () =>
    [...(identities.get(active().rows)?.values() ?? [])].map((node) => node.id);
  const withSelectionSync = (run: () => void) => {
    const was = selectionSync;
    selectionSync = true;
    try {
      run();
    } finally {
      selectionSync = was;
    }
  };
  const mirrorSelection = () => {
    const state = selectionEngine.getSelection();
    const ids = state.inclusive
      ? state.ids
      : allRowIds().filter((id) => !state.except.includes(id));
    withSelectionSync(() => applySelection(ids, true));
  };
  selectionEngine.on((change) => {
    events.emit('selection:changed', change);
    if (!selectionSync) mirrorSelection();
  });
  const history = options.history
    ? createHistoryEngine(options.history)
    : undefined;
  const validation = options.validation
    ? createValidationEngine<TRow>(options.validation)
    : undefined;
  const record = (type: string, payload: unknown) => {
    if (history && !replaying) history.record(type, payload);
  };
  const visibleRowIds = (): readonly string[] => {
    const byData = new Map<unknown, string>();
    for (const node of identities.get(active().rows)?.values() ?? [])
      if (!byData.has(node.data)) byData.set(node.data, node.id);
    return getRowModel().visible.map((row) => byData.get(row) ?? '');
  };
  const viewport = createViewportModel({
    getRowIds: visibleRowIds,
    rowHeight: options.viewport?.rowHeight ?? 32,
    prefersReducedMotion: () =>
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
  viewport.on((state) => events.emit('viewport:changed', state));
  const guard = createPluginGuard({
    errorPolicy: options.errorPolicy,
    onError: (error: GridPluginError) => events.emit('grid:error', error),
    checkInvariants: () => {
      const snapshot = active();
      if (!isArray(snapshot.rows) || !isArray(snapshot.columns))
        throw new Error('Grid state invariant violated');
    },
    onQuarantine: () => void api.focusGrid(),
  });
  const guardPlugin = (plugin: GridPlugin<TRow>): GridPlugin<TRow> => {
    const wrap =
      (hook: 'setup' | 'teardown') => (context: PluginContext<TRow>) => {
        let failure: { error: unknown } | undefined;
        let result: void | PromiseLike<void> = undefined;
        guard.run(plugin.id, hook, () => {
          try {
            result = diagnostics.attribute(plugin.id, () =>
              plugin[hook]?.(context),
            );
          } catch (error) {
            failure = { error };
            throw error;
          }
          if (
            typeof (result as { then?: unknown } | undefined)?.then ===
            'function'
          )
            result = Promise.resolve(result).catch((error: unknown) => {
              guard.run(plugin.id, hook, () => {
                throw error;
              });
              throw error;
            });
        });
        if (failure) throw failure.error;
        return result;
      };
    return {
      ...plugin,
      ...(plugin.setup && { setup: wrap('setup') }),
      ...(plugin.teardown && { teardown: wrap('teardown') }),
    };
  };
  const plugins = createPluginEngine<TRow>(() => api, {
    registered: (info) => events.emit('plugin:registered', info),
    unregistered: (info) => events.emit('plugin:unregistered', info),
    report,
  });
  let managesLifecycle = false;
  let remoteFocus:
    { index: number; columnId: string; id: string | undefined } | undefined;
  const nextStep = (
    columnId: string,
  ): { step: SortCycleStep; position: number } => {
    const cycle = cycleFor(columnId);
    const current = active().query.sort;
    const only = current.length === 1 ? current[0] : undefined;
    const state: SortCycleStep =
      only?.columnId === columnId ? only.direction : null;
    const known = cyclePosition.get(columnId);
    const at =
      known !== undefined && cycle[known] === state
        ? known
        : cycle.indexOf(state);
    const position = (at + 1) % cycle.length;
    return { step: cycle[position] ?? null, position };
  };
  function applySelection(
    rowIds: readonly string[],
    fromEngine: boolean,
  ): void {
    active();
    const next = freeze([...new Set(rowIds)]);
    let before: readonly string[] = [];
    store.change(
      (snapshot) => {
        const previous = snapshot.selection.rowIds;
        if (
          next.length === previous.length &&
          next.every((id, i) => id === previous[i])
        )
          return snapshot;
        before = previous;
        return { ...snapshot, selection: freeze({ rowIds: next }) };
      },
      () => {
        events.emit('selectionChanged', { rowIds: next });
        record('selection', { previous: before, next });
        if (!fromEngine && !selectionSync)
          withSelectionSync(() =>
            selectionEngine.batch(() => {
              selectionEngine.clear();
              selectionEngine.selectRows(next);
            }),
          );
      },
      commandLog.enabled ? { type: 'selection', rowIds: next } : undefined,
    );
  }
  const importer = createImportCommit<TRow>({
    rows: () =>
      [...(identities.get(active().rows)?.values() ?? [])].map((node) => ({
        id: node.id,
        row: node.data,
      })),
    selection: () => active().selection.rowIds,
    setRows: (next) => {
      api.setRows(next);
      if (dataSource instanceof ClientDataSource) dataSource.replaceRows(next);
    },
    setSelection: (ids) => {
      const existing = identities.get(active().rows);
      applySelection(
        ids.filter((id) => existing?.has(id)),
        false,
      );
    },
    batch: (work) => api.batch(work),
    record: (payload) =>
      history && !replaying ? history.record('import:commit', payload) : false,
    isRemote: () =>
      remote !== undefined ||
      (dataSource !== undefined && !(dataSource instanceof ClientDataSource)),
    onBatchChange: options.onBatchChange,
    emit: (event) => events.emit('importCommitted', event),
  });
  history?.register('import:commit', {
    undo: () => replayResult(() => importer.undo()),
    redo: () => replayResult(() => importer.redo()),
  });
  const api: GridApi<TRow> = {
    ...createStorageApi<TRow>(
      {
        getColumns: () => api.getColumns(),
        getVisibleRows: () => api.getVisibleRows(),
        getCellValue: (row, columnId) => api.getCellValue(row, columnId),
      },
      options,
    ),
    version: VERSION,
    getInstanceId: () => instance.id,
    registerFeature() {
      throw new GridConfigError('features', 'not available during creation');
    },
    subscribeSlice(slice, listener) {
      active();
      return store.subscribe(
        (snapshot) => selectSlice(snapshot, slice),
        listener as (value: unknown, previous: unknown) => void,
        { equalityFn: jsonEquals },
        active(),
      );
    },
    setInputTarget(target) {
      active();
      inputRouter.setInputTarget(target);
    },
    getInputTarget: () => inputRouter.getInputTarget(),
    setDevMode(enabled) {
      const snapshot = active();
      diagnostics.setEnabled(enabled);
      if (enabled) diagnostics.snapshotRows(snapshot.rows, rowIdOf);
    },
    getDiagnostics() {
      active();
      return diagnostics.getReport();
    },
    getStageTimings() {
      active();
      return diagnostics.getStageTimings();
    },
    reportTabStops(count) {
      active();
      diagnostics.checkTabStops(count);
    },
    reportRenderFrame(ms) {
      active();
      diagnostics.recordFrame(ms);
    },
    getCapabilities() {
      active();
      return capabilities.list();
    },
    hasCapability(capability) {
      active();
      return capabilities.has(capability);
    },
    provideCapability(provider) {
      active();
      return capabilities.provide(provider);
    },
    undo() {
      active();
      capabilities.undo();
    },
    redo() {
      active();
      if (!history) throw new CapabilityMissingError('history');
      history.redo();
    },
    canUndo: () => (active(), history?.canUndo() ?? false),
    canRedo: () => (active(), history?.canRedo() ?? false),
    historyCheckpoint() {
      active();
      history?.historyCheckpoint();
    },
    registerHistoryHandler(type, handler) {
      active();
      if (!history) throw new CapabilityMissingError('history');
      history.register<unknown>(type, {
        ...handler,
        undo: (payload) => replayResult(() => handler.undo(payload as never)),
        redo: (payload) => replayResult(() => handler.redo(payload as never)),
      });
    },
    recordHistory(type, payload) {
      active();
      return history && !replaying ? history.record(type, payload) : false;
    },
    handleHistoryKeydown(event) {
      active();
      return history?.handleKeydown(event) ?? false;
    },
    selectRows(rowIds) {
      active();
      selectionEngine.selectRows(rowIds);
    },
    deselectRows(rowIds) {
      active();
      selectionEngine.deselectRows(rowIds);
    },
    selectAll() {
      active();
      selectionEngine.selectAll();
    },
    clearSelection() {
      active();
      selectionEngine.clear();
    },
    getSelection() {
      active();
      return selectionEngine.getSelection();
    },
    getSelectedCount() {
      active();
      return selectionEngine.getCount(allRowIds().length);
    },
    previewImport: (rows, importOptions) => (
      active(),
      importer.preview(rows, importOptions)
    ),
    commitImport: (rows, importOptions) => (
      active(),
      importer.commit(rows, importOptions)
    ),
    importStream(input, streamOptions = {}) {
      active();
      const mode = streamOptions.mode ?? 'append';
      const columns =
        streamOptions.columns ??
        active()
          .columns.filter((column) => column.utility === undefined)
          .map((column) => ({
            id: column.id,
            field: column.field ?? column.id,
            ...(column.header !== undefined && { header: column.header }),
          }));
      return import('./streaming-import.js').then((streaming) =>
        streaming.streamImport(
          input,
          {
            columns,
            createWorker: createExportWorker,
            commit: (rows, info) => {
              active();
              importer.commit(rows as unknown as readonly TRow[], {
                mode: mode === 'replace' && !info.first ? 'append' : mode,
                ...(streamOptions.keyField !== undefined && {
                  keyField: streamOptions.keyField,
                }),
              });
            },
          },
          {
            ...streamOptions,
            onProgress: (progress) => {
              streamOptions.onProgress?.(progress);
              events.emit('importProgress', progress);
            },
          },
        ),
      );
    },
    notifyFileDrop(file) {
      active();
      let prevented = false;
      events.emit('fileDrop', {
        file,
        get defaultPrevented() {
          return prevented;
        },
        preventDefault() {
          prevented = true;
        },
      });
      return prevented;
    },
    undoImport: () => (active(), importer.undo()),
    inferColumnTypes(data, inferOptions) {
      active();
      const inference = inferColumnTypes(data, inferOptions);
      events.emit('typesInferred', { ...inference, source: 'grid' });
      return inference;
    },
    reportDroppedFeatures(operation, items, reportOptions) {
      active();
      const report = buildDroppedReport(operation, items, {
        ...reportOptions,
        failOnDrop: false,
      });
      events.emit('featuresDropped', { ...report, source: 'grid' });
      if (reportOptions?.failOnDrop && report.total)
        throw new DroppedFeaturesError(report);
      return report;
    },
    getExportState(stateOptions) {
      active();
      return buildExportState(api, stateOptions);
    },
    exportOnServer(serverOptions) {
      active();
      const state = buildExportState(api, serverOptions);
      return runServerExport(state, serverOptions, {
        start: (event) => events.emit('serverExportStart', event),
        end: (event) => events.emit('serverExportEnd', event),
      });
    },
    getImportUndoState: () => (active(), importer.undoState()),
    validate() {
      active();
      if (!validation)
        return Promise.reject(new CapabilityMissingError('validation'));
      const rows = [...(identities.get(active().rows)?.values() ?? [])].map(
        (node) => ({ id: node.id, row: node.data }),
      );
      return validation.validate(rows);
    },
    validateCell(rowId, columnId, value) {
      active();
      if (!validation)
        return Promise.reject(new CapabilityMissingError('validation'));
      const node = identities.get(active().rows)?.get(rowId);
      if (!node)
        throw new GridConfigError('validateCell', `unknown row "${rowId}"`);
      return validation.validateCell(rowId, columnId, value, node.data);
    },
    getValidationErrors() {
      active();
      return validation?.getValidationErrors() ?? [];
    },
    getQuarantinedPlugins() {
      active();
      return guard.getQuarantinedPlugins();
    },
    reenablePlugin(pluginId) {
      active();
      return guard.reenablePlugin(pluginId);
    },
    getViewport() {
      active();
      const live = viewport.getViewport();
      return live.anchorRowId === undefined && restoredViewport
        ? restoredViewport
        : live;
    },
    scrollToRow(rowId, align) {
      active();
      restoredViewport = undefined;
      return viewport.scrollToRow(rowId, align);
    },
    scrollToColumn(columnId) {
      active();
      if (!columnLookup.has(columnId))
        throw new GridConfigError(
          'scrollToColumn',
          `unknown column "${columnId}"`,
        );
      viewport.scrollToColumn(columnId);
    },
    attachScrollContainer(target) {
      active();
      viewport.attach(target);
    },
    notifyScroll() {
      active();
      restoredViewport = undefined;
      viewport.notifyScroll();
    },
    exportState(persist) {
      const snapshot = active();
      const selection = selectionEngine.getSelection();
      const live = api.getViewport();
      return exportPersistedState(
        {
          columns: snapshot.columns.map((column) => ({
            id: column.id,
            ...(column.width !== undefined && { width: column.width }),
            ...(column.hidden !== undefined && { hidden: column.hidden }),
          })),
          query: {
            sort: snapshot.query.sort.map(({ columnId, direction }) => ({
              columnId,
              direction,
            })),
          },
          selection: {
            inclusive: selection.inclusive,
            ids: selection.inclusive ? selection.ids : selection.except,
          },
          viewport: { anchorRowId: live.anchorRowId, offset: live.offset },
          expandedGroups: (snapshot.query.groupExpansion ?? [])
            .filter((entry) => entry.expanded)
            .map((entry) => JSON.stringify(entry.path)),
        },
        persist,
      );
    },
    importState(input, persist) {
      const snapshot = active();
      const loaded = new Set(allRowIds());
      const result = importPersistedState(input, {
        ...persist,
        stateMigrations: options.stateMigrations,
        knownColumnIds: new Set(snapshot.columns.map((column) => column.id)),
        loadedRowIds: loaded,
      });
      const state = result.state;
      api.batch(() => {
        const saved = state.columns;
        if (saved)
          store.change((current) => {
            const byId = new Map(
              saved.map((column, position) => [
                column.id,
                { column, position },
              ]),
            );
            const columns = current.columns
              .map((column) => {
                const entry = byId.get(column.id);
                if (!entry) return column;
                const { width, hidden } = entry.column;
                return freeze({
                  ...column,
                  ...(width !== undefined && { width }),
                  ...(hidden !== undefined && { hidden }),
                });
              })
              .sort(
                (a, b) =>
                  (byId.get(a.id)?.position ?? Infinity) -
                  (byId.get(b.id)?.position ?? Infinity),
              );
            return { ...current, columns: freeze(columns) };
          });
        if (state.query?.sort) api.setSort(state.query.sort);
        const picked = state.selection;
        if (picked) {
          const known = picked.ids.filter((id) => loaded.has(id));
          pendingSelection = picked.inclusive
            ? picked.ids.filter((id) => !loaded.has(id))
            : [];
          selectionEngine.batch(() => {
            selectionEngine.clear();
            if (picked.inclusive) selectionEngine.selectRows(known);
            else {
              selectionEngine.selectAll();
              selectionEngine.deselectRows(known);
            }
          });
          mirrorSelection();
        }
        for (const path of state.expandedGroups ?? []) {
          try {
            api.expandGroup(JSON.parse(path) as GridGroupPath);
          } catch {
            // The group no longer exists; the saved view still loads.
          }
        }
        if (state.viewport) {
          restoredViewport = {
            anchorRowId: state.viewport.anchorRowId,
            offset: state.viewport.offset,
            columnAnchorId: undefined,
          };
          viewport.restore(restoredViewport);
        }
      });
      events.emit('state:imported', {
        warnings: result.warnings,
        migratedFrom: result.migratedFrom,
        announcement: result.announcement,
      });
      return result;
    },
    getVisibleRows: () => getRowModel().visible,
    // Streaming export and import load on first use.
    print: (printOptions) =>
      runPrint(
        {
          grid: api,
          getRows: getExportRows,
          ...(gridLocale !== undefined && { gridLocale }),
          emitBefore: (e) => events.emit('beforePrint', e),
          emitAfter: (e) => events.emit('afterPrint', e),
        },
        printOptions,
      ),
    getExportRowCount: (scope) => getExportRows(scope).length,
    exportData: ((
      options: GridExportOptions | JsonExportOptions | XlsxExportOptions,
    ) => {
      const built = buildExport(options);
      if (built.kind === 'xlsx') {
        if (options.download !== false) downloadXlsx(built.file);
        return built.file;
      }
      if (options.download !== false) downloadCsv(built.file, built.format);
      return built.file;
    }) as GridApi<TRow>['exportData'],
    runExport: (options) => {
      active();
      if ((options as { readonly stream?: unknown }).stream === true)
        return import('./streaming-export.js').then((streaming) =>
          streaming.runStreamingExport<TRow>(
            {
              grid: api,
              events,
              gridLocale,
              getRows: (scope) => getExportRows(scope),
              remoteSource: streamRemoteSource,
              createWorker: createExportWorker,
              onError: (columnId, error) =>
                events.emit('exportError', { columnId, error }),
              onDuplicate: (columnIds) =>
                events.emit('export:duplicate-columns', { columnIds }),
            },
            options as ExportStartOptions & StreamExportOptions<TRow>,
          ),
        );
      return runExport(
        { events },
        {
          format: options.format,
          options: { ...options } as ExportStartOptions,
          totalRows: (current) => getExportRows(current.scope).length,
          produce: (current, warn) => {
            const adapter = getExportAdapter(current.format);
            if (!adapter)
              throw new RangeError(
                `Unknown export format "${current.format}". Registered formats: ${getExportAdapters()
                  .map(({ id }) => id)
                  .join(', ')}.`,
              );
            if (!isBuiltinExportAdapter(adapter))
              return runAdapterForGrid(adapter, current, warn);
            if (current.format === 'jsonl') {
              const rows = getExportRows(current.scope);
              const file = createJsonLinesExport(
                api,
                rows,
                current as never,
                (columnId, error) =>
                  events.emit('exportError', { columnId, error }),
                (columnId) => {
                  events.emit('export:non-finite', { columnId });
                  warn('non-finite', columnId);
                },
              );
              return { ...file, rowCount: rows.length };
            }
            const built = buildExport(
              { ...current, download: false } as never,
              warn,
            );
            return built.kind === 'xlsx'
              ? {
                  bytes: built.file.bytes,
                  fileName: built.file.fileName,
                  rowCount: built.rowCount,
                }
              : {
                  text: built.file.text,
                  fileName: built.file.fileName,
                  rowCount: built.rowCount,
                };
          },
        },
      );
    },
    getRowCount: () => getRowModel().filter.length,
    getRowModel,
    getGroupBy,
    setGroupBy(ids) {
      active();
      const next = normalizeGroupBy(ids);
      store.change((snapshot) => {
        const previous = snapshot.query.groupBy ?? emptyGroupBy;
        if (
          previous.length === next.length &&
          previous.every((id, i) => id === next[i])
        )
          return snapshot;
        return {
          ...snapshot,
          query: freeze({
            ...snapshot.query,
            groupBy: next,
            groupExpansion: undefined,
          }),
        };
      });
    },
    getGroupedRows,
    getGroupAggregate(path, columnId) {
      const snapshot = active();
      const aggregate = columnLookup.get(columnId)?.aggregate;
      if (!aggregate) return undefined;
      const group = findGroup(getGroupedRows(), path);
      if (!group) return undefined;
      if (grouping.aggregateOnlyVisibleLevels) {
        const overrides = snapshot.query.groupExpansion ?? [];
        for (let depth = 1; depth < path.length; depth++) {
          if (!expandedAt(path.slice(0, depth), overrides)) return undefined;
        }
      }
      return aggregateGroup(group.rows, aggregate, (row) =>
        getCellValue(row, columnId),
      );
    },
    expandGroup: (path) => changeGroupExpansion(path, true),
    collapseGroup: (path) => changeGroupExpansion(path, false),
    isGroupExpanded: (path) =>
      hasGroupPath(getGroupedRows(), path) &&
      expandedAt(path, active().query.groupExpansion ?? []),
    getGroupingOptions: () =>
      Object.freeze({ ...grouping, groupBy: getGroupBy() }),
    getStageRows: (stage) => getRowModel()[stage],
    getRowById: (id) => identities.get(active().rows)?.get(id),
    getRowNode: (id) => identities.get(active().rows)?.get(id),
    getRowIndex: (id) => identities.get(active().rows)?.get(id)?.index ?? -1,
    setRows(next) {
      active();
      const replacement = freeze([...next]);
      index(replacement);
      const recorded = commandLog.enabled
        ? cloneLogRows(replacement)
        : undefined;
      const replacementIndex = identities.get(replacement);
      const focusEvents: {
        previous: FocusPosition | undefined;
        next: FocusPosition | undefined;
      }[] = [];
      store.change(
        (snapshot) => {
          const previous = snapshot.selection.rowIds;
          const rowIds = previous.filter((id) => replacementIndex?.has(id));
          const focused = snapshot.focusedCell;
          const nextSnapshot = {
            ...snapshot,
            rows: replacement,
            selection:
              previous.length === rowIds.length
                ? snapshot.selection
                : freeze({ rowIds: freeze(rowIds) }),
          };
          if (focused && !replacementIndex?.has(focused.rowId)) {
            let target: string | undefined;
            if (options.focusRestoreOnRefresh) {
              const old = [...(identities.get(snapshot.rows)?.values() ?? [])];
              const at = old.findIndex((node) => node.id === focused.rowId);
              const survives = (node: { id: string }) =>
                replacementIndex?.has(node.id) === true;
              target = (
                old.slice(at + 1).find(survives) ??
                old.slice(0, Math.max(at, 0)).reverse().find(survives)
              )?.id;
            }
            if (target !== undefined)
              nextSnapshot.focusedCell = freeze({
                rowId: target,
                columnId: focused.columnId,
              });
            else delete nextSnapshot.focusedCell;
            focusEvents.push({
              previous: focused,
              next: nextSnapshot.focusedCell,
            });
          }
          return nextSnapshot;
        },
        () => {
          for (const event of focusEvents) events.emit('focus:changed', event);
          const present = new Set(replacementIndex?.keys());
          withSelectionSync(() => selectionEngine.pruneRows(present));
          for (const rowError of validation?.getValidationErrors() ?? [])
            if (!present.has(rowError.rowId))
              validation?.removeRow(rowError.rowId);
          if (pendingSelection.length) {
            const arrived = pendingSelection.filter((id) => present.has(id));
            if (arrived.length) {
              pendingSelection = pendingSelection.filter(
                (id) => !present.has(id),
              );
              selectionEngine.selectRows(arrived);
            }
          }
        },
        recorded ? { type: 'rows', rows: recorded } : undefined,
      );
    },
    setPipeline(config) {
      active();
      const next = pipelineConfig(config);
      let filterChanged = false;
      store.change(
        (snapshot) => {
          const previous = snapshot.query.pipeline;
          filterChanged =
            previous.filter !== next.filter ||
            previous.filterText?.columnId !== next.filterText?.columnId ||
            previous.filterText?.text !== next.filterText?.text;
          if (
            !filterChanged &&
            previous.groupBy === next.groupBy &&
            previous.groupColumn === next.groupColumn &&
            previous.pageIndex === next.pageIndex &&
            previous.pageSize === next.pageSize
          )
            return snapshot;
          return {
            ...snapshot,
            query: freeze({ ...snapshot.query, pipeline: next }),
          };
        },
        () => {
          if (filterChanged) {
            events.emit('filterChanged', {
              active:
                next.filter !== undefined || next.filterText !== undefined,
            });
            const wasAll = !selectionEngine.getSelection().inclusive;
            selectionEngine.notifyQueryChange('filter');
            if (wasAll) mirrorSelection();
          }
        },
        commandLog.enabled ? { type: 'pipeline', config: next } : undefined,
      );
    },
    setColumnWidth(id, width) {
      active();
      if (!columnLookup.has(id) || !Number.isFinite(width) || width <= 0)
        throw new GridConfigError(
          'columnWidth',
          'expected an existing column and positive width',
        );
      let beforeWidth: number | undefined;
      store.change(
        (snapshot) => {
          if (
            snapshot.columns.some(
              (column) => column.id === id && column.width === width,
            )
          )
            return snapshot;
          beforeWidth = snapshot.columns.find((c) => c.id === id)?.width;
          const columns = snapshot.columns.map((column) =>
            column.id === id ? freeze({ ...column, width }) : column,
          );
          return { ...snapshot, columns: freeze(columns) };
        },
        () =>
          record('column-width', { id, previous: beforeWidth, next: width }),
        commandLog.enabled ? { type: 'column-width', id, width } : undefined,
      );
    },
    setColumnsHidden(hidden) {
      active();
      store.change((snapshot) => {
        let changed = false;
        const columns = snapshot.columns.map((column) => {
          if (!Object.hasOwn(hidden, column.id)) return column;
          const next = hidden[column.id] === true;
          if (next === (column.hidden === true)) return column;
          changed = true;
          return freeze({ ...column, hidden: next });
        });
        return changed ? { ...snapshot, columns: freeze(columns) } : snapshot;
      });
    },
    focusCell(rowId, columnId) {
      active();
      const focusedCell = freeze({ rowId, columnId });
      let previousFocus: FocusPosition | undefined;
      store.change(
        (snapshot) => {
          if (
            !identities.get(snapshot.rows)?.has(rowId) ||
            !columnLookup.has(columnId)
          )
            throw new GridConfigError(
              'focusedCell',
              'expected an existing row and column',
            );
          if (
            snapshot.focusedCell?.rowId === rowId &&
            snapshot.focusedCell.columnId === columnId
          )
            return snapshot;
          previousFocus = snapshot.focusedCell;
          return { ...snapshot, focusedCell };
        },
        () => {
          events.emit('cellFocused', focusedCell);
          events.emit('focus:changed', {
            previous: previousFocus,
            next: focusedCell,
          });
        },
        commandLog.enabled ? { type: 'focus', ...focusedCell } : undefined,
      );
    },
    getFocusedCell: () => active().focusedCell,
    setFocusedCell(position) {
      active();
      if (position === undefined) {
        let previous: FocusPosition | undefined;
        store.change(
          (snapshot) => {
            if (!snapshot.focusedCell) return snapshot;
            previous = snapshot.focusedCell;
            const next = { ...snapshot };
            delete next.focusedCell;
            return next;
          },
          () => events.emit('focus:changed', { previous, next: undefined }),
        );
        return;
      }
      api.focusCell(position.rowId, position.columnId);
    },
    focusGrid() {
      const current = active().focusedCell;
      if (current) return current;
      const first = getRowModel().visible[0];
      const node = [...(identities.get(active().rows)?.values() ?? [])].find(
        (item) => item.data === first,
      );
      const column = active().columns[0];
      if (!node || !column) return undefined;
      api.focusCell(node.id, column.id);
      return api.getFocusedCell();
    },
    on(name, listener, config = {}) {
      active();
      return events.register(name, listener, config, false);
    },
    once(name, listener, config = {}) {
      active();
      return events.register(name, listener, config, true);
    },
    off(name, listener) {
      active();
      events.off(name, listener);
    },
    getColumns: () => active().columns,
    getCellValue,
    clearValueCache: (rowIds) => {
      active();
      valueCache.clear(
        rowIds?.flatMap(
          (id) => identities.get(active().rows)?.get(id)?.data ?? [],
        ),
      );
    },
    getState: active,
    setSort(sort) {
      active();
      if (sort.length > maxSortKeys)
        throw new GridConfigError(
          'sort',
          `expected at most ${maxSortKeys} sort keys, got ${sort.length}`,
        );
      const next = freeze(
        sort.map(({ columnId, direction, nulls }) => {
          if (
            !columnLookup.has(columnId) ||
            (direction !== 'asc' && direction !== 'desc') ||
            (nulls !== undefined && nulls !== 'first' && nulls !== 'last')
          ) {
            throw new GridConfigError(
              'sort',
              `invalid sort column or direction for "${columnId}"`,
            );
          }
          return freeze({ columnId, direction, ...(nulls && { nulls }) });
        }),
      );
      let beforeSort: readonly GridSort[] = [];
      store.change(
        (snapshot) => {
          const previous = snapshot.query.sort;
          beforeSort = previous;
          if (
            next.length === previous.length &&
            next.every(
              (item, i) =>
                item.columnId === previous[i]?.columnId &&
                item.direction === previous[i]?.direction &&
                item.nulls === previous[i]?.nulls,
            )
          )
            return snapshot;
          return {
            ...snapshot,
            query: freeze({ ...snapshot.query, sort: next }),
          };
        },
        () => {
          events.emit('sortChanged', { sort: next });
          record('sort', { previous: beforeSort, next });
          selectionEngine.notifyQueryChange('sort');
        },
        commandLog.enabled ? { type: 'sort', sort: next } : undefined,
      );
    },
    getSortModel: () => active().query.sort,
    isSortable(columnId) {
      active();
      const column = columnLookup.get(columnId);
      if (!column)
        throw new GridConfigError('sort', `unknown column "${columnId}"`);
      return column.sortable ?? options.defaultColDef?.sortable ?? false;
    },
    getNextSort(columnId) {
      api.isSortable(columnId);
      return nextStep(columnId).step;
    },
    toggleSort(columnId) {
      if (!api.isSortable(columnId)) return false;
      const { step, position } = nextStep(columnId);
      cyclePosition.set(columnId, position);
      api.setSort(step === null ? [] : [{ columnId, direction: step }]);
      return true;
    },
    getAriaSort(columnId) {
      active();
      if (!columnLookup.has(columnId))
        throw new GridConfigError('sort', `unknown column "${columnId}"`);
      const key = active().query.sort.find((k) => k.columnId === columnId);
      return key
        ? key.direction === 'asc'
          ? 'ascending'
          : 'descending'
        : 'none';
    },
    setSelection: (rowIds) => applySelection(rowIds, false),
    batch(work) {
      active();
      if (Object.prototype.toString.call(work) === '[object AsyncFunction]')
        throw new GridConfigError('batch', 'expected a synchronous callback');
      let output!: ReturnType<typeof work>;
      const run = () =>
        selectionEngine.batch(() => {
          output = store.batch(() => {
            const result = work();
            if (
              typeof (result as { then?: unknown } | null)?.then === 'function'
            ) {
              void Promise.resolve(result).catch(() => undefined);
              throw new GridConfigError(
                'batch',
                'expected a synchronous callback',
              );
            }
            return result;
          });
        });
      if (history) history.batch(run);
      else run();
      return output;
    },
    flush() {
      active();
      store.flush();
    },
    getCommandLog() {
      active();
      return commandLog.read();
    },
    clearCommandLog() {
      active();
      commandLog.clear();
    },
    setCommandLogLimit(maxBatches) {
      active();
      validateLogLimit(maxBatches);
      commandLog.setLimit(maxBatches);
    },
    replay(batches) {
      active();
      if (store.batching())
        throw new GridConfigError(
          'commandLog',
          'cannot replay within an existing batch',
        );
      const ordered = [...batches].sort((a, b) => a.sequence - b.sequence);
      let lastSequence = 0;
      for (const batch of ordered) {
        if (batch.schemaVersion !== 1)
          throw new GridConfigError(
            'commandLog',
            'unsupported log schema version',
          );
        if (
          !Number.isSafeInteger(batch.sequence) ||
          batch.sequence <= lastSequence
        )
          throw new GridConfigError(
            'commandLog',
            'invalid or repeated batch sequence',
          );
        lastSequence = batch.sequence;
      }
      store.flush();
      commandLog.replay(() => {
        for (const batch of ordered) {
          store.batch(() => {
            for (const command of batch.commands) {
              switch (command.type) {
                case 'sort':
                  api.setSort(command.sort);
                  break;
                case 'selection':
                  api.setSelection(command.rowIds);
                  break;
                case 'column-width':
                  api.setColumnWidth(command.id, command.width);
                  break;
                case 'focus':
                  api.focusCell(command.rowId, command.columnId);
                  break;
                case 'scroll':
                  dispatch(command);
                  break;
                case 'pipeline':
                  api.setPipeline(command.config);
                  break;
                case 'rows':
                  api.setRows(command.rows as readonly TRow[]);
                  break;
                default:
                  throw new GridConfigError(
                    'commandLog',
                    'unknown command type',
                  );
              }
            }
          });
          store.flush();
        }
      });
    },
    setDataSource(source) {
      active();
      dataAbort?.abort();
      dataAbort = undefined;
      dataSource = source;
      history?.clear();
      dataState = {
        loading: false,
        error: undefined,
        hasMore: false,
        totalCount: undefined,
      };
      if (!source) return;
      store.batch(() => {
        api.setSelection([]);
        store.change((snapshot) => {
          if (!snapshot.focusedCell) return snapshot;
          const next = { ...snapshot };
          delete next.focusedCell;
          return next;
        });
        dispatch({ type: 'scroll', top: 0, left: 0 });
      });
      fetchData(false);
    },
    refreshData() {
      active();
      if (!dataSource)
        throw new GridConfigError('dataSource', 'no data source is set');
      fetchData(false);
    },
    loadMoreData() {
      active();
      if (!dataSource)
        throw new GridConfigError('dataSource', 'no data source is set');
      if (!dataState.hasMore || dataState.loading) return;
      fetchData(true);
    },
    applyTransaction(transaction) {
      active();
      if (!(dataSource instanceof ClientDataSource))
        throw new GridConfigError(
          'dataSource',
          'transactions require a client data source',
        );
      if (!getRowId && (transaction.update || transaction.remove))
        throw new GridConfigError(
          'getRowId',
          'update and remove transactions require getRowId',
        );
      const client = dataSource as ClientDataSource<TRow>;
      const next = client.withTransaction(
        transaction,
        getRowId ?? ((_row, position) => position),
      );
      api.setRows(next);
      client.replaceRows(next);
    },
    getDataState: () => {
      active();
      return { ...dataState };
    },
    async registerPlugin(plugin) {
      active();
      await plugins.add(guardPlugin(plugin));
    },
    async unregisterPlugin(id) {
      active();
      await plugins.remove(id);
    },
    getPlugins() {
      active();
      return plugins.list();
    },
    requestWindow(startIndex, endIndex) {
      active();
      const source = needRemote();
      if (
        !Number.isSafeInteger(startIndex) ||
        startIndex < 0 ||
        !Number.isSafeInteger(endIndex) ||
        endIndex <= startIndex
      )
        throw new GridConfigError(
          'remoteWindow',
          'expected integer startIndex >= 0 and endIndex > startIndex',
        );
      source.request(startIndex, endIndex);
    },
    getRemoteRow(index) {
      active();
      return needRemote().getRow(index);
    },
    getRemoteRowCount() {
      active();
      return needRemote().total();
    },
    isRemoteLoading() {
      active();
      return needRemote().loading();
    },
    getTotalCount() {
      active();
      return needRemote().total();
    },
    getCountKind() {
      active();
      return needRemote().kind();
    },
    getVirtualHeight(rowHeight, maxHeight = 16_000_000) {
      active();
      return virtualHeight(
        needRemote().total() ?? 0,
        rowHeight,
        maxHeight,
        options.maxVirtualHeightStrategy,
      );
    },
    resetRemote() {
      active();
      needRemote().reset();
    },
    cancelPendingRequests() {
      active();
      needRemote().cancelAll('manual');
    },
    getScrollableRowCount() {
      active();
      const source = needRemote();
      const known = source.total();
      if (known !== undefined && source.kind() !== 'estimate') return known;
      return (
        Math.max(source.loadedEnd(), known ?? 0) +
        (options.infiniteGrowthRows ?? options.blockSize ?? 100)
      );
    },
    getCacheState() {
      active();
      return needRemote().cacheState();
    },
    getErrorBands() {
      active();
      const source = needRemote();
      const known = source.total();
      return source
        .failedBlockList()
        .map((info) => buildErrorBand(info, known, options.errorRowRenderer));
    },
    retryFailedBlocks() {
      active();
      return needRemote().retryFailed();
    },
    retryBlock(blockIndex) {
      active();
      return needRemote().retryFailed(blockIndex) > 0;
    },
    getRowNodeById(id) {
      active();
      return needRemote().nodeById(String(id));
    },
    setRemoteFocus(index, columnId) {
      active();
      const source = needRemote();
      if (!Number.isSafeInteger(index) || index < 0)
        throw new GridConfigError(
          'remoteFocus',
          'expected a non-negative integer index',
        );
      if (!columnLookup.has(columnId))
        throw new GridConfigError('remoteFocus', 'expected an existing column');
      remoteFocus = { index, columnId, id: source.idAt(index) };
    },
    resolveRemoteFocus() {
      active();
      const source = needRemote();
      const focus = remoteFocus;
      if (!focus) return undefined;
      if (focus.id !== undefined) {
        const node = source.nodeById(focus.id);
        if (node)
          return {
            index: node.index,
            columnId: focus.columnId,
            id: focus.id,
            by: 'id',
          };
      }
      return {
        index: focus.index,
        columnId: focus.columnId,
        id: focus.id,
        by: 'index',
      };
    },
    refreshRemote(refresh = {}) {
      active();
      needRemote();
      const mode = refresh.mode ?? 'visible';
      if (!refreshModes.includes(mode))
        throw new GridConfigError(
          'refreshRemote.mode',
          'expected "visible", "all" or "purge"',
        );
      const display = displayFor(refresh.display);
      const previous = queuedRefresh;
      const strongest =
        previous &&
        refreshModes.indexOf(previous.mode) > refreshModes.indexOf(mode)
          ? previous.mode
          : mode;
      queuedRefresh = {
        mode: strongest,
        display,
        calls: (previous?.calls ?? 0) + 1,
      };
      if (!previous) queueMicrotask(flushRefresh);
    },
    invalidateRange(startIndex, endIndex, invalidate = {}) {
      active();
      const source = needRemote();
      if (
        !Number.isSafeInteger(startIndex) ||
        startIndex < 0 ||
        !Number.isSafeInteger(endIndex) ||
        endIndex <= startIndex
      )
        throw new GridConfigError(
          'invalidateRange',
          'expected integer startIndex >= 0 and endIndex > startIndex',
        );
      source.invalidate(startIndex, endIndex, displayFor(invalidate.display));
    },
    invalidateGroup(groupPath, invalidate = {}) {
      active();
      const source = needRemote();
      if (
        !isArray(groupPath) ||
        !groupPath.length ||
        (groupPath as readonly unknown[]).some(
          (part) => typeof part !== 'string',
        )
      )
        throw new GridConfigError(
          'groupPath',
          'expected a non-empty array of strings',
        );
      const display = displayFor(invalidate.display);
      const found = (() => {
        try {
          return options.remoteSource?.groupRange?.(groupPath);
        } catch {
          return undefined;
        }
      })();
      const range =
        found &&
        Number.isSafeInteger(found.startIndex) &&
        found.startIndex >= 0 &&
        Number.isSafeInteger(found.endIndex) &&
        found.endIndex > found.startIndex
          ? found
          : undefined;
      source.invalidate(
        range?.startIndex ?? 0,
        range?.endIndex ?? Infinity,
        display,
      );
    },
    isRemoteRefreshing() {
      active();
      needRemote();
      return queuedRefresh !== undefined || refreshing !== undefined;
    },
    getQuery() {
      const { query } = active();
      return descriptorFromState(query.sort, query.pipeline);
    },
    setQuery(query) {
      active();
      applyQuery(query);
    },
    patchQuery(patch) {
      active();
      applyQuery(mergeQuery(api.getQuery(), patch, queryFail));
    },
    getRemoteRowNode(index) {
      active();
      const source = needRemote();
      const data = source.getRow(index);
      const loadState = source.loadState(index);
      return data === undefined
        ? { index, loadState }
        : { index, loadState, data };
    },
    getPlaceholder(index) {
      active();
      const state = needRemote().loadState(index);
      if (state === 'loaded') return undefined;
      return buildPlaceholder(
        index,
        state,
        options.placeholderStyle ?? 'skeleton',
        options.placeholderRenderer,
      );
    },
    getQueryAst() {
      return deepFreeze(astFromDescriptor(api.getQuery(), nullsFor));
    },
    setQueryAst(ast) {
      active();
      applyQuery(descriptorFromAst(ast, queryFail));
    },
    select: (selector) => selector(active()),
    subscribe: (selector, listener, config = {}) =>
      store.subscribe(selector, listener, config, active()),
    async attachRenderer(renderer) {
      active();
      const entry = renderers.add(renderer);
      const phase = lifecycle.phase();
      try {
        if (phase === 'created' || phase === 'detached') {
          managesLifecycle = true;
          await lifecycle.attach({
            render: entry.first,
            measure: entry.measure,
            detach: () => {
              managesLifecycle = false;
              renderers.clear();
            },
          });
        } else {
          await entry.first();
          await entry.measure();
        }
      } catch (error) {
        entry.release();
        throw error;
      }
    },
    detachRenderer(renderer) {
      active();
      if (renderers.remove(renderer) && !renderers.size && managesLifecycle)
        lifecycle.detach();
    },
    getLifecyclePhase: lifecycle.phase,
    attach: lifecycle.attach,
    detach: lifecycle.detach,
    whenReady: lifecycle.whenReady,
    isDisposed: () => lifecycle.phase() === 'disposed',
    onDispose: lifecycle.onDispose,
    dispose() {
      lifecycle.dispose(() => {
        dataAbort?.abort();
        dataSource = undefined;
        remote?.reset('destroyed');
        store.clear();
        capabilities.clear();
        commandLog.clear();
        columnLookup.clear();
        valueCache.clear();
        remote?.reset();
        pipeline.clear();
        events.clear();
        renderers.clear();
      });
    },
  };
  lifecycle.onDispose(() => groupReader.clear());
  if (options.accessibleName !== undefined) {
    const releaseName = instance.environment.registerAccessibleName(
      instance.id,
      options.accessibleName,
      development ? warn : () => undefined,
    );
    lifecycle.onDispose(releaseName);
  }
  if (history) {
    capabilities.provide({
      capability: 'history',
      undo: () => void history.undo(),
    });
    history.on((change) => events.emit('history:changed', change));
    history.register<{ previous: readonly string[]; next: readonly string[] }>(
      'selection',
      {
        undo: (p) => replayResult(() => api.setSelection(p.previous)),
        redo: (p) => replayResult(() => api.setSelection(p.next)),
      },
    );
    history.register<{
      previous: readonly GridSort[];
      next: readonly GridSort[];
    }>('sort', {
      category: 'query',
      undo: (p) => replayResult(() => api.setSort(p.previous)),
      redo: (p) => replayResult(() => api.setSort(p.next)),
    });
    history.register<{ id: string; previous?: number; next: number }>(
      'column-width',
      {
        undo: (p) =>
          p.previous === undefined
            ? false
            : replayResult(() =>
                api.setColumnWidth(p.id, p.previous as number),
              ),
        redo: (p) => replayResult(() => api.setColumnWidth(p.id, p.next)),
      },
    );
  }
  if (validation) {
    capabilities.provide({ capability: 'validation' });
    validation.on((errors) => events.emit('validation:changed', { errors }));
  }
  lifecycle.onDispose(() => plugins.disposeAll());
  if (options.stateAtoms) {
    const atoms = options.stateAtoms;
    let syncing = false;
    const applySlice = (slice: GridSliceName, value: unknown) => {
      const snapshot = active();
      if (slice === 'sort') api.setSort(value as readonly GridSort[]);
      else if (slice === 'selection')
        api.setSelection(value as readonly string[]);
      else {
        const { filterText: _previous, ...rest } = snapshot.query.pipeline;
        void _previous;
        api.setPipeline({
          ...rest,
          ...(value !== undefined && { filterText: value as FilterSlice }),
        });
      }
    };
    for (const slice of ['sort', 'filter', 'selection'] as const) {
      const atom = atoms[slice] as StateAtom<unknown> | undefined;
      if (!atom) continue;
      const initial = atom.get();
      if (!jsonEquals(initial, selectSlice(active(), slice)))
        applySlice(slice, initial);
      const stop = atom.subscribe((value) => {
        if (syncing || lifecycle.phase() === 'disposed') return;
        syncing = true;
        try {
          applySlice(slice, value);
        } catch (error) {
          report(error);
        } finally {
          syncing = false;
        }
      });
      lifecycle.onDispose(stop);
      const stopGrid = store.subscribe(
        (snapshot) => selectSlice(snapshot, slice),
        (value) => {
          if (syncing) return;
          syncing = true;
          try {
            if (!atom.set(value)) applySlice(slice, atom.get());
          } catch (error) {
            report(error);
          } finally {
            syncing = false;
          }
        },
        { equalityFn: jsonEquals },
        active(),
      );
      lifecycle.onDispose(stopGrid);
    }
  }
  const inputRouter = createInputRouter(api, instance.environment, {
    inputTarget: options.inputTarget,
    ...(options.onInputTargetChange && {
      onInputTargetChange: options.onInputTargetChange,
    }),
    ...(options.getRowId && { getRowId: options.getRowId }),
  });
  lifecycle.onDispose(() => inputRouter.dispose());
  const rowIdOf = (row: object) => String(active().rows.indexOf(row as TRow));
  if (diagnostics.isEnabled()) diagnostics.snapshotRows(rows, rowIdOf);
  store.subscribe(
    (snapshot) => snapshot.version,
    () => {
      if (!diagnostics.isEnabled()) return;
      const snapshot = active();
      diagnostics.checkVersion(snapshot.version);
      diagnostics.verifyRows(snapshot.rows, rowIdOf);
      diagnostics.checkRowIds(
        snapshot.rows.map((row, i) => String(getRowId ? getRowId(row, i) : i)),
      );
    },
    {},
    active(),
  );
  if (options.plugins !== undefined) {
    if (!isArray(options.plugins))
      throw new GridConfigError('plugins', 'expected an array');
    plugins.addAll(options.plugins.map(guardPlugin));
  }
  if (options.initialState !== undefined) api.importState(options.initialState);
  store.subscribe(
    (snapshot) => snapshot.version,
    () => renderers.update(),
    {},
    active(),
  );
  store.subscribe(
    (snapshot) => snapshot.query.groupBy ?? emptyGroupBy,
    (groupBy, previous) =>
      events.emit('groupingChanged', { groupBy, previous }),
    {},
    active(),
  );
  store.subscribe<string>(
    (snapshot) =>
      JSON.stringify(
        astFromDescriptor(
          descriptorFromState(snapshot.query.sort, snapshot.query.pipeline),
          nullsFor,
        ),
      ),
    () => events.emit('queryChange', { ast: api.getQueryAst() }),
    {},
    active(),
  );
  store.subscribe<string>(
    (snapshot) =>
      JSON.stringify(
        astFromDescriptor(
          descriptorFromState(snapshot.query.sort, {}),
          nullsFor,
        ).sort,
      ),
    () => events.emit('sortChange', { sort: api.getQueryAst().sort }),
    {},
    active(),
  );
  if (remote) {
    const source = remote;
    store.subscribe<string>(
      (snapshot) =>
        JSON.stringify([
          snapshot.query.sort,
          snapshot.query.pipeline.filterText ?? null,
        ]),
      () => source.cancelAll('modelChanged'),
      {},
      active(),
    );
  }
  return api;
}

function selectSlice<TRow extends object>(
  snapshot: GridState<TRow>,
  slice: GridSliceName,
): unknown {
  if (slice === 'sort') return snapshot.query.sort;
  if (slice === 'selection') return snapshot.selection.rowIds;
  return snapshot.query.pipeline.filterText;
}

function cloneLogRows<TRow extends object>(
  rows: readonly TRow[],
): readonly TRow[] {
  try {
    const json = JSON.stringify(
      rows,
      function (this: Record<string, unknown>, key, item: unknown) {
        const original = this[key];
        if (
          typeof original === 'object' &&
          original !== null &&
          !Array.isArray(original) &&
          Object.getPrototypeOf(original) !== Object.prototype
        )
          throw new Error('non-plain object');
        if (
          item === null ||
          typeof item === 'string' ||
          typeof item === 'boolean' ||
          (typeof item === 'number' && Number.isFinite(item))
        )
          return item;
        if (
          typeof item === 'object' &&
          (Array.isArray(item) ||
            Object.getPrototypeOf(item) === Object.prototype)
        )
          return item;
        throw new Error('non-JSON value');
      },
    );
    return JSON.parse(json) as readonly TRow[];
  } catch {
    throw new GridConfigError('rows', 'command logging requires JSON row data');
  }
}
