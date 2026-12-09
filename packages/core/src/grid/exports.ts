// Legacy grid exports (moved from src/index.ts). New features add grid/<feature>.exports.ts instead.
export {
  createTextColumn,
  type TextCellDisplay,
  type TextColumn,
  type TextColumnOptions,
  type TextOverflow,
} from './text-column.js';
export {
  createDateColumn,
  type DateCellDisplay,
  type DateColumn,
  type DateColumnOptions,
  type DateColumnType,
  type DateInputFormat,
  type DateStyle,
} from './date-column.js';
export {
  createNumberColumn,
  type NegativeStyle,
  type NumberAlign,
  type NumberCellDisplay,
  type NumberColumn,
  type NumberColumnOptions,
} from './number-column.js';
export {
  createColumnFilters,
  type FilterInputError,
  type FilterModel,
  type FilterOperator,
  textFilterOperators,
  type TextFilterModel,
  type TextFilterOperator,
  type TextFilterParams,
  type ColumnFilterDef,
  type ColumnFilterOptions,
  type ColumnFilters,
  type FilterChanged,
  type FilterRowCell,
} from './column-filters.js';
export {
  createNumberParser,
  matchNumber,
  numberFilterOperators,
  type InRangeInclusive,
  type NumberFilterModel,
  type NumberFilterOperator,
  type NumberFilterParams,
} from './number-filter.js';
export {
  createOverlay,
  type GridOverlay,
  type LoadingOverlayMode,
  type OverlayChanged,
  type OverlayOptions,
  type OverlayType,
} from './overlay.js';
export {
  autoScrollDelta,
  autoScrollThreshold,
  createRangeSelection,
  normalizeRange,
  type CellPosition,
  type CellRange,
  type RangeChange,
  type RangeSelection,
  type RangeSelectionConfig,
  type RangeSelectionMode,
  type RangeSelectionOptions,
} from './range-selection.js';
export {
  createGrid,
  GridConfigError,
  GridDisposedError,
  type AriaSortValue,
  type ColumnDef,
  type GridApi,
  type SortCycleStep,
  type GridOptions,
} from './create-grid.js';
export type {
  CsvDialect,
  CsvExport,
  GridExportOptions,
  GridExportScope,
  GridExportValueContext,
  GridExportValueMode,
} from './csv-export.js';
export type {
  GridFormulaEscapeStrategy,
  GridFormulaGuardMode,
  GridGuardedCell,
  GridFormulaOptions,
} from './spreadsheet-formulas.js';
export type { JsonDialect, JsonExportOptions } from './json-export.js';
export type {
  XlsxCellType,
  XlsxExport,
  XlsxExportOptions,
  XlsxWarning,
} from './xlsx-export.js';
export {
  configSchemaVersion,
  createGridFromConfig,
  gridConfigFunctionKeys,
  validateConfig,
  type ConfigIssue,
  type ConfigIssueCode,
  type ConfigValidation,
  type GridConfig,
  type GridConfigColumn,
} from './config.js';
export {
  defineWarGrid,
  type DefineWarGridOptions,
  type WarGridDensity,
  type WarCellClickDetail,
  type WarGridSelectionMode,
  type WarSelectionChangeDetail,
} from './element.js';
export {
  getActiveGridCount,
  GridContainerInUseError,
  GridDestroyedError,
  mountGrid,
  type MountedGrid,
} from './mount.js';
export type {
  FocusPosition,
  GridSort,
  GridState,
  SubscribeOptions,
  Unsubscribe,
} from './state.js';
export {
  rowModelStages,
  type GridPipeline,
  type GridPipelineDescriptor,
  type GridRowModel,
  type RowModelStage,
} from './pipeline.js';
export {
  DuplicateRowIdError,
  InvalidRowIdError,
  type DuplicateRowIdInfo,
  type RowNode,
} from './identity.js';
export {
  gridSlotNames,
  mountGridDom,
  scopedGridCss,
  type GridDom,
  type GridDomOptions,
  type GridSlotName,
} from './dom-root.js';
export {
  ariaRowCount,
  computeWindow,
  rowIndexAtScroll,
  virtualHeight,
  type CountKind,
  type RemoteSource,
  type TotalCountChanged,
  type RemoteWindowFailed,
  type RemoteWindowLoaded,
  type EndOfDataReached,
  type WindowRequest,
  type WindowResult,
  type BlockEvicted,
  type BlockInfo,
  type CacheBlockInfo,
  type CacheState,
  type EvictionPolicy,
  type RemoteFocusRestore,
  type RefreshMode,
  type RefreshDisplay,
  type RefreshOptions,
  type InvalidateOptions,
  type RemoteRefreshed,
  type CancelReason,
  type RequestCancelled,
} from './remote.js';
export type { GridEventMap, GridListener, ListenerOptions } from './events.js';
export {
  GridLifecycleError,
  type GridAttachment,
  type GridLifecyclePhase,
} from './lifecycle.js';
export {
  CapabilityMissingError,
  type CapabilityProvider,
  type GridCapability,
} from './capabilities.js';
export {
  renderGridCellText,
  type Intent,
  type RenderCellValue,
  type RenderFrame,
  type RendererAdapter,
} from './renderer.js';
export {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  type GridCellRenderMode,
  type GridHtmlRendererOptions,
  type GridHtmlSanitizer,
  type GridSanitizationResult,
  type GridSanitizerConfig,
} from './trusted-cell-html.js';
export { attachGridTooltip, renderGridOverlayText } from './text-surfaces.js';
export {
  createGridCellTemplate,
  type GridCellTemplate,
  type GridFieldBinding,
  type GridTemplateValue,
} from './cell-template.js';
export {
  inspectGridUrl,
  renderGridLink,
  type GridLinkColumnOptions,
  type GridUrlBlockReason,
  type GridUrlDecision,
  type GridUrlPolicy,
} from './link-column.js';
export type {
  GridExternalLinkActivation,
  GridExternalLinkPolicy,
} from './external-links.js';
export type {
  GridTrustedTypesOptions,
  GridTrustedTypesPolicy,
} from './trusted-types.js';
export type { BatchInfo, GridBatching } from './state.js';
export type {
  PlaceholderContext,
  PlaceholderRenderer,
  PlaceholderStyle,
  RemoteRowNode,
  RowLoadState,
  RowPlaceholder,
} from './placeholder.js';
export {
  AsyncDataSource,
  ClientDataSource,
  type DataRequest,
  type DataResponse,
  type DataSource,
  type DataTransaction,
  type GridDataState,
} from './data-source.js';
export {
  definePlugin,
  PluginConflictError,
  PluginCycleError,
  PluginDependencyError,
  PluginError,
  type GridPlugin,
  type PluginContext,
  type PluginInfo,
  type PluginKeybinding,
  type PluginManifest,
} from './plugin.js';
export { QueryEngine, type QueryDescriptor, type QueryPatch } from './query.js';
export {
  astVersion,
  type NullsOrder,
  type SortNode,
  type WarQueryAst,
} from './query-ast.js';
export {
  assertQueryAst,
  createQuerySchema,
  QueryValidationError,
  validateQueryAst,
  type QueryIssue,
  type QueryIssueCode,
  type QuerySchema,
  type QuerySchemaDefinition,
  type QuerySchemaField,
  type QueryValidation,
} from './query-schema.js';
export {
  computeRenderedRowRange,
  createRowVirtualizer,
  type RowRange,
  type RowRangeInput,
  type RowVirtualizer,
  type RowVirtualizerOptions,
} from './row-virtualization.js';
export {
  buildOffsets,
  computeRenderedColRange,
  createColVirtualizer,
  MIN_COLUMN_WIDTH,
  type ColRange,
  type ColRangeInput,
  type ColVirtualizer,
  type ColVirtualizerOptions,
} from './column-virtualization.js';
export {
  clampOverscan,
  resolveOverscan,
  type OverscanMode,
  type ResolvedOverscan,
} from './overscan.js';
export {
  columnAutoScrollDelta,
  createColumnModel,
  type ColumnChangeSource,
  type ColumnModel,
  type ColumnMovedEvent,
  type ColumnMoveSession,
  type ColumnModelColumn,
  type ColumnModelDefaults,
  type ColumnModelOptions,
  type ColumnPinnedEvent,
  type ColumnPinSide,
  type ColumnRegions,
  type ColumnVisibilityChangedEvent,
  type ColumnResizeEvent,
  type ColumnResizeSession,
  type ColumnResizeStartEvent,
} from './column-model.js';
export { resolveFieldPath } from './field-path.js';
export {
  createFormulaModule,
  evaluateExpression,
  type FormulaColumnDef,
  type FormulaCommitted,
  type FormulaModule,
  type FormulaModuleOptions,
  type FormulaOptions,
} from './formulas.js';
export {
  createRowTransactions,
  type MissingRow,
  type RejectedRow,
  type RowDataTransaction,
  type RowNodeTransaction,
  type RowTransactions,
  type RowTransactionsOptions,
} from './row-transactions.js';
export {
  createImmutableData,
  type ImmutableData,
  type ImmutableDataOptions,
  type RowDataUpdated,
} from './immutable-data.js';
export {
  createOperatorPolicy,
  type OperatorIssue,
  type OperatorIssueCode,
  type OperatorPolicy,
  type OperatorPolicyOptions,
  type OperatorValidation,
} from './operator-allowlist.js';
export {
  createRowDataLoader,
  type RowDataLoadCancelled,
  type RowDataLoadError,
  type RowDataLoadStart,
  type RowDataLoaded,
  type RowDataLoader,
  type RowDataLoaderOptions,
  type RowDataLoadState,
  type RowDataResult,
} from './async-row-data.js';
export {
  createRowSelection,
  isInteractiveTarget,
  resolveRowKey,
  type RowSelection,
  type RowSelectionMode,
  type RowSelectionOptions,
} from './single-selection.js';
export {
  createMultiRowSelection,
  type ClickModifiers,
  type MultiRowSelection,
  type MultiRowSelectionOptions,
  type MultiSelectionMode,
  type MultiSelectTrigger,
  type SelectionPlatform,
} from './multi-selection.js';
export {
  createCursorPager,
  CursorError,
  defaultMaxPageSize,
  validatePageNode,
  type CursorPageNode,
  type CursorPageResult,
  type CursorPageState,
  type CursorPager,
  type CursorPagerOptions,
  type CursorRequest,
  type OffsetPageNode,
  type PageNode,
  type PageNodeOptions,
} from './page-node.js';
export type {
  CommandLogOptions,
  GridCommand,
  GridCommandBatch,
} from './command-log.js';
export {
  createLocalGrid,
  formatCellText,
  normalizeRowData,
  type LocalColumnDef,
  type LocalGrid,
  type LocalGridOptions,
  type LocalRowData,
} from './local-data.js';
export {
  coerceFilterValue,
  evaluateFilterLeaf,
  filterOperators,
  operatorArity,
  validateFilterLeaf,
  type FilterFieldSpec,
  type FilterFieldType,
  type FilterIssue,
  type FilterLeaf,
  type FilterOp,
  type FilterScalar,
  type FilterValidation,
} from './filter-nodes.js';
export {
  and,
  defaultMaxFilterDepth,
  evaluateFilterNode,
  normalizeFilter,
  not,
  or,
  validateFilterNode,
  type FilterAndOr,
  type FilterGroup,
  type FilterGroupOptions,
  type FilterNode,
  type FilterNot,
  type FilterTreeValidation,
} from './filter-groups.js';
export {
  parseFieldPath,
  resolveColumnDefs,
  type FieldPath,
  type ResolveColumnsOptions,
  type ResolvedColumnHeader,
  type TypedColumnDef,
  type ValueGetterParams,
} from './column-defs.js';
export type {
  GridGroupPath,
  GridGroupExpansion,
  GridGroupingOptions,
  GridRowGroup,
} from './grouping.js';
export {
  importCsv as importData,
  parseCsv,
  type CsvDelimiter,
  type CsvImportColumn,
  type CsvImportOptions,
  type CsvParseOptions,
  type ParsedCsv,
} from './csv-import.js';
export {
  importReportCsv,
  validateImport,
  type ImportIssue,
  type ImportReport,
  type ImportRow,
  type ImportValidationOptions,
  type ImportValue,
  type InvalidImportPolicy,
  type ValidatedImportColumn,
} from './import-validation.js';
export { openImportDialog } from './import-dialog.js';
export {
  createGridCspStyles,
  gridColumnWidthRule,
  type GridCspStyleOptions,
  type GridCspStyles,
  type GridStyleInjection,
} from './csp-styles.js';
export {
  createValueGetters,
  valueGetterErrorText,
  type CellState,
  type CellValueGetterParams,
  type ValueGetterColumnDef,
  type ValueGetterNode,
  type ValueGetterOptions,
  type ValueGetters,
} from './value-getters.js';
export type { GridAggregator } from './aggregation.js';
export {
  createClipboardCopy,
  quoteTsv,
  serializeRawValue,
  type BeforeCopyResult,
  type ClipboardCellContext,
  type ClipboardConfig,
  type ClipboardCopied,
  type ClipboardCopy,
  type ClipboardCopyOptions,
  type ClipboardCopyResult,
  type ClipboardPayload,
  type ClipboardSelectionSource,
} from './clipboard-copy.js';
export {
  createKeyboardRangeSelection,
  rangeKeyActions,
  type KeyboardRangeOptions,
  type KeyboardRangeSelection,
  type RangeKeyAction,
  type RangeKeyEvent,
  type RangeKeymap,
  type RangeShortcut,
} from './keyboard-range.js';
export {
  coerceValue,
  datetimeTz,
  decimal,
  parseLocaleDecimal,
  TYPE_MISMATCH,
  validateTypedValue,
  type CoerceOptions,
  type CoerceResult,
  type ValueFieldType,
  type ValueTypeSpec,
} from './value-types.js';
export {
  checkQueryLimits,
  defaultQueryLimits,
  type LimitCheck,
  type LimitCheckOptions,
  type LimitIssue,
  type QueryLimits,
} from './query-limits.js';
export {
  validateQuery,
  validationIssueCodes,
  type ValidateQueryOptions,
  type ValidationIssue,
  type ValidationIssueCode,
  type ValidationMode,
  type ValidationResult,
} from './query-validation.js';
export {
  createCellRenderers,
  type CellHandle,
  type CellRenderer,
  type CellRendererColumn,
  type CellRendererInstance,
  type CellRendererProps,
  type CellRenderers,
  type CellRenderersOptions,
} from './cell-renderer.js';
export {
  createFormattedColumns,
  type FormattedCell,
  type FormattedColumnDef,
  type FormattedColumns,
  type FormattedColumnsOptions,
  type FormatterParams,
} from './formatters.js';
export { escapeHtml } from './safe-render.js';
export {
  applyGridTheme,
  getComputedTokens,
  gridFallbackCss,
  gridThemeCss,
  gridTokens,
  type GridTheme,
  type GridThemeOptions,
} from './theme-tokens.js';
export {
  createFillHandle,
  type FillAxis,
  type FillChange,
  type FillEnd,
  type FillHandle,
  type FillHandleOptions,
  type FillSkipped,
  type FillSeries,
  type FillStart,
} from './fill-handle.js';
export {
  detectSeries,
  seriesTypes,
  type Series,
  type SeriesDetectionOptions,
  type SeriesType,
} from './series-detection.js';
export {
  columnLettersToIndex,
  createReferenceResolver,
  defaultMaxColumns,
  indexToColumnLetters,
  type ReferenceMode,
  type ReferenceOptions,
  type ReferenceResolution,
  type ReferenceResolver,
  type ResolvedRange,
  type RowAddressing,
} from './cell-references.js';
export {
  createFormulaEngine,
  formulaAstChildren,
  formulaFunctionNames,
  type FormulaAst,
  type FormulaBinaryOp,
  type FormulaEngine,
  type FormulaEngineOptions,
  type FormulaErrorCode,
  type FormulaParseResult,
  type FormulaSyntaxError,
  type FormulaToken,
  type FormulaTokenResult,
  type FormulaValidation,
} from './formula-parser.js';
export {
  createCellValidation,
  type CellAria,
  type CellValidation,
  type CellValidationChange,
  type CellValidationOptions,
  type CommitResult,
  type ValidatedColumn,
  type ValidationError,
  type ValidatorContext,
  type ValidatorFn,
} from './cell-validation.js';
export {
  compileRule,
  defaultValidationMessages,
  resolveRuleMessage,
  validationRuleKeys,
  WarValidators,
  type RuleMessageSources,
  type ValidationRule,
} from './validation-rules.js';
export {
  createRowValidation,
  type RowAria,
  type RowValidation,
  type RowValidationChange,
  type RowValidationError,
  type RowValidationOptions,
  type RowValidatorContext,
  type RowValidatorFn,
} from './row-validation.js';
export {
  createFocusModel,
  type FocusedCellChange,
  type FocusModel,
  type FocusModelKind,
  type FocusModelOptions,
  type InitialFocusTarget,
} from './focus-model.js';
export {
  createTreeData,
  type TreeData,
  type TreeDataIssue,
  type TreeDataMode,
  type TreeDataOptions,
  type TreeDataRow,
  type OrphanHandling,
} from './tree-data.js';
export {
  createRecalcEngine,
  type RecalcEngine,
  type RecalcEngineOptions,
  type RecalcError,
  type RecalcErrorCode,
  type RecalcInput,
  type RecalcValue,
  type RecalculatedEvent,
} from './formula-graph.js';
export {
  createCycleEngine,
  findCyclesInGraph,
  formatCyclePath,
  type CycleDetected,
  type CycleEngine,
  type CycleEngineOptions,
} from './formula-cycles.js';
export {
  createPivotRows,
  type PivotRowGroupDisplay,
  type PivotRowNode,
  type PivotRows,
  type PivotRowsChange,
  type PivotRowsColumn,
  type PivotRowsColumnDef,
  type PivotRowsOptions,
  type PivotRowsValueDef,
} from './pivot-rows.js';
export {
  createPivotMode,
  type PivotColumnDef,
  type PivotMode,
  type PivotModeChange,
  type PivotModeOptions,
  type PivotRow,
  type PivotValueDef,
  type PivotZone,
} from './pivot.js';
export {
  createErrorIndicators,
  type CellIndicator,
  type ErrorIndicatorOptions,
  type ErrorIndicators,
  type ErrorTemplateContext,
  type ShowErrorOn,
  type ValidationIndicatorStyle,
} from './error-indicators.js';
export {
  createRowDetail,
  type DetailToggle,
  type RowDetail,
  type RowDetailOptions,
  type RowDetailProps,
  type RowDetailRenderer,
} from './row-detail.js';
export {
  createPagination,
  type PageChanged,
  type PageSizeChanged,
  type PagerState,
  type Pagination,
  type PaginationOptions,
  type PaginationPosition,
  type PaginationSource,
  type PaginationState,
  type PaginationStateChange,
} from './pagination.js';
export {
  createGridLocale,
  gridEnglishCatalog,
  type GridLocale,
  type GridLocaleOptions,
  type GridMessageCatalog,
  type LocaleChanged,
  type MissingTranslation,
} from './locale.js';
export {
  createAccessibleGrid,
  type A11yNode,
  type A11yValidation,
  type AccessibilityPattern,
  type AccessibleGrid,
  type AccessibleGridOptions,
} from './a11y-structure.js';
export {
  createGridNaming,
  type GridNameStrategy,
  type GridNaming,
  type GridNamingOptions,
} from './accessible-name.js';
export {
  gridForcedColorsCss,
  gridForcedColorsMap,
  gridHighContrastCss,
  gridHighContrastPalette,
} from './high-contrast.js';
export {
  createThemeSwitch,
  gridThemePaletteCss,
  gridThemePalettes,
  type GridThemeName,
  type ThemeChange,
  type ThemeSwitch,
  type ThemeSwitchOptions,
} from './theme-switch.js';
export {
  createCurrencyFormatting,
  type CurrencyColumn,
  type CurrencyDisplay,
  type CurrencyDisplayResult,
  type CurrencyFormatting,
  type CurrencyFormattingOptions,
  type CurrencySign,
  type CurrencyTotal,
} from './currency-format.js';
export {
  createNumberFormatting,
  type NumberDisplay,
  type NumberFormatColumn,
  type NumberFormatting,
  type NumberFormattingOptions,
} from './number-format.js';
export {
  createAriaCounts,
  type AriaCounts,
  type AriaCountsOptions,
  type RowCountChange,
} from './aria-counts.js';
export {
  anchorScrollTop,
  createGridDensity,
  gridDensityTokens,
  type DensityChange,
  type GridDensity,
  type GridDensityController,
  type GridDensityOptions,
  type GridDensityTokens,
} from './density.js';
export {
  createNumberValueParser,
  defaultNumberParseMessages,
  numberParseAria,
  parseNumber,
  type NumberParseErrorCode,
  type NumberParseOptions,
  type NumberParseResult,
  type NumberParseType,
  type NumberValueParserOptions,
} from './number-parse.js';
export {
  createTreeColumn,
  type TreeCellModel,
  type TreeCellParams,
  type TreeCellRenderer,
  type TreeColumn,
  type TreeColumnOptions,
  type TreeGuide,
  type TreeIconSet,
  type TreeIcons,
} from './tree-column.js';
export {
  createCellEditing,
  type CellEditState,
  type CellEditing,
  type CellEditingColumn,
  type CellEditingOptions,
  type CellValueChanged,
  type EditingCell,
} from './cell-editing.js';
export {
  createCheckboxSelection,
  type CheckboxCell,
  type CheckboxColumn,
  type CheckboxSelection,
  type CheckboxSelectionOptions,
  type SelectionCellContext,
  type SelectionCellRenderer,
} from './checkbox-selection.js';
export {
  createClassRules,
  type ClassRuleColumn,
  type ClassRuleParams,
  type ClassRulePredicate,
  type ClassRules,
  type ClassRulesOptions,
  type ClassSpec,
} from './class-rules.js';
export type { ValueCacheExpiry, ValueCacheOptions } from './value-cache.js';
