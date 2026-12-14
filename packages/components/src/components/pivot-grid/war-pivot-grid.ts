import {
  html,
  nothing,
  svg,
  unsafeCSS,
  type CSSResultGroup,
  type CSSResult,
  render as litRender,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { pivotText, type WarPivotGridAggregator } from './pivot-aggregators.js';
import {
  MIME,
  argb,
  buildCsv,
  buildJson,
  chunked,
  fileNameFor,
  type WarPivotGridCsvOptions,
  type WarPivotGridExportFormat,
  type WarPivotGridExportOptions2,
  type WarPivotGridExportResult,
  type WarPivotGridExportRow,
  type WarPivotGridExportTable,
  type WarPivotGridJsonOptions,
  type WarPivotGridPdfBuild,
  type WarPivotGridPdfOptions,
  type WarPivotGridRowKind,
  type WarPivotGridXlsxBuild,
  type WarPivotGridXlsxOptions,
} from './pivot-export.js';
import {
  STATE_COMPONENT,
  STATE_SCHEMA_VERSION,
  STATE_SLICES,
  StateHistory,
  WarPivotGridStateError,
  changedSlices,
  clone,
  decodeState,
  decodeStateAsync,
  describeState,
  encodeState,
  encodeStateAsync,
  envelope,
  isStateEnvelope,
  migrateState,
  minify,
  newViewId,
  parseState,
  pickSlices,
  sanitize,
  sortViews,
  splitExtensions,
  stable,
  stripCustom,
  summaryText,
  uniqueName,
  validateState,
  type WarPivotGridHistoryEntry,
  type WarPivotGridHistoryOptions,
  type WarPivotGridStateDiagnostic,
  type WarPivotGridStateEnvelope,
  type WarPivotGridStatePayload,
  type WarPivotGridStateSecurity,
  type WarPivotGridStateSlice,
  type WarPivotGridSummaryOptions,
  type WarPivotGridUrlOptions,
  type WarPivotGridView,
  type WarPivotGridViewBundle,
} from './pivot-state.js';
import {
  WarPivotGridA11yController,
  type WarPivotGridA11yHost,
} from './pivot-a11-dom.js';
import {
  buildBugReport,
  diagnoseConfig,
  exportConfigCode,
  pivotEventNames,
  pivotLicenseInfo,
  readPivotTable,
  type WarPivotGridDiagnostic,
  type WarPivotGridFramework,
  type WarPivotGridLicenseInfo,
} from './pivot-dev.js';
import {
  auditStyles,
  defineTheme,
  densitySpecs,
  effectiveTheme,
  exportDtcg,
  partsFor,
  pivotLayerName,
  pivotParts,
  pivotTokenNames,
  pivotTokens,
  resolveThemeTokens,
  wrapInLayer,
  type WarPivotGridDensity,
  type WarPivotGridStyleAudit,
  type WarPivotGridStylingOptions,
} from './pivot-theme.js';
import {
  csvField,
  dateGroupLabel,
  fiscalQuarterOf,
  fiscalYearOf,
  formatNumberValue,
  isolateBidi,
  localeExportDefaults,
  localeWeekStart,
  matchMember,
  registerLocalePack,
  retailPosition,
  sortMembersByLocale,
  weekNumber,
  WarPivotGridTexts,
  type WarPivotGridDateGrouping,
  type WarPivotGridI18nOptions,
  type WarPivotGridLocaleExport,
} from './pivot-i18n.js';
import {
  auditContrast,
  themeContrastPairs,
  nextSortState,
  registerA11yLocale,
  runPivotA11yRules,
  type WarPivotGridA11yViolation,
  type WarPivotGridContrastIssue,
  type WarPivotGridContrastPair,
} from './pivot-a11.js';
import type {
  WarPivotGridAriaSnapshot,
  WarPivotGridCellHeaders,
  WarPivotGridNavPos,
} from './pivot-a11.js';
import {
  ChartBinding,
  chartDataOf,
  chartTypeReason,
  suggestChartType,
  type WarPivotGridChartAdapter,
  type WarPivotGridChartData,
  type WarPivotGridChartDataOptions,
  type WarPivotGridChartPoint,
} from './pivot-chart.js';
import {
  BUDGET_PROFILES,
  HeightIndex,
  LoadQueue,
  PERFORMANCE_BUDGETS,
  estimateSize,
  fromColumnar,
  summarizeRuns,
  toColumnar,
  violates,
  windowFor,
  type WarPivotGridBenchmarkResult,
  type WarPivotGridColumnarData,
  type WarPivotGridSizeEstimate,
  type WarPivotGridWindow,
} from './pivot-perf.js';
import {
  defaultMenuItems,
  normalizeRange,
  renderMenu,
  summarize,
  toHtmlTable,
  toTsv,
  type MenuState,
  type WarPivotGridCellTarget,
  type WarPivotGridClipboardOptions,
  type WarPivotGridContextMenuOptions,
  type WarPivotGridDrillState,
  type WarPivotGridDrillThroughOptions,
  type WarPivotGridMenuItem,
  type WarPivotGridRange,
  type WarPivotGridRangeInfo,
  type WarPivotGridRecordQuery,
  type WarPivotGridSelectionOptions,
  type WarPivotGridTooltipOptions,
} from './pivot-interact.js';
import {
  FORMAT_STATE_VERSION,
  migrateFormatState,
  stripFunctions,
  validateFormatState,
  type WarPivotGridFormatPersistence,
  type WarPivotGridFormatState,
  type WarPivotGridFormatStateResult,
} from './pivot-format-state.js';
import {
  diffRules,
  renderRuleEditor,
  type WarPivotGridRuleEditorOptions,
} from './pivot-rule-editor.js';
import {
  evaluateRules,
  parseColor,
  type PivotCellEffects,
  type WarPivotGridConditionalRule,
  type WarPivotGridRuleCell,
  type WarPivotGridRuleStatus,
} from './pivot-rules.js';
import {
  FormatterCache,
  formatFull,
  formatNumber,
  matchingOverride,
  type WarPivotGridCellContext,
  type WarPivotGridCellKind,
  type WarPivotGridEmptyDisplay,
  type WarPivotGridFormatOverride,
  type WarPivotGridNumberFormat,
} from './pivot-format.js';
import {
  PivotEngine,
  pivotCellKey,
  pivotPathKey,
  type PivotAxisNode,
  type WarPivotGridBlankMember,
  type WarPivotGridChangeResult,
  type WarPivotGridChanges,
  type WarPivotGridCellRecordsOptions,
  type PivotEngineConfig,
  type WarPivotGridLayout,
  type WarPivotGridMemberFilter,
  type WarPivotGridPerformanceReport,
  type WarPivotGridResult,
  type WarPivotGridValue,
  type WarPivotGridCalculatedItem,
} from './pivot-engine.js';
import type {
  WarPivotGridField,
  WarPivotGridHierarchy,
  WarPivotGridInferOptions,
  WarPivotGridRecord,
} from './pivot-schema.js';
import {
  PivotLoader,
  PivotProviderSession,
  PivotStream,
  PivotWorkerClient,
  loadProviderResult,
  streamToChanges,
  cubeFields,
  type WarPivotGridCubeField,
  type CubeProvider,
  type PivotProvider,
  type WarPivotGridStreamMessage,
  type WarPivotGridWorkerOptions,
} from './pivot-sources.js';
import {
  compileCalculatedFields,
  type WarPivotGridCalculatedField,
  type WarPivotGridExpressionDiagnostic,
  type WarPivotGridExpressionFunction,
  type WarPivotGridExpressionFunctionSignature,
  type WarPivotGridExpressionLimits,
} from './pivot-calc.js';
import {
  validateExpression as validatePivotExpression,
  type PivotExprValidation,
} from './pivot-expression.js';
import type { WarPivotGridNullHandling } from './pivot-values.js';
import { renderValueDialog } from './pivot-value-dialog.js';
import { pivotGridStyles } from './pivot-grid-styles.js';
import {
  DEFAULT_ORDER,
  PivotFilterModel,
  type WarPivotGridClearOptions,
  type WarPivotGridEvaluationStage,
  type WarPivotGridFilterExplanation,
  type WarPivotGridFilterState,
  type WarPivotGridReportFilter,
  type WarPivotGridSortState,
  type WarPivotGridStateStorage,
} from './pivot-filter-model.js';
import {
  memberText,
  sortNodes,
  type WarPivotGridFilter,
  type WarPivotGridSortConfig,
} from './pivot-filter-sort.js';
import { pivotValueKey } from './pivot-aggregators.js';
import {
  buildRowLines,
  formAt,
  headerColumns,
  headerTree,
  membersAtLevel,
  pathOfKey,
  type PivotHeaderCell,
  type PivotRowLine,
  type WarPivotGridAutoSize,
  type WarPivotGridFieldOption,
  type WarPivotGridHeaderTreeNode,
  type WarPivotGridLayoutForm,
  type WarPivotGridTotalPlacement,
  type WarPivotGridViewMode,
} from './pivot-view.js';
import {
  PivotLayoutController,
  type WarPivotGridA11yOptions,
  type WarPivotGridFieldFilter,
  type WarPivotGridFieldListOptions,
  type WarPivotGridGroupingBarOptions,
  type WarPivotGridLayoutHistoryOptions,
  type WarPivotGridLayoutPersistenceOptions,
  type WarPivotGridLayoutPreset,
  type WarPivotGridMessages,
} from './pivot-layout-ui.js';
import {
  emptyLayout,
  type WarPivotGridArea,
  type WarPivotGridLayoutResult,
  type WarPivotGridLayoutSource,
  type WarPivotGridLayoutState,
} from './pivot-layout.js';

export type WarPivotGridTemplateResult = TemplateResult;
export type WarPivotGridValuesPlacement = 'columns' | 'rows';
const LAYOUT_STATE_VERSION = 1;
export type WarPivotGridMemberAxis = 'rows' | 'columns';

/** Context passed to the header and toggle templates. */
export interface WarPivotGridHeaderContext {
  label: string;
  path: string[];
  level: number;
  axis: WarPivotGridMemberAxis;
  expanded: boolean;
  expandable: boolean;
  /** The member as the data holds it. */
  member?: string;
  depth?: number;
  isExpanded?: boolean;
  childCount?: number;
  toggle?: () => void;
}

export interface WarPivotGridBranch {
  label: string;
  /** Values by measure id; shown in the grand total column. */
  values: Record<string, number>;
  childCountHint?: number;
}

export type WarPivotGridLoadChildren = (request: {
  path: readonly string[];
  signal: AbortSignal;
}) => Promise<readonly WarPivotGridBranch[]>;

export interface WarPivotGridDrillDownOptions {
  enabled?: boolean;
  initialExpandDepth?: number;
  levelHeaderButtons?: boolean;
  focusMode?: boolean;
  focusOriginalContext?: boolean;
}

/** A lightweight handle to one member of the drawn headers. */
export interface WarPivotGridMember {
  axis: WarPivotGridMemberAxis;
  path: readonly string[];
  key: string;
  label: string;
  level: number;
  childCount: number;
  isExpanded: boolean;
  isValid: boolean;
  pinned: boolean;
  parent: WarPivotGridMember | null;
  children: readonly WarPivotGridMember[];
  expand(): void;
  collapse(): void;
}

export interface WarPivotGridCell extends WarPivotGridCellTarget {
  value: unknown;
  formattedValue: string;
  getRecords(): Promise<WarPivotGridRecord[]>;
}

export interface WarPivotGridInteractionState {
  version: number;
  expandedRows: readonly (readonly string[])[];
  collapsedRows: readonly (readonly string[])[];
  expandedColumns: readonly (readonly string[])[];
  collapsedColumns: readonly (readonly string[])[];
  active?: { rowPath: readonly string[]; colPath: readonly string[] };
  pinned: readonly (readonly string[])[];
  focusPath: readonly string[];
}

export interface WarPivotGridConditionalA11y {
  enabled?: boolean;
  /** Draws a pattern per rule so colour is not the only cue. */
  patterns?: boolean;
  /** Reads the matching rule descriptions after the value. */
  announceRules?: boolean;
  legend?: boolean;
}

export interface WarPivotGridFormattingOptions {
  cacheSize?: number;
  diagnostics?: boolean;
}

export interface WarPivotGridStorageAdapter {
  load(key: string): unknown;
  save(key: string, envelope: WarPivotGridStateEnvelope): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface WarPivotGridExpansionState {
  mode: 'paths' | 'level' | 'all';
  level?: number;
  rows?: { path: string[]; expanded: boolean }[];
  columns?: { path: string[]; expanded: boolean }[];
}

export interface WarPivotGridSetStateOptions {
  include?: readonly WarPivotGridStateSlice[];
  exclude?: readonly WarPivotGridStateSlice[];
  mergeMode?: 'replace' | 'merge';
  mode?: 'strict' | 'lenient';
  animateRestore?: boolean;
  source?: string;
  label?: string;
  origin?: string;
}

export interface WarPivotGridSetStateResult {
  ok: boolean;
  code?: string;
  applied: WarPivotGridStateSlice[];
  diagnostics: WarPivotGridStateDiagnostic[];
}

export interface WarPivotGridStateOptions {
  stateAppTag?: string;
  stateChangeDebounceMs?: number;
  initialState?: unknown;
  memberKeyResolver?: (
    member: string,
    depth: number,
    path: readonly string[],
  ) => string;
  persistence?: {
    adapter?: 'localStorage' | WarPivotGridStorageAdapter;
    key?: string;
    autoSave?: boolean;
    autoRestore?: boolean;
    expansionMode?: 'paths' | 'level' | 'all';
    crossTab?: 'off' | 'views' | 'views+state';
    onExternalChange?: 'apply' | 'prompt' | 'ignore';
    security?: WarPivotGridStateSecurity;
    startupOrder?: ('url' | 'storage' | 'defaultView' | 'initialState')[];
  };
  history?: WarPivotGridHistoryOptions;
  views?: {
    picker?: boolean;
    defaultViewId?: string;
    confirmOnSwitchWhenDirty?: boolean;
  };
  urlSync?: WarPivotGridUrlOptions & {
    enabled?: boolean;
    paramName?: string;
    mode?: 'query' | 'hash';
    historyMode?: 'push' | 'replace';
  };
  reporting?: {
    showStateSummary?: boolean;
    summaryPosition?: 'top' | 'bottom';
  };
}

export type WarPivotGridMemberAxisState = WarPivotGridExpansionState;

export type WarPivotGridExportMenuItem =
  'csv' | 'xlsx' | 'json' | 'pdf' | 'print';

export interface WarPivotGridPrintOptions {
  pageBreakAtGroupLevel?: number;
  repeatHeaders?: boolean;
  showPreview?: boolean;
  maxRows?: number;
}

export interface WarPivotGridChartTypeOptions {
  allowed?: readonly string[];
  autoSuggest?: boolean;
}

export interface WarPivotGridChartBindSpec {
  adapter?: WarPivotGridChartAdapter;
  element?: Element | undefined;
  debounceMs?: number;
  chartType?: string;
  mapping?: WarPivotGridChartDataOptions;
  pointClickAction?: 'none' | 'select' | 'drill';
  syncSelection?: boolean;
}

export interface WarPivotGridPivotState {
  version: 1;
  fields: {
    rows: readonly string[];
    columns: readonly string[];
    values: readonly WarPivotGridValue[];
  };
  layout: unknown;
  format: unknown;
  chartType?: string;
  chartTypeManual?: boolean;
}

/** Writes the chart data to `data` and the type to `type` of any element. */
function elementAdapter(el: Element | undefined): WarPivotGridChartAdapter {
  const t = el as unknown as { data?: unknown; type?: string } | undefined;
  return {
    supportedTypes: ['bar', 'column', 'line', 'area', 'pie', 'scatter'],
    create(data, type) {
      if (t) {
        t.type = type;
        t.data = data;
      }
    },
    update(data) {
      if (t) t.data = data;
    },
    setType(type) {
      if (t) t.type = type;
    },
    destroy() {
      /* the element stays */
    },
  };
}

const getComputedDir = (el: Element): string => {
  try {
    return getComputedStyle(el).direction;
  } catch {
    return 'ltr';
  }
};

export interface WarPivotGridExportOptions extends WarPivotGridExportOptions2 {
  valueMode?: 'formatted' | 'raw';
  includeConditionalFormatting?: boolean;
  /** Spreadsheet number format codes by value field id. */
  formatMapping?: Readonly<Record<string, string>>;
}

export interface WarPivotGridExportReport {
  skipped: readonly { id: string; type: string; reason: string }[];
}

export interface WarPivotGridSheetModel {
  rows: readonly (readonly (string | number | null)[])[];
  /** Number format code of each column of the body; `General` when none. */
  columnFormats: readonly string[];
  conditionalFormats: readonly { id: string; type: string }[];
  report: WarPivotGridExportReport;
}

/** Context of the corner renderer. */
export interface WarPivotGridCornerContext {
  captions: readonly string[];
}

/** Draws a header; a thrown error falls back to the label. */
export type WarPivotGridHeaderRenderer = (
  context: WarPivotGridHeaderContext,
) => WarPivotGridTemplateResult | string | Node;

/** What a cell renderer sees; `refresh` draws the cell again. */
export interface WarPivotGridCellRenderContext extends WarPivotGridCellContext {
  refresh: () => void;
}

export type WarPivotGridCellRenderer = (
  context: WarPivotGridCellRenderContext,
) => WarPivotGridTemplateResult | string | Node | undefined;

export type WarPivotGridHeaderTemplate = (
  context: WarPivotGridHeaderContext,
) => TemplateResult | string;

/** The persisted layout and expansion state. */
export interface WarPivotGridLayoutStateSnapshot {
  version: number;
  layoutForm: WarPivotGridLayoutForm;
  compactIndent: number;
  viewMode: WarPivotGridViewMode;
  defaultExpandDepth: number;
  expansion: {
    rows: { path: string[]; expanded: boolean }[];
    columns: { path: string[]; expanded: boolean }[];
  };
  columnWidths: Record<string, number>;
}

export interface WarPivotGridColumnResizeDetail {
  columnKey: string;
  oldWidth: number;
  newWidth: number;
}
export type WarPivotGridExpressionValidation = PivotExprValidation;

export interface WarPivotGridPivotConfig {
  version: 1;
  rows: readonly string[];
  columns: readonly string[];
  values: readonly WarPivotGridValue[];
  valuesPlacement: WarPivotGridValuesPlacement;
  valuesPosition: number | undefined;
  calculatedFields: readonly WarPivotGridCalculatedField[];
  calculatedItems: readonly WarPivotGridCalculatedItem[];
}

export interface WarPivotGridValueFieldChange {
  id: string;
  oldConfig: WarPivotGridValue;
  newConfig: WarPivotGridValue;
}

export interface WarPivotGridStreamSource {
  subscribe(handler: (message: WarPivotGridStreamMessage) => void): () => void;
  flushInterval?: number;
  maxBatchSize?: number;
  maxBuffer?: number;
  overflowPolicy?: 'drop-oldest' | 'drop-newest' | 'coalesce';
}

/** The state a server receives with every request. */
export interface WarPivotGridServerQuery {
  version: number;
  filters: WarPivotGridFilterState;
  sorts: WarPivotGridSortState;
  rows: readonly string[];
  columns: readonly string[];
}

export interface WarPivotGridMemberRequest {
  fieldId: string;
  search: string;
  offset: number;
  limit: number;
  contextFilters: WarPivotGridFilterState;
}

export interface WarPivotGridServerCapabilities {
  filterTypes?: readonly string[];
  sort?: boolean;
  /** Offer unsupported filter types anyway and apply them in the browser. */
  clientFallback?: boolean;
}

export interface WarPivotGridDataSource {
  /** `server` hands filtering and sorting to `query`. */
  mode?: 'client' | 'server';
  query?: (
    state: WarPivotGridServerQuery,
    context: { signal: AbortSignal },
  ) => Promise<readonly WarPivotGridRecord[]>;
  fetchMembers?: (
    request: WarPivotGridMemberRequest,
  ) => Promise<readonly { key: string; label: string; value: unknown }[]>;
  capabilities?: WarPivotGridServerCapabilities;
  data?: readonly WarPivotGridRecord[];
  load?: (
    signal: AbortSignal,
    params: unknown,
  ) => Promise<readonly WarPivotGridRecord[]>;
  params?: unknown;
  stream?: WarPivotGridStreamSource;
  provider?: PivotProvider | CubeProvider;
  cube?: string;
}

export interface WarPivotGridPreserveState {
  expansion?: boolean;
  filters?: boolean;
  sort?: boolean;
}

interface FieldDef {
  name: string;
  caption?: string;
  displayFolder?: string;
  allowedAreas?: readonly string[];
  allowRemove?: boolean;
  dataType?: string;
  visible: boolean;
}

interface Col {
  labels: string[];
  trail: PivotAxisNode[];
  node: PivotAxisNode;
  vi: number;
  kind: 'leaf' | 'subtotal' | 'grand';
}
interface RowItem {
  node: PivotAxisNode;
  kind: 'leaf' | 'subtotal' | 'grand';
  vi: number;
  line: PivotRowLine;
}

const ENGINE_KEYS = [
  'locale',
  'aggregationCache',
  'fields',
  'hierarchies',
  'inferTypes',
  'blankMember',
  'treatEmptyStringAsNull',
  'invalidValuePolicy',
  'recordKey',
  'recalcStrategy',
  'instrumentation',
  'sortLocale',
] as const;

function layerStyles(group: CSSResultGroup): CSSResult[] {
  if (Array.isArray(group))
    return (group as CSSResultGroup[]).flatMap((g) => layerStyles(g));
  const text = (group as { cssText?: string }).cssText;
  return text ? [unsafeCSS(wrapInLayer(text))] : [];
}

/**
 * A pivot table: aggregates records by row and column members.
 *
 * @element war-pivot-grid
 * @fires {CustomEvent} war-data-loaded - Data was bound: `{count}`.
 * @fires {CustomEvent} war-schema-inferred - Field types were inferred.
 * @fires {CustomEvent} war-data-quality-issues - Summary of data quality problems.
 * @fires {CustomEvent} war-load-start - An async load began.
 * @fires {CustomEvent} war-load-end - An async load ended: `{reason}`.
 * @fires {CustomEvent} war-data-error - A load or stream failed.
 * @fires {CustomEvent} war-changes-applied - A change set was applied.
 * @fires {CustomEvent} war-stream-status - Stream buffer status.
 * @fires {CustomEvent} war-state-reconciled - State was reconciled after a data change.
 * @fires {CustomEvent} war-layout-rejected - A field placement was rejected.
 * @fires {CustomEvent} war-worker-status - Worker state: ready or fallback.
 * @fires {CustomEvent} war-compute-progress - Worker computation progress.
 * @fires {CustomEvent} war-provider-error - A provider call failed.
 * @fires {CustomEvent} war-performance-report - Instrumentation report.
 * @fires {CustomEvent} war-cell-drill-through - Source records of a cell were requested.
 * @csspart cell - A value cell.
 * @csspart row-header - A row header cell.
 * @csspart column-header - A column header cell.
 * @cssprop --war-pivot-indent - Indent per row level.
 */

export class WarPivotGrid extends WarElement {
  static override styles = layerStyles([WarElement.styles, ...pivotGridStyles]);

  static override properties: PropertyDeclarations = {
    data: { attribute: false },
    dataSource: { attribute: false },
    fields: { attribute: false },
    hierarchies: { attribute: false },
    rows: { attribute: false },
    columns: { attribute: false },
    values: { attribute: false },
    filters: { attribute: false },
    inferTypes: { attribute: false },
    blankMember: { attribute: false },
    treatEmptyStringAsNull: {
      attribute: 'treat-empty-string-as-null',
      type: Boolean,
    },
    invalidValuePolicy: { attribute: 'invalid-value-policy' },
    recordKey: { attribute: 'record-key' },
    recalcStrategy: { attribute: 'recalc-strategy' },
    instrumentation: { attribute: false },
    sortLocale: { attribute: 'sort-locale' },
    worker: { attribute: false },
    preserveState: { attribute: false },
    defaultExpandDepth: { attribute: 'default-expand-depth', type: Number },
    filterFields: { attribute: false },
    fieldList: { attribute: false },
    groupingBar: { attribute: false },
    layoutPresets: { attribute: false },
    activePreset: { attribute: 'active-preset' },
    layoutHistory: { attribute: false },
    layoutPersistence: { attribute: false },
    messages: { attribute: false },
    valuesPlacement: { attribute: 'values-placement' },
    valuesPosition: { attribute: 'values-position', type: Number },
    showValueHeader: { attribute: 'show-value-header', type: Boolean },
    nullHandling: { attribute: false },
    emptyCellText: { attribute: 'empty-cell-text' },
    locale: { attribute: 'locale' },
    cellRenderer: { attribute: false },
    cellRendererDestroy: { attribute: false },
    rowHeaderRenderer: { attribute: false },
    columnHeaderRenderer: { attribute: false },
    cornerRenderer: { attribute: false },
    conditionalRules: { attribute: false },
    ruleEditor: { attribute: false },
    conditionalA11y: { attribute: false },
    formatting: { attribute: false },
    formatPersistence: { attribute: false },
    clipboard: { attribute: false },
    drillDown: { attribute: false },
    drillThroughOptions: { attribute: false },
    selection: { attribute: false },
    contextMenu: { attribute: false },
    tooltip: { attribute: false },
    pinning: { attribute: false },
    breadcrumb: { attribute: false },
    stateSync: { attribute: false },
    hoverThrottleMs: { attribute: 'hover-throttle-ms', type: Number },
    rowVirtualization: { attribute: 'row-virtualization', type: Boolean },
    columnVirtualization: { attribute: 'column-virtualization', type: Boolean },
    rowHeight: { attribute: 'row-height', type: Number },
    columnWidth: { attribute: 'column-width', type: Number },
    rowBuffer: { attribute: 'row-buffer', type: Number },
    columnBuffer: { attribute: 'column-buffer', type: Number },
    adaptiveBuffer: { attribute: 'adaptive-buffer', type: Boolean },
    viewportHeight: { attribute: 'viewport-height', type: Number },
    viewportWidth: { attribute: 'viewport-width', type: Number },
    estimatedRowHeight: { attribute: 'estimated-row-height', type: Number },
    rowHeightMode: { attribute: 'row-height-mode' },
    getRowHeight: { attribute: false },
    columnWidthCallback: { attribute: false },
    aggregationCache: { attribute: 'aggregation-cache', type: Boolean },
    timeSliceMs: { attribute: 'time-slice-ms', type: Number },
    lazyBranches: { attribute: 'lazy-branches', type: Boolean },
    loadChildren: { attribute: false },
    childCountHint: { attribute: false },
    maxConcurrentLoads: { attribute: 'max-concurrent-loads', type: Number },
    loadPriority: { attribute: 'load-priority' },
    maxPivotCells: { attribute: 'max-pivot-cells', type: Number },
    maxColumnLeaves: { attribute: 'max-column-leaves', type: Number },
    resultGuardMode: { attribute: 'result-guard-mode' },
    budgetProfile: { attribute: 'budget-profile' },
    perfInstrumentation: { attribute: 'perf-instrumentation', type: Boolean },
    deferRenderOnFastScroll: {
      attribute: 'defer-render-on-fast-scroll',
      type: Boolean,
    },
    fastScrollThreshold: { attribute: 'fast-scroll-threshold', type: Number },
    placeholderRenderer: { attribute: false },
    memoryBudgetMB: { attribute: 'memory-budget-mb', type: Number },
    labelledBy: { attribute: 'labelled-by' },
    computeMode: { attribute: 'compute-mode' },
    exportOptions: { attribute: false },
    exportTitle: { attribute: 'export-title' },
    stateOptions: { attribute: false },
    a11y: { attribute: false },
    i18n: { attribute: false },
    deterministic: { type: Boolean },
    theme: { reflect: true },
    density: { reflect: true },
    styling: { attribute: false },
    csvOptions: { attribute: false },
    xlsxOptions: { attribute: false },
    jsonOptions: { attribute: false },
    pdfOptions: { attribute: false },
    printOptions: { attribute: false },
    exportMenuItems: { attribute: false },
    showExportMenu: { attribute: 'show-export-menu', type: Boolean },
    exportMenuPosition: { attribute: 'export-menu-position' },
    enableCsvExport: { attribute: 'enable-csv-export', type: Boolean },
    enableXlsxExport: { attribute: 'enable-xlsx-export', type: Boolean },
    chartDataOptions: { attribute: false },
    chartTypeOptions: { attribute: false },
    showChartTypePicker: { attribute: 'show-chart-type-picker', type: Boolean },
    defaultFormat: { attribute: false },
    emptyCellDisplay: { attribute: false },
    formatOverrides: { attribute: false },
    totalCellClass: { attribute: 'total-cell-class' },
    grandTotalCellClass: { attribute: 'grand-total-cell-class' },
    errorCellText: { attribute: 'error-cell-text' },
    numericMode: { attribute: 'numeric-mode' },
    decimalScale: { attribute: 'decimal-scale', type: Number },
    calculatedFields: { attribute: false },
    calculatedItems: { attribute: false },
    expressionLimits: { attribute: false },
    allowValueFieldConfig: {
      attribute: 'allow-value-field-config',
      type: Boolean,
    },
    allowedAggregates: { attribute: false },
    headerSortEnabled: { attribute: 'header-sort-enabled', type: Boolean },
    reportFilters: { attribute: false },
    totalsMode: { attribute: 'totals-mode' },
    allowMultipleFiltersPerField: {
      attribute: 'allow-multiple-filters-per-field',
      type: Boolean,
    },
    filterEvaluationOrder: { attribute: false },
    filterIndicator: { attribute: false },
    filterSummaryBar: { attribute: false },
    filterDescriptions: { attribute: false },
    stateStorage: { attribute: false },
    stateStorageKey: { attribute: 'state-storage-key' },
    requestDebounceMs: { attribute: 'request-debounce-ms', type: Number },
    slicerContainer: { attribute: false },
    requestError: { state: true },
    filterTick: { state: true },
    layoutForm: { attribute: 'layout-form', reflect: true },
    compactIndent: { attribute: 'compact-indent', type: Number },
    compactHeaderCaption: { attribute: 'compact-header-caption' },
    fieldHeaderCaptions: { attribute: false },
    mergeRepeatedHeaderCells: {
      attribute: 'merge-repeated-header-cells',
      type: Boolean,
    },
    repeatItemLabels: { attribute: 'repeat-item-labels', type: Boolean },
    repeatItemLabelsStyle: { attribute: 'repeat-item-labels-style' },
    rowSubtotals: { attribute: 'row-subtotals' },
    rowGrandTotal: { attribute: 'row-grand-total' },
    pinGrandTotal: { attribute: 'pin-grand-total', type: Boolean },
    grandTotalLabel: { attribute: 'grand-total-label' },
    subtotalLabelFormat: { attribute: 'subtotal-label-format' },
    columnSubtotals: { attribute: 'column-subtotals' },
    columnGrandTotal: { attribute: 'column-grand-total' },
    fieldOptions: { attribute: false },
    suppressEmptyRows: { attribute: 'suppress-empty-rows', type: Boolean },
    suppressEmptyColumns: {
      attribute: 'suppress-empty-columns',
      type: Boolean,
    },
    treatZeroAsEmpty: { attribute: 'treat-zero-as-empty', type: Boolean },
    autoSizeColumns: { attribute: 'auto-size-columns' },
    autoSizeOn: { attribute: false },
    minColumnWidth: { attribute: 'min-column-width', type: Number },
    maxColumnWidth: { attribute: 'max-column-width', type: Number },
    resizableColumns: { attribute: 'resizable-columns', type: Boolean },
    resizeGroupMode: { attribute: 'resize-group-mode' },
    freezeColumnHeaders: { attribute: 'freeze-column-headers', type: Boolean },
    stickyOffsetTop: { attribute: 'sticky-offset-top', type: Number },
    freezeRowHeaders: { attribute: false },
    frozenShadow: { attribute: 'frozen-shadow', type: Boolean },
    wrapHeaderText: { attribute: 'wrap-header-text', type: Boolean },
    headerMaxLines: { attribute: 'header-max-lines', type: Number },
    autoHeaderHeight: { attribute: 'auto-header-height', type: Boolean },
    viewMode: { attribute: 'view-mode', reflect: true },
    flatIncludeTotals: { attribute: 'flat-include-totals', type: Boolean },
    preserveExpandOnRefresh: {
      attribute: 'preserve-expand-on-refresh',
      type: Boolean,
    },
    initialExpandDepth: { attribute: 'initial-expand-depth', type: Number },
    headerContextMenu: { attribute: 'header-context-menu', type: Boolean },
    rowHeaderTemplate: { attribute: false },
    columnHeaderTemplate: { attribute: false },
    expandToggleTemplate: { attribute: false },
    subtotalRowTemplate: { attribute: false },
    levelMenu: { state: true },
    widthsTick: { state: true },
    label: {},
    emptyText: { attribute: 'empty-text' },
    loading: { type: Boolean, reflect: true },
    result: { state: true },
    dialog: { state: true },
  };

  declare data: readonly WarPivotGridRecord[] | null | undefined;
  declare dataSource: WarPivotGridDataSource | undefined;
  declare fields: readonly WarPivotGridField[] | undefined;
  declare hierarchies: readonly WarPivotGridHierarchy[] | undefined;
  declare rows: readonly string[];
  declare columns: readonly string[];
  declare values: readonly WarPivotGridValue[];
  declare filters:
    Readonly<Record<string, WarPivotGridMemberFilter>> | undefined;
  declare inferTypes: boolean | WarPivotGridInferOptions | undefined;
  declare blankMember: WarPivotGridBlankMember | undefined;
  declare treatEmptyStringAsNull: boolean | undefined;
  declare invalidValuePolicy: 'null' | 'exclude' | 'keep' | undefined;
  declare recordKey: string | undefined;
  declare recalcStrategy: 'incremental' | 'full' | undefined;
  declare instrumentation: { enabled?: boolean } | undefined;
  declare sortLocale: string | undefined;
  declare worker: WarPivotGridWorkerOptions | undefined;
  declare preserveState: WarPivotGridPreserveState | undefined;
  declare defaultExpandDepth: number;
  declare filterFields: readonly string[] | undefined;
  declare fieldList: WarPivotGridFieldListOptions | undefined;
  declare groupingBar: WarPivotGridGroupingBarOptions | undefined;
  declare layoutPresets: readonly WarPivotGridLayoutPreset[] | undefined;
  declare activePreset: string | undefined;
  declare layoutHistory: WarPivotGridLayoutHistoryOptions | undefined;
  declare layoutPersistence: WarPivotGridLayoutPersistenceOptions | undefined;
  declare a11y: WarPivotGridA11yOptions | undefined;
  /** Internationalisation options: packs, formats, calendars, collation, bidi, export. */
  declare i18n: WarPivotGridI18nOptions | undefined;
  /** Deterministic mode: snapshots omit timings and use a stable order. */
  declare deterministic: boolean | undefined;
  private eventLog: { name: string; detail: unknown; at: number }[] = [];
  private eventLogStop: (() => void) | undefined;
  /** Theme name: light, dark, high-contrast, auto or a defined custom theme. */
  declare theme: string | undefined;
  declare density: WarPivotGridDensity | undefined;
  /** Styling hooks: zebra, classes, levelClasses, measureClasses, unstyled, motion. */
  declare styling: WarPivotGridStylingOptions | undefined;
  private tokenOverrides = new Map<string, string>();
  private themeTokenNames: string[] = [];
  private hookClasses = new Set<string>();
  private readonly texts = new WarPivotGridTexts({ locale: 'en' });
  declare messages: WarPivotGridMessages | undefined;
  /** @internal */
  readonly fieldFilters = new Map<string, WarPivotGridFieldFilter>();
  /** @internal */
  readonly layoutController: PivotLayoutController;
  declare valuesPlacement: WarPivotGridValuesPlacement;
  declare valuesPosition: number | undefined;
  declare showValueHeader: boolean;
  declare nullHandling: WarPivotGridNullHandling | undefined;
  declare emptyCellText: string;
  declare locale: string | undefined;
  declare cellRenderer: WarPivotGridCellRenderer | undefined;
  declare cellRendererDestroy:
    ((context: WarPivotGridCellRenderContext) => void) | undefined;
  declare rowHeaderRenderer: WarPivotGridHeaderRenderer | undefined;
  declare columnHeaderRenderer: WarPivotGridHeaderRenderer | undefined;
  declare cornerRenderer:
    | ((
        context: WarPivotGridCornerContext,
      ) => WarPivotGridTemplateResult | string)
    | undefined;
  declare conditionalRules: readonly WarPivotGridConditionalRule[];
  declare ruleEditor: WarPivotGridRuleEditorOptions | undefined;
  declare conditionalA11y: WarPivotGridConditionalA11y | undefined;
  declare formatting: WarPivotGridFormattingOptions | undefined;
  declare formatPersistence: WarPivotGridFormatPersistence | undefined;
  declare clipboard: WarPivotGridClipboardOptions | undefined;
  declare drillDown: WarPivotGridDrillDownOptions | undefined;
  declare drillThroughOptions: WarPivotGridDrillThroughOptions | undefined;
  declare selection: WarPivotGridSelectionOptions | undefined;
  declare contextMenu: WarPivotGridContextMenuOptions | undefined;
  declare tooltip: WarPivotGridTooltipOptions | undefined;
  declare pinning:
    | {
        enabled?: boolean;
        pinnedMembers?: readonly (readonly string[])[];
        filterCanHidePinned?: boolean;
      }
    | undefined;
  declare breadcrumb: { visible?: boolean } | undefined;
  declare stateSync:
    | {
        mode?: 'none' | 'storage';
        key?: string;
        adapter?: WarPivotGridFormatPersistence['adapter'];
      }
    | undefined;
  declare hoverThrottleMs: number;
  declare rowVirtualization: boolean;
  declare columnVirtualization: boolean;
  declare rowHeight: number;
  declare columnWidth: number;
  declare rowBuffer: number;
  declare columnBuffer: number;
  declare adaptiveBuffer: boolean;
  declare viewportHeight: number;
  declare viewportWidth: number;
  declare estimatedRowHeight: number;
  declare rowHeightMode: 'fixed' | 'measured' | 'callback';
  declare getRowHeight: ((index: number) => number) | undefined;
  declare columnWidthCallback: ((index: number) => number) | undefined;
  declare aggregationCache: boolean;
  declare timeSliceMs: number;
  declare lazyBranches: boolean;
  declare loadChildren: WarPivotGridLoadChildren | undefined;
  declare childCountHint:
    ((path: readonly string[]) => number | undefined) | undefined;
  declare maxConcurrentLoads: number;
  declare loadPriority: 'fifo' | 'viewportFirst';
  declare maxPivotCells: number | undefined;
  declare maxColumnLeaves: number | undefined;
  declare resultGuardMode: 'warn' | 'block';
  declare budgetProfile: string | undefined;
  declare perfInstrumentation: boolean;
  declare deferRenderOnFastScroll: boolean;
  declare fastScrollThreshold: number;
  declare placeholderRenderer:
    ((cell: WarPivotGridCellTarget) => string) | undefined;
  declare memoryBudgetMB: number | undefined;
  declare labelledBy: string | undefined;
  declare computeMode: 'main' | 'worker' | 'auto' | undefined;
  declare exportOptions: WarPivotGridExportOptions | undefined;
  declare exportTitle: string | undefined;
  declare stateOptions: WarPivotGridStateOptions | undefined;
  private a11yDepth = 1;
  private readonly a11yCtl = new WarPivotGridA11yController(this.a11yHost());
  declare csvOptions: WarPivotGridCsvOptions | undefined;
  declare xlsxOptions: WarPivotGridXlsxOptions | undefined;
  declare jsonOptions: WarPivotGridJsonOptions | undefined;
  declare pdfOptions: WarPivotGridPdfOptions | undefined;
  declare printOptions: WarPivotGridPrintOptions | undefined;
  declare exportMenuItems: WarPivotGridExportMenuItem[] | undefined;
  declare showExportMenu: boolean | undefined;
  declare exportMenuPosition: 'start' | 'end' | undefined;
  declare enableCsvExport: boolean | undefined;
  declare enableXlsxExport: boolean | undefined;
  declare chartDataOptions: WarPivotGridChartDataOptions | undefined;
  declare chartTypeOptions: WarPivotGridChartTypeOptions | undefined;
  declare showChartTypePicker: boolean | undefined;
  declare defaultFormat: WarPivotGridNumberFormat | undefined;
  declare emptyCellDisplay: WarPivotGridEmptyDisplay | undefined;
  declare formatOverrides: readonly WarPivotGridFormatOverride[];
  declare totalCellClass: string | undefined;
  declare grandTotalCellClass: string | undefined;
  declare errorCellText: string;
  declare numericMode: 'float' | 'compensated' | 'decimal' | undefined;
  declare decimalScale: number | undefined;
  declare calculatedFields: readonly WarPivotGridCalculatedField[];
  declare calculatedItems: readonly WarPivotGridCalculatedItem[];
  declare expressionLimits: WarPivotGridExpressionLimits | undefined;
  declare allowValueFieldConfig: boolean;
  declare allowedAggregates: readonly string[] | undefined;
  declare headerSortEnabled: boolean;
  declare reportFilters: readonly WarPivotGridReportFilter[] | undefined;
  declare totalsMode: 'visible' | 'all';
  declare allowMultipleFiltersPerField: boolean;
  declare filterEvaluationOrder:
    readonly WarPivotGridEvaluationStage[] | undefined;
  declare filterIndicator: { enabled?: boolean; position?: 'bar' } | undefined;
  declare filterSummaryBar: { enabled?: boolean } | undefined;
  declare filterDescriptions: Readonly<Record<string, string>> | undefined;
  declare stateStorage: WarPivotGridStateStorage | undefined;
  declare stateStorageKey: string;
  declare requestDebounceMs: number;
  declare slicerContainer: HTMLElement | undefined;
  /** @internal */
  declare requestError: string | undefined;
  /** @internal */
  declare filterTick: number;
  private readonly filterModel: PivotFilterModel = this.makeFilterModel();
  declare layoutForm: WarPivotGridLayoutForm;
  declare compactIndent: number;
  declare compactHeaderCaption: string | undefined;
  declare fieldHeaderCaptions: Readonly<Record<string, string>> | undefined;
  declare mergeRepeatedHeaderCells: boolean;
  declare repeatItemLabels: boolean;
  declare repeatItemLabelsStyle: 'repeat' | 'muted';
  declare rowSubtotals: WarPivotGridTotalPlacement | undefined;
  declare rowGrandTotal: WarPivotGridTotalPlacement;
  declare pinGrandTotal: boolean;
  declare grandTotalLabel: string;
  declare subtotalLabelFormat: string;
  declare columnSubtotals: WarPivotGridTotalPlacement | undefined;
  declare columnGrandTotal: WarPivotGridTotalPlacement;
  declare fieldOptions:
    Readonly<Record<string, WarPivotGridFieldOption>> | undefined;
  declare suppressEmptyRows: boolean;
  declare suppressEmptyColumns: boolean;
  declare treatZeroAsEmpty: boolean;
  declare autoSizeColumns: WarPivotGridAutoSize;
  declare autoSizeOn: readonly ('load' | 'expand' | 'dataChange')[] | undefined;
  declare minColumnWidth: number;
  declare maxColumnWidth: number;
  declare resizableColumns: boolean;
  declare resizeGroupMode: 'leaf' | 'proportional';
  declare freezeColumnHeaders: boolean;
  declare stickyOffsetTop: number;
  declare freezeRowHeaders: boolean | number | undefined;
  declare frozenShadow: boolean;
  declare wrapHeaderText: boolean;
  declare headerMaxLines: number;
  declare autoHeaderHeight: boolean;
  declare viewMode: WarPivotGridViewMode;
  declare flatIncludeTotals: boolean;
  declare preserveExpandOnRefresh: boolean;
  declare initialExpandDepth: number | undefined;
  declare headerContextMenu: boolean;
  declare rowHeaderTemplate: WarPivotGridHeaderTemplate | undefined;
  declare columnHeaderTemplate: WarPivotGridHeaderTemplate | undefined;
  declare expandToggleTemplate: WarPivotGridHeaderTemplate | undefined;
  declare subtotalRowTemplate: WarPivotGridHeaderTemplate | undefined;
  /** @internal */
  declare levelMenu:
    { axis: WarPivotGridMemberAxis; level: number } | undefined;
  /** @internal */
  declare widthsTick: number;
  declare label: string;
  declare emptyText: string;
  declare loading: boolean;
  declare result: WarPivotGridResult | undefined;

  private engine: PivotEngine | undefined;
  private lastData: unknown;
  private lastSource: unknown;
  private engineKey = '';
  private calcSig = '';
  private overrides: Record<'rows' | 'columns', Map<string, boolean>> = {
    rows: new Map(),
    columns: new Map(),
  };
  private loader: PivotLoader | undefined;
  private stream: PivotStream | undefined;
  private unsubscribeStream: (() => void) | undefined;
  private session: PivotProviderSession | undefined;
  private workerClient: PivotWorkerClient | undefined;
  private seq = 0;
  private provided: readonly WarPivotGridRecord[] = [];
  /** Field list tree of the active cube. */
  /** @internal */
  cubeFieldList: WarPivotGridCubeField[] = [];
  private activeCube: string | undefined;

  constructor() {
    super();
    this.rows = [];
    this.columns = [];
    this.values = [];
    this.valuesPlacement = 'columns';
    this.showValueHeader = false;
    this.emptyCellText = '';
    this.formatOverrides = [];
    this.conditionalRules = [];
    this.hoverThrottleMs = 50;
    this.rowHeight = 28;
    this.columnWidth = 96;
    this.rowBuffer = 3;
    this.columnBuffer = 2;
    this.estimatedRowHeight = 28;
    this.rowHeightMode = 'fixed';
    this.aggregationCache = true;
    this.timeSliceMs = 0;
    this.maxConcurrentLoads = 4;
    this.loadPriority = 'fifo';
    this.resultGuardMode = 'warn';
    this.fastScrollThreshold = 2000;
    this.errorCellText = '#ERR';
    this.calculatedFields = [];
    this.calculatedItems = [];
    this.allowValueFieldConfig = false;
    this.defaultExpandDepth = -1;
    this.headerSortEnabled = false;
    this.totalsMode = 'visible';
    this.allowMultipleFiltersPerField = false;
    this.stateStorageKey = 'war-pivot-grid:filters';
    this.requestDebounceMs = 150;
    this.filterTick = 0;
    this.layoutForm = 'compact';
    this.compactIndent = 16;
    this.mergeRepeatedHeaderCells = false;
    this.repeatItemLabels = false;
    this.repeatItemLabelsStyle = 'repeat';
    this.rowGrandTotal = 'bottom';
    this.pinGrandTotal = false;
    this.grandTotalLabel = 'Grand Total';
    this.subtotalLabelFormat = '{label} Total';
    this.columnGrandTotal = 'bottom';
    this.suppressEmptyRows = false;
    this.suppressEmptyColumns = false;
    this.treatZeroAsEmpty = false;
    this.autoSizeColumns = 'none';
    this.minColumnWidth = 48;
    this.maxColumnWidth = 480;
    this.resizableColumns = false;
    this.resizeGroupMode = 'leaf';
    this.freezeColumnHeaders = true;
    this.stickyOffsetTop = 0;
    this.frozenShadow = false;
    this.wrapHeaderText = false;
    this.headerMaxLines = 2;
    this.autoHeaderHeight = true;
    this.viewMode = 'pivot';
    this.flatIncludeTotals = false;
    this.preserveExpandOnRefresh = false;
    this.headerContextMenu = true;
    this.widthsTick = 0;
    this.label = 'Pivot grid';
    this.emptyText = 'No data';
    this.loading = false;
    this.layoutController = new PivotLayoutController(this);
  }

  // ------------------------------------------------------------ lifecycle

  protected override willUpdate(changed: PropertyValues): void {
    if (!this.stateBooted && this.hasUpdated === false) this.bootState();
    if (changed.has('dataSource')) this.attachSource();
    if (changed.has('fields') && this.fields)
      this.filterModel.seed(this.fields);
    if (
      changed.has('initialExpandDepth') &&
      this.initialExpandDepth !== undefined
    ) {
      this.defaultExpandDepth = this.initialExpandDepth;
      this.overrides = { rows: new Map(), columns: new Map() };
    }
    if (
      changed.has('rows') ||
      changed.has('columns') ||
      changed.has('values') ||
      changed.has('filterFields')
    )
      this.syncModel();
    const key = ENGINE_KEYS.map((k) =>
      k === 'fields' || k === 'hierarchies'
        ? String(
            ((this as unknown as Record<string, unknown[]>)[k] ?? []).length,
          )
        : JSON.stringify(
            (this as unknown as Record<string, unknown>)[k] ?? null,
          ),
    ).join('|');
    const calcKey = JSON.stringify([
      this.calculatedFields,
      this.expressionLimits,
      [...this.expressionFns.keys()],
    ]);
    const calcChanged =
      (changed.has('calculatedFields') || changed.has('expressionLimits')) &&
      calcKey !== this.calcSig;
    if (calcChanged) this.calcSig = calcKey;
    const configChanged =
      ENGINE_KEYS.some((k) => changed.has(k)) || calcChanged;
    if (
      configChanged &&
      (key !== this.engineKey ||
        changed.has('fields') ||
        changed.has('hierarchies'))
    ) {
      this.engineKey = key;
      this.engine?.dispose();
      this.engine = undefined;
      this.lastData = undefined;
    }
    const data =
      this.serverMode() && this.serverRecords
        ? this.serverRecords
        : (this.dataSource?.data ?? this.data ?? this.provided);
    if (
      !this.dataSource?.provider &&
      (data !== this.lastData || !this.engine)
    ) {
      const refresh = this.engine !== undefined && this.lastData !== undefined;
      this.lastData = data;
      this.bind(data);
      if (refresh) this.refreshExpansion();
    } else if (
      changed.has('filterEvaluationOrder') ||
      changed.has('totalsMode') ||
      changed.has('reportFilters') ||
      changed.has('allowMultipleFiltersPerField') ||
      changed.has('rows') ||
      changed.has('columns') ||
      changed.has('values') ||
      changed.has('filters') ||
      changed.has('nullHandling') ||
      changed.has('numericMode') ||
      changed.has('decimalScale') ||
      changed.has('calculatedItems')
    ) {
      void this.recompute();
    }
    this.toggleAttribute('aria-busy', false);
    this.setAttribute('aria-busy', String(this.loading));
  }

  private readonly onHostKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.layoutController.cancelDrag();
      this.levelMenu = undefined;
    }
    const shortcut = this.a11y?.describeLayoutShortcut ?? 'Alt+L';
    const [mod, key] = shortcut.includes('+')
      ? shortcut.split('+')
      : ['', shortcut];
    if (
      event.key.toLowerCase() === key?.toLowerCase() &&
      (!mod || event[`${mod.toLowerCase()}Key` as 'altKey'])
    ) {
      event.preventDefault();
      this.layoutController.announce(this.describeLayout());
    }
  };

  /** Rows as the accessibility tree sees them: a subtotal is a Total row only at the bottom. */
  private a11yRows(): {
    kind: 'leaf' | 'subtotal' | 'grand';
    node: PivotAxisNode;
    expanded: boolean;
    loading: boolean;
  }[] {
    const bottom = this.rowSubtotals === 'bottom';
    return this.rowItems().map((r) => ({
      kind:
        r.kind === 'grand'
          ? 'grand'
          : r.kind === 'subtotal' && bottom
            ? 'subtotal'
            : 'leaf',
      node: r.node,
      expanded: r.kind !== 'grand' && this.isExpanded('rows', r.node.path),
      loading: this.lazyLoading.has(pivotPathKey(r.node.path)),
    }));
  }

  private a11yHost(): WarPivotGridA11yHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    return {
      get shadowRoot() {
        return self.shadowRoot;
      },
      options: () => this.a11y,
      label: () => this.label,
      labelledBy: () => this.labelledBy,
      locale: () => this.locale,
      rtl: () => this.direction === 'rtl',
      rowFieldCount: () => this.rows.length,
      rowFieldNames: () => [...this.rows],
      rowTree: () => this.result?.rowTree,
      rows: () => this.a11yRows(),
      hasSubtotals: () => this.a11yRows().some((r) => r.kind === 'subtotal'),
      hasGrandTotal: () => this.a11yRows().some((r) => r.kind === 'grand'),
      loading: () => this.loading,
      headerRowCount: () => this.a11yDepth,
      firstRenderedRow: () => this.rowBase,
      emit: (n, d, o) => this.emit(n, d, o),
      toggleRow: (path, open) => this.setMember('rows', [...path], open),
      toggleColumn: (path, open) => this.setMember('columns', [...path], open),
      scrollToRow: (i) => this.scrollToRow(i),
      shiftColumnMember: (key, delta) => {
        const info = this.colPaths.get(key);
        if (!info || !this.result) return false;
        let parent: PivotAxisNode = this.result.colTree;
        for (const k of info.path.slice(0, -1))
          parent = parent.children.find((c) => c.key === k) ?? parent;
        const at = parent.children.findIndex(
          (c) => c.key === info.path[info.path.length - 1],
        );
        return this.reorderMember('columns', info.path, at + delta);
      },
      requestUpdate: () => this.requestUpdate(),
    };
  }

  /** @internal */
  a11yRowCount(): number {
    return this.rowItems().length;
  }

  /** @internal */
  a11yText(key: string, params?: Record<string, string | number>): string {
    return this.a11yCtl.t(key, params);
  }

  /** Registers a bundle of accessibility strings for a locale. */
  static registerLocale(
    code: string,
    bundle: Partial<Record<string, string>>,
  ): void {
    registerA11yLocale(code, bundle);
  }

  /** The active keyboard bindings, grouped by area (live configuration). */
  getShortcuts(): Record<
    string,
    { action: string; key: string; area: string }[]
  > {
    return this.a11yCtl.shortcuts.grouped();
  }

  /** Remaps an action; returns an error text when it conflicts or is a bare character key. */
  remapShortcut(action: string, key: string): string | undefined {
    const err = this.a11yCtl.shortcuts.remap(action, key);
    if (err) this.a11yCtl.announce(err, 'assertive');
    else this.emit('shortcut-remapped', { action, key });
    return err;
  }

  /** Opens the context menu at a logical cell (0-based) with the built-in actions. */
  openCellMenu(row: number, col: number): boolean {
    return this.a11yCtl.openMenuAt(row, col);
  }

  /** Lists contrast failures of the built-in token pairs and of the given extra pairs. */
  auditContrast(
    extra: readonly WarPivotGridContrastPair[] = [],
  ): WarPivotGridContrastIssue[] {
    const issues = auditContrast([...themeContrastPairs(this), ...extra]);
    if (issues.length) this.emit('contrast-warning', { issues });
    return issues;
  }

  /** Runs the custom pivot accessibility rules; no network, no telemetry. */
  runA11yAudit(): WarPivotGridA11yViolation[] {
    return runPivotA11yRules(this.shadowRoot as ShadowRoot);
  }

  /** Opens the member filter of a field (dialog with focus on the search box). */
  openFilter(field: string): void {
    this.layoutController.openFilter(field);
  }

  private i18nTexts(): WarPivotGridTexts {
    const o = this.i18n ?? {};
    this.texts.configure({
      locale: this.locale || 'en',
      ...(o.fallbackLocales ? { fallbackLocales: o.fallbackLocales } : {}),
      ...(o.localeOverrides ? { overrides: o.localeOverrides } : {}),
      ...(o.missingKeyHandler
        ? { missingKeyHandler: o.missingKeyHandler }
        : {}),
      ...(o.pseudoLocale ? { pseudo: o.pseudoLocale } : {}),
    });
    return this.texts;
  }

  /** A UI string of the active locale pack, with ICU-style parameters. */
  getLocalizedText(
    key: string,
    params?: Record<string, string | number>,
  ): string {
    return this.i18nTexts().text(key, params);
  }

  /** Keys that were asked for and are missing from every pack. */
  getMissingKeys(): string[] {
    return this.texts.keys();
  }

  /** Registers a locale pack for every grid. */
  static registerLocalePack(
    code: string,
    pack: Partial<Record<string, string>>,
  ): void {
    registerLocalePack(code, pack);
  }

  /**
   * Switches the locale without losing state; loads the pack first when a
   * localeLoader is set. Returns false when a before-locale-change handler cancelled it.
   */
  async switchLocale(code: string): Promise<boolean> {
    const from = this.locale;
    const go = this.emit(
      'before-locale-change',
      { from, to: code },
      { cancelable: true },
    );
    if (!go) return false;
    const loader = this.i18n?.localeLoader;
    if (loader) {
      try {
        registerLocalePack(code, await loader(code));
      } catch (error) {
        this.emit('locale-load-error', { locale: code, error: String(error) });
        return false;
      }
    }
    this.setLocale(code);
    return true;
  }

  /** Formats a measure value with the locale and the measure format options. */
  formatLocaleValue(
    value: number | null | undefined,
    measureId?: string,
  ): string {
    const o = this.i18n;
    const opts = {
      ...(o?.numberingSystem ? { numberingSystem: o.numberingSystem } : {}),
      ...(measureId ? o?.formatOptions?.[measureId] : {}),
    };
    return formatNumberValue(value, this.locale, opts, (m) =>
      devWarn('war-pivot-grid', m, true),
    );
  }

  /** Locale label of a date group. */
  getDateGroupLabel(date: Date, grouping: WarPivotGridDateGrouping): string {
    const o = this.i18n;
    const cal = o?.fiscalCalendar;
    if (grouping === 'fiscalYear')
      return cal?.type === 'retail'
        ? `FY${retailPosition(date, cal).fiscalYear}`
        : `FY${fiscalYearOf(date, cal)}`;
    if (grouping === 'fiscalQuarter')
      return cal?.type === 'retail'
        ? `Q${retailPosition(date, cal).quarter}`
        : `Q${fiscalQuarterOf(date, cal)}`;
    if (grouping === 'week')
      return String(
        weekNumber(
          date,
          typeof o?.weekStart === 'number'
            ? o.weekStart
            : localeWeekStart(this.locale),
          o?.weekNumbering ?? 'locale',
        ),
      );
    return dateGroupLabel(date, grouping, this.locale, {
      ...(o?.timeZone ? { timeZone: o.timeZone } : {}),
      ...(o?.dateFormatOptions
        ? { dateFormatOptions: o.dateFormatOptions }
        : {}),
    });
  }

  /** Member labels in the collation order of the locale. */
  sortMemberLabels(
    labels: readonly string[],
    direction: 'asc' | 'desc' = 'asc',
  ): string[] {
    return sortMembersByLocale(
      labels,
      this.locale,
      this.i18n?.collator,
      direction,
    );
  }

  /** Member text isolated for mixed-direction content. */
  isolateMember(text: string): string {
    return this.i18n?.bidiIsolation === false ? text : isolateBidi(text);
  }

  /** Locale-aware match of a member label against a search query. */
  matchesMember(label: string, query: string): boolean {
    const o = this.i18n;
    return matchMember(label, query, {
      locale: o?.searchLocale ?? this.locale,
      ...(o?.searchSensitivity ? { sensitivity: o.searchSensitivity } : {}),
      ...(o?.matchMode ? { mode: o.matchMode } : {}),
    });
  }

  /** CSV delimiter, BOM and sheet direction that match the locale. */
  getLocaleExportDefaults(): WarPivotGridLocaleExport {
    return localeExportDefaults(this.locale, this.i18n?.export);
  }

  /** A CSV line using the locale delimiter. */
  toLocaleCsvLine(fields: readonly string[]): string {
    const d = this.getLocaleExportDefaults().csvDelimiter;
    return fields.map((f) => csvField(f, d)).join(d);
  }

  /** Root ARIA attributes and the rendered row window, for inspection. */
  getAriaSnapshot(): WarPivotGridAriaSnapshot {
    return this.a11yCtl.getAriaSnapshot();
  }

  /** The ordered row and column header texts that name a logical cell (0-based). */
  getCellHeaders(row: number, col: number): WarPivotGridCellHeaders {
    return this.a11yCtl.getCellHeaders(row, col);
  }

  /** The cell holding the roving tab stop, in 0-based logical coordinates. */
  getFocusedCell(): WarPivotGridNavPos | undefined {
    return this.a11yCtl.getFocusedCell();
  }

  /** Moves keyboard focus to a logical cell (0-based, header rows included). */
  focusCellA11y(row: number, col: number): void {
    this.a11yCtl.focusCell(row, col);
  }

  /** Scrolls a logical cell fully into view below sticky headers. */
  scrollCellIntoView(row: number, col: number): void {
    this.a11yCtl.scrollCellIntoView(row, col);
  }

  private lazyLoading = new Set<string>();

  /** @internal */
  announceMessage(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    this.a11yCtl.announce(message, politeness);
  }

  private calcStartedAt = 0;
  private a11yCalcStart(): void {
    this.calcStartedAt = Date.now();
    this.emit('calculation-start', {});
    if (this.a11y)
      this.a11yCtl.announcer.startWork(this.a11yCtl.t('stillWorking'));
  }
  private a11yCalcEnd(): void {
    this.emit('calculation-end', {
      durationMs: Date.now() - this.calcStartedAt,
    });
    if (!this.a11y) return;
    this.a11yCtl.announcer.endWork();
    const rows = this.a11yRows().length;
    const cols = this.colItems().length;
    this.a11yCtl.announce(this.a11yCtl.summary(rows, cols));
  }
  private a11yCalcFail(error: unknown): void {
    this.emit('calculation-end', { error: String(error) });
    this.a11yCtl.announcer.endWork();
    if (this.a11y)
      this.a11yCtl.announce(
        this.a11yCtl.t('calcError', {
          error: String((error as Error)?.message ?? error),
        }),
        'assertive',
      );
  }

  /** Moves a field to a position inside its current area. */
  reorderField(id: string, index: number): boolean {
    const info = this.layoutController.model.fieldInfo(id);
    if (!info?.area) return false;
    return this.moveField(id, info.area, index);
  }

  /** Puts a member at a position among its siblings (custom member order). */
  reorderMember(
    axis: 'rows' | 'columns',
    path: readonly string[],
    index: number,
  ): boolean {
    const tree = axis === 'rows' ? this.result?.rowTree : this.result?.colTree;
    if (!tree || path.length === 0) return false;
    let parent: PivotAxisNode = tree;
    for (const k of path.slice(0, -1)) {
      const next = parent.children.find((c) => c.key === k);
      if (!next) return false;
      parent = next;
    }
    const keys = parent.children.map((c) => c.key);
    const from = keys.indexOf(path[path.length - 1] as string);
    const field = (axis === 'rows' ? this.rows : this.columns)[path.length - 1];
    if (from < 0 || !field || !this.allowMemberReorder()) return false;
    const to = Math.max(0, Math.min(keys.length - 1, index));
    keys.splice(to, 0, ...keys.splice(from, 1));
    this.setFieldSort(field, { mode: 'custom', customOrder: keys });
    this.emit('member-reordered', { axis, path: [...path], index: to });
    this.a11yCtl.announce(
      this.a11yCtl.t('reordered', {
        name: String(path[path.length - 1]),
        pos: to + 1,
        size: keys.length,
      }),
    );
    return true;
  }

  private allowMemberReorder(): boolean {
    return this.a11y?.allowMemberReorder !== false;
  }

  /** Sorts the columns by a measure, or clears the sort with `none`. */
  sortBy(
    axis: 'rows' | 'columns',
    measure: string,
    direction: 'asc' | 'desc' | 'none',
  ): void {
    const field = this.rows[0];
    if (!field) return;
    if (direction === 'none') this.setFieldSort(field, undefined);
    else
      this.setFieldSort(field, {
        mode: 'value',
        measure,
        columnPath: [],
        order: direction,
      });
    this.emit('sort-changed', { axis, measure, direction });
    this.a11yCtl.announce(
      this.a11yCtl.t(
        direction === 'asc'
          ? 'sortedAsc'
          : direction === 'desc'
            ? 'sortedDesc'
            : 'sortedNone',
      ) + `: ${measure}`,
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.a11yCtl.dispose();
    this.removeEventListener('keydown', this.onHistoryKey);
    this.teardownState();
    this.unbindChart();
    clearTimeout(this.stateTimer);
    this.removeEventListener('keydown', this.onHostKey);
    this.layoutController.dispose();
    for (const c of this.rendered.values()) this.safeDestroy(c);
    this.rendered = new Map();
    this.detachSource();
    this.workerClient?.dispose();
    this.engine?.dispose();
    this.engine = undefined;
    this.lastData = undefined;
    this.lastSource = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.onHostKey);
    this.addEventListener('keydown', this.onHistoryKey);
    if (this.layoutPersistence?.enabled) void this.layoutController.restore();
    if (this.hasUpdated && this.dataSource) this.attachSource();
  }

  private config(): PivotEngineConfig {
    const c: Record<string, unknown> = {};
    for (const k of ENGINE_KEYS) {
      const v = (this as unknown as Record<string, unknown>)[k];
      if (v !== undefined) c[k] = v;
    }
    const compiled = this.compiledCalc();
    if (compiled.fields.length)
      c['fields'] = [...(this.fields ?? []), ...compiled.fields];
    return c;
  }

  private calcCache:
    | { key: string; out: ReturnType<typeof compileCalculatedFields> }
    | undefined;
  private customAggregates = new Map<
    string,
    { def: WarPivotGridAggregator; override: boolean }
  >();
  private expressionFns = new Map<
    string,
    {
      fn: WarPivotGridExpressionFunction;
      sig: WarPivotGridExpressionFunctionSignature;
    }
  >();

  private compiledCalc() {
    const key = JSON.stringify([
      this.calculatedFields,
      this.expressionLimits,
      [...this.expressionFns.keys()],
    ]);
    if (this.calcCache?.key === key) return this.calcCache.out;
    const known = this.engine
      ? new Set(Object.keys(this.engine.getInferredSchema()))
      : undefined;
    const out = compileCalculatedFields(this.calculatedFields, {
      ...(known ? { known } : {}),
      ...(this.expressionLimits ? { limits: this.expressionLimits } : {}),
      functions: Object.fromEntries(
        [...this.expressionFns].map(([k, v]) => [k.toUpperCase(), v]),
      ),
    });
    this.calcCache = { key, out };
    return out;
  }

  /** Diagnostics of the calculated fields, by field name. */
  getCalculatedFieldDiagnostics(): Record<
    string,
    WarPivotGridExpressionDiagnostic[]
  > {
    return this.compiledCalc().diagnostics;
  }

  private currentLayout(): WarPivotGridLayout {
    const filters: Record<string, WarPivotGridMemberFilter> = {
      ...this.filters,
    };
    for (const [field, f] of this.fieldFilters)
      filters[field] =
        f.type === 'include' ? { include: f.values } : { exclude: f.values };
    const measures = this.compiledCalc().measures;
    const values = this.values.map((v) => {
      const e = measures.get(v.field);
      return e ? { ...v, expression: e } : v;
    });
    const recordFilter = this.serverMode()
      ? undefined
      : this.filterModel.predicate();
    return {
      rows: this.rows,
      columns: this.columns,
      values,
      ...(recordFilter ? { recordFilter } : {}),
      ...(Object.keys(filters).length && !this.serverMode() ? { filters } : {}),
      ...(this.nullHandling ? { nullHandling: this.nullHandling } : {}),
      ...(this.numericMode ? { numericMode: this.numericMode } : {}),
      ...(this.decimalScale === undefined
        ? {}
        : { decimalScale: this.decimalScale }),
      ...(this.calculatedItems.length
        ? { calculatedItems: this.calculatedItems }
        : {}),
      ...(this.expressionLimits
        ? { expressionLimits: this.expressionLimits }
        : {}),
    };
  }

  // ----------------------------------------------------- layout controller

  /** Schema fields with their rules, for the layout surfaces. */
  private defsCache:
    | {
        fields: unknown;
        engine: unknown;
        version: number;
        list: FieldDef[];
        map: Map<string, FieldDef>;
      }
    | undefined;

  private defs(): NonNullable<WarPivotGrid['defsCache']> {
    const version = this.engine?.schemaVersion ?? 0;
    const c = this.defsCache;
    if (
      c &&
      c.fields === this.fields &&
      c.engine === this.engine &&
      c.version === version
    )
      return c;
    const defs = new Map((this.fields ?? []).map((f) => [f.name, f]));
    const schema = this.engine?.getInferredSchema() ?? {};
    const names = [...new Set([...Object.keys(schema), ...defs.keys()])];
    const list = names.map((name): FieldDef => {
      const d = defs.get(name);
      return {
        name,
        ...(d?.caption ? { caption: d.caption } : {}),
        ...(d?.displayFolder ? { displayFolder: d.displayFolder } : {}),
        ...(d?.allowedAreas ? { allowedAreas: d.allowedAreas } : {}),
        ...(d?.allowRemove === undefined ? {} : { allowRemove: d.allowRemove }),
        ...(schema[name] ? { dataType: schema[name].type } : {}),
        visible: d?.visible !== false,
      };
    });
    return (this.defsCache = {
      fields: this.fields,
      engine: this.engine,
      version,
      list,
      map: new Map(list.map((f) => [f.name, f])),
    });
  }

  /** Schema fields with their rules, for the layout surfaces. */
  /** @internal */
  get fieldDefs(): FieldDef[] {
    return this.defs().list;
  }

  /** @internal */
  get fieldDefMap(): Map<string, FieldDef> {
    return this.defs().map;
  }

  /** Applies the layout model to the engine properties. */
  /** @internal */
  pushLayout(layout: WarPivotGridLayoutState): void {
    this.rows = [...layout.rows];
    this.columns = [...layout.columns];
    this.filterFields = [...layout.filters];
    const old = [...this.values];
    this.values = layout.values.map((v) => {
      const at = old.findIndex((p) => p.field === v.field);
      const prev = at >= 0 ? old.splice(at, 1)[0] : undefined;
      return {
        ...(prev ?? {}),
        field: v.field,
        ...(v.summaryType ? { aggregate: v.summaryType } : {}),
        ...(v.caption ? { caption: v.caption } : {}),
      };
    });
    this.requestUpdate();
  }

  private layoutFromProps(): WarPivotGridLayoutState {
    const ids = new Set<string>();
    return {
      ...emptyLayout(),
      rows: [...this.rows],
      columns: [...this.columns],
      filters: [...(this.filterFields ?? [])],
      values: this.values.map((v) => {
        let id = v.field;
        for (let n = 2; ids.has(id); n += 1) id = `${v.field}#${n}`;
        ids.add(id);
        return {
          id,
          field: v.field,
          ...(v.aggregate ? { summaryType: v.aggregate } : {}),
          ...(v.caption ? { caption: v.caption } : {}),
        };
      }),
    };
  }

  private syncModel(): void {
    const next = this.layoutFromProps();
    const project = (l: WarPivotGridLayoutState) =>
      JSON.stringify([
        l.rows,
        l.columns,
        l.filters,
        l.values.map((v) => [
          v.field,
          v.summaryType ?? null,
          v.caption ?? null,
        ]),
      ]);
    if (project(next) !== project(this.layoutController.model.applied))
      this.layoutController.model.seed(next);
  }

  /** @internal */
  fieldMembers(field: string) {
    const remote = this.remoteMembers.get(field);
    if (this.serverMode() && this.dataSource?.fetchMembers) {
      if (!remote) this.fetchPopupMembers(field, '');
      return remote ?? [];
    }
    const members = this.engine?.getFieldMembers(field) ?? [];
    const cfg = this.filterModel.getSort(field);
    if (!cfg || cfg.mode === 'value') return members;
    const byKey = new Map(members.map((m) => [m.key, m]));
    const nodes = members.map((m) => ({
      key: m.key,
      label: m.label,
      path: [m.key],
      depth: 1,
      level: field,
      children: [],
    }));
    const sorted = sortNodes(nodes, cfg, {
      locale: this.sortLocale,
      measure: () => undefined,
      firstIndex: (n) => this.firstIndexer()(field, n.key, n.label),
      onError: () => undefined,
      warn: () => undefined,
    });
    return sorted.map((n) => byKey.get(n.key) as (typeof members)[number]);
  }

  private readonly remoteMembers = new Map<
    string,
    { key: string; label: string; value: unknown }[]
  >();

  /** @internal */
  fetchPopupMembers(field: string, search: string): void {
    const source = this.dataSource;
    if (!this.serverMode() || !source?.fetchMembers) return;
    void source
      .fetchMembers({
        fieldId: field,
        search,
        offset: 0,
        limit: 200,
        contextFilters: this.filterModel.filterState(),
      })
      .then((list) => {
        this.remoteMembers.set(field, [...list]);
        this.requestUpdate();
      })
      .catch((error: unknown) =>
        this.emit('request-error', { error: String(error) }),
      );
  }

  /** @internal */
  applyMemberFilter(
    field: string,
    filter: { type: 'include' | 'exclude'; values: unknown[] } | undefined,
  ): boolean {
    if (!filter)
      return this.filterModel.hasFilter(field)
        ? this.filterModel.clearFilter(field)
        : true;
    return this.filterModel.applyFilter(
      field,
      filter.type === 'include'
        ? { type: 'members', include: filter.values }
        : { type: 'members', exclude: filter.values },
    );
  }

  /** @internal */
  applyLabelFilter(field: string, filter: unknown): boolean {
    return this.filterModel.applyFilter(field, filter as WarPivotGridFilter);
  }

  /** Recomputes after a field filter changed. */
  /** @internal */
  refilter(): void {
    void this.recompute();
    this.requestUpdate();
  }

  /** @internal */
  warn(message: string): void {
    devWarn('war-pivot-grid', message, true);
  }

  showFieldList(): void {
    this.layoutController.show();
  }

  hideFieldList(): void {
    this.layoutController.hide();
  }

  getLayout(): WarPivotGridLayoutState {
    return this.layoutController.model.getLayout();
  }

  setLayout(
    layout: Partial<WarPivotGridLayoutState>,
    options: { source?: WarPivotGridLayoutSource; strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    return this.layoutController.model.setLayout(layout, options);
  }

  moveField(id: string, area: WarPivotGridArea, index?: number): boolean {
    return this.layoutController.moveField(id, area, index, 'api');
  }

  removeField(id: string): WarPivotGridLayoutResult {
    return this.layoutController.model.removeField(id);
  }

  addField(
    config: { field: string; summaryType?: string; caption?: string },
    area: WarPivotGridArea,
    index?: number,
  ): WarPivotGridLayoutResult {
    return this.layoutController.model.addField(config, area, index);
  }

  beginLayoutUpdate(): void {
    this.layoutController.model.beginLayoutUpdate();
  }

  endLayoutUpdate(): WarPivotGridLayoutResult {
    return this.layoutController.model.endLayoutUpdate();
  }

  applyPendingLayout(): WarPivotGridLayoutResult {
    return this.layoutController.model.applyPending();
  }

  discardPendingLayout(): void {
    this.layoutController.model.discardPending();
    this.requestUpdate();
  }

  hasPendingLayout(): boolean {
    return this.layoutController.model.hasPending();
  }

  undoLayout(): WarPivotGridLayoutResult {
    return this.layoutController.model.undo();
  }

  redoLayout(): WarPivotGridLayoutResult {
    return this.layoutController.model.redo();
  }

  canUndoLayout(): boolean {
    return this.layoutController.model.canUndo();
  }

  canRedoLayout(): boolean {
    return this.layoutController.model.canRedo();
  }

  applyPreset(
    name: string,
    options: { strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    const res = this.layoutController.applyPreset(name, options);
    if (res.ok) this.activePreset = name;
    return res;
  }

  /** The text announced to screen readers after a layout change. */
  describeLayout(): string {
    return this.layoutController.describeLayout();
  }

  resetCaption(field: string): void {
    this.layoutController.resetCaption(field);
  }

  setFieldCaption(field: string, caption: string): boolean {
    return this.layoutController.setCaption(field, caption);
  }

  openValueFieldSettings(id: string): void {
    this.layoutController.openValueSettings(id);
  }

  openFieldFilter(field: string): void {
    this.layoutController.openFilter(field);
  }

  clearFieldFilter(field: string): void {
    this.layoutController.clearFieldFilter(field);
  }

  clearPersistedLayout(): Promise<void> {
    return this.layoutController.clearPersisted();
  }

  /** Builds the engine for `records` and computes. */
  private bind(records: readonly WarPivotGridRecord[], keep?: Snapshot): void {
    this.engine?.dispose();
    const engine = new PivotEngine(this.config());
    this.engine = engine;
    const forward = (name: string, event: string) =>
      engine.on(name, (detail) => this.emit(event, detail));
    forward('schemaInferred', 'schema-inferred');
    forward('dataQualityIssues', 'data-quality-issues');
    forward('changesApplied', 'changes-applied');
    forward('layoutRejected', 'layout-rejected');
    engine.on('aggregated', (detail) => {
      this.precisionIds.clear();
      this.emit('aggregation-complete', detail);
    });
    forward('cellError', 'cell-error');
    engine.on('precisionWarning', (detail) => {
      const d = detail as { id?: string; field?: string; cells?: string[] };
      this.precisionIds.set(d.id ?? d.field ?? '', d.cells?.length ?? 0);
      this.requestUpdate();
      this.emit('precision-warning', detail);
    });
    forward('aggregateRegistered', 'aggregate-registered');
    for (const [name, c] of this.customAggregates)
      engine.registerAggregator(name, c.def, { override: c.override });
    for (const [name, f] of this.expressionFns)
      engine.registerExpressionFunction(name, f.fn, f.sig);
    engine.setData(records);
    if (keep?.o.filters) this.pruneFilters(keep.filters);
    const rejected = engine.setLayout(this.currentLayout()).rejected;
    for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
    this.emit('data-loaded', { count: records.length });
    for (const [field, diags] of Object.entries(
      this.compiledCalc().diagnostics,
    ))
      for (const d of diags) this.emit('calc-field-error', { field, ...d });
    if (keep) this.reconcile(keep);
    this.publish();
  }

  /** Keeps the filters on fields that still exist. */
  private pruneFilters(old: Record<string, WarPivotGridMemberFilter>): void {
    const known = new Set(this.engine?.getFieldList().map((f) => f.name));
    this.filters = Object.fromEntries(
      Object.entries(old).filter(([f]) => known.has(f)),
    );
  }

  private publish(): void {
    const engine = this.engine;
    if (!engine) return;
    if (this.worker?.enabled || this.computeMode === 'worker') {
      this.emit('compute-start', { mode: 'worker' });
      this.a11yCalcStart();
      void this.workerCompute()
        .then(() => {
          this.emit('compute-end', { mode: 'worker' });
          this.a11yCalcEnd();
        })
        .catch((error: unknown) => this.a11yCalcFail(error));
      return;
    }
    this.a11yCalcStart();
    try {
      this.result = this.post(engine.compute());
    } catch (error) {
      this.a11yCalcFail(error);
      throw error;
    }
    this.report();
    this.a11yCalcEnd();
  }

  private async recompute(): Promise<void> {
    if (this.dataSource?.provider) return this.providerLoad();
    const engine = this.engine;
    if (!engine) return;
    if (!this.guardOk()) return;
    if (this.timeSliceMs > 0) return this.slicedCompute();
    const rejected = engine.setLayout(this.currentLayout()).rejected;
    for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
    this.publish();
  }

  private report(): void {
    if (this.instrumentation?.enabled && this.engine)
      this.emit('performance-report', this.engine.getPerformanceReport());
  }

  private async workerCompute(): Promise<void> {
    const id = ++this.seq;
    this.workerClient ??= new PivotWorkerClient({
      ...this.worker,
      onStatus: (s) => this.emit('worker-status', s),
      onProgress: (phase) => this.emit('compute-progress', { phase }),
    });
    const engine = this.engine as PivotEngine;
    const result = await this.workerClient.compute(
      {
        ...this.config(),
        fields: this.fields?.map((f) => ({ ...f, calculate: undefined })),
      },
      this.dataSource?.data ?? this.data ?? this.provided,
      this.currentLayout(),
      () => engine.compute(),
    );
    if (id === this.seq) this.result = this.post(result);
  }

  // -------------------------------------------------------------- sources

  private detachSource(): void {
    this.loader?.cancel();
    this.unsubscribeStream?.();
    this.unsubscribeStream = undefined;
    this.stream?.dispose();
    this.stream = undefined;
    this.session?.dispose();
    this.session = undefined;
  }

  private attachSource(): void {
    this.detachSource();
    const ds = this.dataSource;
    if (!ds) return;
    if (ds.load) {
      this.loader = new PivotLoader({
        load: ds.load,
        onStart: () => {
          this.loading = true;
          this.emit('load-start', {});
        },
        onLoaded: (records) => {
          this.provided = records;
          this.lastData = undefined;
          this.requestUpdate();
        },
        onError: (error) => this.emit('data-error', { error }),
        onEnd: (reason) => {
          this.loading = false;
          this.emit('load-end', { reason });
        },
      });
      void this.loader.load(ds.params);
    }
    if (ds.stream && this.recordKey) {
      const s = ds.stream;
      this.stream = new PivotStream({
        recordKey: this.recordKey,
        ...(s.flushInterval === undefined
          ? {}
          : { flushInterval: s.flushInterval }),
        ...(s.maxBatchSize === undefined
          ? {}
          : { maxBatchSize: s.maxBatchSize }),
        ...(s.maxBuffer === undefined ? {} : { maxBuffer: s.maxBuffer }),
        ...(s.overflowPolicy === undefined
          ? {}
          : { overflowPolicy: s.overflowPolicy }),
        apply: (batch) => {
          const key = this.recordKey as string;
          const changes = streamToChanges(
            batch,
            key,
            (k) => this.engine?.hasKey(k) ?? false,
          );
          const res = this.engine?.applyChanges(changes);
          if (res && !res.applied)
            this.emit('data-error', { error: res.issues.join('; ') });
          else this.publish();
        },
        onStatus: (status) => this.emit('stream-status', status),
      });
      this.unsubscribeStream = s.subscribe((m) => this.stream?.push(m));
    }
    if (ds.provider) void this.providerConnect();
  }

  private async providerConnect(): Promise<void> {
    const ds = this.dataSource;
    if (!ds?.provider) return;
    const session = new PivotProviderSession(ds.provider);
    this.session = session;
    try {
      const caps = await session.connect();
      if (caps.cube) await this.cubeSelect(ds.cube);
      await this.providerLoad();
    } catch (error) {
      this.emit('provider-error', { error });
    }
  }

  private async cubeSelect(cube: string | undefined): Promise<void> {
    const provider = this.dataSource?.provider as CubeProvider | undefined;
    if (!provider?.getCubes || !cube) return;
    const meta = await provider.getCubeMetadata(cube);
    const previous = this.activeCube;
    this.cubeFieldList = cubeFields(meta);
    this.activeCube = cube;
    if (previous && previous !== cube) {
      this.rows = [];
      this.columns = [];
      this.values = [];
      this.overrides = { rows: new Map(), columns: new Map() };
      this.emit('state-reconciled', {
        reason: 'cube-changed',
        from: previous,
        to: cube,
      });
    }
  }

  private async providerLoad(): Promise<void> {
    const session = this.session;
    if (!session) return;
    const id = ++this.seq;
    this.loading = true;
    try {
      const result = await loadProviderResult(session, this.currentLayout(), {
        rows: this.expandedKeys('rows'),
        columns: this.expandedKeys('columns'),
      });
      if (id === this.seq) this.result = this.post(result);
    } catch (error) {
      this.emit('provider-error', { error });
    } finally {
      if (id === this.seq) this.loading = false;
    }
  }

  private expandedKeys(axis: 'rows' | 'columns'): Set<string> {
    return new Set(
      [...this.overrides[axis]].filter(([, v]) => v).map(([k]) => k),
    );
  }

  /** Reloads from the async source with the last parameters. */
  reload(): Promise<void> {
    if (this.loader) return this.loader.reload();
    return this.dataSource?.provider ? this.providerLoad() : Promise.resolve();
  }

  /** Cancels a running async load. */
  cancelLoad(): void {
    this.loader?.cancel();
  }

  pauseStream(): void {
    this.stream?.pause();
  }

  resumeStream(): void {
    this.stream?.resume();
  }

  /** Forces buffered stream messages out now. */
  flushStream(): void {
    this.stream?.flush();
  }

  // ----------------------------------------------------------- public API

  /** Replaces the data, optionally keeping expansion, filters and sort. */
  setData(
    records: readonly WarPivotGridRecord[],
    options: WarPivotGridPreserveState | undefined = this.preserveState,
  ): void {
    const keep = options ? this.snapshotState(options) : undefined;
    this.lastData = records;
    this.data = records;
    this.bind(records, keep);
  }

  private snapshotState(o: WarPivotGridPreserveState): Snapshot {
    const scroller = this.shadowRoot?.querySelector('.scroller');
    const anchor =
      this.shadowRoot?.querySelector<HTMLElement>('tbody tr[data-key]');
    return {
      o,
      rows: new Map(this.overrides.rows),
      columns: new Map(this.overrides.columns),
      filters: { ...(this.filters ?? {}) },
      scrollTop: scroller?.scrollTop ?? 0,
      anchor: anchor?.dataset['key'],
    };
  }

  private reconcile(s: Snapshot): void {
    const result = this.engine?.compute();
    const droppedExpansion: string[] = [];
    const droppedFilters: string[] = [];
    if (s.o.expansion) {
      for (const axis of ['rows', 'columns'] as const) {
        const tree = axis === 'rows' ? result?.rowTree : result?.colTree;
        const exists = new Set<string>();
        const walk = (n: PivotAxisNode) => {
          exists.add(pivotPathKey(n.path));
          n.children.forEach(walk);
        };
        if (tree) walk(tree);
        this.overrides[axis] = new Map();
        for (const [k, v] of s.columns && axis === 'columns'
          ? s.columns
          : s.rows)
          if (exists.has(k)) this.overrides[axis].set(k, v);
          else droppedExpansion.push(`${axis}:${k.replaceAll('\u0000', '/')}`);
      }
    } else this.overrides = { rows: new Map(), columns: new Map() };
    if (s.o.filters)
      droppedFilters.push(
        ...Object.keys(s.filters).filter((f) => !(f in (this.filters ?? {}))),
      );
    this.emit('state-reconciled', { droppedExpansion, droppedFilters });
    this.pendingScroll = { top: s.scrollTop, anchor: s.anchor };
  }
  private pendingScroll:
    { top: number; anchor: string | undefined } | undefined;

  applyChanges(changes: WarPivotGridChanges): WarPivotGridChangeResult {
    const res = this.engine?.applyChanges(changes) ?? {
      applied: false,
      issues: ['No data bound'],
      affectedCells: 0,
      durationMs: 0,
      strategy: 'incremental' as const,
    };
    if (res.applied) {
      this.publish();
      this.emit('cache-invalidate', {
        invalidated: res.affectedCells,
        strategy: res.strategy,
      });
    }
    return res;
  }

  getEngine(): PivotEngine | undefined {
    return this.engine;
  }

  getResult(): WarPivotGridResult | undefined {
    return this.result;
  }

  getDataSource(): readonly WarPivotGridRecord[] {
    return this.dataSource?.data ?? this.data ?? this.provided;
  }

  /** A cell value; `valueField` is an index or an id. `raw` skips show values as. */
  getCellValue(
    rowPath: readonly string[] = [],
    colPath: readonly string[] = [],
    valueField: number | string = 0,
    options: { raw?: boolean } = {},
  ): unknown {
    const result = this.result;
    if (!result) return undefined;
    const vi =
      typeof valueField === 'number'
        ? valueField
        : result.values.findIndex((v) => v.id === valueField);
    if (vi < 0) return undefined;
    const key = pivotCellKey(rowPath, colPath);
    if (options.raw && result.raw) return result.raw[key]?.[vi];
    return result.cells[key]?.[vi];
  }

  getCellRecords(
    rowPath: readonly string[] = [],
    colPath: readonly string[] = [],
    options: WarPivotGridCellRecordsOptions = {},
  ): WarPivotGridRecord[] {
    const records =
      this.engine?.getCellRecords(rowPath, colPath, options) ?? [];
    this.emit('cell-drill-through', {
      rowPath,
      colPath,
      count: records.length,
    });
    return records;
  }

  getInferredSchema() {
    return this.engine?.getInferredSchema() ?? {};
  }

  getDataQualityReport() {
    return this.engine?.getDataQualityReport();
  }

  getHierarchyMembers(name: string, path: readonly string[] = []) {
    return this.engine?.getHierarchyMembers(name, path) ?? [];
  }

  getPerformanceReport(): WarPivotGridPerformanceReport | undefined {
    return this.engine?.getPerformanceReport();
  }

  registerAggregator(
    name: string,
    definition: WarPivotGridAggregator,
    options: { override?: boolean } = {},
  ): void {
    this.engine ??= new PivotEngine(this.config());
    this.engine.registerAggregator(name, definition, options);
    this.customAggregates.set(name, {
      def: definition,
      override: options.override === true,
    });
    if (this.result) void this.recompute();
  }

  /** Registers a custom aggregate (init, add, merge, result). */
  registerAggregate(
    name: string,
    definition: WarPivotGridAggregator,
    options: { override?: boolean } = {},
  ): void {
    this.registerAggregator(name, definition, options);
  }

  /** Removes a custom aggregate; fields that use it revert to the default. */
  unregisterAggregate(name: string): boolean {
    this.customAggregates.delete(name);
    const had = this.engine?.unregisterAggregator(name) ?? false;
    if (had) void this.recompute();
    return had;
  }

  registerExpressionFunction(
    name: string,
    fn: WarPivotGridExpressionFunction,
    signature: WarPivotGridExpressionFunctionSignature,
  ): void {
    this.engine?.registerExpressionFunction(name, fn, signature);
    this.expressionFns.set(name, { fn, sig: signature });
    this.calculatedFields = [...this.calculatedFields];
  }

  /** Checks an expression without side effects. */
  validateExpression(
    expression: string,
    options: { scope?: 'row' | 'measure' } = {},
  ): WarPivotGridExpressionValidation {
    const v = validatePivotExpression(expression, {
      measure: options.scope === 'measure',
      ...(this.expressionLimits ? { limits: this.expressionLimits } : {}),
      functions: Object.fromEntries(
        [...this.expressionFns].map(([k, f]) => [k.toUpperCase(), f]),
      ),
    });
    const known = new Set([
      ...Object.keys(this.engine?.getInferredSchema() ?? {}),
      ...this.calculatedFields.map((f) => f.name),
    ]);
    const diagnostics = [...v.diagnostics];
    if (known.size)
      for (const r of v.references)
        if (!known.has(r))
          diagnostics.push({
            code: 'EXPR_UNKNOWN_FIELD',
            message: `Unknown field ${r}`,
            range: { start: 0, end: expression.length },
          });
    return { ...v, valid: diagnostics.length === 0, diagnostics };
  }

  /** Adds a calculated field; an invalid one is rejected with diagnostics. */
  addCalculatedField(
    field: WarPivotGridCalculatedField,
  ): WarPivotGridExpressionValidation {
    const v = this.validateExpression(field.expression, {
      scope: field.scope ?? 'row',
    });
    const names = new Set(this.calculatedFields.map((f) => f.name));
    const diagnostics = [...v.diagnostics];
    if (names.has(field.name))
      diagnostics.push({
        code: 'EXPR_DUPLICATE_NAME',
        message: `Calculated field ${field.name} already exists`,
        range: { start: 0, end: 0 },
      });
    if (diagnostics.length) {
      for (const d of diagnostics)
        this.emit('calc-field-error', { field: field.name, ...d });
      return { ...v, valid: false, diagnostics };
    }
    this.calculatedFields = [...this.calculatedFields, field];
    this.emit('calculated-field-change', { action: 'add', field });
    return v;
  }

  removeCalculatedField(name: string): boolean {
    const field = this.calculatedFields.find((f) => f.name === name);
    if (!field) return false;
    this.calculatedFields = this.calculatedFields.filter((f) => f !== field);
    this.emit('calculated-field-change', { action: 'remove', field });
    return true;
  }

  addCalculatedItem(item: WarPivotGridCalculatedItem): boolean {
    if (
      this.calculatedItems.some(
        (i) => i.field === item.field && i.name === item.name,
      )
    )
      return false;
    this.calculatedItems = [...this.calculatedItems, item];
    this.emit('calculated-item-change', { action: 'add', item });
    return true;
  }

  removeCalculatedItem(field: string, name: string): boolean {
    const item = this.calculatedItems.find(
      (i) => i.field === field && i.name === name,
    );
    if (!item) return false;
    this.calculatedItems = this.calculatedItems.filter((i) => i !== item);
    this.emit('calculated-item-change', { action: 'remove', item });
    return true;
  }

  // ---------------------------------------------------------- value fields

  private valueIds(): string[] {
    const ids = new Set<string>();
    return this.values.map((v) => {
      const base = v.id ?? v.field;
      let id = base;
      for (let n = 2; ids.has(id); n += 1) id = `${base}#${n}`;
      ids.add(id);
      return id;
    });
  }

  getValueField(id: string): WarPivotGridValue | undefined {
    return this.values[this.valueIds().indexOf(id)];
  }

  /** Changes one value field; `war-value-field-changing` can cancel it. */
  setValueField(id: string, patch: Partial<WarPivotGridValue>): boolean {
    const at = this.valueIds().indexOf(id);
    const old = this.values[at];
    if (!old) return false;
    if (
      patch.aggregate &&
      this.allowedAggregates &&
      !this.allowedAggregates.includes(patch.aggregate)
    )
      return false;
    const next: WarPivotGridValue = { ...old, ...patch };
    const agg = next.aggregate ?? 'sum';
    const additive = ['sum', 'count', 'countRows', 'countNonEmpty'].includes(
      agg,
    );
    if (next.showValuesAs?.mode === 'index' && !additive) {
      next.showValuesAs = { ...next.showValuesAs, mode: 'none' };
      this.emit('value-field-notice', {
        id,
        message: 'Index needs an additive aggregate; show values as was reset',
      });
    }
    const ok = this.emit(
      'value-field-changing',
      {
        id,
        oldConfig: old,
        newConfig: next,
      } satisfies WarPivotGridValueFieldChange,
      { cancelable: true },
    );
    if (!ok) return false;
    this.values = this.values.map((v, i) => (i === at ? next : v));
    if (
      (old.showValuesAs?.mode ?? 'none') !== (next.showValuesAs?.mode ?? 'none')
    )
      this.emit('show-values-as-change', {
        id,
        oldMode: old.showValuesAs?.mode ?? 'none',
        newMode: next.showValuesAs?.mode ?? 'none',
      });
    this.emit('value-field-changed', { id, oldConfig: old, newConfig: next });
    return true;
  }

  /** Moves the value fields to rows or columns without re-aggregating. */
  setValuesPlacement(
    placement: WarPivotGridValuesPlacement,
    position?: number,
  ): void {
    const old = this.valuesPlacement;
    this.valuesPlacement = placement;
    this.valuesPosition = position;
    this.emit('values-placement-change', {
      placement,
      oldPlacement: old,
      position: this.clampPosition(),
    });
  }

  private clampPosition(): number | undefined {
    const p = this.valuesPosition;
    if (p === undefined) return undefined;
    const max = this.valuesPlacement === 'rows' ? 0 : this.columns.length;
    const c = Math.min(Math.max(0, p), max);
    if (c !== p)
      devWarn(
        'war-pivot-grid',
        `valuesPosition ${p} was clamped to ${c}`,
        true,
      );
    return c;
  }

  getPivotConfig(): WarPivotGridPivotConfig {
    return {
      version: 1,
      rows: [...this.rows],
      columns: [...this.columns],
      values: this.values.map((v) => ({ ...v })),
      valuesPlacement: this.valuesPlacement,
      valuesPosition: this.valuesPosition,
      calculatedFields: [...this.calculatedFields],
      calculatedItems: [...this.calculatedItems],
    };
  }

  setPivotConfig(config: WarPivotGridPivotConfig): void {
    this.rows = [...config.rows];
    this.columns = [...config.columns];
    this.values = config.values.map((v) => ({ ...v }));
    this.valuesPlacement = config.valuesPlacement;
    this.valuesPosition = config.valuesPosition;
    this.calculatedFields = [...config.calculatedFields];
    this.calculatedItems = [...config.calculatedItems];
  }

  /** @internal */
  declare dialog:
    | {
        id: string;
        draft: Partial<WarPivotGridValue>;
        error?: string;
        opener: Element | null;
      }
    | undefined;

  /** Opens the value field dialog; focus returns to the opener on close. */
  openValueFieldDialog(id: string, opener?: Element | null): void {
    if (!this.getValueField(id)) return;
    this.dialog = {
      id,
      draft: {},
      opener: opener ?? this.activeInside(),
    };
    this.dialogFocus = true;
  }

  closeValueFieldDialog(): void {
    const opener = this.dialog?.opener;
    this.dialog = undefined;
    void this.updateComplete.then(() =>
      (opener as HTMLElement | null)?.focus?.(),
    );
  }

  private dialogFocus = false;

  // ------------------------------------------------------------ expansion

  private axisOf(path: readonly string[]): 'rows' | 'columns' {
    const has = (n: PivotAxisNode | undefined): boolean => {
      let node = n;
      for (const k of path) node = node?.children.find((c) => c.key === k);
      return !!node;
    };
    return has(this.result?.rowTree) ? 'rows' : 'columns';
  }

  isExpanded(axis: 'rows' | 'columns', path: readonly string[]): boolean {
    return (
      this.overrides[axis].get(pivotPathKey(path)) ??
      (this.defaultExpandDepth < 0 || path.length < this.defaultExpandDepth)
    );
  }

  /** Whether a member is expanded. */
  isMemberExpanded(
    axis: WarPivotGridMemberAxis,
    path: readonly string[],
  ): boolean {
    return this.isExpanded(axis, path);
  }

  expandMember(path: readonly string[], axis?: WarPivotGridMemberAxis): void;
  expandMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void;
  expandMember(a: unknown, b?: unknown): void {
    const { axis, path } = this.memberArgs(a, b);
    this.setMember(axis, path, true);
  }

  collapseMember(path: readonly string[], axis?: WarPivotGridMemberAxis): void;
  collapseMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void;
  collapseMember(a: unknown, b?: unknown): void {
    const { axis, path } = this.memberArgs(a, b);
    this.setMember(axis, path, false);
  }

  /** Flips one member without raising the cancelable user event. */
  toggleMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void {
    this.setExpanded(axis, path, !this.isExpanded(axis, path));
  }

  /** Programmatic change that raises the same events as a click. */
  private setMember(
    axis: WarPivotGridMemberAxis,
    path: readonly string[],
    open: boolean,
  ): void {
    if (
      this.isExpanded(axis, path) === open &&
      this.overrides[axis].has(pivotPathKey(path))
    )
      return;
    if (
      !this.emit(
        'member-expanding',
        { axis, path, expanded: open },
        { cancelable: true },
      )
    )
      return;
    this.setExpanded(axis, path, open);
    this.emit(open ? 'member-expanded' : 'member-collapsed', { axis, path });
  }

  private memberArgs(
    a: unknown,
    b: unknown,
  ): { axis: WarPivotGridMemberAxis; path: readonly string[] } {
    if (typeof a === 'string')
      return {
        axis: a as WarPivotGridMemberAxis,
        path: (b as readonly string[]) ?? [],
      };
    const path = a as readonly string[];
    return { axis: (b as WarPivotGridMemberAxis) ?? this.axisOf(path), path };
  }

  private setExpanded(
    axis: 'rows' | 'columns',
    path: readonly string[],
    value: boolean,
  ): void {
    this.overrides[axis].set(pivotPathKey(path), value);
    this.requestUpdate();
    this.autoSizeFor('expand');
    if (this.dataSource?.provider) void this.providerLoad();
  }

  private tree(axis: WarPivotGridMemberAxis): PivotAxisNode | undefined {
    return axis === 'rows' ? this.result?.rowTree : this.result?.colTree;
  }

  /** Expands every member at a level (0 is the outermost). */
  expandLevel(axis: WarPivotGridMemberAxis, levelIndex: number): void {
    this.setLevel(axis, levelIndex, true);
  }

  /** Collapses every member at a level. */
  collapseLevel(axis: WarPivotGridMemberAxis, levelIndex: number): void {
    this.setLevel(axis, levelIndex, false);
  }

  private setLevel(
    axis: WarPivotGridMemberAxis,
    level: number,
    expanded: boolean,
  ): void {
    const tree = this.tree(axis);
    const members = tree ? membersAtLevel(tree, level) : [];
    for (const m of members)
      this.overrides[axis].set(pivotPathKey(m.path), expanded);
    this.requestUpdate();
    this.autoSizeFor('expand');
    this.emit('level-expand-change', {
      axis,
      level,
      expanded,
      count: members.length,
    });
  }

  expandAll(axis?: WarPivotGridMemberAxis): void {
    this.setAll(axis, true);
  }

  collapseAll(axis?: WarPivotGridMemberAxis): void {
    this.setAll(axis, false);
  }

  private setAll(
    axis: WarPivotGridMemberAxis | undefined,
    open: boolean,
  ): void {
    if (!axis) {
      this.defaultExpandDepth = open ? -1 : 0;
      this.overrides = { rows: new Map(), columns: new Map() };
    } else {
      const tree = this.tree(axis);
      const walk = (n: PivotAxisNode) => {
        for (const c of n.children) {
          if (c.children.length)
            this.overrides[axis].set(pivotPathKey(c.path), open);
          walk(c);
        }
      };
      if (tree) walk(tree);
    }
    this.requestUpdate();
    this.autoSizeFor('expand');
    this.emit('expand-all-change', { axis: axis ?? 'both', expanded: open });
  }

  /** Header tree of the rows, with every member and its expand state. */
  getRowHeaderTree(): WarPivotGridHeaderTreeNode[] {
    const t = this.result?.rowTree;
    return t ? headerTree(t, (p) => this.isExpanded('rows', p), false) : [];
  }

  /** Header tree of the columns that are currently visible. */
  getColumnHeaderTree(): WarPivotGridHeaderTreeNode[] {
    const t = this.result?.colTree;
    return t ? headerTree(t, (p) => this.isExpanded('columns', p), true) : [];
  }

  // --------------------------------------------------------------- render

  private isEmptyValue(v: unknown): boolean {
    return v === null || v === undefined || (this.treatZeroAsEmpty && v === 0);
  }

  private emptyAt(rowPath: string[], colPath: string[]): boolean {
    const result = this.result;
    const cells = result?.cells[pivotCellKey(rowPath, colPath)];
    const n = Math.max(1, result?.values.length ?? 0);
    for (let i = 0; i < n; i += 1)
      if (!this.isEmptyValue(cells?.[i])) return false;
    return true;
  }

  private colKey(c: Col): string {
    const base =
      c.kind === 'grand'
        ? 'grand'
        : `${c.node.path.join('/')}${c.kind === 'subtotal' ? '#total' : ''}`;
    return `${base}@${c.vi}`;
  }

  private colItems(): Col[] {
    const result = this.result;
    if (!result) return [];
    const tree = result.colTree;
    const out: Omit<Col, 'vi'>[] = [];
    const fieldSub = (node: PivotAxisNode) =>
      this.fieldOptions?.[node.level]?.subtotals;
    const walk = (
      n: PivotAxisNode,
      labels: string[],
      trail: PivotAxisNode[],
    ) => {
      for (const c of n.children) {
        if (this.suppressEmptyColumns && this.emptyAt([], c.path)) continue;
        const l = [...labels, c.label];
        const t = [...trail, c];
        if (c.children.length && this.isExpanded('columns', c.path)) {
          const place = fieldSub(c) ?? this.columnSubtotals ?? 'bottom';
          const sub = {
            labels: [...l, 'Total'],
            trail: t,
            node: c,
            kind: 'subtotal' as const,
          };
          if (place === 'top') out.push(sub);
          walk(c, l, t);
          if (place === 'bottom') out.push(sub);
        } else out.push({ labels: l, trail: t, node: c, kind: 'leaf' });
      }
    };
    walk(tree, [], []);
    const grand = this.columns.length
      ? {
          labels: ['Grand Total'],
          trail: [] as PivotAxisNode[],
          node: tree,
          kind: 'grand' as const,
        }
      : {
          labels: [] as string[],
          trail: [] as PivotAxisNode[],
          node: tree,
          kind: 'grand' as const,
        };
    const gp = this.columns.length ? this.columnGrandTotal : 'bottom';
    if (gp === 'top') out.unshift(grand);
    else if (gp === 'bottom') out.push(grand);
    const inRows = this.valuesPlacement === 'rows';
    const defs =
      inRows || !result.values.length
        ? [{ caption: '', totalCaption: undefined as string | undefined }]
        : result.values;
    const showCaption =
      !inRows &&
      (defs.length > 1 || !this.columns.length || this.showValueHeader);
    const pos = this.clampPosition();
    const placed = out.map((c) =>
      defs.map((d, vi) => {
        let labels = c.labels;
        if (d.totalCaption && c.kind !== 'leaf')
          labels = [...labels.slice(0, -1), d.totalCaption];
        if (showCaption) {
          const at = Math.min(pos ?? labels.length, labels.length);
          labels = [...labels.slice(0, at), d.caption, ...labels.slice(at)];
        }
        return { ...c, labels, vi };
      }),
    );
    if (!showCaption || pos === undefined || pos >= this.columns.length)
      return placed.flat();
    // value level inside the axis: group the columns by their outer labels
    const groups = new Map<string, Col[]>();
    for (const c of placed.flat()) {
      const key = c.labels.slice(0, pos).join('\u0001');
      const list = groups.get(key) ?? [];
      list.push(c);
      groups.set(key, list);
    }
    const flat: Col[] = [];
    for (const list of groups.values()) {
      const byVi = new Map<number, Col[]>();
      for (const c of list) byVi.set(c.vi, [...(byVi.get(c.vi) ?? []), c]);
      for (const cols of byVi.values()) flat.push(...cols);
    }
    return flat;
  }

  private viewOptions() {
    return {
      form: this.layoutForm,
      rowFields: this.rows,
      fieldOptions: this.fieldOptions ?? {},
      subtotals: this.rowSubtotals,
      grandTotal: this.rows.length ? this.rowGrandTotal : ('bottom' as const),
      repeatLabels: this.repeatItemLabels,
      mergeCells:
        this.mergeRepeatedHeaderCells &&
        !this.repeatItemLabels &&
        !this.rowVirtualization,
      subtotalLabel: this.subtotalLabelFormat,
      grandLabel: this.grandTotalLabel,
      isExpanded: (p: readonly string[]) => this.isExpanded('rows', p),
      isEmpty: this.suppressEmptyRows
        ? (n: PivotAxisNode) => this.emptyAt(n.path, [])
        : undefined,
    };
  }

  /** Narrows the lines to the focused member and moves pinned members first. */
  private focusPins(lines: PivotRowLine[]): PivotRowLine[] {
    let out = lines;
    const fp = this.focusPath;
    if (fp.length) {
      const inside = (p: readonly string[]) => fp.every((k, i) => p[i] === k);
      out = out.filter((l) =>
        l.kind === 'grand'
          ? !!this.drillDown?.focusOriginalContext
          : inside(l.node.path),
      );
    }
    const pins = this.pinning?.enabled ? this.effectivePins() : [];
    if (!pins.length) return out;
    const head: PivotRowLine[] = [];
    for (const p of pins)
      head.push(
        ...out.filter(
          (l) =>
            l.kind !== 'grand' &&
            p.every((k, i) => l.node.path[i] === k) &&
            !head.includes(l),
        ),
      );
    return [...head, ...out.filter((l) => !head.includes(l))];
  }

  private rowItems(): RowItem[] {
    const result = this.result;
    if (!result) return [];
    const lines = this.focusPins(
      buildRowLines(result.rowTree, this.viewOptions()),
    );
    const out: RowItem[] = lines.map((line) => ({
      node: line.node,
      kind: line.kind === 'parent' ? 'leaf' : line.kind,
      vi: 0,
      line,
    }));
    if (this.valuesPlacement !== 'rows' || !result.values.length) return out;
    return out.flatMap((r) =>
      result.values.map((_v, vi) => ({
        ...r,
        vi,
        line: {
          ...r.line,
          cells: r.line.cells.map((c) => ({ ...c, rowspan: 1 })),
        },
      })),
    );
  }

  /** After the data was replaced: keep expand state of paths that still exist, or reset. */
  private refreshExpansion(): void {
    if (!this.preserveExpandOnRefresh) {
      this.overrides = { rows: new Map(), columns: new Map() };
      return;
    }
    const result = this.engine?.compute();
    for (const axis of ['rows', 'columns'] as const) {
      const tree = axis === 'rows' ? result?.rowTree : result?.colTree;
      const exists = new Set<string>();
      const walk = (n: PivotAxisNode) => {
        exists.add(pivotPathKey(n.path));
        n.children.forEach(walk);
      };
      if (tree) walk(tree);
      for (const k of [...this.overrides[axis].keys()])
        if (!exists.has(k)) this.overrides[axis].delete(k);
    }
  }

  private rowCells(
    r: RowItem,
    cell: (r: RowItem, c: PivotHeaderCell, ci: number) => TemplateResult,
  ): (TemplateResult | typeof nothing)[] {
    const out: (TemplateResult | typeof nothing)[] = [];
    let covered = 0;
    r.line.cells.forEach((c, ci) => {
      if (covered > 0) {
        covered -= 1;
        return;
      }
      if (c.rowspan === 0) return;
      out.push(cell(r, c, ci));
      covered = c.colspan - 1;
    });
    return out;
  }

  private userToggle(axis: 'rows' | 'columns', node: PivotAxisNode): void {
    const open = this.isExpanded(axis, node.path);
    const go = this.emit(
      'member-expand-change',
      { axis, path: node.path, expanded: !open },
      { cancelable: true },
    );
    if (!go) return;
    this.setMember(axis, node.path, !open);
    this.emit(open ? 'member-collapse' : 'member-expand', {
      axis,
      path: node.path,
    });
  }

  // ------------------------------------------------- filters, sorts, server

  private makeFilterModel(): PivotFilterModel {
    return new PivotFilterModel({
      engineConfig: () => this.config(),
      records: () => this.engine?.getRecords() ?? this.getDataSource(),
      rows: () => this.rows,
      columns: () => this.columns,
      values: () => this.values,
      memberFilters: () => this.fieldFilters,
      setMemberFilter: (f, v) => {
        if (v) this.fieldFilters.set(f, v);
        else this.fieldFilters.delete(f);
      },
      reportFilters: () => this.reportFilters ?? [],
      allowMultiple: () => this.allowMultipleFiltersPerField,
      order: () => this.filterEvaluationOrder ?? DEFAULT_ORDER,
      locale: () => this.sortLocale,
      emit: (name, detail, cancelable) =>
        this.emit(name, detail, { cancelable: !!cancelable }),
      warn: (m) => devWarn('war-pivot-grid', m, true),
      changed: () => this.filtersChanged(),
      locked: (f) =>
        !!(this.fields ?? []).find((x) => x.name === f)?.filterLocked,
      fieldCaption: (f) =>
        (this.fields ?? []).find((x) => x.name === f)?.caption ?? f,
      descriptions: () => this.filterDescriptions,
      now: () => new Date(),
    });
  }

  private serverMode(): boolean {
    return (
      this.dataSource?.mode === 'server' &&
      typeof this.dataSource.query === 'function'
    );
  }

  private filtersChanged(): void {
    this.filterTick += 1;
    if (this.serverMode()) this.scheduleQuery();
    else void this.recompute();
    this.persistFilters();
    this.requestUpdate();
  }

  private persistFilters(): void {
    const storage = this.stateStorage;
    if (!storage) return;
    void storage.setItem(
      this.stateStorageKey,
      JSON.stringify({
        filters: this.filterModel.filterState(),
        sorts: this.filterModel.sortState(),
      }),
    );
  }

  /** Restores a state saved to `stateStorage`; resolves to whether one was found. */
  async restoreFilterState(): Promise<boolean> {
    const raw = await this.stateStorage?.getItem(this.stateStorageKey);
    if (!raw) return false;
    const saved = JSON.parse(raw) as {
      filters?: unknown;
      sorts?: unknown;
    };
    if (saved.filters) this.setFilterState(saved.filters);
    if (saved.sorts) this.setSortState(saved.sorts);
    return true;
  }

  private knownField = (f: string): boolean =>
    this.rows.includes(f) ||
    this.columns.includes(f) ||
    !!this.fieldDefMap.has(f) ||
    (this.reportFilters ?? []).some((r) => r.field === f);

  /** Applies a filter to a field. Returns false when it was refused or cancelled. */
  applyFilter(
    field: string,
    filter: WarPivotGridFilter | readonly WarPivotGridFilter[],
  ): boolean {
    return this.filterModel.applyFilter(field, filter);
  }

  clearFilter(field: string, options?: { force?: boolean }): boolean {
    return this.filterModel.clearFilter(field, options);
  }

  clearAllFilters(options?: WarPivotGridClearOptions): string[] {
    return this.filterModel.clearAll(options);
  }

  undoLastFilterAction(): boolean {
    return this.filterModel.undoLast();
  }

  getFieldFilters(field: string): readonly WarPivotGridFilter[] {
    return this.filterModel.getFilters(field);
  }

  getFilterState(): WarPivotGridFilterState {
    return this.filterModel.filterState();
  }

  /** Validates, then applies; nothing is applied when the state is invalid. */
  setFilterState(state: unknown): { ok: boolean; errors: string[] } {
    return this.filterModel.setFilterState(state, this.knownField);
  }

  getSortState(): WarPivotGridSortState {
    return this.filterModel.sortState();
  }

  setSortState(state: unknown): void {
    this.filterModel.setSortState(state, this.knownField);
  }

  getFieldSort(field: string): WarPivotGridSortConfig | undefined {
    return this.filterModel.getSort(field);
  }

  setFieldSort(
    field: string,
    config: WarPivotGridSortConfig | undefined,
  ): boolean {
    return this.filterModel.setSort(field, config);
  }

  describeFilter(field: string): string {
    return this.filterModel.describe(field);
  }

  explainFilters(): WarPivotGridFilterExplanation {
    return {
      ...this.filterModel.explain(),
      totalsMode: this.totalsMode,
    };
  }

  /** The report filter selection of one field. */
  setReportFilter(field: string, values: readonly unknown[]): boolean {
    return this.filterModel.setReportSelection(field, values);
  }

  getReportFilter(field: string): readonly unknown[] {
    return this.filterModel.getReportSelection(field);
  }

  /** The filter types the UI offers, honouring the server capabilities. */
  getAvailableFilterTypes(): string[] {
    const all = [
      'members',
      'label',
      'value',
      'topN',
      'topPercent',
      'topSum',
      'date',
    ];
    const caps = this.dataSource?.capabilities;
    if (!this.serverMode() || !caps?.filterTypes || caps.clientFallback)
      return all;
    return all.filter((t) => caps.filterTypes?.includes(t));
  }

  private firstIndexer(): (
    field: string,
    key: string,
    label?: string,
  ) => number {
    const cache = new Map<string, Map<string, number>>();
    const records = this.engine?.getRecords() ?? [];
    return (field, key, label) => {
      let m = cache.get(field);
      if (!m) {
        m = new Map();
        records.forEach((r, i) => {
          const v = r[field];
          for (const k of [pivotValueKey(v ?? null), memberText(v)])
            if (!m?.has(k)) m?.set(k, i);
        });
        cache.set(field, m);
      }
      return (
        m.get(key) ??
        (label === undefined ? undefined : m.get(label)) ??
        Number.MAX_SAFE_INTEGER
      );
    };
  }

  /** Sorts the trees and swaps in unfiltered totals when asked to. */
  private post(result: WarPivotGridResult): WarPivotGridResult {
    if (this.serverMode()) return result;
    const model = this.filterModel;
    const reverted = model.validatePaths(result);
    let out = model.sortResult(result, this.firstIndexer(), (field, error) =>
      this.emit('sort-error', { field, error: String(error) }),
    );
    if (this.totalsMode === 'all' && this.filterModel.activeFields().length) {
      const full = model.unfiltered();
      const cells = { ...out.cells };
      const rowDepth = this.rows.length;
      const colDepth = this.columns.length;
      const marked: string[] = [];
      for (const k of Object.keys(cells)) {
        const [r, c] = k.split('\u0001') as [string, string];
        const rl = pathOfKey(r).length;
        const cl = pathOfKey(c).length;
        if ((rl < rowDepth || cl < colDepth) && full.cells[k]) {
          cells[k] = full.cells[k];
          marked.push(k);
        }
      }
      out = { ...out, cells, allTotals: marked };
    }
    if (reverted.length) queueMicrotask(() => model.notifyReverted(reverted));
    return out;
  }

  // ---- server delegation

  private serverRecords: readonly WarPivotGridRecord[] | undefined;
  private queryTimer: ReturnType<typeof setTimeout> | undefined;
  private queryAbort: AbortController | undefined;

  private scheduleQuery(): void {
    clearTimeout(this.queryTimer);
    this.queryTimer = setTimeout(
      () => void this.runQuery(),
      this.requestDebounceMs,
    );
  }

  /** Repeats the last failed request. */
  retryRequest(): void {
    void this.runQuery();
  }

  private async runQuery(): Promise<void> {
    const source = this.dataSource;
    if (!source?.query) return;
    this.queryAbort?.abort();
    const abort = new AbortController();
    this.queryAbort = abort;
    this.loading = true;
    this.requestError = undefined;
    this.emit('loading-state-change', { loading: true });
    try {
      const records = await source.query(
        {
          version: 1,
          filters: this.filterModel.filterState(),
          sorts: this.filterModel.sortState(),
          rows: this.rows,
          columns: this.columns,
        },
        { signal: abort.signal },
      );
      if (abort.signal.aborted) return;
      this.lastData = records;
      this.serverRecords = records;
      this.bind(records);
    } catch (error) {
      if (abort.signal.aborted) return;
      this.requestError =
        error instanceof Error ? error.message : String(error);
      this.emit('request-error', { error: this.requestError });
    } finally {
      if (this.queryAbort === abort) {
        this.loading = false;
        this.emit('loading-state-change', { loading: false });
      }
    }
  }

  // ------------------------------------------------------- widths and state

  private readonly autoWidths = new Map<string, number>();
  private readonly manualWidths = new Map<string, number>();
  private resizing:
    | {
        keys: string[];
        startX: number;
        base: Map<string, number>;
        moved: boolean;
      }
    | undefined;
  private stateSig: string | undefined;
  private stateTimer: ReturnType<typeof setTimeout> | undefined;
  private autoSeen = false;

  /** Rows sampled when auto-sizing; larger sets are measured on this many. */
  static readonly autoSizeSample = 200;

  private widthOf(key: string): number | undefined {
    return this.manualWidths.get(key) ?? this.autoWidths.get(key);
  }

  private clampWidth(w: number): number {
    return Math.min(
      this.maxColumnWidth,
      Math.max(this.minColumnWidth, Math.round(w)),
    );
  }

  /** Sets the width of one column, in pixels. */
  setColumnWidth(columnKey: string, width: number): void {
    this.manualWidths.set(columnKey, this.clampWidth(width));
    this.widthsTick += 1;
  }

  /** The current width of a column, if one is set. */
  getColumnWidth(columnKey: string): number | undefined {
    return this.widthOf(columnKey);
  }

  autoSizeAllColumns(): void {
    this.manualWidths.clear();
    this.measure(undefined);
  }

  autoSizeColumn(columnKey: string): void {
    this.manualWidths.delete(columnKey);
    this.measure(columnKey);
  }

  private autoSizeFor(trigger: 'load' | 'expand' | 'dataChange'): void {
    if (this.autoSizeColumns === 'none') return;
    if (
      !(this.autoSizeOn ?? ['load', 'expand', 'dataChange']).includes(trigger)
    )
      return;
    this.measure(undefined, true);
  }

  /** Character-based measure of the header and a sample of the body. */
  private measure(only?: string, keepManual = false): void {
    if (!this.result) return;
    const mode =
      this.autoSizeColumns === 'none' ? 'both' : this.autoSizeColumns;
    const cols = this.colItems();
    const rows = this.rowItems().slice(0, WarPivotGrid.autoSizeSample);
    const px = (chars: number) => this.clampWidth(chars * 8 + 24);
    const next = new Map(this.autoWidths);
    const result = this.result;
    for (const c of cols) {
      const key = this.colKey(c);
      if (only && key !== only) continue;
      if (keepManual && this.manualWidths.has(key)) continue;
      let chars = 0;
      if (mode === 'header' || mode === 'both')
        chars = Math.max(chars, ...c.labels.map((l) => l.length));
      if (mode === 'content' || mode === 'both')
        for (const r of rows) {
          const vi = this.valuesPlacement === 'rows' ? r.vi : c.vi;
          const v = result.cells[pivotCellKey(r.node.path, c.node.path)]?.[vi];
          chars = Math.max(chars, this.fmt(v, vi).length);
        }
      next.set(key, px(chars));
    }
    const K = headerColumns(this.viewOptions());
    for (let i = 0; i < K; i += 1) {
      const key = `rowheader:${i}`;
      if (only && key !== only) continue;
      if (keepManual && this.manualWidths.has(key)) continue;
      let chars = 0;
      for (const r of rows) {
        const cell = r.line.cells[i];
        if (!cell) continue;
        const indent =
          formAt(this.viewOptions(), cell.depth) === 'compact'
            ? cell.depth * 2
            : 0;
        chars = Math.max(chars, cell.text.length + indent + 3);
      }
      next.set(key, px(chars));
    }
    const same =
      next.size === this.autoWidths.size &&
      [...next].every(([k, v]) => this.autoWidths.get(k) === v);
    if (same) return;
    this.autoWidths.clear();
    for (const [k, v] of next) this.autoWidths.set(k, v);
    this.widthsTick += 1;
  }

  private beginResize(e: PointerEvent, keys: string[]): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    const base = new Map(keys.map((k) => [k, this.widthOf(k) ?? 120]));
    this.resizing = { keys, startX: e.clientX, base, moved: false };
  }

  private moveResize(e: PointerEvent): void {
    const r = this.resizing;
    if (!r) return;
    const dx = (e.clientX - r.startX) * (this.direction === 'rtl' ? -1 : 1);
    r.moved = r.moved || dx !== 0;
    this.applyResize(r.keys, r.base, dx);
  }

  private endResize(): void {
    const r = this.resizing;
    this.resizing = undefined;
    if (!r?.moved) return;
    for (const k of r.keys) {
      const oldWidth = r.base.get(k) ?? 0;
      const newWidth = this.widthOf(k) ?? oldWidth;
      if (newWidth !== oldWidth)
        this.emit('column-resize-end', { columnKey: k, oldWidth, newWidth });
    }
  }

  private applyResize(
    keys: string[],
    base: Map<string, number>,
    dx: number,
  ): void {
    if (keys.length === 1) {
      const key = keys[0] as string;
      this.changeWidth(key, (base.get(key) ?? 120) + dx, base.get(key) ?? 120);
      return;
    }
    if (this.resizeGroupMode === 'leaf') {
      const key = keys[keys.length - 1] as string;
      this.changeWidth(key, (base.get(key) ?? 120) + dx, base.get(key) ?? 120);
      return;
    }
    const total = [...base.values()].reduce((a, b) => a + b, 0) || 1;
    const factor = Math.max(0, total + dx) / total;
    for (const k of keys) {
      const old = base.get(k) ?? 120;
      this.changeWidth(k, old * factor, old);
    }
  }

  private changeWidth(key: string, width: number, oldWidth: number): void {
    const newWidth = this.clampWidth(width);
    this.manualWidths.set(key, newWidth);
    this.widthsTick += 1;
    this.emit('column-resize', { columnKey: key, oldWidth, newWidth });
  }

  private resizeKey(e: KeyboardEvent, keys: string[]): void {
    const step = e.shiftKey ? 50 : 10;
    const key = keys[keys.length - 1] as string;
    if (e.key === 'Enter') {
      e.preventDefault();
      this.autoSizeColumn(key);
      return;
    }
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const sign = this.direction === 'rtl' ? -1 : 1;
    const old = this.widthOf(key) ?? 120;
    this.changeWidth(key, old + dir * sign * step, old);
    this.emit('column-resize-end', {
      columnKey: key,
      oldWidth: old,
      newWidth: this.widthOf(key) ?? old,
    });
  }

  /** The layout and expansion state, ready to persist. */
  getLayoutState(): WarPivotGridLayoutStateSnapshot {
    const list = (axis: WarPivotGridMemberAxis) =>
      [...this.overrides[axis]].map(([k, expanded]) => ({
        path: pathOfKey(k),
        expanded,
      }));
    return {
      version: LAYOUT_STATE_VERSION,
      layoutForm: this.layoutForm,
      compactIndent: this.compactIndent,
      viewMode: this.viewMode,
      defaultExpandDepth: this.defaultExpandDepth,
      expansion: { rows: list('rows'), columns: list('columns') },
      columnWidths: Object.fromEntries(this.manualWidths),
    };
  }

  /** Restores a state from `getLayoutState()`; unknown versions are rejected. */
  setLayoutState(state: unknown): void {
    const s = state as Partial<WarPivotGridLayoutStateSnapshot> & {
      version?: unknown;
    };
    if (!s || typeof s !== 'object')
      throw new Error('war-pivot-grid: layout state must be an object');
    if (typeof s.version !== 'number' || s.version !== LAYOUT_STATE_VERSION)
      throw new Error(
        `war-pivot-grid: unsupported layout state version ${String(s.version)} (this build reads version ${LAYOUT_STATE_VERSION})`,
      );
    const known = new Set([
      'version',
      'layoutForm',
      'compactIndent',
      'viewMode',
      'defaultExpandDepth',
      'expansion',
      'columnWidths',
    ]);
    for (const k of Object.keys(s))
      if (!known.has(k))
        devWarn(
          'war-pivot-grid',
          `ignored unknown layout state key "${k}"`,
          true,
        );
    if (s.layoutForm) this.layoutForm = s.layoutForm;
    if (typeof s.compactIndent === 'number')
      this.compactIndent = s.compactIndent;
    if (s.viewMode) this.viewMode = s.viewMode;
    if (typeof s.defaultExpandDepth === 'number')
      this.defaultExpandDepth = s.defaultExpandDepth;
    if (s.expansion) {
      this.overrides = { rows: new Map(), columns: new Map() };
      for (const axis of ['rows', 'columns'] as const)
        for (const e of s.expansion[axis] ?? [])
          this.overrides[axis].set(pivotPathKey(e.path), !!e.expanded);
    }
    if (s.columnWidths) {
      this.manualWidths.clear();
      for (const [k, v] of Object.entries(s.columnWidths))
        this.manualWidths.set(k, v);
    }
    this.widthsTick += 1;
    this.requestUpdate();
  }

  /** Switches between the pivot and the flat view. */
  toggleViewMode(): void {
    const previous = this.viewMode;
    this.viewMode = previous === 'pivot' ? 'flat' : 'pivot';
    this.emit('view-mode-change', { previous, current: this.viewMode });
  }

  private watchState(): void {
    const sig = JSON.stringify(this.getLayoutState());
    if (this.stateSig === undefined) this.stateSig = sig;
    else if (sig !== this.stateSig) {
      this.stateSig = sig;
      clearTimeout(this.stateTimer);
      this.stateTimer = setTimeout(
        () =>
          this.emit('layout-state-change', { state: this.getLayoutState() }),
        150,
      );
    }
  }

  /** Mirrors geometry options onto host custom properties (no inline styles in the template). */
  private syncHostVars(): void {
    const set = (k: string, v: string) => this.style.setProperty(k, v);
    set('--war-pivot-indent', `${this.compactIndent}px`);
    set('--war-pivot-sticky-top', `${this.stickyOffsetTop}px`);
    set('--war-pivot-header-lines', String(this.headerMaxLines));
    const K = headerColumns(this.viewOptions());
    let left = 0;
    for (let i = 0; i < K; i += 1) {
      set(`--war-pivot-rh-${i}`, `${left}px`);
      left += this.widthOf(`rowheader:${i}`) ?? 128;
    }
  }

  private frozenCount(): number {
    const K = headerColumns(this.viewOptions());
    const f = this.freezeRowHeaders;
    if (f === true) return K;
    if (typeof f === 'number') return Math.max(0, Math.min(K, Math.floor(f)));
    return 0;
  }

  protected override updated(changed: PropertyValues): void {
    this.scheduleState();
    for (const b of this.chartBindings) b.binding.notify();
    if (changed.has('result') && this.result) {
      this.autoSizeFor(this.autoSeen ? 'dataChange' : 'load');
      this.autoSeen = true;
    }
    this.enforceMemoryBudget();
    this.syncHostVars();
    this.paintVirtual();
    this.measureRows();
    this.wireInteraction();
    this.a11yCtl.apply();
    this.paintTheme();
    this.paintRules();
    this.paintSelection();
    this.syncInteractionState();
    if (this.drillFocus && this.drill) {
      this.drillFocus = false;
      this.shadowRoot
        ?.querySelector<HTMLElement>('.drill button, .drill input')
        ?.focus();
    }
    this.emitFormattingStats();
    this.saveFormatState();
    if (this.ruleEditorFocus && this.ruleDraft) {
      this.ruleEditorFocus = false;
      this.shadowRoot
        ?.querySelector<HTMLElement>(
          '.rule-editor select, .rule-editor input, .rule-editor button',
        )
        ?.focus();
    }
    this.watchState();
    if (this.dialogFocus && this.dialog) {
      this.dialogFocus = false;
      this.shadowRoot
        ?.querySelector<HTMLElement>('.value-dialog select')
        ?.focus();
    }
    const p = this.pendingScroll;
    if (!p) return;
    this.pendingScroll = undefined;
    const scroller = this.shadowRoot?.querySelector('.scroller');
    const has = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        'tbody tr[data-key]',
      ) ?? []),
    ].some((r) => r.dataset['key'] === p.anchor);
    if (scroller) scroller.scrollTop = has ? p.top : 0;
  }

  private readonly formatCache = new FormatterCache();

  /** The locale the grid formats with, after Intl negotiation. */
  get resolvedLocale(): string {
    return new Intl.DateTimeFormat(this.locale).resolvedOptions().locale;
  }

  private systemPref(q: string): boolean {
    return typeof matchMedia === 'function' && matchMedia(q).matches === true;
  }

  /** The concrete theme in effect (auto resolves the system preference). */
  getEffectiveTheme(): string {
    return effectiveTheme(
      this.theme,
      this.systemPref('(prefers-color-scheme: dark)'),
      this.systemPref('(prefers-contrast: more)'),
    );
  }

  /** Applies theme tokens, host data attributes and styling hooks after render. */
  private paintTheme(): void {
    const theme = this.getEffectiveTheme();
    const set = (n: string, v: string | undefined) => {
      if (v === undefined) this.removeAttribute(n);
      else this.setAttribute(n, v);
    };
    const st = this.styling;
    set('data-war-theme', theme);
    set('data-density', this.density ?? this.a11y?.density);
    set('data-zebra', st?.zebra ? '' : undefined);
    set('data-unstyled', st?.unstyled ? '' : undefined);
    set('data-motion', st?.motion ?? 'auto');
    for (const n of this.themeTokenNames) this.style.removeProperty(n);
    this.themeTokenNames = [];
    for (const [k, v] of Object.entries(resolveThemeTokens(theme) ?? {})) {
      if (!k.startsWith('--')) continue;
      this.style.setProperty(k, v);
      this.themeTokenNames.push(k);
    }
    for (const [k, v] of this.tokenOverrides) this.style.setProperty(k, v);
    this.paintHooks();
  }

  private paintHooks(): void {
    const root = this.shadowRoot;
    if (!root) return;
    const st = this.styling;
    const added =
      /^(total-cell|grand-total-cell|total-header|grand-total-header|level-\d+)$/;
    for (const el of root.querySelectorAll<HTMLElement>('th, td')) {
      const isHead = el.tagName === 'TH' && !!el.closest('thead');
      const kind =
        el.tagName === 'TD' || isHead ? el.dataset['kind'] : el.dataset['kind'];
      const parts = new Set(
        (el.getAttribute('part') ?? '')
          .split(/\s+/)
          .filter((p) => p && !added.test(p)),
      );
      for (const p of partsFor(
        el.tagName,
        kind,
        isHead ? 'columnheader' : el.getAttribute('role'),
      ))
        parts.add(p);
      if (el.tagName === 'TH' && !isHead && el.dataset['depth'])
        parts.add(`level-${el.dataset['depth']}`);
      if (parts.size) el.setAttribute('part', [...parts].join(' '));
      for (const c of this.hookClasses) el.classList.remove(c);
      if (!st) continue;
      const add = (c: string | undefined) => {
        for (const x of (c ?? '').split(/\s+/).filter(Boolean)) {
          el.classList.add(x);
          this.hookClasses.add(x);
        }
      };
      for (const p of parts) add(st.classes?.[p]);
      if (el.tagName === 'TH' && !isHead)
        add(st.levelClasses?.[Number(el.dataset['depth'])]);
      if (el.tagName === 'TD')
        add(st.measureClasses?.[el.dataset['measure'] ?? '']);
    }
  }

  /** Every event name the grid emits (with the war- prefix). */
  static getEventCatalogue(): string[] {
    return pivotEventNames.map((n) => `war-${n}`);
  }

  /** Starts recording every grid event; returns the number of listened events. */
  startEventLog(): number {
    this.eventLogStop?.();
    this.eventLog = [];
    const handlers = pivotEventNames.map((n) => {
      const fn = (e: Event) =>
        this.eventLog.push({
          name: e.type,
          detail: (e as CustomEvent).detail as unknown,
          at: this.deterministic ? this.eventLog.length : Date.now(),
        });
      this.addEventListener(`war-${n}`, fn);
      return [`war-${n}`, fn] as const;
    });
    this.eventLogStop = () => {
      for (const [n, fn] of handlers) this.removeEventListener(n, fn);
    };
    return handlers.length;
  }

  getEventLog(): readonly { name: string; detail: unknown; at: number }[] {
    return this.eventLog;
  }

  stopEventLog(): void {
    this.eventLogStop?.();
    this.eventLogStop = undefined;
  }

  /** A plain object with the main imperative methods bound to this grid. */
  getHandle() {
    return {
      element: this as WarPivotGrid,
      getResult: () => this.getResult(),
      getState: () => this.getStatePayload(),
      getLayout: () => this.getLayout(),
      setTheme: (n: string) => this.setTheme(n),
      setLocale: (l: string | undefined) => this.setLocale(l),
      refresh: () => this.requestUpdate(),
      snapshot: () => this.toSnapshot(),
    };
  }

  /** The drawn table as stable text, for snapshot tests. */
  toSnapshot(): string {
    return readPivotTable(this)
      .map((r) => r.join(' | '))
      .join('\n');
  }

  /** Server-safe markup of the drawn table with no handlers or state. */
  toStaticHtml(): string {
    const t = this.shadowRoot?.querySelector('table');
    if (!t) return '';
    const c = t.cloneNode(true) as HTMLElement;
    for (const el of [c, ...c.querySelectorAll<HTMLElement>('*')])
      for (const a of [...el.attributes])
        if (
          a.name.startsWith('on') ||
          a.name.startsWith('data-') ||
          a.name === 'class'
        )
          el.removeAttribute(a.name);
    return c.outerHTML;
  }

  /** Public properties and methods, for the generated API reference. */
  getApiReference(): {
    properties: string[];
    methods: string[];
    events: string[];
  } {
    const ctor = this.constructor as typeof WarPivotGrid & {
      properties?: Record<string, unknown>;
    };
    const methods = new Set<string>();
    for (
      let proto = Object.getPrototypeOf(this) as object | null;
      proto && proto !== HTMLElement.prototype;
      proto = Object.getPrototypeOf(proto) as object | null
    )
      for (const n of Object.getOwnPropertyNames(proto)) {
        const d = Object.getOwnPropertyDescriptor(proto, n);
        if (
          typeof d?.value === 'function' &&
          n !== 'constructor' &&
          !n.startsWith('_') &&
          !/^(render|update|connected|disconnected|first|will|should|perform|request|attribute|adopted|createRender|scheduleUpdate|getUpdateComplete)/.test(
            n,
          )
        )
          methods.add(n);
      }
    return {
      properties: Object.keys(ctor.properties ?? {}).sort(),
      methods: [...methods].sort(),
      events: WarPivotGrid.getEventCatalogue(),
    };
  }

  /** Calls a public method by name: the try-it box of the API reference. */
  callApi(name: string, ...args: unknown[]): unknown {
    if (!this.getApiReference().methods.includes(name))
      throw new Error(`"${name}" is not a public method`);
    return (this as unknown as Record<string, (...a: unknown[]) => unknown>)[
      name
    ]!(...args);
  }

  /** Configuration warnings with actionable text. */
  diagnose(): WarPivotGridDiagnostic[] {
    return diagnoseConfig({
      rows: this.rows,
      columns: this.columns,
      values: this.values,
      data: this.getDataSource(),
    });
  }

  /** Config, environment and a redacted data sample, as JSON-safe data. */
  exportBugReport(options: { redact?: boolean; sample?: number } = {}) {
    return buildBugReport({
      props: {
        rows: this.rows,
        columns: this.columns,
        values: this.values,
        locale: this.locale,
        theme: this.theme,
      },
      data: this.getDataSource(),
      ...options,
      environment: {
        userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
        theme: this.getEffectiveTheme(),
      },
    });
  }

  /** The code that recreates this configuration in a framework. */
  exportCode(framework: WarPivotGridFramework = 'web-component'): string {
    return exportConfigCode(
      {
        rows: this.rows,
        columns: this.columns,
        values: this.values,
        ...(this.locale ? { locale: this.locale } : {}),
      },
      framework,
    );
  }

  getLicenseInfo(): WarPivotGridLicenseInfo {
    return pivotLicenseInfo;
  }

  /** Re-renders while watching the network: returns the requests seen (always 0). */
  async verifyNoTelemetry(): Promise<{ requests: number }> {
    let n = 0;
    const g = globalThis as unknown as Record<string, unknown>;
    const orig = g['fetch'];
    g['fetch'] = (...a: unknown[]) => {
      n += 1;
      return (orig as (...x: unknown[]) => unknown)(...a);
    };
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = () => {
      n += 1;
      return false;
    };
    try {
      this.requestUpdate();
      await this.updateComplete;
    } finally {
      g['fetch'] = orig;
      navigator.sendBeacon = beacon;
    }
    return { requests: n };
  }

  /** Registers a custom theme over a base theme for every grid. */
  static defineTheme(
    name: string,
    tokens: Record<string, string>,
    base: 'light' | 'dark' | 'high-contrast' = 'light',
  ): { name: string; tokens: Record<string, string>; unknown: string[] } {
    return defineTheme(name, tokens, base);
  }

  /** Switches the theme at runtime; state is kept. Returns the effective theme. */
  setTheme(name: string): string {
    const previous = this.theme;
    if (previous === name) return this.getEffectiveTheme();
    this.theme = name;
    this.paintTheme();
    this.emit('theme-change', {
      previous,
      next: name,
      effective: this.getEffectiveTheme(),
    });
    return this.getEffectiveTheme();
  }

  /** Sets one design token on this instance only. */
  setToken(name: string, value: string): boolean {
    if (!pivotTokenNames.includes(name)) return false;
    this.tokenOverrides.set(name, value);
    this.style.setProperty(name, value);
    return true;
  }

  /** Removes instance token overrides (all, or one). */
  resetTokens(name?: string): void {
    if (name) {
      this.tokenOverrides.delete(name);
      this.style.removeProperty(name);
    } else {
      for (const n of this.tokenOverrides.keys()) this.style.removeProperty(n);
      this.tokenOverrides.clear();
    }
    this.paintTheme();
  }

  /** Every public token with its instance value (override, computed or the declared default). */
  getResolvedTokens(): Record<string, string> {
    const cs =
      typeof getComputedStyle === 'function' ? getComputedStyle(this) : null;
    const out: Record<string, string> = {};
    for (const tk of pivotTokens)
      out[tk.name] =
        this.style.getPropertyValue(tk.name).trim() ||
        cs?.getPropertyValue(tk.name).trim() ||
        tk.fallback;
    return out;
  }

  /** The documented part names and the ones present in the rendered grid. */
  getStylingContract(): {
    documented: string[];
    present: string[];
    layer: string;
  } {
    const present = new Set<string>();
    for (const el of this.shadowRoot?.querySelectorAll('[part]') ?? [])
      for (const p of (el.getAttribute('part') ?? '').split(/\s+/))
        if (p) present.add(p);
    return {
      documented: [...pivotParts],
      present: [...present],
      layer: pivotLayerName,
    };
  }

  /** Density in effect with its minimum row height. */
  getDensity(): { density: WarPivotGridDensity; minRowHeight: number } {
    const d = this.density ?? this.a11y?.density ?? 'standard';
    return { density: d, minRowHeight: densitySpecs[d].minRowHeight };
  }

  /** CSP audit of the rendered tree: no inline style attributes, no style elements. */
  auditStyles(): WarPivotGridStyleAudit {
    const root = this.shadowRoot;
    return root
      ? auditStyles(root, root.adoptedStyleSheets?.length ?? 0)
      : {
          inlineStyleAttributes: 0,
          styleElements: 0,
          adoptedSheets: 0,
          cspSafe: true,
        };
  }

  /** DTCG design tokens with this instance's values. */
  exportDesignTokens() {
    return exportDtcg(this.getResolvedTokens());
  }

  /** Switches the grid locale and reports the change once. */
  setLocale(locale: string | undefined): void {
    const previous = this.locale;
    if (previous === locale) return;
    this.locale = locale;
    this.emit('locale-change', { previous, next: locale });
  }

  /** The format a cell of this kind uses: override, total, field, default. */
  private formatFor(
    vi: number,
    kind: WarPivotGridCellKind,
    ctx?: WarPivotGridCellContext,
  ): WarPivotGridNumberFormat | undefined {
    const d = this.values[vi];
    if (ctx && this.formatOverrides.length) {
      const o = matchingOverride(this.formatOverrides, ctx);
      if (o) return { ...d?.format, ...o.format };
    }
    if (kind === 'grandTotal' && d?.grandTotalFormat) return d.grandTotalFormat;
    if (kind !== 'value' && d?.totalFormat) return d.totalFormat;
    return d?.format ?? this.defaultFormat;
  }

  /** Formats a raw value exactly as the cell of that value field renders it. */
  formatValue(
    fieldId: string,
    raw: unknown,
    kind: WarPivotGridCellKind = 'value',
  ): string {
    const vi = Math.max(
      0,
      this.values.findIndex((v) => (v.id ?? v.field) === fieldId),
    );
    return this.fmt(raw, vi, kind);
  }

  private fmt(
    v: unknown,
    vi = 0,
    kind: WarPivotGridCellKind = 'value',
    ctx?: WarPivotGridCellContext,
    state?: string,
  ): string {
    const d = this.values[vi];
    const ed = d?.emptyCellDisplay ?? this.emptyCellDisplay;
    const warn = (m: string) => this.warn(m);
    if (
      v === null ||
      v === undefined ||
      (typeof v === 'number' && Number.isNaN(v))
    ) {
      if (state === 'no-data' && ed?.noData !== undefined) {
        if (ed.noData !== 'zero') return ed.noData;
        return this.fmt(0, vi, kind, ctx);
      }
      return ed?.nullValue ?? this.emptyCellText;
    }
    const cfg = d?.showValuesAs;
    const decimals = cfg?.format?.decimals;
    const mode = cfg?.mode ?? 'none';
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) return String(v);
      const loc = this.locale;
      const base = this.formatFor(vi, kind, ctx);
      if (mode.startsWith('percent') && mode !== 'none')
        return (
          formatNumber(
            v,
            {
              style: 'percent',
              maximumFractionDigits: decimals ?? 1,
              signDisplay:
                mode === 'percentDifferenceFrom' ? 'exceptZero' : 'auto',
              locale: base?.locale,
            },
            loc,
            this.formatCache,
            warn,
          ) ?? ''
        );
      if (base)
        return formatNumber(v, base, loc, this.formatCache, warn) ?? String(v);
      if (mode === 'differenceFrom')
        return new Intl.NumberFormat(loc, {
          maximumFractionDigits: decimals ?? 2,
          signDisplay: 'exceptZero',
        }).format(v);
      if (mode === 'index') return v.toFixed(decimals ?? 2);
      return new Intl.NumberFormat(loc, {
        maximumFractionDigits: decimals ?? 2,
      }).format(v);
    }
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return pivotText(v);
  }

  /** The full value of a compact cell, for its tooltip. */
  private fullText(
    v: unknown,
    vi: number,
    kind: WarPivotGridCellKind,
  ): string | undefined {
    const f = this.formatFor(vi, kind);
    if (!f || f.notation !== 'compact' || typeof v !== 'number')
      return undefined;
    return formatFull(
      v,
      { maximumFractionDigits: f.maximumFractionDigits ?? 2, ...f },
      this.locale,
      this.formatCache,
      (m) => this.warn(m),
    );
  }

  private isAccountingNegative(
    v: unknown,
    vi: number,
    kind: WarPivotGridCellKind,
    ctx: WarPivotGridCellContext,
  ): boolean {
    const f = this.formatFor(vi, kind, ctx);
    return (
      f?.style === 'currency' &&
      f.currencySign === 'accounting' &&
      typeof v === 'number' &&
      v < 0
    );
  }

  private rendered = new Map<string, WarPivotGridCellRenderContext>();
  private effectsNow = new Map<string, PivotCellEffects>();
  private ruleStatus: WarPivotGridRuleStatus[] = [];
  private ruleSig = '';
  private readonly statsCache = new Map();

  /** Rule outcome of every drawn cell; `undefined` without rules. */
  private computeEffects(
    rows: readonly RowItem[],
    cols: readonly Col[],
    result: WarPivotGridResult,
  ): ReturnType<typeof evaluateRules> | undefined {
    if (!this.conditionalRules.length) {
      this.effectsNow = new Map();
      this.ruleStatus = [];
      return undefined;
    }
    const cells: WarPivotGridRuleCell[] = [];
    const hasCols = this.columns.length > 0;
    for (const r of rows) {
      if (!r.line.values) continue;
      for (const c of cols) {
        const vi = this.valuesPlacement === 'rows' ? r.vi : c.vi;
        const key = pivotCellKey(r.node.path, c.node.path);
        const v = result.cells[key]?.[vi];
        const kind: WarPivotGridCellKind =
          r.kind === 'grand' || (hasCols && c.kind === 'grand')
            ? 'grandTotal'
            : r.kind === 'subtotal' || (hasCols && c.kind === 'subtotal')
              ? 'subtotal'
              : 'value';
        cells.push({
          key: `${pivotPathKey(r.node.path)}\u0001${this.colKey(c)}\u0001${vi}`,
          rawValue: v,
          field: this.values[vi]?.id ?? this.values[vi]?.field ?? '',
          cellKind: kind,
          rowPath: r.node.path,
          columnPath: c.node.path,
          rowKey: pivotPathKey(r.node.path),
          columnKey: this.colKey(c),
          level: r.node.path.length - 1,
        });
      }
    }
    const ids = new Set(this.values.map((v) => v.id ?? v.field));
    const out = evaluateRules(
      this.conditionalRules,
      cells,
      ids,
      this.statsCache,
    );
    this.effectsNow = out.effects;
    this.ruleStatus = out.status;
    const sig = JSON.stringify(
      out.status.map((x) => [x.id, x.active, x.matched]),
    );
    if (sig !== this.ruleSig) {
      this.ruleSig = sig;
      queueMicrotask(() =>
        this.emit('rule-evaluated', { rules: this.ruleStatus }),
      );
    }
    return out;
  }

  /** Per rule: whether it is active in this layout and how many cells it hit. */
  getRuleStatus(): readonly WarPivotGridRuleStatus[] {
    return this.ruleStatus;
  }

  /** Moves the rules with these ids to the front, in this order. */
  reorderRules(ids: readonly string[]): void {
    const by = new Map(
      this.conditionalRules.map((r, i) => [r.id ?? `rule-${i}`, r]),
    );
    const first = ids
      .map((id) => by.get(id))
      .filter((r): r is WarPivotGridConditionalRule => !!r);
    const rest = this.conditionalRules.filter((r) => !first.includes(r));
    this.conditionalRules = [...first, ...rest].map((r, i) => ({
      ...r,
      priority: first.length + rest.length - i,
    }));
  }

  /** Content of one value cell: renderer output, icon, bar or text. */
  private cellBody(
    text: string,
    ctx: WarPivotGridCellContext,
    fx: PivotCellEffects | undefined,
    live: Map<string, WarPivotGridCellRenderContext>,
    key: string,
    state: string,
  ): unknown {
    let body: unknown = text;
    if (this.cellRenderer && state !== 'parent' && this.fast) {
      const ph = this.placeholderRenderer?.({
        area: 'data',
        rowPath: ctx.rowPath,
        colPath: ctx.columnPath,
        raw: ctx.rawValue,
        formatted: text,
      });
      if (ph !== undefined) body = ph;
    } else if (this.cellRenderer && state !== 'parent') {
      const rc: WarPivotGridCellRenderContext = {
        ...ctx,
        formattedValue: text,
        refresh: () => this.requestUpdate(),
      };
      try {
        const out = this.cellRenderer(rc);
        if (out !== undefined) body = out;
        live.set(key, rc);
      } catch (error) {
        this.warnOnce(`cell renderer failed: ${String(error)}`);
      }
    }
    if (fx?.icon) {
      const i = fx.icon;
      const glyph = i.def?.path
        ? svg`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d=${i.def.path} fill="currentColor"></path></svg>`
        : html`<span aria-hidden="true">${i.def?.glyph ?? ''}</span>`;
      return html`<span
          class="cf-icon"
          data-icon=${i.id}
          role="img"
          aria-label=${i.label}
          >${glyph}</span
        >${i.iconOnly ? html`<span class="cf-text" hidden>${body}</span>` : body}`;
    }
    if (fx?.bar && !fx.bar.showValue)
      return html`<span class="cf-text" hidden>${body}</span>`;
    return body;
  }

  /** Calls the destroy hook of cells that are gone. */
  private settleCells(
    live: Map<string, WarPivotGridCellRenderContext>,
  ): string {
    const gone = [...this.rendered].filter(([k]) => !live.has(k));
    this.rendered = live;
    if (gone.length && this.cellRendererDestroy)
      queueMicrotask(() => {
        for (const [, c] of gone) this.safeDestroy(c);
      });
    return '';
  }

  private safeDestroy(c: WarPivotGridCellRenderContext): void {
    try {
      this.cellRendererDestroy?.(c);
    } catch (error) {
      this.warnOnce(`cell renderer destroy failed: ${String(error)}`);
    }
  }

  /** Writes rule colours as CSS properties; templates carry no inline styles. */
  private paintRules(): void {
    const tds =
      this.shadowRoot?.querySelectorAll<HTMLElement>('tbody td') ?? [];
    for (const td of tds) {
      const key = td.dataset['cf'];
      const fx = key ? this.effectsNow.get(key) : undefined;
      if (!fx) {
        if (td.hasAttribute('style')) td.removeAttribute('style');
        continue;
      }
      td.removeAttribute('style');
      for (const [k, v] of Object.entries(fx.style))
        td.style.setProperty(
          k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
          v,
        );
      if (fx.bar) {
        const b = fx.bar;
        td.style.setProperty('--war-pivot-bar-start', `${b.start}%`);
        td.style.setProperty('--war-pivot-bar-size', `${b.size}%`);
        td.style.setProperty('--war-pivot-bar-color', b.color);
        td.dataset['barFill'] = b.fill;
        td.dataset['barDir'] =
          b.rtl === 'context' ? 'context' : b.rtl ? 'rtl' : 'ltr';
      }
    }
  }

  private patternClass(fx: PivotCellEffects | undefined): string {
    if (!fx || !this.conditionalA11y?.enabled || !this.conditionalA11y.patterns)
      return '';
    const id = fx.ruleIds[0];
    const i = this.conditionalRules.findIndex(
      (r, k) => (r.id ?? `rule-${k}`) === id,
    );
    return `cf-pattern-${Math.max(0, i) % 4}`;
  }

  private announce(fx: PivotCellEffects | undefined): string {
    const a = this.conditionalA11y;
    return a?.enabled && a.announceRules && fx?.descriptions.length
      ? fx.descriptions.join(', ')
      : '';
  }

  private cellContext(
    v: unknown,
    vi: number,
    kind: WarPivotGridCellKind,
    rowPath: readonly string[],
    columnPath: readonly string[],
  ): WarPivotGridCellContext {
    const d = this.values[vi];
    return {
      rawValue: v,
      formattedValue: '',
      field: d?.id ?? d?.field ?? '',
      valueIndex: vi,
      rowPath,
      columnPath,
      cellKind: kind,
      empty: v === undefined || v === null,
    };
  }

  private cellClasses(
    kind: WarPivotGridCellKind,
    state: string,
    vi: number,
  ): string {
    const ed = this.values[vi]?.emptyCellDisplay ?? this.emptyCellDisplay;
    return [
      kind === 'subtotal' ? this.totalCellClass : undefined,
      kind === 'grandTotal' ? this.grandTotalCellClass : undefined,
      state === 'no-data' || state === 'empty' ? ed?.className : undefined,
    ]
      .filter(Boolean)
      .join(' ');
  }

  private describeCell(
    result: WarPivotGridResult,
    r: RowItem,
    c: Col,
    vi: number,
  ): string {
    const d = result.values[vi];
    const agg = d
      ? (this.engine?.aggregatorLabel(d.aggregate) ?? d.aggregate)
      : '';
    const parts = [
      d ? `${agg} of ${d.field}` : '',
      ...(d?.weightField ? [`weighted by ${d.weightField}`] : []),
      ...(d?.showValuesAs ? [d.showValuesAs] : []),
      ...r.node.path.map((k) => k),
      ...c.node.path.map((k) => k),
    ];
    return parts.filter(Boolean).join(', ');
  }

  protected override render(): TemplateResult {
    const lc = this.layoutController;
    const fl = this.fieldList;
    return html`${
        fl?.enabled
          ? html`<div class="toolbar" part="toolbar">
              <button
                type="button"
                data-action="open-field-list"
                aria-expanded=${String(lc.visible)}
                @click=${() => lc.setVisible(!lc.visible)}
              >
                ${lc.t('fieldList.open')}
              </button>
            </div>`
          : nothing
      }
      <div
        class="workspace"
        part="workspace"
        data-mode=${fl?.mode ?? 'docked'}
        data-position=${fl?.position ?? 'end'}
        data-panel=${lc.visible && fl?.enabled ? 'open' : 'closed'}
      >
        <div class="main">
          ${this.renderExportMenu()}${this.renderStateChrome()}${lc.renderGroupingBar()}${this.renderFilterChrome()}${this.renderPrecisionNotice()}${this.renderTable()}
        </div>
        ${lc.renderPanel()}
      </div>
      ${lc.renderOverlays()}${this.renderDialog()}${this.renderRuleEditorDialog()}${this.renderLegend()}${this.renderInteractionOverlays()}`;
  }

  protected override firstUpdated(): void {
    if (this.fieldList?.enabled && this.fieldList.visible) {
      this.layoutController.visible = true;
      this.requestUpdate();
    }
    const preset = this.layoutPresets?.find((p) => p.isDefault);
    if (
      preset &&
      !this.rows.length &&
      !this.columns.length &&
      !this.values.length
    )
      this.applyPreset(preset.name);
    else if (this.activePreset) this.applyPreset(this.activePreset);
  }

  private headerMenu(
    e: Event,
    id: string | undefined,
    axis?: WarPivotGridMemberAxis,
    level?: number,
  ): void {
    if (this.allowValueFieldConfig && id) {
      e.preventDefault();
      this.openValueFieldDialog(id, e.currentTarget as Element);
      return;
    }
    if (axis !== undefined && level !== undefined)
      this.openLevelMenu(e, axis, level);
  }

  // ------------------------------------------------ performance (A08)

  /** @internal */
  rowBase = 0;
  private lastWin: {
    r: WarPivotGridWindow;
    c: WarPivotGridWindow;
    topPx: number;
    bottomPx: number;
    leftPx: number;
    rightPx: number;
  } = {
    r: { first: 0, last: -1 },
    c: { first: 0, last: -1 },
    topPx: 0,
    bottomPx: 0,
    leftPx: 0,
    rightPx: 0,
  };
  private scrollTopV = 0;
  private scrollLeftV = 0;
  private scrollDir: 1 | -1 | 0 = 0;
  private dirTimer: ReturnType<typeof setTimeout> | undefined;
  private scrollRaf: ReturnType<typeof setTimeout> | undefined;
  private lastScrollAt = 0;
  private lastScrollTop = 0;
  private viewportSig = '';
  private measuredRows = new Map<string, number>();
  private measuredPending = new Set<number>();
  private measuredTimer: ReturnType<typeof setTimeout> | undefined;
  private rowKeys: string[] = [];
  private hIndex = new HeightIndex(0);
  /** Rows, in px, that the viewport shows. */
  private viewportPx(): number {
    const sc = this.shadowRoot?.querySelector('.scroller');
    return this.viewportHeight || sc?.clientHeight || 400;
  }

  private liOf(tr: Element): number {
    const v = (tr as HTMLElement).dataset['li'];
    if (v !== undefined) return Number(v);
    return [...(this.shadowRoot?.querySelectorAll('tbody tr') ?? [])].indexOf(
      tr,
    );
  }

  /** The rows and columns to draw, with the space around them. */
  private windows(rows: readonly RowItem[], cols: readonly Col[]) {
    const full = {
      r: { first: 0, last: rows.length - 1 },
      c: { first: 0, last: cols.length - 1 },
      topPx: 0,
      bottomPx: 0,
      leftPx: 0,
      rightPx: 0,
    };
    this.rowKeys = rows.map((r) => `${pivotPathKey(r.node.path)}\u0001${r.vi}`);
    this.hIndex = new HeightIndex(
      rows.length,
      this.rowHeightMode === 'fixed' ? this.rowHeight : this.estimatedRowHeight,
      this.rowHeightMode === 'callback' ? this.getRowHeight : undefined,
      (i) => this.rowKeys[i] ?? String(i),
      this.measuredRows,
    );
    if (this.rowVirtualization) {
      const vp = this.viewportPx();
      const lead = this.adaptiveBuffer ? this.rowBuffer * 2 : 0;
      full.r = windowFor(
        this.hIndex,
        this.scrollTopV,
        vp,
        this.rowBuffer,
        lead,
        this.adaptiveBuffer ? this.scrollDir : 0,
      );
      full.topPx = this.hIndex.offset(full.r.first);
      full.bottomPx = Math.max(
        0,
        this.hIndex.total - this.hIndex.offset(full.r.last + 1),
      );
    }
    if (this.columnVirtualization) {
      const w = (i: number) =>
        this.columnWidthCallback?.(i) ?? this.columnWidth;
      const ci = new HeightIndex(cols.length, this.columnWidth, w);
      const vw =
        this.viewportWidth ||
        this.shadowRoot?.querySelector('.scroller')?.clientWidth ||
        800;
      full.c = windowFor(ci, this.scrollLeftV, vw, this.columnBuffer);
      full.leftPx = ci.offset(full.c.first);
      full.rightPx = Math.max(0, ci.total - ci.offset(full.c.last + 1));
      this.colIndex = ci;
    }
    return full;
  }
  private colIndex = new HeightIndex(0);

  private onScrollV(e: Event): void {
    if (!this.rowVirtualization && !this.columnVirtualization) return;
    const sc = e.currentTarget as HTMLElement;
    const now = Date.now();
    const speed =
      (Math.abs(sc.scrollTop - this.lastScrollTop) /
        Math.max(1, now - this.lastScrollAt)) *
      1000;
    this.scrollDir =
      sc.scrollTop > this.scrollTopV
        ? 1
        : sc.scrollTop < this.scrollTopV
          ? -1
          : this.scrollDir;
    this.lastScrollTop = sc.scrollTop;
    this.lastScrollAt = now;
    this.scrollTopV = sc.scrollTop;
    this.scrollLeftV = sc.scrollLeft;
    this.fast =
      this.deferRenderOnFastScroll && speed > this.fastScrollThreshold;
    clearTimeout(this.dirTimer);
    this.dirTimer = setTimeout(() => {
      this.scrollDir = 0;
      if (this.fast) this.fast = false;
      this.requestUpdate();
      this.emit('scroll-idle', {});
    }, 150);
    this.requestUpdate();
  }
  private fast = false;

  /** Moves the active cell to a logical position and brings it into view. */
  focusCell(row: number, col: number): void {
    const total = this.hIndex.count;
    const r = Math.max(0, Math.min(total - 1, row));
    const c = Math.max(0, col);
    this.active = { r, c };
    this.anchor = { r, c };
    this.ranges = [{ r1: r, c1: c, r2: r, c2: c }];
    this.scrollToRow(r);
    this.emit('active-cell-change', { next: { row: r, col: c } });
    this.requestUpdate();
  }

  private visibleRowCount(): number {
    return Math.max(
      1,
      Math.floor(
        this.viewportPx() /
          (this.rowHeightMode === 'fixed'
            ? this.rowHeight
            : this.estimatedRowHeight),
      ),
    );
  }

  private handleVirtualKey(e: KeyboardEvent): boolean {
    if ((this.selection?.mode ?? 'none') === 'none') return false;
    const cur = this.active ?? { r: 0, c: 0 };
    const total = this.hIndex.count;
    const page = this.visibleRowCount();
    const cols = Math.max(
      1,
      this.drawn[cur.r]?.length ?? this.lastWin.c.last + 1,
    );
    let next: { r: number; c: number } | undefined;
    if (e.key === 'PageDown') next = { r: cur.r + page, c: cur.c };
    else if (e.key === 'PageUp') next = { r: cur.r - page, c: cur.c };
    else if (e.key === 'End' && (e.ctrlKey || e.metaKey))
      next = { r: total - 1, c: cols - 1 };
    else if (e.key === 'Home' && (e.ctrlKey || e.metaKey))
      next = { r: 0, c: 0 };
    else if (e.key === 'ArrowDown') next = { r: cur.r + 1, c: cur.c };
    else if (e.key === 'ArrowUp') next = { r: cur.r - 1, c: cur.c };
    if (!next) return false;
    e.preventDefault();
    this.focusCell(next.r, next.c);
    return true;
  }

  getRenderedRowRange(): { first: number; last: number } {
    const rows = [
      ...(this.shadowRoot?.querySelectorAll('tbody tr[data-li]') ?? []),
    ].map((tr) => this.liOf(tr));
    return rows.length
      ? { first: Math.min(...rows), last: Math.max(...rows) }
      : { first: 0, last: -1 };
  }

  getRenderedColumnRange(): { first: number; last: number } {
    return { ...this.lastWin.c };
  }

  /** Scrolls so that logical row n is visible; one `viewport-change` follows. */
  scrollToRow(n: number): void {
    const sc = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    const top = this.hIndex.offset(n);
    const vp = this.viewportPx();
    const cur = this.scrollTopV;
    const next =
      top < cur
        ? top
        : top + this.hIndex.height(n) > cur + vp
          ? top + this.hIndex.height(n) - vp
          : cur;
    this.scrollTopV = next;
    if (sc) sc.scrollTop = next;
    this.requestUpdate();
  }

  scrollToColumn(index: number): void {
    const left = this.colIndex.offset(index);
    this.scrollLeftV = left;
    const sc = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (sc) sc.scrollLeft = left;
    this.requestUpdate();
  }

  /** Offset of a logical row or column, for checks and custom UI. */
  getRowOffset(i: number): number {
    return this.hIndex.offset(i);
  }

  getColumnOffset(i: number): number {
    return this.colIndex.offset(i);
  }

  getTotalScrollHeight(): number {
    return this.hIndex.total;
  }

  resetRowHeights(): void {
    this.measuredRows.clear();
    this.requestUpdate();
  }

  /** Reads the real heights of the drawn rows, in measured mode only. */
  private measureRows(): void {
    if (this.rowHeightMode !== 'measured' || !this.rowVirtualization) return;
    let changed = false;
    for (const tr of this.shadowRoot?.querySelectorAll('tbody tr[data-li]') ??
      []) {
      const li = this.liOf(tr);
      const key = this.rowKeys[li];
      if (key === undefined || this.measuredRows.has(key)) continue;
      const h = tr.getBoundingClientRect().height;
      if (h > 0) {
        this.measuredRows.set(key, h);
        this.measuredPending.add(li);
        changed = true;
      }
    }
    if (!changed) return;
    clearTimeout(this.measuredTimer);
    this.measuredTimer = setTimeout(() => {
      this.emit('row-heights-measured', { rows: [...this.measuredPending] });
      this.measuredPending.clear();
    }, 0);
    this.requestUpdate();
  }

  /** Paints the spacer sizes and column offset, then reports viewport changes. */
  private paintVirtual(): void {
    const root = this.shadowRoot;
    if (!root) return;
    for (const td of root.querySelectorAll<HTMLElement>('tr.vspacer td'))
      td.style.setProperty(
        'block-size',
        `${td.parentElement?.dataset['px'] ?? 0}px`,
      );
    const table = root.querySelector<HTMLElement>('table[data-virtual]');
    if (table) {
      table.style.setProperty(
        'margin-inline-start',
        `${this.lastWin.leftPx}px`,
      );
      table.style.setProperty('min-block-size', '0');
    }
    if (!this.rowVirtualization && !this.columnVirtualization) return;
    const w = this.lastWin;
    const sig = `${w.r.first}:${w.r.last}:${w.c.first}:${w.c.last}`;
    if (sig === this.viewportSig) return;
    this.viewportSig = sig;
    this.emit('viewport-change', {
      firstRow: w.r.first,
      lastRow: w.r.last,
      firstColumn: w.c.first,
      lastColumn: w.c.last,
      scrollTop: this.scrollTopV,
    });
    this.perfMark('viewport', 0);
  }

  // cache

  getCacheStats(): {
    hits: number;
    misses: number;
    entries: number;
    approxBytes: number;
  } {
    return (
      this.engine?.getCacheStats() ?? {
        hits: 0,
        misses: 0,
        entries: 0,
        approxBytes: 0,
      }
    );
  }

  clearAggregationCache(): void {
    this.engine?.clearAggregationCache();
    void this.recompute();
    this.emit('cache-stats', this.getCacheStats());
  }

  // batching

  private batchDepth = 0;
  private batchChanges = 0;
  private batchSnapshot: Record<string, unknown> | undefined;

  beginUpdate(): void {
    if (this.batchDepth === 0) {
      this.batchChanges = 0;
      this.batchSnapshot = {
        rows: this.rows,
        columns: this.columns,
        values: this.values,
        data: this.data,
        fieldFilters: new Map(this.fieldFilters),
      };
    }
    this.batchDepth++;
  }

  endUpdate(): void {
    if (this.batchDepth === 0) return;
    this.batchDepth--;
    if (this.batchDepth > 0) return;
    const t = performance.now();
    this.batchSnapshot = undefined;
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.emit('batch-committed', {
        changes: this.batchChanges,
        durationMs: performance.now() - t,
      }),
    );
  }

  /** Runs `fn` with one recomputation at the end; a throw restores the grid. */
  batchUpdate(fn: (grid: this) => void): void {
    this.beginUpdate();
    this.batchChanges = 0;
    const snap = this.batchSnapshot as {
      rows: string[];
      columns: string[];
      values: WarPivotGridValue[];
      data: unknown;
      fieldFilters: Map<string, never>;
    };
    try {
      fn(this);
      this.batchChanges = this.batchChanges || 1;
    } catch (error) {
      this.rows = snap.rows;
      this.columns = snap.columns;
      this.values = snap.values;
      this.data = snap.data as typeof this.data;
      this.fieldFilters.clear();
      for (const [k, v] of snap.fieldFilters) this.fieldFilters.set(k, v);
      this.batchDepth = 0;
      this.batchSnapshot = undefined;
      this.requestUpdate();
      throw error;
    }
    this.endUpdate();
  }

  // result size guards

  estimateResultSize(): WarPivotGridSizeEstimate {
    return estimateSize(this.getDataSource(), this.rows, this.columns);
  }

  private guardOk(): boolean {
    if (this.maxPivotCells === undefined && this.maxColumnLeaves === undefined)
      return true;
    const est = this.estimateResultSize();
    const over =
      (this.maxPivotCells !== undefined && est.cells > this.maxPivotCells) ||
      (this.maxColumnLeaves !== undefined &&
        est.columnLeaves > this.maxColumnLeaves);
    if (!over) return true;
    this.emit('result-size-exceeded', {
      estimate: est,
      limits: {
        maxPivotCells: this.maxPivotCells,
        maxColumnLeaves: this.maxColumnLeaves,
      },
    });
    return this.resultGuardMode !== 'block';
  }

  // time slicing

  private sliceCancelled = false;
  private sliceRunning = false;

  cancelCompute(): void {
    if (this.sliceRunning) this.sliceCancelled = true;
  }

  private async slicedCompute(): Promise<void> {
    const engine = this.engine;
    if (!engine) return;
    const rejected = engine.setLayout(this.currentLayout(), {
      deferRebuild: true,
    }).rejected;
    for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
    if (!engine.rebuildPending) return this.publish();
    this.sliceCancelled = false;
    this.sliceRunning = true;
    const ok = await engine.rebuildSliced({
      sliceMs: this.timeSliceMs,
      onProgress: (p) => this.emit('compute-progress', { progress: p }),
      isCancelled: () => this.sliceCancelled,
    });
    this.sliceRunning = false;
    if (!ok) {
      this.emit('compute-cancel', {});
      return;
    }
    this.publish();
  }

  // columnar

  /** Loads a columnar set; dictionary columns are decoded. */
  loadColumnar(data: WarPivotGridColumnarData): void {
    const records = fromColumnar(data);
    this.data = records;
    this.emit('data-ingested', {
      rowCount: data.rowCount,
      columns: Object.keys(data.columns),
    });
  }

  toColumnar(): { data: WarPivotGridColumnarData; inconsistent: string[] } {
    return toColumnar(this.getDataSource());
  }

  // instrumentation

  private timeline: {
    operation: string;
    phase: string;
    durationMs: number;
    rowCount: number;
    cacheHits: number;
  }[] = [];

  /** @internal */
  perfMark(operation: string, durationMs: number, phase = 'end'): void {
    if (!this.perfInstrumentation) return;
    const m = {
      operation,
      phase,
      durationMs,
      rowCount: this.result?.recordCount ?? 0,
      cacheHits: this.getCacheStats().hits,
    };
    this.timeline.push(m);
    if (this.timeline.length > 500) this.timeline.shift();
    try {
      performance.mark?.(`warpivot:${operation}:${phase}`);
    } catch {
      /* the timeline is not available */
    }
    this.emit('perf-metric', m);
  }

  getPerfTimeline(): readonly {
    operation: string;
    phase: string;
    durationMs: number;
    rowCount: number;
    cacheHits: number;
  }[] {
    return this.timeline;
  }

  /** The timeline as JSON text; nothing leaves the page. */
  exportPerfTimeline(): string {
    return JSON.stringify({
      schema: 'warpivot-perf/1',
      timeline: this.timeline,
    });
  }

  /** Checks a measured value against the active budget profile. */
  checkBudget(id: string, valueMs: number): boolean {
    const b = PERFORMANCE_BUDGETS.find((x) => x.id === id);
    const limit = BUDGET_PROFILES[this.budgetProfile ?? 'desktop']?.[id];
    if (!b || limit === undefined) return false;
    const bad = violates(b, valueMs, limit);
    if (bad) {
      this.emit('budget-violation', { id, valueMs, limit });
      this.warn(`budget "${id}" exceeded: ${valueMs}ms > ${limit}ms`);
    }
    return bad;
  }

  /** Runs a scenario locally and returns the result file. */
  async runBenchmark(
    scenario: string,
    run: () => void | Promise<void>,
    options: { seed?: number; iterations?: number; warmup?: number } = {},
  ): Promise<WarPivotGridBenchmarkResult> {
    const iterations = options.iterations ?? 5;
    const warmup = options.warmup ?? 1;
    const samples: number[] = [];
    for (let i = 0; i < warmup + iterations; i++) {
      const t = performance.now();
      await run();
      if (i >= warmup) samples.push(performance.now() - t);
    }
    return summarizeRuns(scenario, options.seed ?? 1, warmup, samples, 0.25, {
      userAgent:
        typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
      cores:
        typeof navigator === 'undefined'
          ? undefined
          : navigator.hardwareConcurrency,
    });
  }

  // lazy branches

  private readonly lazyCache = new Map<string, readonly WarPivotGridBranch[]>();
  private readonly lazyState = new Map<string, 'loading' | 'error'>();
  private loadQueue = new LoadQueue<readonly WarPivotGridBranch[]>(4);
  private lazyOpen = new Set<string>();

  getBranch(
    path: readonly string[],
  ): readonly WarPivotGridBranch[] | undefined {
    return this.lazyCache.get(pivotPathKey(path));
  }

  async expandBranch(path: readonly string[]): Promise<void> {
    const key = pivotPathKey(path);
    this.lazyOpen.add(key);
    this.requestUpdate();
    if (this.lazyCache.has(key) || !this.loadChildren) return;
    this.loadQueue.max = this.maxConcurrentLoads;
    this.lazyState.set(key, 'loading');
    this.requestUpdate();
    const priority =
      this.loadPriority === 'viewportFirst' &&
      this.drawnRows.some((r) => r && pivotPathKey(r.path) === key)
        ? 10
        : 0;
    try {
      const res = await this.loadQueue.load(
        key,
        (signal) =>
          (this.loadChildren as WarPivotGridLoadChildren)({ path, signal }),
        priority,
      );
      this.lazyState.delete(key);
      if (!res || !this.lazyOpen.has(key)) {
        this.emit('branch-load-cancel', { path });
        return;
      }
      this.lazyCache.set(key, res);
      this.emit('branch-load', { path, count: res.length });
    } catch (error) {
      this.lazyState.set(key, 'error');
      this.emit('branch-load-error', {
        path,
        error: String((error as Error).message ?? error),
      });
    }
    this.requestUpdate();
  }

  collapseBranch(path: readonly string[]): void {
    this.lazyOpen.delete(pivotPathKey(path));
    this.requestUpdate();
  }

  cancelBranchLoad(path: readonly string[]): boolean {
    const key = pivotPathKey(path);
    this.lazyOpen.delete(key);
    this.lazyState.delete(key);
    const ok = this.loadQueue.cancel(key);
    this.requestUpdate();
    return ok;
  }

  invalidateBranches(): void {
    this.lazyCache.clear();
    this.requestUpdate();
  }

  /** The loaded children under a row, drawn as lines of their own. */
  private renderBranch(
    r: RowItem,
    cols: readonly Col[],
    result: WarPivotGridResult,
  ): TemplateResult | typeof nothing {
    if (!this.lazyBranches || r.kind !== 'leaf' || r.line.kind === 'grand')
      return nothing;
    const path = r.node.path;
    const key = pivotPathKey(path);
    const hint = this.childCountHint?.(path);
    const open = this.lazyOpen.has(key);
    const loaded = this.lazyCache.get(key);
    const state = this.lazyState.get(key);
    const colspan = cols.length + 1;
    return html`<tr
        class="branch"
        role="row"
        data-branch=${key}
        data-state=${state ?? (open ? 'open' : 'closed')}
      >
        <th role="rowheader" scope="row" class="branch-head">
          <button
            type="button"
            class="toggle"
            data-branch-toggle
            aria-expanded=${String(open)}
            @click=${() => (open ? this.collapseBranch(path) : void this.expandBranch(path))}
          >
            ${open ? '−' : '+'}
          </button>
          <span class="hint"
            >${hint !== undefined && !loaded ? `${hint} children` : ''}</span
          >
          ${state === 'loading' ? html`<span role="status">Loading</span>` : nothing}
          ${state === 'error' ? html`<button type="button" data-retry @click=${() => void this.expandBranch(path)}>Retry</button>` : nothing}
        </th>
        <td colspan=${colspan - 1}></td>
      </tr>
      ${
        open && loaded
          ? loaded.map(
              (b) =>
                html`<tr class="branch-child" role="row" data-parent=${key}>
                  <th role="rowheader" scope="row">${b.label}</th>
                  ${cols.map((c, i) => html`<td role="gridcell">${i === cols.length - 1 ? this.fmt(b.values[result.values[c.vi]?.id ?? ''] ?? Object.values(b.values)[0], c.vi) : ''}</td>`)}
                </tr>`,
            )
          : nothing
      }`;
  }

  // memory

  getMemoryStats(): { estimatedMB: number; entries: number; pinned: number } {
    const s = this.getCacheStats();
    const branchBytes = [...this.lazyCache.values()].reduce(
      (a, v) => a + v.length * 128,
      0,
    );
    return {
      estimatedMB: (s.approxBytes + branchBytes) / 1048576,
      entries: s.entries + this.lazyCache.size,
      pinned: this.pinnedBranches.size,
    };
  }

  private readonly pinnedBranches = new Set<string>();
  pinBranch(path: readonly string[]): void {
    this.pinnedBranches.add(pivotPathKey(path));
  }

  /** Drops lazy branches that are not pinned or open until the budget fits. */
  enforceMemoryBudget(): number {
    if (this.memoryBudgetMB === undefined) return 0;
    let freed = 0;
    let count = 0;
    for (const k of [...this.lazyCache.keys()]) {
      if (this.getMemoryStats().estimatedMB <= this.memoryBudgetMB) break;
      if (this.pinnedBranches.has(k) || this.lazyOpen.has(k)) continue;
      freed += (this.lazyCache.get(k)?.length ?? 0) * 128;
      count++;
      this.lazyCache.delete(k);
    }
    if (count) this.emit('evict', { count, bytes: freed });
    return count;
  }

  // ------------------------------------------------ interaction (A07)

  private active: { r: number; c: number } | undefined;
  private anchor: { r: number; c: number } | undefined;
  private ranges: WarPivotGridRange[] = [];
  private menu: MenuState | undefined;
  private tip: { text: string; x: number; y: number } | undefined;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private drill: WarPivotGridDrillState | undefined;
  private drillAbort: AbortController | undefined;
  private focusPath: readonly string[] = [];
  private pins: (readonly string[])[] = [];
  private hoverTarget: Element | null = null;
  private lastHover = 0;
  private interactionWired = false;
  private flash: { r: number; c: number } | undefined;
  private stateTimerI: ReturnType<typeof setTimeout> | undefined;
  private stateSigI = '';

  private wireInteraction(): void {
    const root = this.shadowRoot;
    if (!root || this.interactionWired) return;
    this.interactionWired = true;
    root.addEventListener('click', (e) =>
      this.onPointer(e as MouseEvent, 'click'),
    );
    root.addEventListener('dblclick', (e) =>
      this.onPointer(e as MouseEvent, 'dblclick'),
    );
    root.addEventListener('contextmenu', (e) =>
      this.onPointer(e as MouseEvent, 'contextmenu'),
    );
    root.addEventListener('pointerover', (e) =>
      this.onHover(e as PointerEvent),
    );
    root.addEventListener('focusin', (e) => this.onFocusTip(e));
    root.addEventListener('keydown', (e) => this.onGridKey(e as KeyboardEvent));
  }

  /** Describes a drawn element as a cell target. */
  private targetOf(el: Element | null): WarPivotGridCellTarget | undefined {
    const td = el?.closest('td');
    const tr = el?.closest('tbody tr');
    if (td && tr) {
      const r = this.liOf(tr);
      const c = [...tr.querySelectorAll('td')].indexOf(td);
      const cell = this.drawn[r]?.[c];
      if (!cell) return undefined;
      const total = cell.kind !== 'value';
      return {
        area: total ? 'total' : 'data',
        rowPath: cell.rowPath,
        colPath: cell.colPath,
        measure: this.values[cell.vi]?.id ?? this.values[cell.vi]?.field,
        raw: cell.raw,
        formatted: cell.text,
        row: r,
        col: c,
        kind: cell.kind,
      };
    }
    const th = el?.closest('th');
    if (!th) return undefined;
    if (th.getAttribute('role') === 'rowheader' && tr) {
      const r = this.liOf(tr);
      return {
        area: 'rowHeader',
        rowPath: this.drawnRows[r]?.path ?? [],
        colPath: [],
        row: r,
        formatted: th.textContent?.replace(/[+−]/g, '').trim() ?? '',
      };
    }
    if (th.classList.contains('corner'))
      return { area: 'corner', rowPath: [], colPath: [] };
    const ck = th.dataset['columnKey'];
    const col = ck ? this.colPaths.get(ck) : undefined;
    const label = th.textContent?.replace(/[+−]/g, '').trim() ?? '';
    return {
      area: 'columnHeader',
      rowPath: [],
      colPath: col?.path ?? [],
      formatted: label,
    };
  }

  private payload(
    t: WarPivotGridCellTarget,
    e: Event,
  ): Record<string, unknown> {
    return { ...t, area: t.area, originalEvent: e };
  }

  private onPointer(
    e: MouseEvent,
    kind: 'click' | 'dblclick' | 'contextmenu',
  ): void {
    const t = this.targetOf(e.target as Element);
    if (!t) return;
    const header =
      t.area === 'rowHeader' ||
      t.area === 'columnHeader' ||
      t.area === 'corner';
    const name = header
      ? kind === 'click'
        ? 'header-click'
        : kind === 'dblclick'
          ? 'header-double-click'
          : 'cell-context-menu'
      : kind === 'click'
        ? 'cell-click'
        : kind === 'dblclick'
          ? 'cell-double-click'
          : 'cell-context-menu';
    if (kind === 'click' && (e.target as Element).closest('.toggle')) return;
    const go = this.emit(name, this.payload(t, e), { cancelable: true });
    if (kind === 'contextmenu') {
      if (this.contextMenu?.enabled) {
        e.preventDefault();
        if (
          t.row !== undefined &&
          t.col !== undefined &&
          !this.isSelected(t.row, t.col)
        )
          this.selectCell(t.row, t.col, false, false);
        this.openContextMenu(t, e.clientX, e.clientY);
      }
      if (
        this.drillThroughOptions?.enabled &&
        this.drillThroughOptions.trigger === 'contextmenu' &&
        go
      )
        void this.drillThrough(t);
      return;
    }
    if (kind === 'click') {
      if (
        t.row !== undefined &&
        t.col !== undefined &&
        (this.selection?.mode ?? 'none') !== 'none'
      )
        this.selectCell(t.row, t.col, e.shiftKey, e.ctrlKey || e.metaKey);
      else if (header && this.selection?.headerSelection && t.area !== 'corner')
        this.selectMember(
          t.area === 'rowHeader' ? 'rows' : 'columns',
          t.area === 'rowHeader' ? t.rowPath : t.colPath,
          { additive: e.ctrlKey || e.metaKey },
        );
      this.closeContextMenu();
    }
    const trig = this.drillThroughOptions?.trigger ?? 'dblclick';
    if (
      this.drillThroughOptions?.enabled &&
      go &&
      trig === kind &&
      (t.area === 'data' || t.area === 'total')
    )
      void this.drillThrough(t);
    if (
      kind === 'dblclick' &&
      header &&
      go &&
      this.drillDown?.enabled !== false &&
      t.area !== 'corner'
    ) {
      const axis = t.area === 'rowHeader' ? 'rows' : 'columns';
      const path = t.area === 'rowHeader' ? t.rowPath : t.colPath;
      if (path.length) this.toggleMember(axis, path);
    }
  }

  private onHover(e: PointerEvent): void {
    const t = this.targetOf(e.target as Element);
    const el = (e.target as Element).closest('td,th');
    if (el === this.hoverTarget) return;
    const now = Date.now();
    if (now - this.lastHover < this.hoverThrottleMs && this.hoverTarget) return;
    this.lastHover = now;
    if (this.hoverTarget) {
      const prev = this.targetOf(this.hoverTarget);
      if (prev) this.emit('cell-pointer-leave', this.payload(prev, e));
    }
    this.hoverTarget = el;
    if (t) {
      this.emit('cell-pointer-enter', this.payload(t, e));
      this.showTip(t, e.clientX, e.clientY);
    } else this.hideTip();
  }

  private onFocusTip(e: Event): void {
    const t = this.targetOf(e.target as Element);
    if (t) this.showTip(t, 0, 0);
  }

  private showTip(t: WarPivotGridCellTarget, x: number, y: number): void {
    const o = this.tooltip;
    if (!o?.enabled) return;
    clearTimeout(this.tipTimer);
    this.tipTimer = setTimeout(() => {
      let text = o.template ? o.template(t) : `${t.formatted ?? ''}`;
      if (o.showRecordCount && (t.area === 'data' || t.area === 'total'))
        text += ` (${this.getCellRecords(t.rowPath, t.colPath).length} records)`;
      const detail = { target: t, text };
      if (!this.emit('tooltip-showing', detail, { cancelable: true })) return;
      this.tip = { text: detail.text, x, y };
      this.requestUpdate();
    }, o.showDelay ?? 0);
  }

  private hideTip(): void {
    clearTimeout(this.tipTimer);
    if (!this.tip) return;
    const o = this.tooltip;
    this.tipTimer = setTimeout(() => {
      this.tip = undefined;
      this.requestUpdate();
    }, o?.hideDelay ?? 0);
  }

  // selection

  private isSelected(r: number, c: number): boolean {
    return this.ranges.some(
      (g) => r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2,
    );
  }

  private selectCell(
    r: number,
    c: number,
    extend: boolean,
    add: boolean,
  ): void {
    const mode = this.selection?.mode ?? 'none';
    if (mode === 'none') return;
    const prev = this.describeCoord(this.active);
    if (extend && this.anchor && mode !== 'cell') {
      const rg = normalizeRange({
        r1: this.anchor.r,
        c1: this.anchor.c,
        r2: r,
        c2: c,
      });
      this.ranges = [
        ...(add && mode === 'multiRange' ? this.ranges.slice(0, -1) : []),
        rg,
      ];
    } else {
      this.anchor = { r, c };
      const rg = { r1: r, c1: c, r2: r, c2: c };
      this.ranges = add && mode === 'multiRange' ? [...this.ranges, rg] : [rg];
    }
    this.active = { r, c };
    this.emit('active-cell-change', {
      previous: prev,
      next: this.describeCoord(this.active),
    });
    this.emit('selection-change', { ranges: this.getSelectedRanges() });
    this.requestUpdate();
  }

  private describeCoord(
    p: { r: number; c: number } | undefined,
  ): WarPivotGridCellTarget | undefined {
    if (!p) return undefined;
    const cell = this.drawn[p.r]?.[p.c];
    if (!cell) return undefined;
    return {
      area: cell.kind === 'value' ? 'data' : 'total',
      rowPath: cell.rowPath,
      colPath: cell.colPath,
      row: p.r,
      col: p.c,
      raw: cell.raw,
      formatted: cell.text,
      kind: cell.kind,
      measure: this.values[cell.vi]?.id ?? this.values[cell.vi]?.field,
    };
  }

  /** The active cell; it keeps its logical place while its row is not drawn. */
  getActiveCell(): WarPivotGridCellTarget | undefined {
    const live = this.describeCoord(this.active);
    if (live || !this.active) return live;
    return {
      area: 'data',
      rowPath: this.activeDesc?.rowPath ?? [],
      colPath: this.activeDesc?.colPath ?? [],
      row: this.active.r,
      col: this.active.c,
    };
  }

  private activeDesc: WarPivotGridCellTarget | undefined;

  setActiveCell(row: number, col: number): boolean {
    if (!this.drawn[row]?.[col]) return false;
    if ((this.selection?.mode ?? 'none') === 'none') return false;
    this.selectCell(row, col, false, false);
    return true;
  }

  getSelectedRanges(): WarPivotGridRangeInfo[] {
    return this.ranges.map((g) => ({
      ...g,
      from: {
        rowPath: this.drawn[g.r1]?.[g.c1]?.rowPath ?? [],
        colPath: this.drawn[g.r1]?.[g.c1]?.colPath ?? [],
      },
      to: {
        rowPath: this.drawn[g.r2]?.[g.c2]?.rowPath ?? [],
        colPath: this.drawn[g.r2]?.[g.c2]?.colPath ?? [],
      },
    }));
  }

  setSelectedRanges(ranges: readonly WarPivotGridRange[]): void {
    this.ranges = ranges.map(normalizeRange);
    const last = this.ranges[this.ranges.length - 1];
    if (last) {
      this.active = { r: last.r2, c: last.c2 };
      this.anchor = { r: last.r1, c: last.c1 };
    }
    this.emit('selection-change', { ranges: this.getSelectedRanges() });
    this.requestUpdate();
  }

  clearSelection(): void {
    this.ranges = [];
    this.anchor = undefined;
    this.emit('selection-change', { ranges: [] });
    this.requestUpdate();
  }

  /** Visits each selected cell once, in row-major order. */
  forEachSelectedCell(fn: (cell: WarPivotGridCellTarget) => void): void {
    const seen = new Set<string>();
    const cells: { r: number; c: number }[] = [];
    for (const g of this.ranges)
      for (let r = g.r1; r <= g.r2; r++)
        for (let c = g.c1; c <= g.c2; c++)
          if (!seen.has(`${r}:${c}`)) {
            seen.add(`${r}:${c}`);
            cells.push({ r, c });
          }
    cells.sort((a, b) => a.r - b.r || a.c - b.c);
    for (const p of cells) {
      const t = this.describeCoord(p);
      if (t) fn(t);
    }
  }

  /** Selects the data cells under a member header. */
  selectMember(
    axis: WarPivotGridMemberAxis,
    path: readonly string[],
    options: { additive?: boolean } = {},
  ): void {
    const incl = this.selection?.headerIncludesTotals ?? false;
    const hits: { r: number; c: number }[] = [];
    this.drawn.forEach((line, r) =>
      line.forEach((cell, c) => {
        const p = axis === 'rows' ? cell.rowPath : cell.colPath;
        if (!path.every((k, i) => p[i] === k)) return;
        if (!incl && cell.kind !== 'value') return;
        hits.push({ r, c });
      }),
    );
    const ranges = hits.map((h) => ({ r1: h.r, c1: h.c, r2: h.r, c2: h.c }));
    this.ranges = options.additive ? [...this.ranges, ...ranges] : ranges;
    this.emit('selection-change', {
      ranges: this.getSelectedRanges(),
      member: { axis, path },
    });
    this.requestUpdate();
  }

  private onGridKey(e: KeyboardEvent): void {
    if (this.a11yCtl.onKey(e)) return;
    if (e.key === 'Escape') {
      this.closeContextMenu();
      if (this.tip) {
        this.tip = undefined;
        this.requestUpdate();
      }
      return;
    }
    if ((this.selection?.mode ?? 'none') === 'none' || !this.drawn.length)
      return;
    const dir: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (this.rowVirtualization && this.handleVirtualKey(e)) return;
    const mv = dir[e.key];
    if (
      e.key === 'c' &&
      (e.ctrlKey || e.metaKey) &&
      this.clipboard?.enabled !== false &&
      this.ranges.length
    ) {
      void this.copySelection();
      return;
    }
    if (!mv) return;
    const from = this.active ?? { r: 0, c: 0 };
    const r = Math.max(0, Math.min(this.drawn.length - 1, from.r + mv[0]));
    const c = Math.max(
      0,
      Math.min((this.drawn[r]?.length ?? 1) - 1, from.c + mv[1]),
    );
    e.preventDefault();
    this.selectCell(r, c, e.shiftKey, false);
  }

  /** Paints selection state onto the drawn cells. */
  private paintSelection(): void {
    const live = this.describeCoord(this.active);
    if (live) this.activeDesc = live;
    const body = [...(this.shadowRoot?.querySelectorAll('tbody tr') ?? [])];
    body.forEach((tr, _i, _a, r = this.liOf(tr)) =>
      [...tr.querySelectorAll('td')].forEach((td, c) => {
        const sel = this.isSelected(r, c);
        td.toggleAttribute('data-selected', sel);
        if (sel) td.setAttribute('aria-selected', 'true');
        else td.removeAttribute('aria-selected');
        const act = this.active?.r === r && this.active.c === c;
        td.toggleAttribute('data-active', act);
        td.setAttribute('tabindex', act ? '0' : '-1');
        td.toggleAttribute(
          'data-flash',
          this.flash?.r === r && this.flash.c === c,
        );
      }),
    );
    const m = this.shadowRoot?.querySelector<HTMLElement>('.context-menu');
    if (m && this.menu) {
      const w = (m.offsetWidth || 160) + 8;
      const h = (m.offsetHeight || 200) + 8;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      m.style.setProperty(
        'inset-inline-start',
        `${Math.max(0, Math.min(this.menu.x, vw - w))}px`,
      );
      m.style.setProperty(
        'inset-block-start',
        `${Math.max(0, Math.min(this.menu.y, vh - h))}px`,
      );
    }
  }

  private renderSummary(): TemplateResult | typeof nothing {
    const o = this.selection;
    if (!o?.showSummary || !this.ranges.length) return nothing;
    const vals: unknown[] = [];
    this.forEachSelectedCell((c) => {
      if (c.kind === 'value' || o.summaryIncludesTotals) vals.push(c.raw);
    });
    const sum = summarize(vals, o.summaryAggregates ?? ['count', 'sum', 'avg']);
    return html`<div class="selection-summary" role="status" aria-live="polite">
      ${Object.entries(sum).map(([k, v]) => html`<span data-agg=${k}>${k}: ${new Intl.NumberFormat(this.locale, { maximumFractionDigits: 2 }).format(v)}</span>`)}
    </div>`;
  }

  // clipboard

  /** The selection as a text matrix: headers first, values in the chosen mode. */
  private selectionMatrix(): string[][] {
    const o = this.clipboard ?? {};
    const mode = o.valueFormat ?? o.valueMode ?? 'formatted';
    const incl = o.includeTotals !== false;
    if (!this.ranges.length) return [];
    const r1 = Math.min(...this.ranges.map((g) => g.r1));
    const r2 = Math.max(...this.ranges.map((g) => g.r2));
    const c1 = Math.min(...this.ranges.map((g) => g.c1));
    const c2 = Math.max(...this.ranges.map((g) => g.c2));
    const sep = o.pathSeparator ?? ' / ';
    const keepRows: number[] = [];
    for (let r = r1; r <= r2; r++) {
      const line = this.drawn[r] ?? [];
      if (
        !incl &&
        line.some((c, i) => i >= c1 && i <= c2 && c.kind !== 'value')
      )
        continue;
      keepRows.push(r);
    }
    const cols: number[] = [];
    for (let c = c1; c <= c2; c++) {
      const first = this.drawn[r1]?.[c];
      if (!incl && keepRows.every((r) => this.drawn[r]?.[c]?.kind !== 'value'))
        continue;
      if (first) cols.push(c);
    }
    const rowHead = (r: number) => this.drawn[r]?.[0]?.rowPath ?? [];
    const out: string[][] = [];
    const depth = Math.max(
      1,
      ...cols.map((c) => this.drawn[r1]?.[c]?.colPath.length ?? 0),
    );
    const layout = o.headerLayout ?? 'multiRow';
    if (o.includeHeaders !== false && layout !== 'none') {
      const rh = Math.max(1, ...keepRows.map((r) => rowHead(r).length));
      if (layout === 'flat')
        out.push([
          ...Array<string>(rh).fill(''),
          ...cols.map((c) =>
            [
              ...(this.drawn[r1]?.[c]?.colPath ?? []),
              this.measureCaption(this.drawn[r1]?.[c]?.vi ?? 0),
            ]
              .filter(Boolean)
              .join(sep),
          ),
        ]);
      else
        for (let d = 0; d < depth; d++)
          out.push([
            ...Array<string>(rh).fill(''),
            ...cols.map((c) => this.drawn[r1]?.[c]?.colPath[d] ?? ''),
          ]);
    }
    for (const r of keepRows) {
      const head = rowHead(r);
      const rh = Math.max(1, ...keepRows.map((x) => rowHead(x).length));
      const hcells =
        o.headerLayout === 'flat'
          ? [head.join(sep), ...Array<string>(Math.max(0, rh - 1)).fill('')]
          : [...head, ...Array<string>(Math.max(0, rh - head.length)).fill('')];
      out.push([
        ...hcells,
        ...cols.map((c) => {
          const cell = this.drawn[r]?.[c];
          if (!cell) return '';
          if (mode === 'raw')
            return cell.raw === null || cell.raw === undefined
              ? ''
              : typeof cell.raw === 'number'
                ? String(cell.raw)
                : pivotText(cell.raw);
          return cell.text;
        }),
      ]);
    }
    return out;
  }

  private measureCaption(vi: number): string {
    return this.values.length > 1
      ? (this.values[vi]?.caption ?? this.values[vi]?.field ?? '')
      : '';
  }

  /** The selection as tab separated text. */
  getSelectionAsTsv(): string {
    return toTsv(this.selectionMatrix());
  }

  // context menu

  openContextMenu(target: WarPivotGridCellTarget, x = 0, y = 0): void {
    const o = this.contextMenu;
    if (!o?.enabled) return;
    const defaults = o.defaultItems === false ? [] : defaultMenuItems(target);
    const base = [...defaults, ...(o.items ?? [])];
    const items = o.itemFactory ? o.itemFactory(target, base) : base;
    const detail = { target, items };
    if (!this.emit('context-menu-opening', detail, { cancelable: true }))
      return;
    this.menu = { target, items: detail.items, x, y, open: [] };
    this.requestUpdate();
  }

  closeContextMenu(): void {
    if (!this.menu) return;
    this.menu = undefined;
    this.requestUpdate();
  }

  private pickMenuItem(item: WarPivotGridMenuItem): void {
    const m = this.menu;
    if (!m) return;
    const t = m.target;
    this.emit('context-menu-item-click', { item: item.id, target: t });
    const axis: WarPivotGridMemberAxis =
      t.area === 'columnHeader' ? 'columns' : 'rows';
    const path = axis === 'rows' ? t.rowPath : t.colPath;
    switch (item.id) {
      case 'copy':
        void this.copySelection();
        break;
      case 'drill-through':
        void this.drillThrough(t);
        break;
      case 'expand':
        this.expandMember(axis, path);
        break;
      case 'collapse':
        this.collapseMember(axis, path);
        break;
      case 'expand-all':
        this.expandAll();
        break;
      case 'collapse-all':
        this.collapseAll();
        break;
      case 'select':
        this.selectMember(axis, path);
        break;
      default:
        item.onClick?.({
          target: t,
          selection: this.getSelectedRanges(),
          grid: this,
        });
    }
    this.closeContextMenu();
  }

  // drill through

  /** Serializable criteria of the records behind a cell, filters included. */
  getCellRecordQuery(target: WarPivotGridCellTarget): WarPivotGridRecordQuery {
    return {
      rowPath: [...target.rowPath],
      colPath: [...target.colPath],
      measure: target.measure,
      filters: JSON.parse(JSON.stringify(this.getFilterState())) as Record<
        string,
        unknown
      >,
    };
  }

  private drillAllowed(t: WarPivotGridCellTarget): boolean {
    const o = this.drillThroughOptions;
    if (!o?.enabled || (t.area !== 'data' && t.area !== 'total')) return false;
    if (t.kind === 'subtotal') return o.allowOnTotals !== false;
    if (t.kind === 'grandTotal')
      return o.allowOnTotals !== false && o.allowOnGrandTotal !== false;
    return true;
  }

  async drillThrough(target?: WarPivotGridCellTarget): Promise<void> {
    const t = target ?? this.getActiveCell();
    const o = this.drillThroughOptions;
    if (!t || !o || !this.drillAllowed(t)) return;
    const detail = { target: t, query: this.getCellRecordQuery(t) };
    if (!this.emit('drill-through-opening', detail, { cancelable: true }))
      return;
    this.drillAbort?.abort();
    const abort = new AbortController();
    this.drillAbort = abort;
    const st: WarPivotGridDrillState = {
      target: t,
      query: detail.query,
      records: [],
      total: 0,
      loading: !!o.dataProvider,
      search: '',
      page: 0,
      sort: o.defaultSort,
      opener: this.activeInside(),
    };
    this.drill = st;
    if (o.dataProvider) await this.loadDrill(st, abort);
    else {
      const all = this.getCellRecords(t.rowPath, t.colPath);
      st.records = o.maxRecords ? all.slice(0, o.maxRecords) : all;
      st.total = all.length;
    }
    this.drillFocus = true;
    this.requestUpdate();
    this.emit('drill-through-opened', { target: t, count: st.total });
  }

  private drillFocus = false;

  private async loadDrill(
    st: WarPivotGridDrillState,
    abort: AbortController,
  ): Promise<void> {
    const o = this.drillThroughOptions;
    if (!o?.dataProvider) return;
    st.loading = true;
    delete st.error;
    this.requestUpdate();
    const timeout = o.requestTimeoutMs
      ? setTimeout(() => abort.abort(new Error('timeout')), o.requestTimeoutMs)
      : undefined;
    try {
      const pageSize = o.pageSize ?? 50;
      const res = await Promise.race([
        o.dataProvider({
          query: st.query,
          skip: st.page * pageSize,
          take: pageSize,
          ...(st.sort ? { sort: st.sort } : {}),
          ...(st.search ? { search: st.search } : {}),
          signal: abort.signal,
        }),
        new Promise<never>((_r, rej) =>
          abort.signal.addEventListener('abort', () =>
            rej(
              abort.signal.reason instanceof Error
                ? abort.signal.reason
                : new Error('aborted'),
            ),
          ),
        ),
      ]);
      if (abort.signal.aborted || this.drillAbort !== abort) return;
      st.records = res.records;
      st.total = res.total;
      st.loading = false;
      this.emit('drill-through-loaded', {
        count: res.records.length,
        total: res.total,
      });
    } catch (error) {
      if (this.drillAbort !== abort) return;
      st.loading = false;
      const timedOut = (error as Error).message === 'timeout';
      st.error = timedOut
        ? 'The request timed out.'
        : String((error as Error).message ?? error);
      this.emit('drill-through-error', {
        reason: timedOut ? 'timeout' : 'error',
        message: st.error,
      });
    } finally {
      clearTimeout(timeout);
      this.requestUpdate();
    }
  }

  closeDrillThrough(): void {
    const opener = this.drill?.opener;
    this.drillAbort?.abort();
    this.drillAbort = undefined;
    if (!this.drill) return;
    this.drill = undefined;
    this.requestUpdate();
    this.emit('drill-through-closed', {});
    void this.updateComplete.then(() =>
      (opener as HTMLElement | null)?.focus?.(),
    );
  }

  private drillColumns(st: WarPivotGridDrillState): {
    field: string;
    header: string;
    formatter?: (v: unknown, r: WarPivotGridRecord) => string;
  }[] {
    const cols = this.drillThroughOptions?.columns;
    if (cols?.length)
      return cols.map((c) => ({
        field: c.field,
        header: c.header ?? c.field,
        ...(c.formatter ? { formatter: c.formatter } : {}),
      }));
    const first = st.records[0] ?? this.getDataSource()[0] ?? {};
    return Object.keys(first).map((f) => ({ field: f, header: f }));
  }

  private drillRows(st: WarPivotGridDrillState): WarPivotGridRecord[] {
    const o = this.drillThroughOptions;
    let rows = st.records;
    if (!o?.serverSide) {
      const cols = this.drillColumns(st);
      if (st.search) {
        const q = st.search.toLowerCase();
        rows = rows.filter((r) =>
          cols.some((c) => pivotText(r[c.field]).toLowerCase().includes(q)),
        );
      }
      if (st.sort) {
        const { field, direction } = st.sort;
        rows = [...rows].sort((a, b) => {
          const x = a[field];
          const y = b[field];
          const c =
            typeof x === 'number' && typeof y === 'number'
              ? x - y
              : pivotText(x).localeCompare(pivotText(y), this.locale);
          return direction === 'desc' ? -c : c;
        });
      }
    }
    return rows;
  }

  /** CSV of the visible columns and the filtered rows of the open detail grid. */
  exportDrillThroughCsv(): string {
    const st = this.drill;
    if (!st) return '';
    const cols = this.drillColumns(st);
    const q = (v: string) =>
      /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    const body = [
      cols.map((c) => q(c.header)).join(','),
      ...this.drillRows(st).map((r) =>
        cols
          .map((c) =>
            q(c.formatter ? c.formatter(r[c.field], r) : pivotText(r[c.field])),
          )
          .join(','),
      ),
    ].join('\n');
    const csv = (this.drillThroughOptions?.csvBom ? '﻿' : '') + body;
    this.emit('drill-through-export', {
      csv,
      columns: cols.map((c) => c.field),
      count: this.drillRows(st).length,
    });
    return csv;
  }

  private drillTitle(st: WarPivotGridDrillState): string {
    const path =
      [...st.target.rowPath, ...st.target.colPath].join(' / ') || 'Grand total';
    const tpl = this.drillThroughOptions?.dialog?.title;
    const measure = st.target.measure ?? '';
    if (tpl && this.drillThroughOptions?.display === 'dialog')
      return tpl
        .replace('{path}', path)
        .replace('{measure}', measure)
        .replace('{count}', String(st.total));
    return `${path}: ${measure}, ${st.total} records`;
  }

  private renderDrill(): TemplateResult | typeof nothing {
    const st = this.drill;
    const o = this.drillThroughOptions;
    if (!st || !o) return nothing;
    const cols = this.drillColumns(st);
    const rows = this.drillRows(st);
    const dialog = o.display === 'dialog';
    const measure = st.target.measure;
    const mf = this.values.find((v) => (v.id ?? v.field) === measure)?.field;
    const foot = mf
      ? rows.reduce((a, r) => a + (typeof r[mf] === 'number' ? r[mf] : 0), 0)
      : undefined;
    const trap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.closeDrillThrough();
      } else if (dialog && e.key === 'Tab') {
        const box = e.currentTarget as HTMLElement;
        const els = box.querySelectorAll<HTMLElement>('button,input');
        const first = els[0];
        const last = els[els.length - 1];
        const act = (box.getRootNode() as ShadowRoot).activeElement;
        if (e.shiftKey && act === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && act === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    return html`<section
      class=${dialog ? 'drill drill-dialog' : 'drill drill-panel'}
      part="drill-through"
      role=${dialog ? 'dialog' : 'complementary'}
      aria-modal=${dialog ? 'true' : nothing}
      aria-labelledby="drill-title"
      data-size=${o.dialog?.size ?? 'md'}
      data-position=${o.panelPosition ?? 'bottom'}
      @keydown=${trap}
    >
      <h3 id="drill-title">${this.drillTitle(st)}</h3>
      ${
        o.searchable
          ? html`<input
              type="search"
              data-field="search"
              aria-label="Search"
              .value=${st.search}
              @input=${(e: Event) => {
                st.search = (e.target as HTMLInputElement).value;
                if (o.serverSide)
                  void this.loadDrill(
                    st,
                    (this.drillAbort = new AbortController()),
                  );
                else this.requestUpdate();
              }}
            />`
          : nothing
      }
      ${st.loading ? html`<p role="status" class="drill-status">Loading</p>` : nothing}
      ${st.error ? html`<p role="alert" class="error">${st.error}</p>` : nothing}
      <div class="drill-scroll">
        <table class="drill-table">
          <thead>
            <tr>
              ${cols.map(
                (c) =>
                  html`<th
                    scope="col"
                    data-field=${c.field}
                    aria-sort=${st.sort?.field === c.field ? (st.sort.direction === 'asc' ? 'ascending' : 'descending') : nothing}
                  >
                    <button
                      type="button"
                      @click=${() => {
                        st.sort = {
                          field: c.field,
                          direction:
                            st.sort?.field === c.field &&
                            st.sort.direction === 'asc'
                              ? 'desc'
                              : 'asc',
                        };
                        if (o.serverSide)
                          void this.loadDrill(
                            st,
                            (this.drillAbort = new AbortController()),
                          );
                        else this.requestUpdate();
                      }}
                    >
                      ${c.header}
                    </button>
                  </th>`,
              )}
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              (r) =>
                html`<tr>
                  ${cols.map((c) => html`<td>${c.formatter ? c.formatter(r[c.field], r) : pivotText(r[c.field])}</td>`)}
                </tr>`,
            )}
          </tbody>
          ${
            foot !== undefined
              ? html`<tfoot>
                  <tr>
                    <td colspan=${cols.length} data-footer>${mf}: ${foot}</td>
                  </tr>
                </tfoot>`
              : nothing
          }
        </table>
      </div>
      <div class="actions">
        ${o.exportCsv ? html`<button type="button" data-action="export" @click=${() => this.exportDrillThroughCsv()}>Export CSV</button>` : nothing}
        <button
          type="button"
          data-action="close"
          @click=${() => this.closeDrillThrough()}
        >
          Close
        </button>
      </div>
    </section>`;
  }

  // cell api

  getCell(
    rowPath: readonly string[],
    colPath: readonly string[],
    options: { aggregateCollapsed?: boolean; measure?: string } = {},
  ): WarPivotGridCell | null {
    const key = pivotPathKey(rowPath);
    for (let r = 0; r < this.drawn.length; r++) {
      const line = this.drawn[r] ?? [];
      for (let c = 0; c < line.length; c++) {
        const x = line[c];
        if (
          !x ||
          pivotPathKey(x.rowPath) !== key ||
          pivotPathKey(x.colPath) !== pivotPathKey(colPath)
        )
          continue;
        if (
          options.measure &&
          (this.values[x.vi]?.id ?? this.values[x.vi]?.field) !==
            options.measure
        )
          continue;
        return this.cellFrom(
          this.describeCoord({ r, c }) as WarPivotGridCellTarget,
        );
      }
    }
    if (options.aggregateCollapsed && this.result) {
      const vi = Math.max(
        0,
        this.values.findIndex((v) => (v.id ?? v.field) === options.measure),
      );
      const raw = this.result.cells[pivotCellKey(rowPath, colPath)]?.[vi];
      if (raw === undefined) return null;
      return this.cellFrom({
        area: 'data',
        rowPath,
        colPath,
        raw,
        formatted: this.fmt(raw, vi),
        measure: this.values[vi]?.id ?? this.values[vi]?.field,
      });
    }
    return null;
  }

  getCellByCoords(row: number, col: number): WarPivotGridCell | null {
    const t = this.describeCoord({ r: row, c: col });
    return t ? this.cellFrom(t) : null;
  }

  private cellFrom(t: WarPivotGridCellTarget): WarPivotGridCell {
    return {
      ...t,
      value: t.raw,
      formattedValue: t.formatted ?? '',
      getRecords: () =>
        Promise.resolve(this.getCellRecords(t.rowPath, t.colPath)),
    };
  }

  scrollToCell(row: number, col: number): void {
    const tr = [...(this.shadowRoot?.querySelectorAll('tbody tr') ?? [])].find(
      (x) => this.liOf(x) === row,
    );
    (
      tr?.querySelectorAll('td')[col] as HTMLElement | undefined
    )?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  /** Marks a cell for a moment; reduced motion gets a static outline from the styles. */
  flashCell(row: number, col: number): void {
    this.flash = { r: row, c: col };
    this.requestUpdate();
    setTimeout(() => {
      this.flash = undefined;
      this.requestUpdate();
    }, 800);
  }

  // members

  private memberHandle(
    axis: WarPivotGridMemberAxis,
    path: readonly string[],
  ): WarPivotGridMember | null {
    const root = this.tree(axis);
    let node = root;
    for (const k of path) node = node?.children.find((c) => c.key === k);
    if (!node || !root) return null;
    const open = () => this.isExpanded(axis, path);
    const valid = () => {
      let n = this.tree(axis);
      for (const k of path) n = n?.children.find((c) => c.key === k);
      return !!n;
    };
    const pinned = () =>
      this.pins.some((p) => pivotPathKey(p) === pivotPathKey(path));
    const parent = () =>
      path.length > 1 ? this.memberHandle(axis, path.slice(0, -1)) : null;
    const children = () =>
      node.children
        .map((c) => this.memberHandle(axis, [...path, c.key]))
        .filter((m): m is WarPivotGridMember => !!m);
    const handle: WarPivotGridMember = {
      axis,
      path,
      key: pivotPathKey(path),
      label: node.label,
      level: path.length - 1,
      childCount: node.children.length,
      get isExpanded() {
        return open();
      },
      get isValid() {
        return valid();
      },
      get pinned() {
        return pinned();
      },
      get parent() {
        return parent();
      },
      get children() {
        return children();
      },
      expand: () => this.expandMember(axis, path),
      collapse: () => this.collapseMember(axis, path),
    };
    return handle;
  }

  /** A member by path, or by its unique key. */
  getMember(
    pathOrKey: readonly string[] | string,
    axis?: WarPivotGridMemberAxis,
  ): WarPivotGridMember | null {
    const find = (a: WarPivotGridMemberAxis): WarPivotGridMember | null => {
      if (typeof pathOrKey !== 'string') return this.memberHandle(a, pathOrKey);
      return this.getMembers(a).find((m) => m.key === pathOrKey) ?? null;
    };
    return axis ? find(axis) : (find('rows') ?? find('columns'));
  }

  getMembers(axis: WarPivotGridMemberAxis): WarPivotGridMember[] {
    const out: WarPivotGridMember[] = [];
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        const h = this.memberHandle(axis, c.path);
        if (h) out.push(h);
        walk(c);
      }
    };
    const t = this.tree(axis);
    if (t) walk(t);
    return out;
  }

  /** Members currently drawn, in display order; pinned ones are flagged. */
  getVisibleMembers(
    axis: WarPivotGridMemberAxis = 'rows',
  ): (WarPivotGridMember & { pinnedPosition?: boolean })[] {
    const seen = new Set<string>();
    const paths: (readonly string[])[] = [];
    if (axis === 'rows') for (const r of this.drawnRows) paths.push(r.path);
    else for (const c of this.colPaths.values()) paths.push(c.path);
    const out: (WarPivotGridMember & { pinnedPosition?: boolean })[] = [];
    for (const p of paths) {
      const k = pivotPathKey(p);
      if (!p.length || seen.has(k)) continue;
      seen.add(k);
      const h = this.memberHandle(axis, p);
      if (h) out.push(Object.assign(h, { pinnedPosition: h.pinned }));
    }
    return out;
  }

  scrollToMember(
    path: readonly string[],
    axis: WarPivotGridMemberAxis = 'rows',
  ): void {
    for (let i = 1; i < path.length; i++)
      if (!this.isExpanded(axis, path.slice(0, i)))
        this.expandMember(axis, path.slice(0, i));
    void this.updateComplete.then(() => {
      const tr = [
        ...(this.shadowRoot?.querySelectorAll('tbody tr') ?? []),
      ].find((x) => (x as HTMLElement).dataset['key'] === pivotPathKey(path));
      (tr as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest' });
    });
  }

  // pins and focus

  private effectivePins(): (readonly string[])[] {
    if (
      !this.pins.length &&
      this.pinning?.pinnedMembers?.length &&
      !this.pinsTouched
    )
      return [...this.pinning.pinnedMembers];
    return this.pins;
  }
  private pinsTouched = false;

  pinMember(path: readonly string[]): void {
    this.pins = [
      ...this.effectivePins().filter(
        (p) => pivotPathKey(p) !== pivotPathKey(path),
      ),
      path,
    ];
    this.pinsTouched = true;
    this.emit('member-pinned', { path });
    this.requestUpdate();
  }

  unpinMember(path: readonly string[]): void {
    this.pins = this.effectivePins().filter(
      (p) => pivotPathKey(p) !== pivotPathKey(path),
    );
    this.pinsTouched = true;
    this.emit('member-unpinned', { path });
    this.requestUpdate();
  }

  getPinnedMembers(): (readonly string[])[] {
    return this.effectivePins().map((p) => [...p]);
  }

  focusMember(path: readonly string[]): void {
    const previous = this.focusPath;
    this.focusPath = [...path];
    this.emit('focus-change', { previous, next: this.focusPath });
    this.requestUpdate();
  }

  clearFocus(): void {
    this.focusMember([]);
  }

  getFocusPath(): readonly string[] {
    return this.focusPath;
  }

  private renderBreadcrumb(): TemplateResult | typeof nothing {
    if (!this.breadcrumb?.visible) return nothing;
    return html`<nav class="breadcrumb" aria-label="Drill path">
      <button type="button" data-crumb="0" @click=${() => this.clearFocus()}>
        All</button
      >${this.focusPath.map(
        (k, i) =>
          html` <span aria-hidden="true">/</span>
            <button
              type="button"
              data-crumb=${i + 1}
              @click=${() => this.focusMember(this.focusPath.slice(0, i + 1))}
            >
              ${k}
            </button>`,
      )}
    </nav>`;
  }

  // interaction state

  getInteractionState(): WarPivotGridInteractionState {
    const list = (axis: WarPivotGridMemberAxis, open: boolean) => {
      const out: (readonly string[])[] = [];
      const walk = (n: PivotAxisNode) => {
        for (const c of n.children) {
          const o = this.overrides[axis].get(pivotPathKey(c.path));
          if (o === open) out.push(c.path);
          walk(c);
        }
      };
      const t = this.tree(axis);
      if (t) walk(t);
      return out;
    };
    const a = this.getActiveCell();
    return {
      version: 1,
      expandedRows: list('rows', true),
      collapsedRows: list('rows', false),
      expandedColumns: list('columns', true),
      collapsedColumns: list('columns', false),
      ...(a ? { active: { rowPath: a.rowPath, colPath: a.colPath } } : {}),
      pinned: this.getPinnedMembers(),
      focusPath: this.focusPath,
    };
  }

  /** Restores members; those that no longer exist are reported, not applied. */
  setInteractionState(state: unknown): {
    ok: boolean;
    ignored: (readonly string[])[];
  } {
    const s = state as Partial<WarPivotGridInteractionState> | undefined;
    const ignored: (readonly string[])[] = [];
    if (!s || s.version !== 1) return { ok: false, ignored };
    const apply = (
      axis: WarPivotGridMemberAxis,
      paths: readonly (readonly string[])[] | undefined,
      open: boolean,
    ) => {
      for (const p of paths ?? []) {
        if (this.memberHandle(axis, p))
          this.overrides[axis].set(pivotPathKey(p), open);
        else ignored.push(p);
      }
    };
    apply('rows', s.expandedRows, true);
    apply('rows', s.collapsedRows, false);
    apply('columns', s.expandedColumns, true);
    apply('columns', s.collapsedColumns, false);
    this.pins = (s.pinned ?? []).filter((p) =>
      this.memberHandle('rows', p) ? true : (ignored.push(p), false),
    );
    this.pinsTouched = true;
    this.focusPath = s.focusPath ?? [];
    this.requestUpdate();
    return { ok: true, ignored };
  }

  private syncInteractionState(): void {
    if (!this.hasUpdated) return;
    const sig = JSON.stringify(this.getInteractionState());
    if (sig === this.stateSigI) return;
    const first = this.stateSigI === '';
    this.stateSigI = sig;
    if (first) return;
    clearTimeout(this.stateTimerI);
    this.stateTimerI = setTimeout(() => {
      const st = this.getInteractionState();
      this.emit('interaction-state-change', { state: st });
      const sync = this.stateSync;
      if (sync?.mode === 'storage' && sync.adapter)
        void sync.adapter.setItem(
          sync.key ?? 'war-pivot-grid:interaction',
          JSON.stringify(st),
        );
    }, 50);
  }

  private renderInteractionOverlays(): TemplateResult {
    return html`${this.renderBreadcrumb()}${this.renderSummary()}${this.drill ? this.renderDrill() : nothing}${
      this.menu
        ? renderMenu(
            this.menu,
            (i) => this.pickMenuItem(i),
            (path) => {
              if (this.menu) this.menu = { ...this.menu, open: path };
              this.requestUpdate();
            },
            () => this.closeContextMenu(),
          )
        : nothing
    }${this.tip ? html`<div class="tip" role="tooltip" data-x=${this.tip.x} data-y=${this.tip.y}>${this.tip.text}</div>` : nothing}`;
  }

  // ------------------------------------------------- format features (A06)

  private ruleDraft:
    | {
        rules: WarPivotGridConditionalRule[];
        before: readonly WarPivotGridConditionalRule[];
        opener: Element | null;
        error?: string;
      }
    | undefined;
  private legendOpen = false;
  private ruleEditorFocus = false;
  private readonly predicates = new Map<
    string,
    (cell: WarPivotGridRuleCell) => boolean
  >();

  /** Registers a predicate under an id so rules that use it can be saved. */
  registerFormatPredicate(
    id: string,
    fn: (cell: WarPivotGridRuleCell) => boolean,
  ): void {
    this.predicates.set(id, fn);
    this.requestUpdate();
  }

  openRuleEditor(): void {
    if (!this.ruleEditor?.enabled) return;
    this.ruleDraft = {
      rules: this.conditionalRules.map((r) => ({ ...r })),
      before: this.conditionalRules,
      opener: this.activeInside(),
    };
    this.ruleEditorFocus = true;
    this.requestUpdate();
  }

  private activeInside(): Element | null {
    try {
      return this.shadowRoot?.activeElement ?? document.activeElement;
    } catch {
      return null;
    }
  }

  closeRuleEditor(): void {
    const opener = this.ruleDraft?.opener;
    this.ruleDraft = undefined;
    this.requestUpdate();
    void this.updateComplete.then(() =>
      (opener as HTMLElement | null)?.focus?.(),
    );
  }

  private applyRuleDraft(): void {
    const d = this.ruleDraft;
    if (!d) return;
    if (this.conditionalA11y?.enabled) {
      const bad = d.rules.find((r) => r.enabled !== false && !r.description);
      if (bad) {
        d.error = 'Every rule needs a description in accessible mode.';
        this.requestUpdate();
        return;
      }
    }
    const diff = diffRules(d.before, d.rules);
    const ok = this.emit(
      'before-rule-change',
      { rules: d.rules, previous: d.before, diff },
      { cancelable: true },
    );
    if (ok === false) return;
    this.conditionalRules = d.rules;
    this.emit('rules-change', { rules: d.rules, diff });
    this.closeRuleEditor();
  }

  private renderRuleEditorDialog(): TemplateResult | typeof nothing {
    const d = this.ruleDraft;
    if (!d) return nothing;
    return renderRuleEditor({
      draft: d.rules,
      options: this.ruleEditor ?? {},
      locale: this.locale,
      error: d.error,
      requireDescription: !!this.conditionalA11y?.enabled,
      onChange: (i, patch) => {
        const r = d.rules[i];
        if (r) d.rules[i] = { ...r, ...patch } as WarPivotGridConditionalRule;
        d.error = undefined;
        this.requestUpdate();
      },
      onAdd: () => {
        d.rules.push({
          id: `rule-${d.rules.length}`,
          type: 'threshold',
          operator: 'gt',
          value: 0,
        });
        this.requestUpdate();
      },
      onRemove: (i) => {
        d.rules.splice(i, 1);
        this.requestUpdate();
      },
      onMove: (i, delta) => {
        const j = i + delta;
        if (j < 0 || j >= d.rules.length) return;
        const [r] = d.rules.splice(i, 1);
        if (r) d.rules.splice(j, 0, r);
        d.rules.forEach((x, k) => (x.priority = d.rules.length - k));
        this.requestUpdate();
      },
      onApply: () => this.applyRuleDraft(),
      onCancel: () => this.closeRuleEditor(),
    });
  }

  /** Shows the legend of the rule descriptions. */
  showRuleLegend(): void {
    this.legendOpen = true;
    this.requestUpdate();
  }

  hideRuleLegend(): void {
    this.legendOpen = false;
    this.requestUpdate();
  }

  private renderLegend(): TemplateResult | typeof nothing {
    const a = this.conditionalA11y;
    if (!this.legendOpen && !(a?.enabled && a.legend)) return nothing;
    const rules = this.conditionalRules.filter(
      (r) => r.enabled !== false && r.description,
    );
    return html`<section
      class="rule-legend"
      role="region"
      aria-labelledby="legend-title"
      tabindex="-1"
    >
      <h3 id="legend-title">Conditional formatting legend</h3>
      <ul>
        ${rules.map(
          (r, i) =>
            html`<li data-rule=${r.id ?? ''}>
              <span
                class="legend-swatch cf-pattern-${i % 4}"
                aria-hidden="true"
              ></span
              >${r.description}
            </li>`,
        )}
      </ul>
      <button
        type="button"
        data-action="close-legend"
        @click=${() => this.hideRuleLegend()}
      >
        Close
      </button>
    </section>`;
  }

  /** Drops cached formatters and statistics, then draws again. */
  invalidateFormatting(): void {
    this.formatCache.clear();
    this.statsCache.clear();
    this.requestUpdate();
  }

  getFormattingStats(): {
    constructed: number;
    hits: number;
    formatted: number;
  } {
    return { ...this.formatCache.stats };
  }

  private statsSig = '';
  private emitFormattingStats(): void {
    if (!this.formatting?.diagnostics) return;
    const st = this.getFormattingStats();
    const sig = JSON.stringify(st);
    if (sig === this.statsSig) return;
    this.statsSig = sig;
    this.emit('formatting-stats', {
      ...st,
      statsComputed: this.lastStatsComputed,
    });
  }
  private lastStatsComputed = 0;

  // persistence

  /** The formats and rules as plain JSON. */
  getFormatState(): WarPivotGridFormatState {
    return stripFunctions({
      version: FORMAT_STATE_VERSION,
      locale: this.locale,
      defaultFormat: this.defaultFormat,
      emptyCellDisplay: this.emptyCellDisplay,
      valueFormats: Object.fromEntries(
        this.values.map((v) => [
          v.id ?? v.field,
          {
            format: v.format,
            totalFormat: v.totalFormat,
            grandTotalFormat: v.grandTotalFormat,
            emptyCellDisplay: v.emptyCellDisplay,
          },
        ]),
      ),
      formatOverrides: this.formatOverrides,
      conditionalRules: this.conditionalRules,
    });
  }

  /** Applies a saved state; invalid states change nothing. */
  setFormatState(state: unknown): WarPivotGridFormatStateResult {
    const migrated = migrateFormatState(state);
    const res = validateFormatState(migrated, new Set(this.predicates.keys()));
    if (!res.ok) {
      this.emit('format-state-error', { errors: res.errors });
      return res;
    }
    const s = migrated as WarPivotGridFormatState;
    const resolve = <T extends { predicateId?: string; predicate?: unknown }>(
      o: T,
    ): T => {
      const fn = o.predicateId ? this.predicates.get(o.predicateId) : undefined;
      return fn ? { ...o, predicate: fn } : o;
    };
    this.locale = s.locale;
    this.defaultFormat = s.defaultFormat;
    this.emptyCellDisplay = s.emptyCellDisplay;
    this.values = this.values.map((v) => ({
      ...v,
      ...((s.valueFormats ?? {})[v.id ?? v.field] ?? {}),
    }));
    this.formatOverrides = (
      (s.formatOverrides ?? []) as WarPivotGridFormatOverride[]
    ).map((o) => ({
      ...o,
      match: resolve(o.match as never),
    }));
    this.conditionalRules = (
      (s.conditionalRules ?? []) as WarPivotGridConditionalRule[]
    ).map(resolve);
    return res;
  }

  private savedFormat = '';
  private saveFormatState(): void {
    const fp = this.formatPersistence;
    if (!fp?.adapter || !fp.autoSave) return;
    const json = JSON.stringify(this.getFormatState());
    if (json === this.savedFormat) return;
    this.savedFormat = json;
    void fp.adapter.setItem(fp.key ?? 'war-pivot-grid:format', json);
    this.emit('format-state-change', { state: JSON.parse(json) as unknown });
  }

  /** Restores the state saved through the adapter, if any. */
  async loadFormatState(): Promise<WarPivotGridFormatStateResult | undefined> {
    const fp = this.formatPersistence;
    if (!fp?.adapter) return undefined;
    const raw = await fp.adapter.getItem(fp.key ?? 'war-pivot-grid:format');
    if (!raw) return undefined;
    try {
      return this.setFormatState(JSON.parse(raw));
    } catch {
      return {
        ok: false,
        errors: [{ path: '', message: 'saved state is not JSON' }],
        unresolved: [],
      };
    }
  }

  // copy and export

  /** @internal */
  drawn: {
    raw: unknown;
    text: string;
    rowPath: readonly string[];
    colPath: readonly string[];
    vi: number;
    kind: 'value' | 'subtotal' | 'grandTotal';
    state: string;
  }[][] = [];
  /** @internal */
  drawnRows: { path: readonly string[]; kind: string }[] = [];
  /** @internal */
  colPaths = new Map<string, { path: readonly string[]; vi: number }>();

  private matrix(mode: 'formatted' | 'raw'): (string | number | null)[][] {
    const root = this.shadowRoot;
    const out: (string | number | null)[][] = [];
    if (!root) return out;
    for (const tr of root.querySelectorAll('thead tr'))
      out.push(
        [...tr.querySelectorAll('th')].map(
          (th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '',
        ),
      );
    const trs = [...root.querySelectorAll('tbody tr')];
    trs.forEach((tr, _x, _y, i = this.liOf(tr)) => {
      const heads = [...tr.querySelectorAll('th')].map(
        (th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '',
      );
      const line = this.drawn[i] ?? [];
      out.push([
        ...heads,
        ...line.map((c) =>
          mode === 'raw'
            ? c.raw === null || c.raw === undefined
              ? ''
              : typeof c.raw === 'number'
                ? c.raw
                : pivotText(c.raw)
            : c.text,
        ),
      ]);
    });
    return out;
  }

  private exportReport(include: boolean): WarPivotGridExportReport {
    return {
      skipped: this.conditionalRules
        .filter((r) => r.enabled !== false)
        .filter(
          (r) =>
            !include ||
            !['colorScale', 'dataBar', 'iconSet', 'threshold'].includes(r.type),
        )
        .map((r, i) => ({
          id: r.id ?? `rule-${i}`,
          type: r.type,
          reason: include
            ? 'not supported by the sheet model'
            : 'CSV carries no styles',
        })),
    };
  }

  /** Spreadsheet number format code of a value field. */
  private sheetFormat(vi: number): string {
    const d = this.values[vi];
    const map = this.exportOptions?.formatMapping?.[d?.id ?? d?.field ?? ''];
    if (map) return map;
    const f = d?.format;
    const mode = d?.showValuesAs?.mode ?? 'none';
    if (mode.startsWith('percent')) return '0.0%';
    if (!f) return 'General';
    const digits = '0'.repeat(
      f.minimumFractionDigits ??
        f.maximumFractionDigits ??
        (f.style === 'currency' ? 2 : 0),
    );
    const body = `#,##0${digits ? `.${digits}` : ''}`;
    if (f.style === 'percent') return `0${digits ? `.${digits}` : ''}%`;
    if (f.style === 'currency')
      return `[$${(f.currency ?? 'USD').toUpperCase()}] ${body}`;
    return body;
  }

  // ------------------------------------------------ state, history and views (A10)

  static readonly STATE_SCHEMA_VERSION = STATE_SCHEMA_VERSION;
  static isStateEnvelope(value: unknown): boolean {
    return isStateEnvelope(value);
  }

  private stateLast: WarPivotGridStatePayload | undefined;
  private stateInitial: WarPivotGridStatePayload | undefined;
  private stateExtensions: Record<string, unknown> | undefined;
  private stateTimerA: ReturnType<typeof setTimeout> | undefined;
  private statePending = new Set<string>();
  private stateLabel: string | undefined;
  private stateBooted = false;
  private stateHistory = new StateHistory(
    () => this.stateOptions?.history ?? {},
  );
  private viewList: WarPivotGridView[] = [];
  private activeViewId: string | undefined;
  private defaultViewId: string | undefined;
  private dirtyNow = false;
  private persistStatus = 'idle';
  /** Value fields whose cells exceeded the safe numeric range, with the cell count. */
  private precisionIds = new Map<string, number>();
  private savingNow: Promise<void> | undefined;
  private urlApplying = false;
  private tabId = Math.random().toString(36).slice(2);
  private tabRev = 0;
  private seenRev = new Map<string, number>();
  private channel: BroadcastChannel | undefined;
  private popHandler: (() => void) | undefined;

  /** The persistable state as slices. */
  getStatePayload(): WarPivotGridStatePayload {
    const layout = this.getLayoutState();
    const mode = this.stateOptions?.persistence?.expansionMode ?? 'paths';
    return {
      fields: clone({
        rows: this.rows,
        columns: this.columns,
        values: this.values,
      }),
      layout: {
        layoutForm: layout.layoutForm,
        compactIndent: layout.compactIndent,
        viewMode: layout.viewMode,
      },
      expansion: this.getExpansionState(mode),
      widths: clone(layout.columnWidths ?? {}),
      filters: clone(this.getFilterState()),
      sorts: clone(this.getSortState()),
      formats: clone(this.getFormatState()),
      ...(this.stateExtensions ? { extensions: this.stateExtensions } : {}),
    };
  }

  /** The state, bare or in an envelope; `include` / `exclude` pick slices. */
  getState(
    options: {
      envelope?: boolean;
      include?: readonly WarPivotGridStateSlice[];
      exclude?: readonly WarPivotGridStateSlice[];
    } = {},
  ): WarPivotGridStatePayload | WarPivotGridStateEnvelope {
    const payload = pickSlices(
      this.getStatePayload(),
      options.include,
      options.exclude,
    );
    return options.envelope
      ? envelope(payload, this.stateOptions?.stateAppTag)
      : payload;
  }

  validateState(state: unknown): WarPivotGridStateDiagnostic[] {
    return validateState(state);
  }

  // expansion

  getExpansionState(
    mode: 'paths' | 'level' | 'all' = this.stateOptions?.persistence
      ?.expansionMode ?? 'paths',
  ): WarPivotGridExpansionState {
    if (mode === 'all') return { mode, level: -1 };
    if (mode === 'level') return { mode, level: this.defaultExpandDepth ?? 0 };
    const resolver = this.stateOptions?.memberKeyResolver;
    const key = (p: readonly string[]) =>
      resolver ? p.map((m, i) => resolver(m, i, p.slice(0, i + 1))) : [...p];
    const list = (axis: WarPivotGridMemberAxis) =>
      [...this.overrides[axis]].map(([k, expanded]) => ({
        path: key(pathOfKey(k)),
        expanded,
      }));
    return {
      mode,
      level: this.defaultExpandDepth ?? 0,
      rows: list('rows'),
      columns: list('columns'),
    };
  }

  /** Applies an expansion state; paths that no longer exist are reported, never thrown. */
  setExpansionState(
    state: WarPivotGridExpansionState,
    diagnostics: WarPivotGridStateDiagnostic[] = [],
  ): WarPivotGridStateDiagnostic[] {
    if (state.mode === 'all') {
      this.expandAll();
      return diagnostics;
    }
    if (state.mode === 'level') {
      this.defaultExpandDepth = state.level ?? 0;
      this.overrides = { rows: new Map(), columns: new Map() };
      this.requestUpdate();
      return diagnostics;
    }
    const resolver = this.stateOptions?.memberKeyResolver;
    const keyOf = (p: readonly string[]) =>
      (resolver
        ? p.map((m, i) => resolver(m, i, p.slice(0, i + 1)))
        : [...p]
      ).join('\u0000');
    const next: Record<'rows' | 'columns', Map<string, boolean>> = {
      rows: new Map(),
      columns: new Map(),
    };
    for (const axis of ['rows', 'columns'] as const) {
      const known = new Map<string, readonly string[]>();
      const walk = (n: PivotAxisNode) => {
        for (const c of n.children) {
          known.set(keyOf(c.path), c.path);
          walk(c);
        }
      };
      const tree = this.tree(axis);
      if (tree) walk(tree);
      for (const e of state[axis] ?? []) {
        const actual = known.get(e.path.join('\u0000'));
        if (!actual && tree) {
          diagnostics.push({
            code: 'missing-member',
            path: `$.expansion.${axis}`,
            severity: 'warning',
            message: `The member ${e.path.join(' / ')} no longer exists.`,
          });
          continue;
        }
        next[axis].set(pivotPathKey(actual ?? e.path), e.expanded);
      }
    }
    if (state.level !== undefined) this.defaultExpandDepth = state.level;
    this.overrides = next;
    this.requestUpdate();
    return diagnostics;
  }

  // state restore

  setState(
    input: unknown,
    options: WarPivotGridSetStateOptions = {},
  ): WarPivotGridSetStateResult {
    if (options.include && options.exclude)
      throw new WarPivotGridStateError(
        'config-include-exclude',
        'Use either include or exclude, not both.',
      );
    const sec = this.stateOptions?.persistence?.security ?? {};
    const diagnostics: WarPivotGridStateDiagnostic[] = [];
    const reject = (code: string, message: string) => {
      this.emit('state-rejected', { code, message, diagnostics });
      return {
        ok: false,
        code,
        applied: [],
        diagnostics,
      } as WarPivotGridSetStateResult;
    };
    let raw =
      typeof input === 'string' ? parseState(input, sec, diagnostics) : input;
    if (typeof input !== 'string' && sec.maxBytes !== undefined) {
      const size = JSON.stringify(input ?? null).length;
      if (size > sec.maxBytes) {
        diagnostics.push({
          code: 'too-large',
          path: '$',
          severity: 'error',
          message: `The state is larger than ${sec.maxBytes} bytes.`,
        });
        return reject('too-large', diagnostics[0]?.message ?? '');
      }
    }
    if (raw === undefined)
      return reject(
        diagnostics[0]?.code ?? 'not-json',
        diagnostics[0]?.message ?? 'Unreadable state.',
      );
    raw = sanitize(raw, sec, diagnostics);
    if (diagnostics.some((d) => d.code === 'too-deep'))
      return reject('too-deep', 'The state is nested too deeply.');
    const trusted =
      !sec.trustedSources ||
      (options.origin !== undefined &&
        sec.trustedSources.includes(options.origin));
    let env: WarPivotGridStateEnvelope | undefined;
    if (isStateEnvelope(raw)) {
      if (raw.component !== STATE_COMPONENT)
        return reject(
          'wrong-component',
          `The state is for "${raw.component}", not ${STATE_COMPONENT}.`,
        );
      if (raw.schemaVersion > STATE_SCHEMA_VERSION)
        return reject(
          'unsupported-version',
          `Schema version ${raw.schemaVersion} is newer than ${STATE_SCHEMA_VERSION}.`,
        );
      try {
        const m = migrateState(raw);
        env = m.envelope;
        if (m.steps.length)
          this.emit('state-migrated', {
            from: raw.schemaVersion,
            to: env.schemaVersion,
            steps: m.steps,
          });
      } catch (e) {
        return reject(
          (e as WarPivotGridStateError).code ?? 'migration',
          (e as Error).message,
        );
      }
    }
    const body = (env?.payload ?? raw) as Record<string, unknown>;
    diagnostics.push(...validateState(body));
    const errors = diagnostics.filter((d) => d.severity === 'error');
    if (diagnostics.length) this.emit('state-diagnostics', { diagnostics });
    if (options.mode === 'strict' && errors.length)
      return reject(
        'invalid-state',
        'The state has errors; nothing was changed.',
      );
    let payload = splitExtensions(body);
    for (const d of errors) {
      const slice =
        /\.(fields|layout|expansion|widths|filters|sorts|formats)\b/.exec(
          d.path,
        )?.[1];
      if (slice) delete payload[slice as WarPivotGridStateSlice];
    }
    if (!trusted || sec.allowCustomFormatters !== true)
      payload = stripCustom(payload);
    payload = pickSlices(payload, options.include, options.exclude);
    if (payload.extensions === undefined && !options.include)
      this.stateExtensions = undefined;
    if (payload.extensions) this.stateExtensions = payload.extensions;
    const current = this.getStatePayload();
    const applied: WarPivotGridStateSlice[] = [];
    this.stateSilent += 1;
    try {
      this.batchUpdate((g) => {
        const f = payload.fields as
          | {
              rows?: string[];
              columns?: string[];
              values?: WarPivotGridValue[];
            }
          | undefined;
        if (f && stable(f) !== stable(current.fields)) {
          if (f.rows) g.rows = [...f.rows];
          if (f.columns) g.columns = [...f.columns];
          if (f.values) g.values = [...f.values];
          applied.push('fields');
        }
      });
      const layout = payload.layout as Record<string, unknown> | undefined;
      const widths = payload.widths as Record<string, number> | undefined;
      const same = (s: WarPivotGridStateSlice) =>
        stable(payload[s]) === stable(current[s]);
      if ((layout && !same('layout')) || (widths && !same('widths'))) {
        this.setLayoutState({
          ...this.getLayoutState(),
          ...(layout && !same('layout') ? layout : {}),
          ...(widths && !same('widths') ? { columnWidths: widths } : {}),
        });
        if (layout && !same('layout')) applied.push('layout');
        if (widths && !same('widths')) applied.push('widths');
      }
      if (payload.expansion && !same('expansion')) {
        this.setExpansionState(
          payload.expansion as WarPivotGridExpansionState,
          diagnostics,
        );
        applied.push('expansion');
      }
      if (payload.filters && !same('filters')) {
        let incoming = payload.filters as { filters?: Record<string, unknown> };
        if (options.mergeMode === 'merge') {
          const cur = current.filters as { filters?: Record<string, unknown> };
          incoming = {
            ...incoming,
            filters: { ...cur.filters, ...incoming.filters },
          };
        }
        this.setFilterState(incoming);
        applied.push('filters');
      }
      if (payload.sorts && !same('sorts')) {
        this.setSortState(payload.sorts);
        applied.push('sorts');
      }
      if (payload.formats && !same('formats')) {
        this.setFormatState(payload.formats);
        applied.push('formats');
      }
    } finally {
      this.stateSilent -= 1;
    }
    this.statePending.add(options.source ?? 'programmatic');
    if (options.label) this.stateLabel = options.label;
    this.flushState();
    this.emit('state-restored', {
      state: clone(payload),
      applied,
      animate: options.animateRestore ?? false,
    });
    return { ok: true, applied, diagnostics };
  }

  // change detection

  private stateSilent = 0;

  private scheduleState(): void {
    if (!this.stateLast) return;
    clearTimeout(this.stateTimerA);
    this.stateTimerA = setTimeout(
      () => this.flushState(),
      this.stateOptions?.stateChangeDebounceMs ?? 50,
    );
  }

  /** Detects a change now and emits `state-changed`; returns whether the state changed. */
  flushState(): boolean {
    clearTimeout(this.stateTimerA);
    if (this.stateSilent || !this.stateLast) return false;
    const now = this.getStatePayload();
    const prev = this.stateLast;
    const slices = changedSlices(prev, now);
    this.stateLast = now;
    if (!slices.length) {
      this.statePending.clear();
      this.stateLabel = undefined;
      return false;
    }
    const reasons = this.statePending.size ? [...this.statePending] : ['user'];
    this.statePending.clear();
    const label = this.stateLabel ?? `Change ${slices.join(', ')}`;
    this.stateLabel = undefined;
    const skip = [
      'undo',
      'redo',
      'history',
      'rollback',
      'restore',
      'url',
      'external',
      'view',
    ];
    if (
      (this.stateOptions?.history?.enabled ?? false) &&
      !reasons.some((r) => skip.includes(r))
    ) {
      this.stateHistory.record(prev, label, reasons[0] ?? 'user');
      this.emitHistory();
    }
    this.emit('state-changed', {
      changedSlices: slices,
      reasons,
      state: clone(now),
      previous: clone(prev),
    });
    this.afterChange(reasons);
    return true;
  }

  private afterChange(reasons: string[]): void {
    const external = reasons.includes('external');
    const p = this.stateOptions?.persistence;
    if (p?.adapter && p.autoSave && !reasons.includes('restore'))
      this.queueSave(
        envelope(this.getStatePayload(), this.stateOptions?.stateAppTag),
      );
    if (this.stateOptions?.urlSync?.enabled && !this.urlApplying)
      this.writeUrl();
    const d = this.isDirty();
    if (d !== this.dirtyNow) {
      this.dirtyNow = d;
      this.emit('dirty-changed', { dirty: d, slices: this.getDirtySlices() });
    }
    if (!external && p?.crossTab === 'views+state')
      this.tabPost({
        kind: 'state',
        env: envelope(this.getStatePayload(), this.stateOptions?.stateAppTag),
      });
  }

  // history

  private emitHistory(): void {
    this.emit('history-changed', {
      canUndo: this.stateHistory.canUndo,
      canRedo: this.stateHistory.canRedo,
      sizes: this.stateHistory.sizes,
    });
    this.requestUpdate();
  }

  canUndo(): boolean {
    this.flushState();
    return this.stateHistory.canUndo;
  }

  canRedo(): boolean {
    return this.stateHistory.canRedo;
  }

  undo(): boolean {
    this.flushState();
    const to = this.stateHistory.undo(this.getStatePayload());
    return this.applyHistory(to, 'undo');
  }

  redo(): boolean {
    const to = this.stateHistory.redo(this.getStatePayload());
    return this.applyHistory(to, 'redo');
  }

  goToHistoryIndex(index: number): boolean {
    this.flushState();
    const to = this.stateHistory.goTo(index, this.getStatePayload());
    return this.applyHistory(to, 'history');
  }

  private applyHistory(
    to: WarPivotGridStatePayload | undefined,
    reason: string,
  ): boolean {
    if (!to) return false;
    this.setState(to, { source: reason, include: [...STATE_SLICES] });
    this.emitHistory();
    return true;
  }

  getHistory(withState = false): WarPivotGridHistoryEntry[] {
    this.flushState();
    return this.stateHistory.list(withState);
  }

  beginTransaction(label = 'Transaction'): void {
    this.flushState();
    this.stateHistory.begin(label, this.getStatePayload());
  }

  commitTransaction(): void {
    this.flushState();
    this.stateHistory.commit(this.getStatePayload());
    this.emitHistory();
  }

  rollbackTransaction(): void {
    const to = this.stateHistory.rollback();
    if (to) this.setState(to, { source: 'rollback' });
  }

  clearHistory(): void {
    this.stateHistory.clear();
    this.emitHistory();
  }

  private onHistoryKey = (e: KeyboardEvent): void => {
    if (
      !this.stateOptions?.history?.enabled ||
      this.stateOptions.history.shortcuts === false
    )
      return;
    if (!(e.ctrlKey || e.metaKey)) return;
    const t = e.composedPath()[0] as HTMLElement | undefined;
    if (
      t &&
      (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)
    )
      return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
      if (this.undo()) e.preventDefault();
    } else if ((k === 'z' && e.shiftKey) || k === 'y') {
      if (this.redo()) e.preventDefault();
    }
  };

  // persistence

  private storage(): WarPivotGridStorageAdapter | undefined {
    const a = this.stateOptions?.persistence?.adapter;
    if (!a) return undefined;
    if (a !== 'localStorage') return a;
    return {
      load: (k) => {
        const t = globalThis.localStorage?.getItem(k);
        return t ? (JSON.parse(t) as unknown) : undefined;
      },
      save: (k, v) => globalThis.localStorage?.setItem(k, JSON.stringify(v)),
      remove: (k) => globalThis.localStorage?.removeItem(k),
    };
  }

  private storageKey(suffix = ''): string {
    return `${this.stateOptions?.persistence?.key ?? 'war-pivot-grid'}${suffix}`;
  }

  private setPersistStatus(status: string): void {
    if (this.persistStatus === status) return;
    this.persistStatus = status;
    this.emit('persistence-status', { status });
  }

  getPersistenceStatus(): string {
    return this.persistStatus;
  }

  private queueSave(env: WarPivotGridStateEnvelope, suffix = ''): void {
    const adapter = this.storage();
    if (!adapter) return;
    const job = { env, suffix };
    this.pendingJobs.set(suffix, job);
    if (this.savingNow) return;
    this.savingNow = (async () => {
      // Yield first: a synchronous adapter (localStorage) that throws would
      // otherwise finish this loop before `savingNow` is assigned, leaving a
      // stale promise that whenSaved() awaits forever.
      await Promise.resolve();
      while (this.pendingJobs.size) {
        const [s, j] = this.pendingJobs.entries().next().value as [
          string,
          { env: WarPivotGridStateEnvelope; suffix: string },
        ];
        this.pendingJobs.delete(s);
        this.setPersistStatus('saving');
        try {
          await adapter.save(this.storageKey(j.suffix), j.env);
          this.setPersistStatus('saved');
        } catch (error) {
          this.setPersistStatus('error');
          this.emit('persistence-error', { error: String(error), op: 'save' });
        }
      }
      this.savingNow = undefined;
      this.setPersistStatus('idle');
    })();
  }

  private pendingJobs = new Map<
    string,
    { env: WarPivotGridStateEnvelope; suffix: string }
  >();

  /** Waits until queued saves have finished. */
  async whenSaved(): Promise<void> {
    while (this.savingNow) await this.savingNow;
  }

  async clearPersistedState(): Promise<void> {
    const a = this.storage();
    if (!a) return;
    try {
      await a.remove(this.storageKey());
    } catch (error) {
      this.emit('persistence-error', { error: String(error), op: 'remove' });
    }
  }

  /** Applies the startup state in the order URL, saved, default view, initial. */
  private bootState(): void {
    if (this.stateBooted) return;
    this.stateBooted = true;
    this.stateInitial = this.getStatePayload();
    const p = this.stateOptions?.persistence;
    this.defaultViewId = this.stateOptions?.views?.defaultViewId;
    const order = p?.startupOrder ?? [
      'url',
      'storage',
      'defaultView',
      'initialState',
    ];
    const adapter = this.storage();
    const tryStep = (i: number): void => {
      const step = order[i];
      if (step === undefined) {
        this.stateLast = this.getStatePayload();
        this.dirtyNow = this.isDirty();
        return;
      }
      const next = () => tryStep(i + 1);
      const apply = (s: unknown, source: string): boolean => {
        const r = this.setState(s, { source });
        return r.ok;
      };
      if (step === 'url' && this.stateOptions?.urlSync?.enabled) {
        const v = this.readUrl();
        if (v) {
          try {
            this.stateLast = this.getStatePayload();
            if (apply(decodeState(v), 'url')) return this.finishBoot();
          } catch {
            /* a bad link falls through */
          }
        }
        return next();
      }
      if (step === 'storage' && adapter && p?.autoRestore) {
        this.setPersistStatus('loading');
        const done = (value: unknown) => {
          this.setPersistStatus('idle');
          this.stateLast = this.getStatePayload();
          if (value !== undefined && value !== null && apply(value, 'restore'))
            return this.finishBoot();
          next();
        };
        try {
          const got = adapter.load(this.storageKey());
          if (got && typeof (got as Promise<unknown>).then === 'function')
            void (got as Promise<unknown>).then(done, (error) => {
              this.setPersistStatus('error');
              this.emit('persistence-error', {
                error: String(error),
                op: 'load',
              });
              next();
            });
          else done(got);
        } catch (error) {
          this.setPersistStatus('error');
          this.emit('persistence-error', { error: String(error), op: 'load' });
          next();
        }
        return;
      }
      if (step === 'defaultView' && this.defaultViewId) {
        const v = this.viewList.find((x) => x.id === this.defaultViewId);
        if (v) {
          this.stateLast = this.getStatePayload();
          this.activeViewId = v.id;
          if (apply(v.state, 'view')) return this.finishBoot();
        }
        return next();
      }
      if (step === 'initialState' && this.stateOptions?.initialState) {
        this.stateLast = this.getStatePayload();
        if (apply(this.stateOptions.initialState, 'restore'))
          return this.finishBoot();
      }
      next();
    };
    tryStep(0);
    this.setupUrlAndTabs();
  }

  private finishBoot(): void {
    this.stateLast = this.getStatePayload();
    this.dirtyNow = this.isDirty();
  }

  // url

  private readUrl(): string | undefined {
    const u = this.stateOptions?.urlSync;
    const name = u?.paramName ?? 'pivot';
    const loc = globalThis.location;
    if (!loc) return undefined;
    const src =
      (u?.mode ?? 'query') === 'hash'
        ? loc.hash.replace(/^#/, '')
        : loc.search.replace(/^\?/, '');
    return new URLSearchParams(src).get(name) ?? undefined;
  }

  toUrlParam(
    options: WarPivotGridUrlOptions & {
      include?: readonly WarPivotGridStateSlice[];
    } = {},
  ): string {
    const o = { ...this.stateOptions?.urlSync, ...options };
    const payload = pickSlices(this.getStatePayload(), options.include);
    const r = encodeState(payload, o);
    if (r.dropped.length)
      this.emit('url-budget-exceeded', {
        dropped: r.dropped,
        maxLength: o.maxLength,
      });
    return r.value;
  }

  fromUrlParam(value: string): WarPivotGridStatePayload {
    return decodeState(value);
  }

  async toUrlParamAsync(options: WarPivotGridUrlOptions = {}): Promise<string> {
    return (
      await encodeStateAsync(this.getStatePayload(), {
        ...this.stateOptions?.urlSync,
        ...options,
      })
    ).value;
  }

  async fromUrlParamAsync(value: string): Promise<WarPivotGridStatePayload> {
    return decodeStateAsync(value);
  }

  private writeUrl(): void {
    const u = this.stateOptions?.urlSync;
    const loc = globalThis.location;
    if (!u || !loc || typeof history === 'undefined') return;
    const name = u.paramName ?? 'pivot';
    const value = this.toUrlParam();
    const hash = (u.mode ?? 'query') === 'hash';
    const params = new URLSearchParams(
      hash ? loc.hash.replace(/^#/, '') : loc.search.replace(/^\?/, ''),
    );
    if (params.get(name) === value) return;
    params.set(name, value);
    const url = hash
      ? `${loc.pathname}${loc.search}#${params.toString()}`
      : `${loc.pathname}?${params.toString()}${loc.hash}`;
    if ((u.historyMode ?? 'replace') === 'push')
      history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }

  private setupUrlAndTabs(): void {
    const u = this.stateOptions?.urlSync;
    if (
      u?.enabled &&
      (u.historyMode ?? 'replace') === 'push' &&
      !this.popHandler
    ) {
      this.popHandler = () => {
        const v = this.readUrl();
        if (!v) return;
        this.urlApplying = true;
        try {
          this.setState(decodeState(v), { source: 'url' });
        } catch {
          /* ignore a foreign value */
        } finally {
          this.urlApplying = false;
        }
      };
      globalThis.addEventListener('popstate', this.popHandler);
    }
    const p = this.stateOptions?.persistence;
    if (
      p?.crossTab &&
      p.crossTab !== 'off' &&
      !this.channel &&
      typeof BroadcastChannel !== 'undefined'
    ) {
      this.channel = new BroadcastChannel(`war-pivot:${this.storageKey()}`);
      this.channel.onmessage = (e: MessageEvent) =>
        this.onTabMessage(
          e.data as {
            tab: string;
            rev: number;
            kind: string;
            env?: WarPivotGridStateEnvelope;
            views?: WarPivotGridView[];
          },
        );
    }
  }

  private teardownState(): void {
    clearTimeout(this.stateTimerA);
    if (this.popHandler)
      globalThis.removeEventListener('popstate', this.popHandler);
    this.popHandler = undefined;
    this.channel?.close();
    this.channel = undefined;
  }

  private tabPost(msg: {
    kind: string;
    env?: WarPivotGridStateEnvelope;
    views?: WarPivotGridView[];
  }): void {
    this.channel?.postMessage({ tab: this.tabId, rev: ++this.tabRev, ...msg });
  }

  private onTabMessage(m: {
    tab: string;
    rev: number;
    kind: string;
    env?: WarPivotGridStateEnvelope;
    views?: WarPivotGridView[];
  }): void {
    if (m.tab === this.tabId) return;
    if ((this.seenRev.get(m.tab) ?? 0) >= m.rev) return;
    this.seenRev.set(m.tab, m.rev);
    const mode = this.stateOptions?.persistence?.onExternalChange ?? 'apply';
    const detail = {
      tab: m.tab,
      revision: m.rev,
      kind: m.kind,
      apply: () => {},
    };
    const apply = () => {
      if (m.kind === 'views' && m.views) {
        this.viewList = m.views;
        this.emit('views-changed', { views: this.listViews(), external: true });
      } else if (m.env) this.setState(m.env, { source: 'external' });
    };
    detail.apply = apply;
    this.emit('external-state-change', detail);
    if (mode === 'apply') apply();
  }

  // views

  private persistViews(): void {
    const adapter = this.storage();
    if (adapter)
      this.queueSave(
        {
          schemaVersion: STATE_SCHEMA_VERSION,
          component: `${STATE_COMPONENT}Views`,
          createdAt: new Date().toISOString(),
          payload: {
            extensions: {
              views: this.viewList,
              defaultViewId: this.defaultViewId,
            },
          },
        },
        ':views',
      );
    if (
      this.stateOptions?.persistence?.crossTab &&
      this.stateOptions.persistence.crossTab !== 'off'
    )
      this.tabPost({ kind: 'views', views: this.viewList });
  }

  listViews(): WarPivotGridView[] {
    return sortViews(this.viewList).map(
      (v) =>
        ({ ...v, isDefault: v.id === this.defaultViewId }) as WarPivotGridView,
    );
  }

  getActiveViewId(): string | undefined {
    return this.activeViewId;
  }

  saveView(
    name: string,
    options: { id?: string; include?: readonly WarPivotGridStateSlice[] } = {},
  ): WarPivotGridView {
    const now = new Date().toISOString();
    const existing = options.id
      ? this.viewList.find((v) => v.id === options.id)
      : undefined;
    const env = envelope(
      pickSlices(this.getStatePayload(), options.include),
      this.stateOptions?.stateAppTag,
    );
    let view: WarPivotGridView;
    if (existing) {
      view = Object.assign(existing, { name, updatedAt: now, state: env });
    } else {
      view = {
        id: newViewId(),
        name,
        order: this.viewList.length,
        createdAt: now,
        updatedAt: now,
        state: env,
      };
      this.viewList.push(view);
    }
    this.activeViewId = view.id;
    this.dirtyNow = false;
    this.persistViews();
    this.emit('views-changed', { views: this.listViews() });
    this.emit('active-view-changed', { id: view.id });
    this.requestUpdate();
    return view;
  }

  loadView(id: string): boolean {
    const v = this.viewList.find((x) => x.id === id);
    if (!v) return false;
    if (this.stateOptions?.views?.confirmOnSwitchWhenDirty && this.isDirty()) {
      const go = this.emit(
        'view-switch-confirm',
        { from: this.activeViewId, to: id, slices: this.getDirtySlices() },
        { cancelable: true },
      );
      if (!go) return false;
    }
    this.setState(v.state, { source: 'view', label: `View ${v.name}` });
    this.activeViewId = id;
    this.dirtyNow = this.isDirty();
    this.emit('active-view-changed', { id });
    this.requestUpdate();
    return true;
  }

  renameView(id: string, name: string): boolean {
    const v = this.viewList.find((x) => x.id === id);
    if (!v) return false;
    v.name = name;
    v.updatedAt = new Date().toISOString();
    this.persistViews();
    this.emit('views-changed', { views: this.listViews() });
    this.requestUpdate();
    return true;
  }

  deleteView(id: string): boolean {
    const at = this.viewList.findIndex((x) => x.id === id);
    if (at < 0) return false;
    this.viewList.splice(at, 1);
    if (this.defaultViewId === id) this.defaultViewId = undefined;
    if (this.activeViewId === id) {
      this.activeViewId = undefined;
      this.emit('active-view-changed', { id: undefined });
    }
    this.persistViews();
    this.emit('views-changed', { views: this.listViews() });
    this.requestUpdate();
    return true;
  }

  setDefaultView(id: string | undefined): boolean {
    if (id !== undefined && !this.viewList.some((v) => v.id === id))
      return false;
    this.defaultViewId = id;
    this.persistViews();
    this.emit('views-changed', { views: this.listViews() });
    return true;
  }

  getDefaultViewId(): string | undefined {
    return this.defaultViewId;
  }

  /** Back to the default view, or to the initial state when there is none. */
  resetState(options: { target?: 'initial' | 'defaultView' } = {}): void {
    const dv = this.viewList.find((v) => v.id === this.defaultViewId);
    const useView = (options.target ?? 'defaultView') === 'defaultView' && dv;
    const target = useView
      ? dv.state
      : (this.stateOptions?.initialState ?? this.stateInitial ?? {});
    this.flushState();
    this.stateHistory.record(this.getStatePayload(), 'Reset', 'reset');
    this.setState(target, { source: 'restore', label: 'Reset' });
    this.emitHistory();
    this.activeViewId = useView ? dv.id : undefined;
  }

  exportViews(ids?: readonly string[]): WarPivotGridViewBundle {
    return {
      schemaVersion: STATE_SCHEMA_VERSION,
      component: `${STATE_COMPONENT}Views`,
      views: clone(this.viewList.filter((v) => !ids || ids.includes(v.id))),
    };
  }

  async importViews(
    source: unknown,
    options: { onConflict?: 'rename' | 'skip' | 'overwrite' } = {},
  ): Promise<{
    added: number;
    skipped: number;
    overwritten: number;
    failed: number;
  }> {
    const counts = { added: 0, skipped: 0, overwritten: 0, failed: 0 };
    let raw: unknown = source;
    try {
      if (typeof Blob !== 'undefined' && source instanceof Blob)
        raw = JSON.parse(await source.text());
      else if (typeof source === 'string') raw = JSON.parse(source);
    } catch {
      counts.failed++;
      this.emit('views-imported', counts);
      return counts;
    }
    const list = (raw as WarPivotGridViewBundle | undefined)?.views ?? [];
    for (const v of list) {
      try {
        if (!v?.name || !isStateEnvelope(v.state)) throw new Error('bad view');
        const migrated = migrateState(v.state).envelope;
        const same = this.viewList.find((x) => x.name === v.name);
        const policy = options.onConflict ?? 'rename';
        if (same && policy === 'skip') {
          counts.skipped++;
          continue;
        }
        if (same && policy === 'overwrite') {
          Object.assign(same, {
            state: migrated,
            updatedAt: new Date().toISOString(),
          });
          counts.overwritten++;
          continue;
        }
        const name = same
          ? uniqueName(
              v.name,
              this.viewList.map((x) => x.name),
            )
          : v.name;
        this.viewList.push({
          ...v,
          id: newViewId(),
          name,
          order: this.viewList.length,
          state: migrated,
        });
        counts.added++;
      } catch {
        counts.failed++;
      }
    }
    this.persistViews();
    this.emit('views-changed', { views: this.listViews() });
    this.emit('views-imported', counts);
    this.requestUpdate();
    return counts;
  }

  // dirty tracking

  private activePayload(): WarPivotGridStatePayload | undefined {
    return this.viewList.find((v) => v.id === this.activeViewId)?.state.payload;
  }

  getDirtySlices(): WarPivotGridStateSlice[] {
    const saved = this.activePayload();
    if (!saved) return [];
    const now = this.getStatePayload();
    return STATE_SLICES.filter(
      (s) =>
        saved[s] !== undefined &&
        stable(minify(saved[s])) !== stable(minify(now[s])),
    );
  }

  isDirty(): boolean {
    return this.getDirtySlices().length > 0;
  }

  revertToActiveView(): boolean {
    const saved = this.activePayload();
    if (!saved) return false;
    this.flushState();
    this.stateHistory.record(this.getStatePayload(), 'Revert', 'revert');
    this.setState(saved, { source: 'view', label: 'Revert' });
    this.emitHistory();
    return true;
  }

  // summary

  describeState(
    state: unknown = this.getStatePayload(),
    options: WarPivotGridSummaryOptions = {},
  ): { slice: string; text: string }[] {
    const labels: Record<string, string> = {};
    for (const f of this.fieldDefs)
      labels[f.name] = (f as { caption?: string }).caption ?? f.name;
    const body = (
      isStateEnvelope(state) ? state.payload : state
    ) as WarPivotGridStatePayload;
    return describeState(body, { labels, ...options });
  }

  protected renderStateChrome(): TemplateResult | typeof nothing {
    const o = this.stateOptions;
    const bits: TemplateResult[] = [];
    if (o?.views?.picker)
      bits.push(
        html`<label class="view-picker"
          >View
          <select
            data-action="view-picker"
            @change=${(e: Event) => {
              const v = (e.target as HTMLSelectElement).value;
              if (v) this.loadView(v);
            }}
          >
            <option value="">(none)</option>
            ${this.listViews().map((v) => html`<option value=${v.id} ?selected=${v.id === this.activeViewId}>${v.name}</option>`)}
          </select></label
        >`,
      );
    if (o?.history?.panel)
      bits.push(
        html`<ol class="history-panel" aria-label="History">
          ${this.stateHistory.list().map((h, i) => html`<li><button type="button" data-history=${i} @click=${() => this.goToHistoryIndex(i)}>${h.label}</button></li>`)}
        </ol>`,
      );
    if (o?.reporting?.showStateSummary)
      bits.push(
        html`<p
          class="state-summary"
          role="note"
          data-position=${o.reporting.summaryPosition ?? 'top'}
        >
          ${summaryText(this.describeState())}
        </p>`,
      );
    return bits.length
      ? html`<div class="state-chrome" part="state-chrome">${bits}</div>`
      : nothing;
  }

  // ------------------------------------------------ export, print and charts (A09)

  /** @internal */
  chartBindings: {
    binding: ChartBinding;
    spec: WarPivotGridChartBindSpec;
    listeners: { target: EventTarget; type: string; fn: EventListener }[];
  }[] = [];
  private chartTable:
    { table: WarPivotGridExportTable; lis: number[] } | undefined;
  private chartTypeValue: string | undefined;
  private chartTypeManual = false;
  private exportMenuOpen = false;
  private syncing = false;

  private readTable(
    o: WarPivotGridExportOptions,
    fills = false,
  ): { table: WarPivotGridExportTable; lis: number[] } {
    const root = this.shadowRoot;
    const headers: string[][] = [];
    const spans: { r: number; c: number; rs: number; cs: number }[] = [];
    const used: boolean[][] = [];
    const trsH = root ? [...root.querySelectorAll('thead tr')] : [];
    trsH.forEach((tr, r) => {
      headers[r] ??= [];
      used[r] ??= [];
      let c = 0;
      for (const th of tr.querySelectorAll('th')) {
        while (used[r]?.[c]) c++;
        const cs = th.colSpan || 1;
        const rs = th.rowSpan || 1;
        const label = th.textContent?.replace(/[+−]/g, '').trim() ?? '';
        for (let dr = 0; dr < rs; dr++)
          for (let dc = 0; dc < cs; dc++) {
            (headers[r + dr] ??= [])[c + dc] = label;
            (used[r + dr] ??= [])[c + dc] = true;
          }
        if (rs > 1 || cs > 1) spans.push({ r, c, rs, cs });
        c += cs;
      }
    });
    const trs = root ? [...root.querySelectorAll('tbody tr[data-li]')] : [];
    let labelCols = 1;
    for (const tr of trs)
      labelCols = Math.max(labelCols, tr.querySelectorAll('th').length);
    const rows: WarPivotGridExportRow[] = [];
    const lis: number[] = [];
    for (const tr of trs) {
      const li = this.liOf(tr);
      const line = this.drawn[li] ?? [];
      const dr = this.drawnRows[li];
      const kind: WarPivotGridRowKind =
        dr?.kind === 'grand'
          ? 'grandTotal'
          : dr?.kind === 'subtotal' || dr?.kind === 'parent'
            ? 'subtotal'
            : 'value';
      const ths = [...tr.querySelectorAll('th')];
      const thText =
        ths[ths.length - 1]?.textContent?.replace(/[+−]/g, '').trim() ?? '';
      const path = dr?.path ?? [];
      const labels = Array.from({ length: labelCols }, (_u, i) =>
        labelCols === 1
          ? i === 0
            ? (path[path.length - 1] ?? thText)
            : ''
          : (path[i] ?? ''),
      );
      if (kind !== 'value')
        labels[Math.min(labelCols - 1, labelCols === 1 ? 0 : path.length)] =
          thText;
      const tds = fills ? [...tr.querySelectorAll('td')] : [];
      rows.push({
        labels,
        values: line.map((c) =>
          c.raw === null || c.raw === undefined
            ? null
            : typeof c.raw === 'number'
              ? c.raw
              : pivotText(c.raw),
        ),
        formatted: line.map((c) => c.text),
        kind,
        depth: Math.max(0, path.length - 1),
        path,
        valueIdx: line.map((c) => c.vi),
        fills: fills
          ? line.map((_c, i) => {
              const bg = (
                tds[i] as HTMLElement | undefined
              )?.style.getPropertyValue('background-color');
              const rgb = bg ? parseColor(bg) : undefined;
              return rgb ? argb(rgb[0], rgb[1], rgb[2]) : undefined;
            })
          : [],
      });
      lis.push(li);
    }
    const width = Math.max(0, ...headers.map((h) => h.length));
    for (const h of headers) for (let i = 0; i < width; i++) h[i] ??= '';
    const firstLine = this.drawn[lis[0] ?? 0] ?? [];
    const table: WarPivotGridExportTable = {
      title: this.exportTitle ?? 'pivot',
      headers,
      spans,
      labelCols,
      rows,
      formats: this.values.map((_v, i) => this.sheetFormat(i)),
      aggregates: this.values.map((v) => String(v.aggregate ?? 'sum')),
      fieldIds: this.values.map((v) => v.id ?? v.field),
      rtl: o.rtl ?? (this.dir === 'rtl' || getComputedDir(this) === 'rtl'),
      locale: o.locale ?? this.resolvedLocale,
      colKinds: firstLine.map((c) => c.kind),
    };
    return { table, lis };
  }

  /** The table shaped by scope and total options. */
  private shapeTable(
    base: { table: WarPivotGridExportTable; lis: number[] },
    o: WarPivotGridExportOptions,
    scope: string,
  ): WarPivotGridExportTable {
    let { table } = base;
    const lis = base.lis;
    let rows = table.rows;
    if (scope === 'selection' && this.ranges.length) {
      const r1 = Math.min(...this.ranges.map((g) => g.r1));
      const r2 = Math.max(...this.ranges.map((g) => g.r2));
      const c1 = Math.min(...this.ranges.map((g) => g.c1));
      const c2 = Math.max(...this.ranges.map((g) => g.c2));
      const idx = lis
        .map((li, i) => (li >= r1 && li <= r2 ? i : -1))
        .filter((i) => i >= 0);
      rows = idx.map((i) => {
        const r = table.rows[i] as WarPivotGridExportRow;
        const cut = <T>(a: readonly T[]) => a.slice(c1, c2 + 1);
        return {
          ...r,
          values: cut(r.values),
          formatted: cut(r.formatted),
          valueIdx: cut(r.valueIdx),
          fills: cut(r.fills ?? []),
        };
      });
      table = {
        ...table,
        headers: table.headers.map((h) => [
          ...h.slice(0, table.labelCols),
          ...h.slice(table.labelCols + c1, table.labelCols + c2 + 1),
        ]),
        spans: [],
        colKinds: (table.colKinds ?? []).slice(c1, c2 + 1),
      };
    }
    const dropRow = (r: WarPivotGridExportRow) =>
      (r.kind === 'grandTotal' && o.includeTotals === false) ||
      (r.kind === 'subtotal' && o.includeSubtotals === false);
    const kinds = table.colKinds ?? [];
    const dropCol = (c: number) =>
      (kinds[c] === 'grandTotal' && o.includeTotals === false) ||
      (kinds[c] === 'subtotal' && o.includeSubtotals === false);
    const cols = (kinds.length ? kinds : (rows[0]?.values ?? []))
      .map((_k, c) => c)
      .filter((c) => !dropCol(c));
    const all =
      cols.length ===
      (kinds.length ? kinds.length : (rows[0]?.values.length ?? 0));
    const pick = <T>(a: readonly T[]) =>
      all ? [...a] : cols.map((c) => a[c] as T);
    const outRows = rows
      .filter((r) => !dropRow(r))
      .map((r) =>
        all
          ? r
          : {
              ...r,
              values: pick(r.values),
              formatted: pick(r.formatted),
              valueIdx: pick(r.valueIdx),
              fills: pick(r.fills ?? []),
            },
      );
    if (all) return { ...table, rows: outRows };
    return {
      ...table,
      rows: outRows,
      headers: table.headers.map((h) => [
        ...h.slice(0, table.labelCols),
        ...cols.map((c) => h[table.labelCols + c] ?? ''),
      ]),
      spans: [],
      colKinds: pick(kinds),
    };
  }

  private async exportTable(
    o: WarPivotGridExportOptions,
    warnings: string[],
    fills = false,
  ): Promise<WarPivotGridExportTable> {
    let scope = o.scope ?? 'visible';
    if (scope === 'selection' && !this.ranges.length) {
      const message = 'Nothing is selected; the visible view is exported.';
      warnings.push(message);
      this.emit('export-warning', {
        message,
        scope: 'selection',
        fallback: 'visible',
      });
      scope = 'visible';
    }
    if (scope !== 'expanded')
      return this.shapeTable(this.readTable(o, fills), o, scope);
    const keyOf = (r: WarPivotGridExportRow) =>
      `${r.kind}|${r.path.join('\u0000')}`;
    const visible = new Set(this.readTable(o).table.rows.map(keyOf));
    const saved = {
      depth: this.defaultExpandDepth,
      rows: new Map(this.overrides.rows),
      columns: new Map(this.overrides.columns),
      virt: this.rowVirtualization,
    };
    this.defaultExpandDepth = -1;
    this.overrides = { rows: new Map(), columns: new Map() };
    this.rowVirtualization = false;
    this.requestUpdate();
    await this.updateComplete;
    let base: { table: WarPivotGridExportTable; lis: number[] };
    try {
      base = this.readTable(o, fills);
    } finally {
      this.defaultExpandDepth = saved.depth;
      this.overrides = { rows: saved.rows, columns: saved.columns };
      this.rowVirtualization = saved.virt;
      this.requestUpdate();
      await this.updateComplete;
    }
    for (const r of base.table.rows) r.hidden = !visible.has(keyOf(r));
    return this.shapeTable(base, o, scope);
  }

  /** Downloads a blob through a temporary link; a missing DOM API is ignored. */
  private download(blob: Blob, name: string): void {
    try {
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      a.addEventListener('click', (e) => e.stopPropagation());
      a.click();
      setTimeout(() => URL.revokeObjectURL?.(url), 0);
    } catch {
      /* downloads are not available here */
    }
  }

  private async runExport(
    format: WarPivotGridExportFormat,
    options: WarPivotGridExportOptions,
  ): Promise<WarPivotGridExportResult> {
    const started = performance.now();
    const detail = {
      format,
      options: {
        ...this.exportOptions,
        ...options,
      },
      cancelled: false,
      cancel() {
        detail.cancelled = true;
      },
    };
    const go = this.emit('before-export', detail, { cancelable: true });
    const o = detail.options;
    const warnings: string[] = [];
    const fileName = fileNameFor(format, o, this.exportTitle ?? 'pivot');
    if (!go || detail.cancelled)
      return {
        data: '',
        fileName,
        mimeType: MIME[format],
        format,
        durationMs: 0,
        rows: 0,
        warnings,
        cancelled: true,
      };
    try {
      const xl = this.xlsxOptions ?? {};
      const table = await this.exportTable(
        o,
        warnings,
        format === 'xlsx' && !!xl.exportConditionalFormats,
      );
      table.headers.forEach((cells, row) => {
        const d = { row, cells };
        this.emit('export-header', d);
        table.headers[row] = d.cells;
      });
      const keep: WarPivotGridExportRow[] = [];
      const mode =
        format === 'csv'
          ? (this.csvOptions?.valueMode ?? o.valueMode ?? 'formatted')
          : 'raw';
      await chunked(
        table.rows.length,
        o.chunkSize ?? 500,
        o.signal,
        (fraction) => this.emit('export-progress', { format, fraction }),
        (from, to) => {
          for (let i = from; i < to; i++) {
            const r = table.rows[i] as WarPivotGridExportRow;
            const rd = {
              index: i,
              labels: r.labels,
              kind: r.kind,
              path: r.path,
              skip: false,
            };
            this.emit('export-row', rd);
            if (rd.skip) continue;
            r.values.forEach((_v, c) => {
              const before =
                mode === 'formatted' ? r.formatted[c] : r.values[c];
              const cd = {
                value: before,
                row: i,
                column: c,
                kind: r.kind,
                path: r.path,
                formatted: r.formatted[c],
              };
              this.emit('export-cell', cd);
              if (cd.value !== before) {
                r.values[c] = cd.value as string | number | null;
                r.formatted[c] = String(cd.value ?? '');
              }
            });
            keep.push(r);
          }
        },
      );
      if (o.useWorker && !this.worker?.url)
        warnings.push(
          'No workerUrl; the export ran on the main thread in chunks.',
        );
      let data: string | Uint8Array | object;
      if (format === 'csv') {
        const c = this.csvOptions ?? {};
        data = buildCsv(
          table,
          {
            ...c,
            valueMode: c.valueMode ?? o.valueMode ?? 'formatted',
          },
          keep,
        );
      } else if (format === 'xlsx') {
        const { buildXlsx } = await import('./pivot-export-binary.js');
        const built = buildXlsx(
          { ...table, formats: table.formats },
          {
            ...xl,
            formatMapping: { ...o.formatMapping, ...xl.formatMapping },
            exportConditionalFormats:
              xl.exportConditionalFormats ?? o.includeConditionalFormatting,
          },
          {
            rules: this.conditionalRules
              .filter((r) => r.enabled !== false)
              .map((r, i) => ({
                id: r.id ?? `rule-${i}`,
                type: r.type,
                ...(r.type === 'threshold'
                  ? {
                      operator: r.operator,
                      ...(r.value !== undefined ? { value: r.value } : {}),
                      ...(r.value2 !== undefined ? { value2: r.value2 } : {}),
                    }
                  : {}),
              })),
            config: this.configRows(),
            source: xl.includeSourceData ? this.sourceRows() : [],
          },
          keep,
        );
        data = built.bytes;
        this.lastXlsx = built;
      } else if (format === 'json') {
        const j = this.jsonOptions ?? {};
        const shape = j.shape ?? 'flat';
        const obj = buildJson(
          table,
          { ...j, shape },
          shape === 'state' || j.includeConfig
            ? this.getPivotState()
            : undefined,
          keep,
        );
        data = obj;
      } else {
        const p = this.pdfOptions ?? {};
        const { buildPdf } = await import('./pivot-export-binary.js');
        const built = buildPdf(
          table,
          { ...p, title: table.title },
          new Date(),
          keep,
        );
        data = built.bytes;
        this.lastPdf = built;
      }
      const mimeType = MIME[format];
      const payload =
        typeof data === 'string'
          ? data
          : data instanceof Uint8Array
            ? data
            : this.jsonOptions?.pretty
              ? JSON.stringify(data, null, 2)
              : JSON.stringify(data);
      const blob =
        typeof Blob === 'undefined'
          ? undefined
          : new Blob([payload as BlobPart], { type: mimeType });
      const delivery =
        (options as { download?: boolean }).download === false
          ? 'return'
          : (o.delivery ?? 'download');
      if (delivery === 'download' && blob) this.download(blob, fileName);
      let out = data;
      if (delivery === 'dataUrl') {
        const bytes =
          typeof payload === 'string'
            ? new TextEncoder().encode(payload)
            : payload;
        let bin = '';
        for (const b of bytes) bin += String.fromCharCode(b);
        out = `data:${mimeType};base64,${btoa(bin)}`;
      }
      const result: WarPivotGridExportResult = {
        data: out,
        fileName,
        mimeType,
        format,
        durationMs: performance.now() - started,
        rows: keep.length,
        warnings,
        ...(blob ? { blob } : {}),
      };
      this.emit('after-export', {
        blob,
        fileName,
        format,
        durationMs: result.durationMs,
        result,
      });
      return result;
    } catch (error) {
      this.emit('export-error', {
        format,
        error,
        aborted: (error as Error)?.name === 'AbortError',
      });
      throw error;
    }
  }

  /** @internal */
  lastXlsx: WarPivotGridXlsxBuild | undefined;
  /** @internal */
  lastPdf: WarPivotGridPdfBuild | undefined;

  private configRows(): (string | number | null)[][] {
    return [
      ['Rows', this.rows.join(', ')],
      ['Columns', this.columns.join(', ')],
      [
        'Values',
        this.values
          .map((v) => `${v.aggregate ?? 'sum'}(${v.field})`)
          .join(', '),
      ],
      ['Filters', JSON.stringify(this.getFilterState())],
      ['Exported', new Date().toISOString()],
    ];
  }

  private sourceRows(): (string | number | null)[][] {
    const data = Array.isArray(this.data)
      ? (this.data as Record<string, unknown>[])
      : [];
    const keys = Object.keys(data[0] ?? {});
    return [
      keys,
      ...data.map((d) =>
        keys.map((k) => {
          const v = d[k];
          return typeof v === 'number' ? v : v == null ? null : pivotText(v);
        }),
      ),
    ];
  }

  private legacy<T extends object>(
    format: WarPivotGridExportFormat,
    options: WarPivotGridExportOptions,
    extra: T,
  ): Promise<WarPivotGridExportResult> & T {
    const p = this.runExport(format, options);
    p.catch(() => undefined);
    return Object.assign(p, extra);
  }

  /** CSV of the current view; the promise resolves to the file, `csv` is the text right away. */
  exportToCsv(
    options: WarPivotGridExportOptions = {},
  ): Promise<WarPivotGridExportResult> & {
    csv: string;
    report: WarPivotGridExportReport;
  } {
    const o = { ...this.exportOptions, ...options };
    const c = this.csvOptions ?? {};
    const table = this.shapeTable(this.readTable(o), o, 'visible');
    const csv = buildCsv(table, {
      ...c,
      valueMode: c.valueMode ?? o.valueMode ?? 'formatted',
    });
    return this.legacy('csv', options, {
      csv,
      report: this.exportReport(false),
    });
  }

  /** XLSX of the current view; the promise resolves to the file, the rest is the sheet model. */
  exportToXlsx(
    options: WarPivotGridExportOptions = {},
  ): Promise<WarPivotGridExportResult> & WarPivotGridSheetModel {
    const mode = options.valueMode ?? this.exportOptions?.valueMode ?? 'raw';
    const include =
      options.includeConditionalFormatting ??
      this.exportOptions?.includeConditionalFormatting ??
      false;
    const rows = this.matrix(mode);
    const K = rows.reduce((m, r) => Math.max(m, r.length), 0);
    const cols = this.result?.values.length ?? 1;
    const formats = Array.from({ length: K }, (_u, i) =>
      this.sheetFormat(Math.max(0, i % Math.max(1, cols))),
    );
    const model: WarPivotGridSheetModel = {
      rows,
      columnFormats: formats,
      conditionalFormats: include
        ? this.conditionalRules
            .filter((r) => r.type !== 'threshold')
            .map((r, i) => ({ id: r.id ?? `rule-${i}`, type: r.type }))
        : [],
      report: this.exportReport(include),
    };
    return this.legacy('xlsx', options, model);
  }

  exportToJson(
    options: WarPivotGridExportOptions & { download?: boolean } = {},
  ): Promise<WarPivotGridExportResult> {
    return this.runExport('json', options);
  }

  exportToPdf(
    options: WarPivotGridExportOptions = {},
  ): Promise<WarPivotGridExportResult> {
    return this.runExport('pdf', options);
  }

  /** One entry point by format, used by the menu. */
  exportAs(
    format: WarPivotGridExportFormat,
    options: WarPivotGridExportOptions = {},
  ): Promise<WarPivotGridExportResult> {
    switch (format) {
      case 'csv':
        return this.exportToCsv(options);
      case 'xlsx':
        return this.exportToXlsx(options);
      case 'json':
        return this.exportToJson(options);
      default:
        return this.exportToPdf(options);
    }
  }

  getSelectedRange(): WarPivotGridRangeInfo | undefined {
    return this.getSelectedRanges()[0];
  }

  /** Layout, formats, filters, fields and the chart type, ready to persist. */
  getPivotState(): WarPivotGridPivotState {
    const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) as T;
    return {
      version: 1,
      fields: {
        rows: plain(this.rows),
        columns: plain(this.columns),
        values: plain(this.values),
      },
      layout: plain(this.getLayoutState()),
      format: plain(this.getFormatState()),
      ...(this.chartTypeValue
        ? {
            chartType: this.chartTypeValue,
            chartTypeManual: this.chartTypeManual,
          }
        : {}),
    };
  }

  setPivotState(state: unknown): boolean {
    const s = ((state as { pivotState?: unknown })?.pivotState ?? state) as
      Partial<WarPivotGridPivotState> | undefined;
    if (!s || s.version !== 1 || !s.fields) return false;
    this.batchUpdate((g) => {
      g.rows = [...(s.fields?.rows ?? [])];
      g.columns = [...(s.fields?.columns ?? [])];
      g.values = [...(s.fields?.values ?? [])];
    });
    if (s.layout) this.setLayoutState(s.layout);
    if (s.format) this.setFormatState(s.format);
    this.chartTypeValue = s.chartType;
    this.chartTypeManual = !!s.chartTypeManual;
    for (const b of this.chartBindings)
      if (s.chartType) b.binding.setType(s.chartType);
    return true;
  }

  // export menu

  get exportMenuEntries(): WarPivotGridExportMenuItem[] {
    const all: WarPivotGridExportMenuItem[] = this.exportMenuItems ?? [
      'csv',
      'xlsx',
      'json',
      'pdf',
      'print',
    ];
    return all.filter(
      (f) =>
        (f !== 'csv' || this.enableCsvExport !== false) &&
        (f !== 'xlsx' || this.enableXlsxExport !== false),
    );
  }

  openExportMenu(): void {
    this.exportMenuOpen = true;
    this.requestUpdate();
    this.emit('export-menu-open', { items: this.exportMenuEntries });
  }

  closeExportMenu(focus = true): void {
    if (!this.exportMenuOpen) return;
    this.exportMenuOpen = false;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      if (focus)
        this.shadowRoot
          ?.querySelector<HTMLElement>('[data-action="export-menu"]')
          ?.focus();
    });
  }

  private pickExport(f: WarPivotGridExportMenuItem): void {
    this.closeExportMenu(false);
    if (f === 'print') void this.print();
    else void this.exportAs(f).catch(() => undefined);
  }

  protected renderExportMenu(): TemplateResult | typeof nothing {
    if (!this.showExportMenu && !this.showChartTypePicker) return nothing;
    return html`<div
      class="toolbar export-bar"
      part="export-bar"
      data-position=${this.exportMenuPosition ?? 'end'}
    >
      ${
        this.showExportMenu
          ? html`<div class="export-menu-wrap">
              <button
                type="button"
                data-action="export-menu"
                aria-haspopup="menu"
                aria-expanded=${String(this.exportMenuOpen)}
                @click=${() => (this.exportMenuOpen ? this.closeExportMenu() : this.openExportMenu())}
              >
                Export
              </button>
              ${
                this.exportMenuOpen
                  ? html`<ul
                      class="export-menu context-menu"
                      role="menu"
                      @keydown=${(e: KeyboardEvent) => {
                        if (e.key === 'Escape') {
                          e.stopPropagation();
                          this.closeExportMenu();
                        }
                      }}
                    >
                      ${this.exportMenuEntries.map((f) => html`<li role="none"><button type="button" role="menuitem" data-export=${f} @click=${() => this.pickExport(f)}>${f.toUpperCase()}</button></li>`)}
                    </ul>`
                  : nothing
              }
            </div>`
          : nothing
      }
      ${this.showChartTypePicker ? this.renderChartTypePicker() : nothing}
    </div>`;
  }

  // print

  private printing = false;
  private previewing = false;

  /** Renders every row of the scope, prints, and restores the interactive state. */
  async print(options: WarPivotGridPrintOptions = {}): Promise<void> {
    const o = { ...this.printOptions, ...options };
    if (this.printing) return;
    const scrollTop =
      this.shadowRoot?.querySelector('.scroller')?.scrollTop ?? 0;
    const focused = this.activeInside();
    const detail = { options: o };
    if (!this.emit('before-print', detail, { cancelable: true })) return;
    const saved = { rv: this.rowVirtualization, cv: this.columnVirtualization };
    this.printing = true;
    this.rowVirtualization = false;
    this.columnVirtualization = false;
    this.setAttribute('data-printing', '');
    this.requestUpdate();
    await this.updateComplete;
    this.paintPrint(o);
    if (o.showPreview && !this.previewing) {
      this.previewing = true;
      this.setAttribute('data-preview', '');
      this.emit('print-preview', { options: o });
      return;
    }
    this.previewing = false;
    this.removeAttribute('data-preview');
    try {
      const w = globalThis as { print?: () => void };
      w.print?.();
    } finally {
      this.endPrint(saved, scrollTop, focused);
    }
  }

  /** Prints after `print({ showPreview: true })`. */
  async confirmPrint(): Promise<void> {
    if (!this.previewing) return;
    await this.print({ ...this.printOptions, showPreview: false });
  }

  private paintPrint(o: WarPivotGridPrintOptions): void {
    const trs = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('tbody tr[data-li]') ??
        []),
    ];
    let shown = 0;
    let seen: string | undefined;
    for (const tr of trs) {
      tr.hidden = false;
      tr.style.removeProperty('break-before');
      if (o.maxRows !== undefined && shown >= o.maxRows) {
        tr.hidden = true;
        continue;
      }
      shown++;
      const path = this.drawnRows[this.liOf(tr)]?.path ?? [];
      if (
        o.pageBreakAtGroupLevel !== undefined &&
        path.length === o.pageBreakAtGroupLevel + 1
      ) {
        if (seen !== undefined) tr.style.setProperty('break-before', 'page');
        seen = path.join('/');
      }
    }
    if (o.maxRows !== undefined && trs.length > o.maxRows)
      this.emit('print-truncated', { shown: o.maxRows, total: trs.length });
  }

  private endPrint(
    saved: { rv: boolean; cv: boolean },
    scrollTop: number,
    focused: Element | null,
  ): void {
    this.printing = false;
    this.removeAttribute('data-printing');
    this.rowVirtualization = saved.rv;
    this.columnVirtualization = saved.cv;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      const sc = this.shadowRoot?.querySelector('.scroller');
      if (sc) sc.scrollTop = scrollTop;
      (focused as HTMLElement | null)?.focus?.();
      this.emit('after-print', {});
    });
  }

  // charts

  /** Categories and series of the current view. */
  getChartData(
    options: WarPivotGridChartDataOptions = {},
  ): WarPivotGridChartData {
    const base = this.readTable({});
    this.chartTable = base;
    const table = this.shapeTable(base, {}, 'visible');
    return chartDataOf(table, table.fieldIds, {
      ...this.chartDataOptions,
      ...options,
    });
  }

  getSuggestedChartType(): string {
    return suggestChartType(this.getChartData());
  }

  get chartType(): string | undefined {
    return this.chartTypeValue;
  }

  /** Types with their compatibility; a disabled type explains why. */
  getChartTypeStatus(): { type: string; allowed: boolean; reason?: string }[] {
    const data = this.getChartData();
    const list = this.chartTypeOptions?.allowed ?? [
      'bar',
      'column',
      'line',
      'area',
      'pie',
      'scatter',
    ];
    const supported = this.chartBindings.flatMap((b) => [
      ...b.binding.adapter.supportedTypes,
    ]);
    return list.map((type) => {
      const reason =
        chartTypeReason(type, data) ??
        (supported.length && !supported.includes(type)
          ? 'The bound chart does not support this type.'
          : undefined);
      return reason
        ? { type, allowed: false, reason }
        : { type, allowed: true };
    });
  }

  setChartType(type: string, manual = true): boolean {
    const status = this.getChartTypeStatus().find((s) => s.type === type);
    if (!status || !status.allowed) {
      this.emit('chart-type-rejected', {
        type,
        reason: status?.reason ?? 'Unknown chart type.',
      });
      return false;
    }
    if (this.chartTypeValue === type) return true;
    this.chartTypeValue = type;
    if (manual) this.chartTypeManual = true;
    for (const b of this.chartBindings) b.binding.setType(type);
    this.emit('chart-type-change', { type, manual });
    this.requestUpdate();
    return true;
  }

  /** Back to the automatic suggestion. */
  resetChartType(): void {
    this.chartTypeManual = false;
    if (this.chartTypeOptions?.autoSuggest)
      this.setChartType(this.getSuggestedChartType(), false);
  }

  private renderChartTypePicker(): TemplateResult {
    const status = this.getChartTypeStatus();
    return html`<div class="chart-types" role="group" aria-label="Chart type">
      ${status.map(
        (s) =>
          html`<button
              type="button"
              data-chart-type=${s.type}
              aria-pressed=${String(this.chartTypeValue === s.type)}
              ?disabled=${!s.allowed}
              aria-describedby=${s.allowed ? nothing : `chart-type-reason-${s.type}`}
              @click=${() => this.setChartType(s.type)}
            >
              ${s.type}
            </button>
            ${s.allowed ? nothing : html`<span class="sr-only" id="chart-type-reason-${s.type}">${s.reason}</span>`}`,
      )}
    </div>`;
  }

  /** Links a chart (an adapter or an element) to the pivot; returns a handle to unbind. */
  bindChart(spec: WarPivotGridChartBindSpec): {
    dispose(): void;
    readonly binding: ChartBinding;
  } {
    const adapter = spec.adapter ?? elementAdapter(spec.element);
    const listeners: {
      target: EventTarget;
      type: string;
      fn: EventListener;
    }[] = [];
    const initial =
      spec.chartType ??
      this.chartTypeValue ??
      (this.chartTypeOptions?.autoSuggest
        ? this.getSuggestedChartType()
        : 'bar');
    const onError = (error: unknown, op: string) =>
      this.emit('chart-error', { error: String(error), op });
    const binding = new ChartBinding(
      adapter,
      () => this.getChartData(spec.mapping),
      spec.debounceMs ?? 50,
      initial,
      onError,
      (data) => {
        this.emit('chart-data-change', { data });
        if (
          this.chartTypeOptions?.autoSuggest &&
          !this.chartTypeManual &&
          this.chartTypeValue !== suggestChartType(data)
        ) {
          const t = suggestChartType(data);
          if (this.getChartTypeStatus().find((s) => s.type === t)?.allowed) {
            this.chartTypeValue = t;
            binding.setType(t);
            this.emit('chart-type-change', { type: t, manual: false });
          }
        }
      },
    );
    this.chartBindings.push({ binding, spec, listeners });
    const on = (type: string, fn: EventListener) => {
      this.addEventListener(type, fn);
      listeners.push({ target: this, type, fn });
    };
    if (this.chartTypeValue === undefined) this.chartTypeValue = initial;
    if ((spec.pointClickAction ?? 'select') !== 'none')
      adapter.onPointSelect?.((point) => this.onChartPoint(point, spec));
    if (spec.syncSelection)
      on('war-selection-change', () => {
        if (!this.syncing) this.highlightChartPoints();
      });
    return { binding, dispose: () => this.unbindChart(binding) };
  }

  unbindChart(binding?: ChartBinding): void {
    const keep: typeof this.chartBindings = [];
    for (const b of this.chartBindings) {
      if (binding && b.binding !== binding) {
        keep.push(b);
        continue;
      }
      for (const l of b.listeners) l.target.removeEventListener(l.type, l.fn);
      b.listeners.length = 0;
      b.binding.dispose();
    }
    this.chartBindings = keep;
  }

  getChartBindingStats(): { bindings: number; listeners: number } {
    return {
      bindings: this.chartBindings.length,
      listeners: this.chartBindings.reduce((n, b) => n + b.listeners.length, 0),
    };
  }

  /** Points of the bound chart whose pivot cells are selected. */
  highlightChartPoints(
    points?: readonly WarPivotGridChartPoint[],
  ): WarPivotGridChartPoint[] {
    const data = this.getChartData();
    const lis = this.chartTable?.lis ?? [];
    const chosen =
      points ??
      data.series
        .flatMap((s) => s.points)
        .filter((p) => {
          const li = lis[p.source.row];
          return (
            li !== undefined &&
            this.ranges.some(
              (g) =>
                li >= g.r1 &&
                li <= g.r2 &&
                p.source.column >= g.c1 &&
                p.source.column <= g.c2,
            )
          );
        });
    this.syncing = true;
    try {
      for (const b of this.chartBindings) b.binding.highlight(chosen);
    } finally {
      this.syncing = false;
    }
    return [...chosen];
  }

  private onChartPoint(
    point: WarPivotGridChartPoint,
    spec: WarPivotGridChartBindSpec,
  ): void {
    if (this.syncing) return;
    const li = this.chartTable?.lis[point.source.row];
    const detail = {
      point,
      cell: {
        rowPath: point.source.rowPath,
        columnPath: point.source.columnPath,
        row: li,
        column: point.source.column,
      },
    };
    this.emit('chart-point-select', detail);
    const action = spec.pointClickAction ?? 'select';
    if (action === 'drill') this.chartDrillDown(point.source.rowPath);
    else if (action === 'select' && li !== undefined) {
      this.syncing = true;
      try {
        this.selectCell(li, point.source.column, false, false);
      } finally {
        this.syncing = false;
      }
    }
  }

  /** Expands the group at `path`, so the chart shows the next level. */
  chartDrillDown(path: readonly string[]): boolean {
    if (!path.length) return false;
    this.expandMember(path, 'rows');
    this.emit('chart-drill', { path });
    return true;
  }

  /** Copies the selection (or the whole grid) as TSV, and as HTML when asked. */
  async copySelection(): Promise<string> {
    const o = this.clipboard ?? {};
    if (o.enabled === false) return '';
    const mode = o.valueMode ?? 'formatted';
    let text = this.ranges.length
      ? this.getSelectionAsTsv()
      : this.matrix(mode)
          .map((l) => l.join('\t'))
          .join('\n');
    const detail = { text };
    if (!this.emit('before-copy', detail, { cancelable: true })) return '';
    text = detail.text;
    try {
      if (o.includeHtml && typeof ClipboardItem !== 'undefined') {
        const rows = text.split('\n').map((l) => l.split('\t'));
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'text/html': new Blob([toHtmlTable(rows)], { type: 'text/html' }),
          }),
        ]);
      } else await navigator.clipboard?.writeText(text);
    } catch {
      /* the clipboard is not available */
    }
    this.emit('copied', {
      text,
      html: o.includeHtml
        ? toHtmlTable(text.split('\n').map((l) => l.split('\t')))
        : undefined,
    });
    return text;
  }

  private renderDialog(): TemplateResult | typeof nothing {
    const dlg = this.dialog;
    if (!dlg) return nothing;
    const base = this.getValueField(dlg.id);
    if (!base) return nothing;
    const config = { ...base, ...dlg.draft };
    const names = [...(this.engine?.aggregators ?? [])].filter(
      (n) => !this.allowedAggregates || this.allowedAggregates.includes(n),
    );
    return renderValueDialog({
      id: dlg.id,
      title: `Value field settings: ${base.caption ?? base.field}`,
      config,
      aggregates: names.map((name) => ({
        name,
        label: this.engine?.aggregatorLabel(name) ?? name,
      })),
      modes: [
        'none',
        'percentOfGrandTotal',
        'percentOfRowTotal',
        'percentOfColumnTotal',
        'percentOfParentRowTotal',
        'percentOfParentColumnTotal',
        'percentOfParentTotal',
        'differenceFrom',
        'percentDifferenceFrom',
        'runningTotal',
        'percentRunningTotal',
        'rankAscending',
        'rankDescending',
        'index',
      ],
      error: dlg.error,
      onChange: (patch) => {
        this.dialog = { ...dlg, draft: { ...dlg.draft, ...patch } };
      },
      onApply: () => {
        if (this.setValueField(dlg.id, dlg.draft)) this.closeValueFieldDialog();
        else
          this.dialog = {
            ...dlg,
            error: 'The change was rejected',
          };
      },
      onCancel: () => this.closeValueFieldDialog(),
    });
  }

  private tpl(
    template: WarPivotGridHeaderRenderer | undefined,
    ctx: WarPivotGridHeaderContext,
    fallback: unknown,
  ): unknown {
    if (!template) return fallback;
    try {
      return template(ctx);
    } catch (error) {
      this.warnOnce(`header renderer failed: ${String(error)}`);
      return fallback;
    }
  }

  private safeCorner(captions: readonly string[], fallback: string): unknown {
    try {
      return this.cornerRenderer?.({ captions }) ?? fallback;
    } catch (error) {
      this.warnOnce(`corner renderer failed: ${String(error)}`);
      return fallback;
    }
  }

  private readonly warned = new Set<string>();
  private warnOnce(message: string): void {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    this.warn(message);
  }

  private openLevelMenu(
    e: Event,
    axis: WarPivotGridMemberAxis,
    level: number,
  ): void {
    if (!this.headerContextMenu) return;
    e.preventDefault();
    this.levelMenu = { axis, level };
  }

  private renderLevelMenu(): TemplateResult | typeof nothing {
    const m = this.levelMenu;
    if (!m) return nothing;
    const act = (open: boolean) => {
      if (open) this.expandLevel(m.axis, m.level);
      else this.collapseLevel(m.axis, m.level);
      this.levelMenu = undefined;
    };
    return html`<div class="menu" role="menu" data-menu="level">
      <button
        type="button"
        role="menuitem"
        data-action="expand-level"
        @click=${() => act(true)}
      >
        Expand level
      </button>
      <button
        type="button"
        role="menuitem"
        data-action="collapse-level"
        @click=${() => act(false)}
      >
        Collapse level
      </button>
    </div>`;
  }

  private renderFlat(result: WarPivotGridResult): TemplateResult {
    const leaves = (t: PivotAxisNode, fields: number): PivotAxisNode[] => {
      if (!fields) return [t];
      const out: PivotAxisNode[] = [];
      const walk = (n: PivotAxisNode) => {
        if (!n.children.length) out.push(n);
        else n.children.forEach(walk);
      };
      walk(t);
      return out;
    };
    const rowLeaves = leaves(result.rowTree, this.rows.length);
    const colLeaves = leaves(result.colTree, this.columns.length);
    interface Flat {
      kind: string;
      labels: string[];
      path: string[];
      cpath: string[];
    }
    const lines: Flat[] = [];
    const labelsOf = (root: PivotAxisNode, n: PivotAxisNode): string[] => {
      const out: string[] = [];
      let node = root;
      for (const k of n.path) {
        node = node.children.find((c) => c.key === k) as PivotAxisNode;
        out.push(node.label);
      }
      return out;
    };
    for (const r of rowLeaves)
      for (const c of colLeaves)
        if (pivotCellKey(r.path, c.path) in result.cells)
          lines.push({
            kind: 'leaf',
            labels: [
              ...labelsOf(result.rowTree, r),
              ...labelsOf(result.colTree, c),
            ],
            path: r.path,
            cpath: c.path,
          });
    if (this.flatIncludeTotals) {
      const walk = (n: PivotAxisNode) => {
        for (const c of n.children)
          if (c.children.length) {
            lines.push({
              kind: 'subtotal',
              labels: [`${c.label} Total`],
              path: c.path,
              cpath: [],
            });
            walk(c);
          }
      };
      walk(result.rowTree);
      lines.push({
        kind: 'grand',
        labels: [this.grandTotalLabel],
        path: [],
        cpath: [],
      });
    }
    const heads = [...this.rows, ...this.columns];
    const vals = result.values.length
      ? result.values
      : [{ caption: '', id: '' }];
    return html`<div class="scroller">
      <table
        role="grid"
        data-view="flat"
        aria-label=${this.label}
        aria-rowcount=${lines.length + 1}
      >
        <thead role="rowgroup">
          <tr role="row">
            ${heads.map(
              (h) =>
                html`<th role="columnheader" scope="col">
                  ${this.fieldHeaderCaptions?.[h] ?? h}
                </th>`,
            )}${vals.map(
              (v) =>
                html`<th role="columnheader" scope="col">${v.caption}</th>`,
            )}
          </tr>
        </thead>
        <tbody role="rowgroup">
          ${lines.map(
            (l) =>
              html`<tr role="row" data-flat=${l.kind}>
                ${heads.map((_h, i) =>
                  l.kind === 'leaf' || i === 0
                    ? html`<th role="rowheader" scope="row">
                        ${l.labels[i] ?? ''}
                      </th>`
                    : html`<th role="rowheader" scope="row"></th>`,
                )}${vals.map((_v, vi) => {
                  const v = result.cells[pivotCellKey(l.path, l.cpath)]?.[vi];
                  return html`<td
                    role="gridcell"
                    part="cell"
                    ?data-empty=${v === undefined || v === null}
                  >
                    ${this.fmt(v, vi)}
                  </td>`;
                })}
              </tr>`,
          )}
        </tbody>
      </table>
    </div>`;
  }

  private headerCaptions(): string[] {
    const o = this.viewOptions();
    const K = headerColumns(o);
    const caps: string[][] = Array.from({ length: K }, () => []);
    this.rows.forEach((f, i) => {
      const col = Math.min(K - 1, this.columnIndexOf(i));
      caps[col]?.push(this.fieldHeaderCaptions?.[f] ?? f);
    });
    return caps.map((c, i) =>
      K === 1 && this.compactHeaderCaption !== undefined
        ? this.compactHeaderCaption
        : c.join(' / ') || (i === 0 ? this.rows.join(' / ') : ''),
    );
  }

  private columnIndexOf(level: number): number {
    const o = this.viewOptions();
    let n = -1;
    for (let i = 0; i <= level; i += 1) {
      const f = formAt(o, i);
      if (i === 0 || f !== 'compact' || formAt(o, i - 1) !== 'compact') n += 1;
    }
    return Math.max(0, n);
  }

  private sortAria(
    c: Col,
    result: WarPivotGridResult,
  ): 'ascending' | 'descending' | undefined {
    const field = this.rows[0];
    const cfg = field ? this.filterModel.getSort(field) : undefined;
    if (!cfg || cfg.mode !== 'value' || cfg.measure !== result.values[c.vi]?.id)
      return undefined;
    const path = c.kind === 'grand' ? [] : c.node.path;
    if ((cfg.columnPath ?? []).join('\u0001') !== path.join('\u0001'))
      return undefined;
    return cfg.order === 'desc' ? 'descending' : 'ascending';
  }

  private headerSort(e: Event, c: Col, result: WarPivotGridResult): void {
    if (!this.headerSortEnabled) return;
    if ((e.target as Element).closest?.('.toggle, .resize-handle')) return;
    const field = this.rows[0];
    const measure = result.values[c.vi]?.id;
    if (!field || !measure) return;
    const path = c.kind === 'grand' ? [] : [...c.node.path];
    const current = this.sortAria(c, result) ?? 'none';
    const next = nextSortState(
      this.a11y?.sortCycle ?? 'asc-desc-none',
      current,
    );
    if (next === 'none') this.setFieldSort(field, undefined);
    else
      this.setFieldSort(field, {
        mode: 'value',
        measure,
        columnPath: path,
        order: next === 'ascending' ? 'asc' : 'desc',
      });
    this.emit('sort-changed', { axis: 'columns', measure, direction: next });
    this.a11yCtl.announce(
      this.a11yCtl.t(
        next === 'ascending'
          ? 'sortedAsc'
          : next === 'descending'
            ? 'sortedDesc'
            : 'sortedNone',
      ) + `: ${result.values[c.vi]?.caption ?? measure}`,
    );
    this.a11yCtl.restoreFocusAfterRender(e.currentTarget as Element | null);
  }

  /** A polite status region naming the fields whose totals lost precision. */
  private renderPrecisionNotice(): TemplateResult | typeof nothing {
    if (!this.precisionIds.size) return nothing;
    const cells = [...this.precisionIds.values()].reduce((a, n) => a + n, 0);
    return html`<div
      class="precision-notice"
      role="status"
      aria-live="polite"
      data-precision-warning
    >
      Precision warning: ${cells} ${cells === 1 ? 'cell' : 'cells'} in
      ${[...this.precisionIds.keys()].join(', ')}
      exceed the safe integer range. Use decimal numeric mode for exact totals.
    </div>`;
  }

  private renderFilterChrome(): TemplateResult | typeof nothing {
    const m = this.filterModel;
    const active = m.activeFields();
    const reports = this.reportFilters ?? [];
    const indicator = this.filterIndicator?.enabled;
    const summary = this.filterSummaryBar?.enabled;
    if (
      !active.length &&
      !reports.length &&
      !this.loading &&
      !this.requestError &&
      !m.notice &&
      !summary
    )
      return nothing;
    const records = this.engine?.getRecords() ?? [];
    const slicerView = (r: WarPivotGridReportFilter) => {
      const selected = new Set(m.getReportSelection(r.field).map(String));
      const others = (rec: WarPivotGridRecord) =>
        reports.every((o) => {
          if (o.field === r.field) return true;
          const sel = m.getReportSelection(o.field);
          return (
            !sel.length || sel.map(String).includes(memberText(rec[o.field]))
          );
        });
      const distinct = new Map<string, unknown>();
      for (const rec of records)
        distinct.set(memberText(rec[r.field]), rec[r.field]);
      const live = new Set(
        records.filter(others).map((rec) => memberText(rec[r.field])),
      );
      return [...distinct.entries()]
        .sort(([a], [b]) => a.localeCompare(b, this.sortLocale))
        .map(([k, v]) => ({
          key: k,
          value: v,
          selected: selected.has(k),
          noData: !live.has(k),
        }))
        .filter((x) => r.showItemsWithNoData !== false || !x.noData);
    };
    const toggleReport = (
      r: WarPivotGridReportFilter,
      value: unknown,
      on: boolean,
    ) => {
      const cur = [...m.getReportSelection(r.field)];
      const next =
        r.multiSelect === false
          ? on
            ? [value]
            : []
          : on
            ? [...cur, value]
            : cur.filter((x) => String(x) !== String(value));
      this.setReportFilter(r.field, next);
    };
    const reportTpl = (r: WarPivotGridReportFilter) => {
      const items = slicerView(r);
      return r.display === 'slicer'
        ? html`<div
            class="slicer"
            role="group"
            data-slicer=${r.field}
            aria-label=${r.field}
          >
            ${items.map(
              (x) =>
                html`<button
                  type="button"
                  data-member=${x.key}
                  aria-pressed=${String(x.selected)}
                  ?data-no-data=${x.noData}
                  @click=${() => toggleReport(r, x.value, !x.selected)}
                >
                  ${x.key}
                </button>`,
            )}
          </div>`
        : html`<label class="report-filter"
            >${r.field}
            <select
              data-report=${r.field}
              ?multiple=${r.multiSelect !== false}
              @change=${(e: Event) => {
                const sel = [...(e.target as HTMLSelectElement).selectedOptions]
                  .map((o) => o.value)
                  .filter((v) => v !== '');
                this.setReportFilter(r.field, sel);
              }}
            >
              <option value="" ?selected=${!items.some((x) => x.selected)}>
                All
              </option>
              ${items.map(
                (x) =>
                  html`<option value=${x.key} ?selected=${x.selected}>
                    ${x.key}
                  </option>`,
              )}
            </select></label
          >`;
    };
    const slicers = reports.filter((r) => r.display === 'slicer');
    if (this.slicerContainer && slicers.length)
      litRender(html`${slicers.map(reportTpl)}`, this.slicerContainer);
    const inline = reports.filter(
      (r) => !(this.slicerContainer && r.display === 'slicer'),
    );
    return html`<div class="filter-chrome" part="filter-chrome">
      ${inline.length ? html`<div class="report-filters">${inline.map(reportTpl)}</div>` : nothing}
      ${
        indicator
          ? html`<div class="filter-indicators">
              ${active.map(
                (f) =>
                  html`<span class="indicator" data-filter-indicator=${f}
                    ><span aria-hidden="true">▼</span
                    ><span class="visually-hidden"
                      >Filter active on ${f}</span
                    ></span
                  >`,
              )}
            </div>`
          : nothing
      }
      ${
        summary
          ? html`<div
              class="filter-summary"
              role="region"
              aria-label="Active filters"
            >
              ${active.map(
                (f) =>
                  html`<span class="token" data-token=${f}
                    >${this.filterModel.describe(f)}<button
                      type="button"
                      data-action="remove-token"
                      aria-label=${`Remove filter on ${f}`}
                      @click=${() => {
                        if (this.clearFilter(f))
                          this.emit('filter-token-remove', { field: f });
                      }}
                    >
                      ×
                    </button></span
                  >`,
              )}<button
                type="button"
                data-action="clear-all"
                ?disabled=${!m.clearable().length}
                @click=${() => this.clearAllFilters()}
              >
                Clear all
              </button>
            </div>`
          : nothing
      }
      ${
        m.notice
          ? html`<div class="filter-notice" role="status">${m.notice}</div>`
          : nothing
      }
      ${
        this.loading && this.serverMode()
          ? html`<div
              class="progress"
              role="progressbar"
              aria-label="Loading"
              aria-busy="true"
            ></div>`
          : nothing
      }
      ${
        this.requestError
          ? html`<div class="request-error" role="alert">
              ${this.requestError}<button
                type="button"
                data-action="retry"
                @click=${() => this.retryRequest()}
              >
                Retry
              </button>
            </div>`
          : nothing
      }
    </div>`;
  }

  private renderTable(): TemplateResult {
    const result = this.result;
    const empty =
      !result || (result.recordCount === 0 && !this.dataSource?.provider);
    if (empty)
      return html`<div class="scroller">
        <div class="empty" role="status" aria-live="polite" part="empty">
          ${this.emptyText}
        </div>
      </div>`;
    if (this.viewMode === 'flat') return this.renderFlat(result);
    const allCols = this.colItems();
    const allRows = this.rowItems();
    const win = this.windows(allRows, allCols);
    const cols = allCols.slice(win.c.first, win.c.last + 1);
    const rows = allRows.slice(win.r.first, win.r.last + 1);
    this.rowBase = win.r.first;
    this.lastWin = win;
    const depth = Math.max(1, ...cols.map((c) => c.labels.length));
    this.a11yDepth = depth;
    const opts = this.viewOptions();
    const K = headerColumns(opts);
    const frozen = this.frozenCount();
    const captions = this.headerCaptions();
    const headRows: TemplateResult[] = [];
    for (let d = 0; d < depth; d += 1) {
      const cells: TemplateResult[] = [];
      let i = 0;
      while (i < cols.length) {
        const c = cols[i] as Col;
        if (c.labels[d] === undefined) {
          i += 1;
          continue;
        }
        const prefix = c.labels.slice(0, d + 1).join('\u0001');
        let j = i + 1;
        while (
          j < cols.length &&
          (cols[j] as Col).labels.slice(0, d + 1).join('\u0001') === prefix &&
          (cols[j] as Col).labels.length > d
        )
          j += 1;
        const span = j - i;
        const ends = (cols[i] as Col).labels.length === d + 1;
        const node = c.trail[d];
        const expandable =
          !!node && node.children.length > 0 && c.kind !== 'subtotal';
        const open = !!node && this.isExpanded('columns', node.path);
        const keys = cols.slice(i, j).map((x) => this.colKey(x));
        const ctx: WarPivotGridHeaderContext = {
          label: c.labels[d] as string,
          path: node?.path ?? [],
          level: d,
          axis: 'columns',
          expanded: open,
          expandable,
          member: node?.label,
          depth: d,
          isExpanded: open,
          childCount: node?.children.length ?? 0,
          toggle: () => node && this.userToggle('columns', node),
        };
        const glyph = open ? '−' : '+';
        cells.push(
          html`<th
            role="columnheader"
            part="column-header"
            scope="col"
            colspan=${span}
            rowspan=${ends ? depth - d : 1}
            aria-expanded=${expandable ? String(open) : nothing}
            data-value-id=${result.values[c.vi]?.id ?? nothing}
            data-column-key=${this.colKey(c)}
            aria-sort=${ends ? (this.sortAria(c, result) ?? nothing) : nothing}
            @click=${(e: Event) => ends && this.headerSort(e, c, result)}
            tabindex=${this.allowValueFieldConfig ? '0' : nothing}
            @contextmenu=${(e: Event) => this.headerMenu(e, result.values[c.vi]?.id, 'columns', d)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))
                this.headerMenu(e, result.values[c.vi]?.id, 'columns', d);
            }}
          >
            ${
              expandable && node
                ? html`<button
                    class="toggle"
                    part="toggle"
                    type="button"
                    data-toggle="columns"
                    aria-label=${`${open ? 'Collapse' : 'Expand'} ${c.labels[d]}`}
                    @click=${() => this.userToggle('columns', node)}
                  >
                    ${this.tpl(this.expandToggleTemplate, ctx, glyph)}
                  </button>`
                : nothing
            }<span class="htext"
              >${node && c.kind !== 'subtotal' && c.kind !== 'grand' ? this.tpl(this.columnHeaderTemplate ?? this.columnHeaderRenderer, ctx, c.labels[d]) : c.labels[d]}</span
            >${
              this.resizableColumns && (ends || span > 1)
                ? html`<span
                    class="resize-handle"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label=${`Resize ${c.labels[d]}`}
                    aria-valuenow=${this.widthOf(keys[keys.length - 1] as string) ?? 120}
                    aria-valuemin=${this.minColumnWidth}
                    aria-valuemax=${this.maxColumnWidth}
                    tabindex="0"
                    data-resize=${keys[keys.length - 1]}
                    @pointerdown=${(e: PointerEvent) => this.beginResize(e, keys)}
                    @pointermove=${(e: PointerEvent) => this.moveResize(e)}
                    @pointerup=${() => this.endResize()}
                    @dblclick=${() => keys.forEach((k) => this.autoSizeColumn(k))}
                    @keydown=${(e: KeyboardEvent) => this.resizeKey(e, keys)}
                  ></span>`
                : nothing
            }
          </th>`,
        );
        i = j;
      }
      headRows.push(
        html`<tr role="row">
          ${
            d === 0
              ? html`${captions.map(
                  (cap, ci) =>
                    html`<th
                      role="columnheader"
                      rowspan=${depth}
                      class="corner"
                      data-column-key=${`rowheader:${ci}`}
                      data-frozen=${ci < frozen ? String(ci) : nothing}
                      ?data-shadow=${this.frozenShadow && ci === frozen - 1}
                    >
                      ${this.cornerRenderer ? this.safeCorner(captions, cap) : cap}${
                        this.resizableColumns
                          ? html`<span
                              class="resize-handle"
                              role="separator"
                              aria-orientation="vertical"
                              aria-label=${`Resize ${cap}`}
                              aria-valuenow=${this.widthOf(`rowheader:${ci}`) ?? 128}
                              tabindex="0"
                              data-resize=${`rowheader:${ci}`}
                              @pointerdown=${(e: PointerEvent) => this.beginResize(e, [`rowheader:${ci}`])}
                              @pointermove=${(e: PointerEvent) => this.moveResize(e)}
                              @pointerup=${() => this.endResize()}
                              @dblclick=${() => this.autoSizeColumn(`rowheader:${ci}`)}
                              @keydown=${(e: KeyboardEvent) => this.resizeKey(e, [`rowheader:${ci}`])}
                            ></span>`
                          : nothing
                      }
                    </th>`,
                )}
                ${
                  this.valuesPlacement === 'rows' && result.values.length
                    ? html`<th
                        role="columnheader"
                        rowspan=${depth}
                        class="corner"
                      >
                        Values
                      </th>`
                    : nothing
                }`
              : nothing
          }${cells}
        </tr>`,
      );
    }
    const sized =
      this.autoWidths.size > 0 || this.manualWidths.size > 0 ? '' : undefined;
    this.formatCache.cacheSize = this.formatting?.cacheSize ?? 256;
    const run = this.computeEffects(rows, cols, result);
    this.lastStatsComputed = run?.statsComputed ?? 0;
    const live = new Map<string, WarPivotGridCellRenderContext>();
    this.drawn = [];
    this.drawnRows = [];
    this.colPaths = new Map(
      cols.map((c) => [this.colKey(c), { path: c.node.path, vi: c.vi }]),
    );
    const cell = (r: RowItem, c: PivotHeaderCell, ci: number) => {
      const node = c.node;
      const expandable =
        c.toggle && !!node && node.children.length > 0 && r.kind !== 'grand';
      const open = !!node && this.isExpanded('rows', node.path);
      const ctx: WarPivotGridHeaderContext = {
        label: c.text,
        path: node?.path ?? [],
        level: c.depth,
        axis: 'rows',
        expanded: open,
        expandable,
        member: node?.label,
        depth: c.depth,
        isExpanded: open,
        childCount: node?.children.length ?? 0,
        toggle: () => node && this.userToggle('rows', node),
      };
      const isTotal = !!node && c.text !== node.label && r.kind !== 'grand';
      const body: unknown =
        isTotal && this.subtotalRowTemplate
          ? this.subtotalRowTemplate(ctx)
          : !isTotal && node && r.kind !== 'grand' && !c.blank
            ? this.tpl(
                this.rowHeaderTemplate ?? this.rowHeaderRenderer,
                ctx,
                c.text,
              )
            : c.text;
      return html`<th
        role="rowheader"
        part="row-header"
        scope="row"
        rowspan=${c.rowspan > 1 ? c.rowspan : nothing}
        colspan=${c.colspan > 1 ? c.colspan : nothing}
        data-depth=${
          formAt(opts, c.depth) === 'compact' && !c.blank
            ? Math.min(10, Math.max(0, c.depth))
            : 0
        }
        data-kind=${r.kind}
        @contextmenu=${(e: Event) => this.openLevelMenu(e, 'rows', c.depth)}
        ?data-blank=${c.blank}
        data-frozen=${ci < frozen ? String(ci) : nothing}
        ?data-shadow=${this.frozenShadow && ci === frozen - 1}
        aria-expanded=${expandable ? String(open) : nothing}
      >
        <span class="label"
          >${
            expandable && node
              ? html`<button
                  class="toggle"
                  part="toggle"
                  type="button"
                  data-toggle="rows"
                  aria-label=${`${open ? 'Collapse' : 'Expand'} ${node.label}`}
                  @click=${() => this.userToggle('rows', node)}
                >
                  ${this.tpl(this.expandToggleTemplate, ctx, open ? '−' : '+')}
                </button>`
              : nothing
          }${
            node?.calculated && !c.blank
              ? html`<span class="calc-mark" aria-hidden="true">ƒ</span
                  ><span class="live">calculated item</span>`
              : nothing
          }${body}</span
        >
      </th>`;
    };
    return html`<div
      class="scroller"
      @scroll=${(e: Event) => this.onScrollV(e)}
      @click=${() => {
        if (this.levelMenu) this.levelMenu = undefined;
      }}
    >
      <table
        role="grid"
        data-form=${this.layoutForm}
        data-freeze-head=${this.freezeColumnHeaders ? '' : nothing}
        data-wrap=${this.wrapHeaderText ? '' : nothing}
        data-fixed-header=${this.autoHeaderHeight ? nothing : ''}
        data-sized=${sized ?? nothing}
        data-repeat-style=${this.repeatItemLabels ? this.repeatItemLabelsStyle : nothing}
        aria-label=${this.labelledBy ? nothing : this.label}
        aria-labelledby=${this.labelledBy ?? nothing}
        aria-busy=${String(this.loading)}
        aria-rowcount=${allRows.length + depth}
        aria-colcount=${allCols.length + 1}
        data-virtual=${this.rowVirtualization || this.columnVirtualization ? '' : nothing}
      >
        <colgroup>
          ${Array.from({ length: K }, (_u, i) => {
            const w = this.widthOf(`rowheader:${i}`);
            return html`<col width=${w ?? nothing} />`;
          })}${this.valuesPlacement === 'rows' && result.values.length ? html`<col />` : nothing}${cols.map(
            (c) => {
              const w = this.widthOf(this.colKey(c));
              return html`<col width=${w ?? nothing} />`;
            },
          )}
        </colgroup>
        <thead role="rowgroup">
          ${headRows}
        </thead>
        <tbody role="rowgroup">
          ${
            win.topPx > 0
              ? html`<tr
                  class="vspacer"
                  data-edge="top"
                  aria-hidden="true"
                  data-px=${win.topPx}
                >
                  <td colspan="999"></td>
                </tr>`
              : nothing
          }${rows.map((r, ri) => {
            const node = r.node;
            const li = win.r.first + ri;
            this.drawn[li] = [];
            this.drawnRows[li] = { path: node.path, kind: r.kind };
            return html`<tr
                role="row"
                data-li=${li}
                aria-rowindex=${this.rowVirtualization ? li + depth + 1 : nothing}
                data-key=${pivotPathKey(node.path) || 'grand'}
                data-kind=${r.line.kind}
                data-pinned=${r.kind === 'grand' && this.pinGrandTotal ? this.rowGrandTotal : nothing}
              >
                ${this.rowCells(r, cell)}
                ${
                  this.valuesPlacement === 'rows' && result.values.length
                    ? html`<th
                        role="rowheader"
                        scope="row"
                        class="value-header"
                      >
                        ${result.values[r.vi]?.caption}
                      </th>`
                    : nothing
                }${cols.map((c) => {
                  const vi = this.valuesPlacement === 'rows' ? r.vi : c.vi;
                  const key = pivotCellKey(node.path, c.node.path);
                  const v = r.line.values ? result.cells[key]?.[vi] : undefined;
                  const err = r.line.values
                    ? result.errors?.[key]?.[vi]
                    : undefined;
                  const state = !r.line.values
                    ? 'parent'
                    : err
                      ? err.kind
                      : !(key in result.cells)
                        ? 'no-data'
                        : v === undefined || v === null
                          ? 'empty'
                          : 'value';
                  const hasCols = this.columns.length > 0;
                  const kind: WarPivotGridCellKind =
                    r.kind === 'grand' || (hasCols && c.kind === 'grand')
                      ? 'grandTotal'
                      : r.kind === 'subtotal' ||
                          (hasCols && c.kind === 'subtotal')
                        ? 'subtotal'
                        : 'value';
                  const cctx = this.cellContext(
                    v,
                    vi,
                    kind,
                    node.path,
                    c.node.path,
                  );
                  const dl = (this.drawn[li] ??= []);
                  const ckey = `${pivotPathKey(node.path)}\u0001${this.colKey(c)}\u0001${vi}`;
                  const fxc = run?.effects.get(ckey);
                  const text = err
                    ? err.kind === 'error'
                      ? this.errorCellText
                      : 'n/a'
                    : this.fmt(v, vi, kind, cctx, state);
                  return html`<td
                    role="gridcell"
                    part="cell"
                    data-kind=${r.kind === 'grand' || c.kind === 'grand' ? 'grand' : 'cell'}
                    data-cell-kind=${kind}
                    class=${[this.cellClasses(kind, state, vi), ...(fxc?.classes ?? []), this.patternClass(fxc), fxc?.bar ? 'has-bar' : '', fxc?.icon ? 'has-icon' : ''].filter(Boolean).join(' ') || nothing}
                    data-cf=${fxc ? ckey : nothing}
                    data-rules=${fxc?.ruleIds.join(' ') || nothing}
                    title=${this.fullText(v, vi, kind) ?? nothing}
                    data-measure=${result.values[vi]?.caption ?? nothing}
                    data-aggregate=${result.values[vi]?.aggregate ?? nothing}
                    data-state=${state}
                    data-empty=${state === 'no-data' ? 'no-data' : v === undefined || v === null ? 'null' : nothing}
                    aria-invalid=${err?.kind === 'error' ? 'true' : nothing}
                    aria-description=${!r.line.values ? nothing : this.announce(fxc) ? `${this.describeCell(result, r, c, vi)}, ${this.announce(fxc)}` : this.isAccountingNegative(v, vi, kind, cctx) ? `negative, ${this.describeCell(result, r, c, vi)}` : err ? (err.kind === 'error' ? 'Error in value' : 'Not supported') : state === 'no-data' ? `no data, ${this.describeCell(result, r, c, vi)}` : this.describeCell(result, r, c, vi)}
                  >
                    ${(dl.push({ raw: v, text, rowPath: node.path, colPath: c.node.path, vi, kind, state }), '')}${this.cellBody(text, cctx, err ? undefined : fxc, live, ckey, state)}
                  </td>`;
                })}
              </tr>
              ${this.renderBranch(r, cols, result)}`;
          })}${
            win.bottomPx > 0
              ? html`<tr
                  class="vspacer"
                  data-edge="bottom"
                  aria-hidden="true"
                  data-px=${win.bottomPx}
                >
                  <td colspan="999"></td>
                </tr>`
              : nothing
          }
        </tbody>
      </table>
      ${this.settleCells(live)}${this.renderLevelMenu()}
    </div>`;
  }
}

interface Snapshot {
  o: WarPivotGridPreserveState;
  rows: Map<string, boolean>;
  columns: Map<string, boolean>;
  filters: Record<string, WarPivotGridMemberFilter>;
  scrollTop: number;
  anchor: string | undefined;
}

defineWarElement('pivot-grid', WarPivotGrid);

declare global {
  interface HTMLElementTagNameMap {
    'war-pivot-grid': WarPivotGrid;
  }
}
