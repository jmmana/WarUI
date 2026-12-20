import { handleReorderMember, handleAllowMemberReorder } from './pivot-grid-members.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { measure } from './pivot-grid-column-resize.js';
import { handleSortBy } from './pivot-grid-sorting.js';
import type { PivotEngineConfig, WarPivotGridLayout, WarPivotGridMemberFilter } from './pivot-engine.js';
import { handleConfig, handleCurrentLayout, handleDefs, getFieldDefs, getFieldDefMap, handlePushLayout, handleLayoutFromProps, syncModel, handleShowFieldList, handleHideFieldList, getLayout, setLayout, handleMoveField, handleRemoveField, handleAddField, applyPreset, formatDescribeLayout, handleResetCaption, setFieldCaption, handleClearPersistedLayout } from './pivot-grid-layout.js';
import { compileCalculatedFields, type WarPivotGridExpressionFunction, type WarPivotGridExpressionFunctionSignature, type WarPivotGridExpressionDiagnostic } from './pivot-calc.js';
import type { WarPivotGridAggregator } from './pivot-aggregators.js';
import { handleCompiledCalc, getCalculatedFieldDiagnostics } from './pivot-grid-custom-calculations.js';
import type { FieldDef } from './pivot-grid-state-read.js';
import type { WarPivotGridLayoutState, WarPivotGridLayoutSource, WarPivotGridLayoutResult, WarPivotGridArea } from './pivot-layout.js';
import { handleFieldMembers, handleFetchPopupMembers, applyMemberFilter, applyLabelFilter, handleRefilter, openFieldFilter, handleClearFieldFilter } from './pivot-grid-filter-popup.js';
import { handleWarn } from './pivot-grid-lifecycle.js';
import { handleBeginLayoutUpdate, handleEndLayoutUpdate, applyPendingLayout, handleDiscardPendingLayout, hasPendingLayout, handleUndoLayout, handleRedoLayout, canUndoLayout, canRedoLayout } from './pivot-grid-layout-history.js';
import { openValueFieldSettings } from './pivot-grid-value-fields.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import type { Snapshot } from './pivot-grid-diagnostics.js';
import { syncBind, handlePublish, handleReport, closeDetachSource, syncAttachSource } from './pivot-grid-source-binding.js';
import { handlePruneFilters } from './pivot-grid-filter-model.js';
import { handleRecompute, handleWorkerCompute } from './pivot-grid-computation.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { TemplateResult } from 'lit';
import type { RowItem } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import { PivotGridLocaleBase } from './pivot-grid-base-locale.js';

/** Holds the field layout, layout history and filter popup behavior of the pivot grid. */
export abstract class PivotGridLayoutBase extends PivotGridLocaleBase {
  /** Puts a member at a position among its siblings (custom member order). */
  reorderMember(axis: 'rows' | 'columns', path: readonly string[], index: number,): boolean { return handleReorderMember(getPivotGridHost(this), axis, path, index); }


  protected allowMemberReorder(): boolean { return handleAllowMemberReorder(getPivotGridHost(this)); }


  /** Sorts the columns by a measure, or clears the sort with `none`. */
  sortBy(axis: 'rows' | 'columns', measure: string, direction: 'asc' | 'desc' | 'none',): void { handleSortBy(getPivotGridHost(this), axis, measure, direction); }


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


  protected config(): PivotEngineConfig { return handleConfig(getPivotGridHost(this)); }


  protected calcCache:
    | { key: string; out: ReturnType<typeof compileCalculatedFields> }
    | undefined;


  protected customAggregates = new Map<
    string,
    { def: WarPivotGridAggregator; override: boolean }
  >();


  protected expressionFns = new Map<
    string,
    {
      fn: WarPivotGridExpressionFunction;
      sig: WarPivotGridExpressionFunctionSignature;
    }
  >();


  protected compiledCalc() { return handleCompiledCalc(getPivotGridHost(this)); }


  /** Diagnostics of the calculated fields, by field name. */
  getCalculatedFieldDiagnostics(): Record< string, WarPivotGridExpressionDiagnostic[] > { return getCalculatedFieldDiagnostics(getPivotGridHost(this)); }


  protected currentLayout(): WarPivotGridLayout { return handleCurrentLayout(getPivotGridHost(this)); }


  /** Schema fields with their rules, for the layout surfaces. */
  protected defsCache:
    | {
        fields: unknown;
        engine: unknown;
        version: number;
        list: FieldDef[];
        map: Map<string, FieldDef>;
      }
    | undefined;


  protected defs(): NonNullable<WarPivotGrid['defsCache']> { return handleDefs(getPivotGridHost(this)); }


  /** @internal */
  get fieldDefs(): FieldDef[] { return getFieldDefs(getPivotGridHost(this)); }


  /** @internal */
  get fieldDefMap(): Map<string, FieldDef> { return getFieldDefMap(getPivotGridHost(this)); }


  /** @internal */
  pushLayout(layout: WarPivotGridLayoutState): void { handlePushLayout(getPivotGridHost(this), layout); }


  protected layoutFromProps(): WarPivotGridLayoutState { return handleLayoutFromProps(getPivotGridHost(this)); }


  protected syncModel(): void { syncModel(getPivotGridHost(this)); }


  /** @internal */
  fieldMembers(field: string) { return handleFieldMembers(getPivotGridHost(this), field); }


  protected readonly remoteMembers = new Map<
    string,
    { key: string; label: string; value: unknown }[]
  >();


  /** @internal */
  fetchPopupMembers(field: string, search: string): void { handleFetchPopupMembers(getPivotGridHost(this), field, search); }


  /** @internal */
  applyMemberFilter(field: string, filter: { type: 'include' | 'exclude'; values: unknown[] } | undefined,): boolean { return applyMemberFilter(getPivotGridHost(this), field, filter); }


  /** @internal */
  applyLabelFilter(field: string, filter: unknown): boolean { return applyLabelFilter(getPivotGridHost(this), field, filter); }


  /** @internal */
  refilter(): void { handleRefilter(getPivotGridHost(this)); }


  /** @internal */
  warn(message: string): void { handleWarn(getPivotGridHost(this), message); }


  showFieldList(): void { handleShowFieldList(getPivotGridHost(this)); }


  hideFieldList(): void { handleHideFieldList(getPivotGridHost(this)); }


  getLayout(): WarPivotGridLayoutState { return getLayout(getPivotGridHost(this)); }


  setLayout(layout: Partial<WarPivotGridLayoutState>, options: { source?: WarPivotGridLayoutSource; strict?: boolean } = {},): WarPivotGridLayoutResult { return setLayout(getPivotGridHost(this), layout, options); }


  moveField(id: string, area: WarPivotGridArea, index?: number): boolean { return handleMoveField(getPivotGridHost(this), id, area, index); }


  removeField(id: string): WarPivotGridLayoutResult { return handleRemoveField(getPivotGridHost(this), id); }


  addField(config: { field: string; summaryType?: string; caption?: string }, area: WarPivotGridArea, index?: number,): WarPivotGridLayoutResult { return handleAddField(getPivotGridHost(this), config, area, index); }


  beginLayoutUpdate(): void { handleBeginLayoutUpdate(getPivotGridHost(this)); }


  endLayoutUpdate(): WarPivotGridLayoutResult { return handleEndLayoutUpdate(getPivotGridHost(this)); }


  applyPendingLayout(): WarPivotGridLayoutResult { return applyPendingLayout(getPivotGridHost(this)); }


  discardPendingLayout(): void { handleDiscardPendingLayout(getPivotGridHost(this)); }


  hasPendingLayout(): boolean { return hasPendingLayout(getPivotGridHost(this)); }


  undoLayout(): WarPivotGridLayoutResult { return handleUndoLayout(getPivotGridHost(this)); }


  redoLayout(): WarPivotGridLayoutResult { return handleRedoLayout(getPivotGridHost(this)); }


  canUndoLayout(): boolean { return canUndoLayout(getPivotGridHost(this)); }


  canRedoLayout(): boolean { return canRedoLayout(getPivotGridHost(this)); }


  applyPreset(name: string, options: { strict?: boolean } = {},): WarPivotGridLayoutResult { return applyPreset(getPivotGridHost(this), name, options); }


  /** The text announced to screen readers after a layout change. */
  describeLayout(): string { return formatDescribeLayout(getPivotGridHost(this)); }


  resetCaption(field: string): void { handleResetCaption(getPivotGridHost(this), field); }


  setFieldCaption(field: string, caption: string): boolean { return setFieldCaption(getPivotGridHost(this), field, caption); }


  openValueFieldSettings(id: string): void { openValueFieldSettings(getPivotGridHost(this), id); }


  openFieldFilter(field: string): void { openFieldFilter(getPivotGridHost(this), field); }


  clearFieldFilter(field: string): void { handleClearFieldFilter(getPivotGridHost(this), field); }


  clearPersistedLayout(): Promise<void> { return handleClearPersistedLayout(getPivotGridHost(this)); }


  /** Builds the engine for `records` and computes. */
  protected bind(records: readonly WarPivotGridRecord[], keep?: Snapshot): void { syncBind(getPivotGridHost(this), records, keep); }


  /** Keeps the filters on fields that still exist. */
  protected pruneFilters(old: Record<string, WarPivotGridMemberFilter>): void { handlePruneFilters(getPivotGridHost(this), old); }


  protected publish(): void { handlePublish(getPivotGridHost(this)); }


  protected async recompute(): Promise<void> { return handleRecompute(getPivotGridHost(this)); }


  protected report(): void { handleReport(getPivotGridHost(this)); }


  protected async workerCompute(): Promise<void> { return handleWorkerCompute(getPivotGridHost(this)); }


  protected detachSource(): void { closeDetachSource(getPivotGridHost(this)); }


  protected attachSource(): void { syncAttachSource(getPivotGridHost(this)); }
}
