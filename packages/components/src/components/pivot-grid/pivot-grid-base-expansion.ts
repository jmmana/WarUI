import { handleProviderConnect, handleCubeSelect, handleProviderLoad, handleReload, handleCancelLoad, handlePauseStream, handleResumeStream, handleFlushStream, setData, syncReconcile, applyChanges } from './pivot-grid-source-binding.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { handleExpandedKeys, handleAxisOf, isExpanded, isMemberExpanded, toggleMember, setMember, handleMemberArgs, setExpanded, handleTree, handleExpandLevel, handleCollapseLevel, setLevel, handleExpandAll, handleCollapseAll, setAll, getRowHeaderTree, getColumnHeaderTree } from './pivot-grid-expansion.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import type { WarPivotGridPreserveState, WarPivotGridExpressionValidation, WarPivotGridPivotConfig, WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import type { Snapshot } from './pivot-grid-diagnostics.js';
import { handleSnapshotState } from './pivot-grid-state-apply.js';
import { type WarPivotGridChanges, type WarPivotGridChangeResult, PivotEngine, type WarPivotGridResult, type WarPivotGridCellRecordsOptions, type WarPivotGridPerformanceReport, type WarPivotGridCalculatedItem, type WarPivotGridValue, type PivotAxisNode } from './pivot-engine.js';
import { getEngine, getResult, getDataSource, getCellValue, getCellRecords, getInferredSchema, getDataQualityReport } from './pivot-grid-result-access.js';
import { getHierarchyMembers, focusPins } from './pivot-grid-members.js';
import { getPerformanceReport } from './pivot-grid-performance.js';
import type { WarPivotGridAggregator } from './pivot-aggregators.js';
import { syncRegisterAggregator, syncRegisterAggregate, syncUnregisterAggregate, syncRegisterExpressionFunction, handleValidateExpression, handleAddCalculatedField, handleRemoveCalculatedField, handleAddCalculatedItem, handleRemoveCalculatedItem } from './pivot-grid-custom-calculations.js';
import type { WarPivotGridExpressionFunction, WarPivotGridExpressionFunctionSignature, WarPivotGridCalculatedField } from './pivot-calc.js';
import { handleValueIds, getValueField, setValueField, setValuesPlacement, handleClampPosition, getPivotConfig, setPivotConfig, openValueFieldDialog, closeValueFieldDialog } from './pivot-grid-value-fields.js';
import type { WarPivotGridValuesPlacement, WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import type { WarPivotGridHeaderTreeNode, PivotRowLine } from './pivot-view.js';
import { isEmptyValue, handleEmptyAt } from './pivot-grid-cell-lookup.js';
import { type Col, handleColKey, handleColItems, type RowItem } from './pivot-grid-row-columns.js';
import { handleViewOptions } from './pivot-grid-layout.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { TemplateResult } from 'lit';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridLayoutBase } from './pivot-grid-base-layout.js';

/** Holds the source connection, expansion and calculated item behavior of the pivot grid. */
export abstract class PivotGridExpansionBase extends PivotGridLayoutBase {
  protected async providerConnect(): Promise<void> { return handleProviderConnect(getPivotGridHost(this)); }


  protected async cubeSelect(cube: string | undefined): Promise<void> { return handleCubeSelect(getPivotGridHost(this), cube); }


  protected async providerLoad(): Promise<void> { return handleProviderLoad(getPivotGridHost(this)); }


  protected expandedKeys(axis: 'rows' | 'columns'): Set<string> { return handleExpandedKeys(getPivotGridHost(this), axis); }


  /** Reloads from the async source with the last parameters. */
  reload(): Promise<void> { return handleReload(getPivotGridHost(this)); }


  /** Cancels a running async load. */
  cancelLoad(): void { handleCancelLoad(getPivotGridHost(this)); }


  pauseStream(): void { handlePauseStream(getPivotGridHost(this)); }


  resumeStream(): void { handleResumeStream(getPivotGridHost(this)); }


  /** Forces buffered stream messages out now. */
  flushStream(): void { handleFlushStream(getPivotGridHost(this)); }


  /** Replaces the data, optionally keeping expansion, filters and sort. */
  setData(records: readonly WarPivotGridRecord[], options: WarPivotGridPreserveState | undefined = this.preserveState,): void { setData(getPivotGridHost(this), records, options); }


  protected snapshotState(o: WarPivotGridPreserveState): Snapshot { return handleSnapshotState(getPivotGridHost(this), o); }


  protected reconcile(s: Snapshot): void { syncReconcile(getPivotGridHost(this), s); }


  protected pendingScroll:
    { top: number; anchor: string | undefined } | undefined;


  applyChanges(changes: WarPivotGridChanges): WarPivotGridChangeResult { return applyChanges(getPivotGridHost(this), changes); }


  getEngine(): PivotEngine | undefined { return getEngine(getPivotGridHost(this)); }


  getResult(): WarPivotGridResult | undefined { return getResult(getPivotGridHost(this)); }


  getDataSource(): readonly WarPivotGridRecord[] { return getDataSource(getPivotGridHost(this)); }


  /** A cell value; `valueField` is an index or an id. `raw` skips show values as. */
  getCellValue(rowPath: readonly string[] = [], colPath: readonly string[] = [], valueField: number | string = 0, options: { raw?: boolean } = {},): unknown { return getCellValue(getPivotGridHost(this), rowPath, colPath, valueField, options); }


  getCellRecords(rowPath: readonly string[] = [], colPath: readonly string[] = [], options: WarPivotGridCellRecordsOptions = {},): WarPivotGridRecord[] { return getCellRecords(getPivotGridHost(this), rowPath, colPath, options); }


  getInferredSchema() { return getInferredSchema(getPivotGridHost(this)); }


  getDataQualityReport() { return getDataQualityReport(getPivotGridHost(this)); }


  getHierarchyMembers(name: string, path: readonly string[] = []) { return getHierarchyMembers(getPivotGridHost(this), name, path); }


  getPerformanceReport(): WarPivotGridPerformanceReport | undefined { return getPerformanceReport(getPivotGridHost(this)); }


  registerAggregator(name: string, definition: WarPivotGridAggregator, options: { override?: boolean } = {},): void { syncRegisterAggregator(getPivotGridHost(this), name, definition, options); }


  /** Registers a custom aggregate (init, add, merge, result). */
  registerAggregate(name: string, definition: WarPivotGridAggregator, options: { override?: boolean } = {},): void { syncRegisterAggregate(getPivotGridHost(this), name, definition, options); }


  /** Removes a custom aggregate; fields that use it revert to the default. */
  unregisterAggregate(name: string): boolean { return syncUnregisterAggregate(getPivotGridHost(this), name); }


  registerExpressionFunction(name: string, fn: WarPivotGridExpressionFunction, signature: WarPivotGridExpressionFunctionSignature,): void { syncRegisterExpressionFunction(getPivotGridHost(this), name, fn, signature); }


  /** Checks an expression without side effects. */
  validateExpression(expression: string, options: { scope?: 'row' | 'measure' } = {},): WarPivotGridExpressionValidation { return handleValidateExpression(getPivotGridHost(this), expression, options); }


  /** Adds a calculated field; an invalid one is rejected with diagnostics. */
  addCalculatedField(field: WarPivotGridCalculatedField,): WarPivotGridExpressionValidation { return handleAddCalculatedField(getPivotGridHost(this), field); }


  removeCalculatedField(name: string): boolean { return handleRemoveCalculatedField(getPivotGridHost(this), name); }


  addCalculatedItem(item: WarPivotGridCalculatedItem): boolean { return handleAddCalculatedItem(getPivotGridHost(this), item); }


  removeCalculatedItem(field: string, name: string): boolean { return handleRemoveCalculatedItem(getPivotGridHost(this), field, name); }


  protected valueIds(): string[] { return handleValueIds(getPivotGridHost(this)); }


  getValueField(id: string): WarPivotGridValue | undefined { return getValueField(getPivotGridHost(this), id); }


  /** Changes one value field; `war-value-field-changing` can cancel it. */
  setValueField(id: string, patch: Partial<WarPivotGridValue>): boolean { return setValueField(getPivotGridHost(this), id, patch); }


  /** Moves the value fields to rows or columns without re-aggregating. */
  setValuesPlacement(placement: WarPivotGridValuesPlacement, position?: number,): void { setValuesPlacement(getPivotGridHost(this), placement, position); }


  protected clampPosition(): number | undefined { return handleClampPosition(getPivotGridHost(this)); }


  getPivotConfig(): WarPivotGridPivotConfig { return getPivotConfig(getPivotGridHost(this)); }


  setPivotConfig(config: WarPivotGridPivotConfig): void { setPivotConfig(getPivotGridHost(this), config); }


  /** Opens the value field dialog; focus returns to the opener on close. */
  openValueFieldDialog(id: string, opener?: Element | null): void { openValueFieldDialog(getPivotGridHost(this), id, opener); }


  closeValueFieldDialog(): void { closeValueFieldDialog(getPivotGridHost(this)); }


  protected dialogFocus = false;


  protected axisOf(path: readonly string[]): 'rows' | 'columns' { return handleAxisOf(getPivotGridHost(this), path); }


  isExpanded(axis: 'rows' | 'columns', path: readonly string[]): boolean { return isExpanded(getPivotGridHost(this), axis, path); }


  /** Whether a member is expanded. */
  isMemberExpanded(axis: WarPivotGridMemberAxis, path: readonly string[],): boolean { return isMemberExpanded(getPivotGridHost(this), axis, path); }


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
  toggleMember(axis: WarPivotGridMemberAxis, path: readonly string[]): void { toggleMember(getPivotGridHost(this), axis, path); }


  /** Programmatic change that raises the same events as a click. */
  protected setMember(axis: WarPivotGridMemberAxis, path: readonly string[], open: boolean,): void { setMember(getPivotGridHost(this), axis, path, open); }


  protected memberArgs(a: unknown, b: unknown,): { axis: WarPivotGridMemberAxis; path: readonly string[] } { return handleMemberArgs(getPivotGridHost(this), a, b); }


  protected setExpanded(axis: 'rows' | 'columns', path: readonly string[], value: boolean,): void { setExpanded(getPivotGridHost(this), axis, path, value); }


  protected tree(axis: WarPivotGridMemberAxis): PivotAxisNode | undefined { return handleTree(getPivotGridHost(this), axis); }


  /** Expands every member at a level (0 is the outermost). */
  expandLevel(axis: WarPivotGridMemberAxis, levelIndex: number): void { handleExpandLevel(getPivotGridHost(this), axis, levelIndex); }


  /** Collapses every member at a level. */
  collapseLevel(axis: WarPivotGridMemberAxis, levelIndex: number): void { handleCollapseLevel(getPivotGridHost(this), axis, levelIndex); }


  protected setLevel(axis: WarPivotGridMemberAxis, level: number, expanded: boolean,): void { setLevel(getPivotGridHost(this), axis, level, expanded); }


  expandAll(axis?: WarPivotGridMemberAxis): void { handleExpandAll(getPivotGridHost(this), axis); }


  collapseAll(axis?: WarPivotGridMemberAxis): void { handleCollapseAll(getPivotGridHost(this), axis); }


  protected setAll(axis: WarPivotGridMemberAxis | undefined, open: boolean,): void { setAll(getPivotGridHost(this), axis, open); }


  /** Header tree of the rows, with every member and its expand state. */
  getRowHeaderTree(): WarPivotGridHeaderTreeNode[] { return getRowHeaderTree(getPivotGridHost(this)); }


  /** Header tree of the columns that are currently visible. */
  getColumnHeaderTree(): WarPivotGridHeaderTreeNode[] { return getColumnHeaderTree(getPivotGridHost(this)); }


  protected isEmptyValue(v: unknown): boolean { return isEmptyValue(getPivotGridHost(this), v); }


  protected emptyAt(rowPath: string[], colPath: string[]): boolean { return handleEmptyAt(getPivotGridHost(this), rowPath, colPath); }


  protected colKey(c: Col): string { return handleColKey(getPivotGridHost(this), c); }


  protected colItems(): Col[] { return handleColItems(getPivotGridHost(this)); }


  protected viewOptions() { return handleViewOptions(getPivotGridHost(this)); }


  /** Narrows the lines to the focused member and moves pinned members first. */
  protected focusPins(lines: PivotRowLine[]): PivotRowLine[] { return focusPins(getPivotGridHost(this), lines); }
}
