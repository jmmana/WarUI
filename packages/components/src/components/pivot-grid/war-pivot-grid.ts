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
  pivotPathKey,
  pivotResultCell,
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
    label: {},
    emptyText: { attribute: 'empty-text' },
    loading: { type: Boolean, reflect: true },
    result: { state: true },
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
  declare label: string;
  declare emptyText: string;
  declare loading: boolean;
  declare result: WarPivotGridResult | undefined;

  private engine: PivotEngine | undefined;
  private lastData: unknown;
  private lastSource: unknown;
  private engineKey = '';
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
    const configChanged = ENGINE_KEYS.some((k) => changed.has(k));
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
      changed.has('filters')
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
    return c;
  }

  private currentLayout(): WarPivotGridLayout {
    const filters: Record<string, WarPivotGridMemberFilter> = {
      ...this.filters,
    };
    for (const [field, f] of this.fieldFilters)
      filters[field] =
        f.type === 'include' ? { include: f.values } : { exclude: f.values };
    return {
      rows: this.rows,
      columns: this.columns,
      values: this.values,
      ...(Object.keys(filters).length ? { filters } : {}),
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
    this.values = layout.values.map((v) => ({
      field: v.field,
      ...(v.summaryType ? { aggregate: v.summaryType } : {}),
      ...(v.caption ? { caption: v.caption } : {}),
    }));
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
    engine.setData(records);
    if (keep?.o.filters) this.pruneFilters(keep.filters);
    const rejected = engine.setLayout(this.currentLayout()).rejected;
    for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
    this.emit('data-loaded', { count: records.length });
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

  getCellValue(
    rowPath: readonly string[] = [],
    colPath: readonly string[] = [],
    valueIndex = 0,
  ): unknown {
    return this.result
      ? pivotResultCell(this.result, rowPath, colPath, valueIndex)
      : undefined;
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

  registerAggregator(name: string, definition: WarPivotGridAggregator): void {
    this.engine ??= new PivotEngine(this.config());
    this.engine.registerAggregator(name, definition);
  }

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
    const defs = result.values.length ? result.values : [{ caption: '' }];
    const showCaption = defs.length > 1 || !this.columns.length;
    return out.flatMap((c) =>
      defs.map((d, vi) => ({
        ...c,
        labels: showCaption ? [...c.labels, d.caption] : c.labels,
        vi,
      })),
    );
  }

  private rowItems(): RowItem[] {
    const result = this.result;
    if (!result) return [];
    const out: RowItem[] = [];
    const walk = (n: PivotAxisNode) => {
      for (const c of n.children) {
        const open = c.children.length > 0 && this.isExpanded('rows', c.path);
        out.push({ node: c, kind: open ? 'subtotal' : 'leaf' });
        if (open) walk(c);
      }
    };
    walk(result.rowTree);
    out.push({ node: result.rowTree, kind: 'grand' });
    return out;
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

  private fmt(v: unknown): string {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number')
      return new Intl.NumberFormat(undefined, {
        maximumFractionDigits: 2,
      }).format(v);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return pivotText(v);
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
      ${lc.renderOverlays()}`;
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
                </th>`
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
                    r.kind === 'grand'
                      ? this.rows.length
                        ? 'Grand Total'
                        : 'Total'
                      : node.label
                  }</span
                >
              </th>
              ${cols.map((c) => {
                const v = pivotResultCell(result, node.path, c.node.path, c.vi);
                return html`<td
                  role="gridcell"
                  part="cell"
                  data-kind=${r.kind === 'grand' || c.kind === 'grand' ? 'grand' : 'cell'}
                  ?data-empty=${v === undefined || v === null}
                >
                  ${this.fmt(v)}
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
