import {
  html,
  nothing,
  svg,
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

export interface WarPivotGridExportOptions {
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
  static override styles = [WarElement.styles, ...pivotGridStyles];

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
    a11y: { attribute: false },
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
    exportOptions: { attribute: false },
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
  declare clipboard: { valueMode?: 'formatted' | 'raw' } | undefined;
  declare exportOptions: WarPivotGridExportOptions | undefined;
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

  override disconnectedCallback(): void {
    super.disconnectedCallback();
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
    forward('aggregated', 'aggregation-complete');
    forward('cellError', 'cell-error');
    forward('precisionWarning', 'precision-warning');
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
    if (this.worker?.enabled) {
      void this.workerCompute();
      return;
    }
    this.result = this.post(engine.compute());
    this.report();
  }

  private async recompute(): Promise<void> {
    if (this.dataSource?.provider) return this.providerLoad();
    const engine = this.engine;
    if (!engine) return;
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
    if (res.applied) this.publish();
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
      opener: opener ?? this.shadowRoot?.activeElement ?? null,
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
    this.setExpanded(axis, path, true);
  }

  collapseMember(path: readonly string[], axis?: WarPivotGridMemberAxis): void;
  collapseMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void;
  collapseMember(a: unknown, b?: unknown): void {
    const { axis, path } = this.memberArgs(a, b);
    this.setExpanded(axis, path, false);
  }

  /** Flips one member without raising the cancelable user event. */
  toggleMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void {
    this.setExpanded(axis, path, !this.isExpanded(axis, path));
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
      mergeCells: this.mergeRepeatedHeaderCells && !this.repeatItemLabels,
      subtotalLabel: this.subtotalLabelFormat,
      grandLabel: this.grandTotalLabel,
      isExpanded: (p: readonly string[]) => this.isExpanded('rows', p),
      isEmpty: this.suppressEmptyRows
        ? (n: PivotAxisNode) => this.emptyAt(n.path, [])
        : undefined,
    };
  }

  private rowItems(): RowItem[] {
    const result = this.result;
    if (!result) return [];
    const lines = buildRowLines(result.rowTree, this.viewOptions());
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
    this.setExpanded(axis, node.path, !open);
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
    if (changed.has('result') && this.result) {
      this.autoSizeFor(this.autoSeen ? 'dataChange' : 'load');
      this.autoSeen = true;
    }
    this.syncHostVars();
    this.paintRules();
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
    if (this.cellRenderer && state !== 'parent') {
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
          ${lc.renderGroupingBar()}${this.renderFilterChrome()}${this.renderTable()}
        </div>
        ${lc.renderPanel()}
      </div>
      ${lc.renderOverlays()}${this.renderDialog()}${this.renderRuleEditorDialog()}${this.renderLegend()}`;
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

  private drawn: { raw: unknown; text: string }[][] = [];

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
    trs.forEach((tr, i) => {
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

  /** Text of the grid. `raw` uses plain numbers with a dot and no symbols. */
  exportToCsv(options: WarPivotGridExportOptions = {}): {
    csv: string;
    report: WarPivotGridExportReport;
  } {
    const mode =
      options.valueMode ?? this.exportOptions?.valueMode ?? 'formatted';
    const q = (v: string | number | null) => {
      const t = v === null ? '' : String(v);
      return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    return {
      csv: this.matrix(mode)
        .map((l) => l.map(q).join(','))
        .join('\n'),
      report: this.exportReport(false),
    };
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

  /** A sheet model with native number formats; writing the file is up to the caller. */
  exportToXlsx(
    options: WarPivotGridExportOptions = {},
  ): WarPivotGridSheetModel {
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
    return {
      rows,
      columnFormats: formats,
      conditionalFormats: include
        ? this.conditionalRules
            .filter((r) => r.type !== 'threshold')
            .map((r, i) => ({ id: r.id ?? `rule-${i}`, type: r.type }))
        : [],
      report: this.exportReport(include),
    };
  }

  /** Copies the grid text with the configured value mode; returns what was copied. */
  async copySelection(): Promise<string> {
    const mode = this.clipboard?.valueMode ?? 'formatted';
    const text = this.matrix(mode)
      .map((l) => l.join('\t'))
      .join('\n');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* the clipboard is not available */
    }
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
    const current = this.sortAria(c, result);
    if (current === 'descending') this.setFieldSort(field, undefined);
    else
      this.setFieldSort(field, {
        mode: 'value',
        measure,
        columnPath: path,
        order: current === 'ascending' ? 'desc' : 'asc',
      });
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
    const cols = this.colItems();
    const rows = this.rowItems();
    const depth = Math.max(1, ...cols.map((c) => c.labels.length));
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
        aria-label=${this.label}
        aria-busy=${String(this.loading)}
        aria-rowcount=${rows.length + depth}
        aria-colcount=${cols.length + 1}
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
          ${rows.map((r) => {
            const node = r.node;
            this.drawn.push([]);
            return html`<tr
              role="row"
              data-key=${pivotPathKey(node.path) || 'grand'}
              data-kind=${r.line.kind}
              data-pinned=${r.kind === 'grand' && this.pinGrandTotal ? this.rowGrandTotal : nothing}
            >
              ${this.rowCells(r, cell)}
              ${
                this.valuesPlacement === 'rows' && result.values.length
                  ? html`<th role="rowheader" scope="row" class="value-header">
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
                const dl = (this.drawn[this.drawn.length - 1] ??= []);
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
                  data-state=${state}
                  data-empty=${state === 'no-data' ? 'no-data' : v === undefined || v === null ? 'null' : nothing}
                  aria-invalid=${err?.kind === 'error' ? 'true' : nothing}
                  aria-description=${!r.line.values ? nothing : this.announce(fxc) ? `${this.describeCell(result, r, c, vi)}, ${this.announce(fxc)}` : this.isAccountingNegative(v, vi, kind, cctx) ? `negative, ${this.describeCell(result, r, c, vi)}` : err ? (err.kind === 'error' ? 'Error in value' : 'Not supported') : state === 'no-data' ? `no data, ${this.describeCell(result, r, c, vi)}` : this.describeCell(result, r, c, vi)}
                >
                  ${(dl.push({ raw: v, text }), '')}${this.cellBody(text, cctx, err ? undefined : fxc, live, ckey, state)}
                </td>`;
              })}
            </tr>`;
          })}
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
