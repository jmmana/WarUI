import { type RowItem, handleRowItems, handleRowCells } from './pivot-grid-row-columns.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { syncRefreshExpansion, handleUserToggle } from './pivot-grid-expansion.js';
import type { PivotHeaderCell } from './pivot-view.js';
import { type TemplateResult, nothing, type PropertyValues } from 'lit';
import type { PivotAxisNode, WarPivotGridResult } from './pivot-engine.js';
import { PivotFilterModel, type WarPivotGridClearOptions, type WarPivotGridFilterState, type WarPivotGridSortState, type WarPivotGridFilterExplanation } from './pivot-filter-model.js';
import { createFilterModel, handleFiltersChanged, handlePersistFilters, handleRestoreFilterState, applyFilter, handleClearFilter, handleClearAllFilters, handleUndoLastFilterAction, getFieldFilters, getFilterState, setFilterState, formatDescribeFilter, handleExplainFilters, setReportFilter, getReportFilter, getAvailableFilterTypes } from './pivot-grid-filter-model.js';
import { handleServerMode, handlePost, handleScheduleQuery, handleRetryRequest, handleRunQuery } from './pivot-grid-server-requests.js';
import type { WarPivotGridFilter, WarPivotGridSortConfig } from './pivot-filter-sort.js';
import { getSortState, setSortState, getFieldSort, setFieldSort, handleFirstIndexer } from './pivot-grid-sorting.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import { handleWidthOf, handleClampWidth, setColumnWidth, getColumnWidth, handleAutoSizeAllColumns, handleAutoSizeColumn, handleAutoSizeFor, measure, handleBeginResize, handleMoveResize, handleEndResize, applyResize, handleChangeWidth } from './pivot-grid-column-resize.js';
import { handleResizeKey } from './pivot-grid-keyboard.js';
import { getLayoutState } from './pivot-grid-state-read.js';
import type { WarPivotGridLayoutStateSnapshot, WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { setLayoutState } from './pivot-grid-state-apply.js';
import { toggleViewMode } from './pivot-grid-layout.js';
import { handleWatchState, syncHostVars, handleFrozenCount, handleUpdated } from './pivot-grid-lifecycle.js';
import { FormatterCache } from './pivot-format.js';
import { getResolvedLocale } from './pivot-grid-locale.js';
import { handleSystemPref, getEffectiveTheme, handlePaintTheme, handlePaintHooks } from './pivot-grid-theme.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridExpansionBase } from './pivot-grid-base-expansion.js';

/** Holds the filter model, column resize and server request behavior of the pivot grid. */
export abstract class PivotGridFilteringBase extends PivotGridExpansionBase {
  protected rowItems(): RowItem[] { return handleRowItems(getPivotGridHost(this)); }


  /** After the data was replaced: keep expand state of paths that still exist, or reset. */
  protected refreshExpansion(): void { syncRefreshExpansion(getPivotGridHost(this)); }


  protected rowCells(r: RowItem, cell: (r: RowItem, c: PivotHeaderCell, ci: number) => TemplateResult,): (TemplateResult | typeof nothing)[] { return handleRowCells(getPivotGridHost(this), r, cell); }


  protected userToggle(axis: 'rows' | 'columns', node: PivotAxisNode): void { handleUserToggle(getPivotGridHost(this), axis, node); }


  protected makeFilterModel(): PivotFilterModel { return createFilterModel(getPivotGridHost(this)); }


  protected serverMode(): boolean { return handleServerMode(getPivotGridHost(this)); }


  protected filtersChanged(): void { handleFiltersChanged(getPivotGridHost(this)); }


  protected persistFilters(): void { handlePersistFilters(getPivotGridHost(this)); }


  /** Restores a state saved to `stateStorage`; resolves to whether one was found. */
  async restoreFilterState(): Promise<boolean> { return handleRestoreFilterState(getPivotGridHost(this)); }


  protected knownField = (f: string): boolean =>
    this.rows.includes(f) ||
    this.columns.includes(f) ||
    !!this.fieldDefMap.has(f) ||
    (this.reportFilters ?? []).some((r) => r.field === f);


  /** Applies a filter to a field. Returns false when it was refused or cancelled. */
  applyFilter(field: string, filter: WarPivotGridFilter | readonly WarPivotGridFilter[],): boolean { return applyFilter(getPivotGridHost(this), field, filter); }


  clearFilter(field: string, options?: { force?: boolean }): boolean { return handleClearFilter(getPivotGridHost(this), field, options); }


  clearAllFilters(options?: WarPivotGridClearOptions): string[] { return handleClearAllFilters(getPivotGridHost(this), options); }


  undoLastFilterAction(): boolean { return handleUndoLastFilterAction(getPivotGridHost(this)); }


  getFieldFilters(field: string): readonly WarPivotGridFilter[] { return getFieldFilters(getPivotGridHost(this), field); }


  getFilterState(): WarPivotGridFilterState { return getFilterState(getPivotGridHost(this)); }


  /** Validates, then applies; nothing is applied when the state is invalid. */
  setFilterState(state: unknown): { ok: boolean; errors: string[] } { return setFilterState(getPivotGridHost(this), state); }


  getSortState(): WarPivotGridSortState { return getSortState(getPivotGridHost(this)); }


  setSortState(state: unknown): void { setSortState(getPivotGridHost(this), state); }


  getFieldSort(field: string): WarPivotGridSortConfig | undefined { return getFieldSort(getPivotGridHost(this), field); }


  setFieldSort(field: string, config: WarPivotGridSortConfig | undefined,): boolean { return setFieldSort(getPivotGridHost(this), field, config); }


  describeFilter(field: string): string { return formatDescribeFilter(getPivotGridHost(this), field); }


  explainFilters(): WarPivotGridFilterExplanation { return handleExplainFilters(getPivotGridHost(this)); }


  /** The report filter selection of one field. */
  setReportFilter(field: string, values: readonly unknown[]): boolean { return setReportFilter(getPivotGridHost(this), field, values); }


  getReportFilter(field: string): readonly unknown[] { return getReportFilter(getPivotGridHost(this), field); }


  /** The filter types the UI offers, honouring the server capabilities. */
  getAvailableFilterTypes(): string[] { return getAvailableFilterTypes(getPivotGridHost(this)); }


  protected firstIndexer(): ( field: string, key: string, label?: string, ) => number { return handleFirstIndexer(getPivotGridHost(this)); }


  /** Sorts the trees and swaps in unfiltered totals when asked to. */
  protected post(result: WarPivotGridResult): WarPivotGridResult { return handlePost(getPivotGridHost(this), result); }


  protected serverRecords: readonly WarPivotGridRecord[] | undefined;


  protected queryTimer: ReturnType<typeof setTimeout> | undefined;


  protected queryAbort: AbortController | undefined;


  protected scheduleQuery(): void { handleScheduleQuery(getPivotGridHost(this)); }


  /** Repeats the last failed request. */
  retryRequest(): void { handleRetryRequest(getPivotGridHost(this)); }


  protected async runQuery(): Promise<void> { return handleRunQuery(getPivotGridHost(this)); }


  protected readonly autoWidths = new Map<string, number>();


  protected readonly manualWidths = new Map<string, number>();


  protected resizing:
    | {
        keys: string[];
        startX: number;
        base: Map<string, number>;
        moved: boolean;
      }
    | undefined;


  protected stateSig: string | undefined;


  protected stateTimer: ReturnType<typeof setTimeout> | undefined;


  protected autoSeen = false;


  /** Rows sampled when auto-sizing; larger sets are measured on this many. */
  static readonly autoSizeSample = 200;


  protected widthOf(key: string): number | undefined { return handleWidthOf(getPivotGridHost(this), key); }


  protected clampWidth(w: number): number { return handleClampWidth(getPivotGridHost(this), w); }


  /** Sets the width of one column, in pixels. */
  setColumnWidth(columnKey: string, width: number): void { setColumnWidth(getPivotGridHost(this), columnKey, width); }


  /** The current width of a column, if one is set. */
  getColumnWidth(columnKey: string): number | undefined { return getColumnWidth(getPivotGridHost(this), columnKey); }


  autoSizeAllColumns(): void { handleAutoSizeAllColumns(getPivotGridHost(this)); }


  autoSizeColumn(columnKey: string): void { handleAutoSizeColumn(getPivotGridHost(this), columnKey); }


  protected autoSizeFor(trigger: 'load' | 'expand' | 'dataChange'): void { handleAutoSizeFor(getPivotGridHost(this), trigger); }


  /** Character-based measure of the header and a sample of the body. */
  protected measure(only?: string, keepManual = false): void { measure(getPivotGridHost(this), only, keepManual); }


  protected beginResize(e: PointerEvent, keys: string[]): void { handleBeginResize(getPivotGridHost(this), e, keys); }


  protected moveResize(e: PointerEvent): void { handleMoveResize(getPivotGridHost(this), e); }


  protected endResize(): void { handleEndResize(getPivotGridHost(this)); }


  protected applyResize(keys: string[], base: Map<string, number>, dx: number,): void { applyResize(getPivotGridHost(this), keys, base, dx); }


  protected changeWidth(key: string, width: number, oldWidth: number): void { handleChangeWidth(getPivotGridHost(this), key, width, oldWidth); }


  protected resizeKey(e: KeyboardEvent, keys: string[]): void { handleResizeKey(getPivotGridHost(this), e, keys); }


  /** The layout and expansion state, ready to persist. */
  getLayoutState(): WarPivotGridLayoutStateSnapshot { return getLayoutState(getPivotGridHost(this)); }


  /** Restores a state from `getLayoutState()`; unknown versions are rejected. */
  setLayoutState(state: unknown): void { setLayoutState(getPivotGridHost(this), state); }


  /** Switches between the pivot and the flat view. */
  toggleViewMode(): void { toggleViewMode(getPivotGridHost(this)); }


  protected watchState(): void { handleWatchState(getPivotGridHost(this)); }


  /** Mirrors geometry options onto host custom properties (no inline styles in the template). */
  protected syncHostVars(): void { syncHostVars(getPivotGridHost(this)); }


  protected frozenCount(): number { return handleFrozenCount(getPivotGridHost(this)); }


  protected override updated(changed: PropertyValues): void { handleUpdated(getPivotGridHost(this), changed); }


  protected readonly formatCache = new FormatterCache();


  /** The locale the grid formats with, after Intl negotiation. */
  get resolvedLocale(): string { return getResolvedLocale(getPivotGridHost(this)); }


  protected systemPref(q: string): boolean { return handleSystemPref(getPivotGridHost(this), q); }


  /** The concrete theme in effect (auto resolves the system preference). */
  getEffectiveTheme(): string { return getEffectiveTheme(getPivotGridHost(this)); }


  /** Applies theme tokens, host data attributes and styling hooks after render. */
  protected paintTheme(): void { handlePaintTheme(getPivotGridHost(this)); }


  protected paintHooks(): void { handlePaintHooks(getPivotGridHost(this)); }
}
