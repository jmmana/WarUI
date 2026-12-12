import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { pivotText, type WarPivotGridAggregator } from './pivot-aggregators.js';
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

export interface WarPivotGridDataSource {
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
}

const ENGINE_KEYS = [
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
  declare errorCellText: string;
  declare numericMode: 'float' | 'compensated' | 'decimal' | undefined;
  declare decimalScale: number | undefined;
  declare calculatedFields: readonly WarPivotGridCalculatedField[];
  declare calculatedItems: readonly WarPivotGridCalculatedItem[];
  declare expressionLimits: WarPivotGridExpressionLimits | undefined;
  declare allowValueFieldConfig: boolean;
  declare allowedAggregates: readonly string[] | undefined;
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
    this.errorCellText = '#ERR';
    this.calculatedFields = [];
    this.calculatedItems = [];
    this.allowValueFieldConfig = false;
    this.defaultExpandDepth = -1;
    this.label = 'Pivot grid';
    this.emptyText = 'No data';
    this.loading = false;
    this.layoutController = new PivotLayoutController(this);
  }

  // ------------------------------------------------------------ lifecycle

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('dataSource')) this.attachSource();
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
    const data = this.dataSource?.data ?? this.data ?? this.provided;
    if (
      !this.dataSource?.provider &&
      (data !== this.lastData || !this.engine)
    ) {
      this.lastData = data;
      this.bind(data);
    } else if (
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
    if (event.key === 'Escape') this.layoutController.cancelDrag();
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
    this.removeEventListener('keydown', this.onHostKey);
    this.layoutController.dispose();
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
    return {
      rows: this.rows,
      columns: this.columns,
      values,
      ...(Object.keys(filters).length ? { filters } : {}),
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
    return this.engine?.getFieldMembers(field) ?? [];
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
    this.result = engine.compute();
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
    if (id === this.seq) this.result = result;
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
      if (id === this.seq) this.result = result;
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

  expandMember(path: readonly string[], axis?: 'rows' | 'columns'): void {
    this.setExpanded(axis ?? this.axisOf(path), path, true);
  }

  collapseMember(path: readonly string[], axis?: 'rows' | 'columns'): void {
    this.setExpanded(axis ?? this.axisOf(path), path, false);
  }

  private setExpanded(
    axis: 'rows' | 'columns',
    path: readonly string[],
    value: boolean,
  ): void {
    this.overrides[axis].set(pivotPathKey(path), value);
    this.requestUpdate();
    if (this.dataSource?.provider) void this.providerLoad();
  }

  expandAll(): void {
    this.defaultExpandDepth = -1;
    this.overrides = { rows: new Map(), columns: new Map() };
  }

  collapseAll(): void {
    this.defaultExpandDepth = 0;
    this.overrides = { rows: new Map(), columns: new Map() };
  }

  // --------------------------------------------------------------- render

  private colItems(): Col[] {
    const result = this.result;
    if (!result) return [];
    const tree = result.colTree;
    const out: Omit<Col, 'vi'>[] = [];
    const walk = (
      n: PivotAxisNode,
      labels: string[],
      trail: PivotAxisNode[],
    ) => {
      for (const c of n.children) {
        const l = [...labels, c.label];
        const t = [...trail, c];
        if (c.children.length && this.isExpanded('columns', c.path)) {
          walk(c, l, t);
          out.push({
            labels: [...l, 'Total'],
            trail: t,
            node: c,
            kind: 'subtotal',
          });
        } else out.push({ labels: l, trail: t, node: c, kind: 'leaf' });
      }
    };
    walk(tree, [], []);
    if (this.columns.length)
      out.push({
        labels: ['Grand Total'],
        trail: [],
        node: tree,
        kind: 'grand',
      });
    else out.push({ labels: [], trail: [], node: tree, kind: 'grand' });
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

  private rowItems(): RowItem[] {
    const result = this.result;
    if (!result) return [];
    const out: RowItem[] = [];
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        const open = c.children.length > 0 && this.isExpanded('rows', c.path);
        out.push({ node: c, kind: open ? 'subtotal' : 'leaf', vi: 0 });
        if (open) walk(c);
      }
    };
    walk(result.rowTree);
    out.push({ node: result.rowTree, kind: 'grand', vi: 0 });
    if (this.valuesPlacement !== 'rows' || !result.values.length) return out;
    return out.flatMap((r) => result.values.map((_v, vi) => ({ ...r, vi })));
  }

  private toggleMember(axis: 'rows' | 'columns', node: PivotAxisNode): void {
    const open = this.isExpanded(axis, node.path);
    this.setExpanded(axis, node.path, !open);
    this.emit(open ? 'member-collapse' : 'member-expand', {
      axis,
      path: node.path,
    });
  }

  protected override updated(): void {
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

  private fmt(v: unknown, vi = 0): string {
    if (v === null || v === undefined) return this.emptyCellText;
    const cfg = this.values[vi]?.showValuesAs;
    const decimals = cfg?.format?.decimals;
    const mode = cfg?.mode ?? 'none';
    if (typeof v === 'number') {
      if (
        (mode.startsWith('percent') && mode !== 'percentRunningTotal') ||
        mode === 'percentRunningTotal' ||
        mode === 'percentDifferenceFrom'
      )
        return new Intl.NumberFormat(undefined, {
          style: 'percent',
          maximumFractionDigits: decimals ?? 1,
          ...(mode === 'percentDifferenceFrom'
            ? { signDisplay: 'exceptZero' as const }
            : {}),
        }).format(v);
      if (mode === 'differenceFrom')
        return new Intl.NumberFormat(undefined, {
          maximumFractionDigits: decimals ?? 2,
          signDisplay: 'exceptZero',
        }).format(v);
      if (mode === 'index') return v.toFixed(decimals ?? 2);
      return new Intl.NumberFormat(undefined, {
        maximumFractionDigits: decimals ?? 2,
      }).format(v);
    }
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return pivotText(v);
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
        <div class="main">${lc.renderGroupingBar()}${this.renderTable()}</div>
        ${lc.renderPanel()}
      </div>
      ${lc.renderOverlays()}${this.renderDialog()}`;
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

  private headerMenu(e: Event, id: string | undefined): void {
    if (!this.allowValueFieldConfig || !id) return;
    e.preventDefault();
    this.openValueFieldDialog(id, e.currentTarget as Element);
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
    const cols = this.colItems();
    const rows = this.rowItems();
    const depth = Math.max(1, ...cols.map((c) => c.labels.length));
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
          (!!node && node.children.length > 0 && c.kind !== 'subtotal') ||
          (!!node &&
            c.kind === 'subtotal' &&
            d === c.trail.length - 1 &&
            false);
        cells.push(
          html`<th
            role="columnheader"
            part="column-header"
            scope="col"
            colspan=${span}
            rowspan=${ends ? depth - d : 1}
            aria-expanded=${expandable && node ? String(this.isExpanded('columns', node.path)) : nothing}
            data-value-id=${result.values[c.vi]?.id ?? nothing}
            tabindex=${this.allowValueFieldConfig ? '0' : nothing}
            @contextmenu=${(e: Event) => this.headerMenu(e, result.values[c.vi]?.id)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))
                this.headerMenu(e, result.values[c.vi]?.id);
            }}
          >
            ${
              expandable && node
                ? html`<button
                    class="toggle"
                    part="toggle"
                    type="button"
                    data-toggle="columns"
                    aria-label=${`${this.isExpanded('columns', node.path) ? 'Collapse' : 'Expand'} ${c.labels[d]}`}
                    @click=${() => this.toggleMember('columns', node)}
                  >
                    ${this.isExpanded('columns', node.path) ? '−' : '+'}
                  </button>`
                : nothing
            }${c.labels[d]}
          </th>`,
        );
        i = j;
      }
      headRows.push(
        html`<tr role="row">
          ${
            d === 0
              ? html`<th role="columnheader" rowspan=${depth} class="corner">
                    ${this.rows.join(' / ')}
                  </th>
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
    return html`<div class="scroller">
      <table
        role="grid"
        aria-label=${this.label}
        aria-busy=${String(this.loading)}
        aria-rowcount=${rows.length + depth}
        aria-colcount=${cols.length + 1}
      >
        <thead role="rowgroup">
          ${headRows}
        </thead>
        <tbody role="rowgroup">
          ${rows.map((r) => {
            const node = r.node;
            const expandable = node.children.length > 0 && r.kind !== 'grand';
            return html`<tr
              role="row"
              data-key=${pivotPathKey(node.path) || 'grand'}
            >
              <th
                role="rowheader"
                part="row-header"
                scope="row"
                data-depth=${Math.min(10, Math.max(0, node.depth - 1))}
                data-kind=${r.kind}
                aria-expanded=${expandable ? String(this.isExpanded('rows', node.path)) : nothing}
              >
                <span class="label"
                  >${
                    expandable
                      ? html`<button
                          class="toggle"
                          part="toggle"
                          type="button"
                          data-toggle="rows"
                          aria-label=${`${this.isExpanded('rows', node.path) ? 'Collapse' : 'Expand'} ${node.label}`}
                          @click=${() => this.toggleMember('rows', node)}
                        >
                          ${this.isExpanded('rows', node.path) ? '−' : '+'}
                        </button>`
                      : nothing
                  }${
                    node.calculated
                      ? html`<span class="calc-mark" aria-hidden="true">ƒ</span
                          ><span class="live">calculated item</span>`
                      : nothing
                  }${
                    r.kind === 'grand'
                      ? this.rows.length
                        ? 'Grand Total'
                        : 'Total'
                      : node.label
                  }</span
                >
              </th>
              ${
                this.valuesPlacement === 'rows' && result.values.length
                  ? html`<th role="rowheader" scope="row" class="value-header">
                      ${result.values[r.vi]?.caption}
                    </th>`
                  : nothing
              }${cols.map((c) => {
                const vi = this.valuesPlacement === 'rows' ? r.vi : c.vi;
                const key = pivotCellKey(node.path, c.node.path);
                const v = result.cells[key]?.[vi];
                const err = result.errors?.[key]?.[vi];
                const state = err
                  ? err.kind
                  : !(key in result.cells)
                    ? 'no-data'
                    : v === undefined || v === null
                      ? 'empty'
                      : 'value';
                return html`<td
                  role="gridcell"
                  part="cell"
                  data-kind=${r.kind === 'grand' || c.kind === 'grand' ? 'grand' : 'cell'}
                  data-state=${state}
                  ?data-empty=${v === undefined || v === null}
                  aria-invalid=${err?.kind === 'error' ? 'true' : nothing}
                  aria-description=${err ? (err.kind === 'error' ? 'Error in value' : 'Not supported') : state === 'no-data' ? `no data, ${this.describeCell(result, r, c, vi)}` : this.describeCell(result, r, c, vi)}
                >
                  ${err ? (err.kind === 'error' ? this.errorCellText : 'n/a') : this.fmt(v, vi)}
                </td>`;
              })}
            </tr>`;
          })}
        </tbody>
      </table>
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
