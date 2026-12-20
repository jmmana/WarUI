import { getPivotState } from './pivot-grid-state-read.js';
import type { WarPivotGridPivotState, WarPivotGridExportMenuItem, WarPivotGridPrintOptions, WarPivotGridChartBindSpec, WarPivotGridHeaderContext, WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { setPivotState } from './pivot-grid-state-apply.js';
import { getExportMenuEntries, openExportMenu, closeExportMenu, handlePickExport, renderExportMenu, handlePrint, handleConfirmPrint, handleEndPrint } from './pivot-grid-export-menu.js';
import { type TemplateResult, nothing, html } from 'lit';
import { getChartData, getSuggestedChartType, getChartType, getChartTypeStatus, setChartType, handleResetChartType, syncBindChart, closeUnbindChart, getChartBindingStats, handleHighlightChartPoints, handleChartPoint, handleChartDrillDown } from './pivot-grid-chart-binding.js';
import { type WarPivotGridChartDataOptions, type WarPivotGridChartData, ChartBinding, type WarPivotGridChartPoint } from './pivot-chart.js';
import { handleCopySelection } from './pivot-grid-selection-range.js';
import { renderDialog, renderFlat, renderPrecisionNotice } from './pivot-grid-render.js';
import type { WarPivotGridHeaderRenderer, WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { handleTpl, handleSafeCorner } from './pivot-grid-cell-rendering.js';
import { handleWarnOnce } from './pivot-grid-lifecycle.js';
import { openLevelMenu } from './pivot-grid-menus.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import { handleHeaderCaptions } from './pivot-grid-value-formatting.js';
import { handleColumnIndexOf, type Col, type RowItem } from './pivot-grid-row-columns.js';
import { handleSortAria } from './pivot-grid-accessibility.js';
import { handleHeaderSort } from './pivot-grid-sorting.js';
import { renderFilterChrome } from './pivot-grid-filter-popup.js';
import { headerColumns } from './pivot-view.js';
import type { TableView } from './pivot-grid-table-view.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridHistoryBase } from './pivot-grid-base-history.js';

/** Holds the chart binding, export menu and column header rendering of the pivot grid. */
export abstract class PivotGridExportBase extends PivotGridHistoryBase {
  /** Layout, formats, filters, fields and the chart type, ready to persist. */
  getPivotState(): WarPivotGridPivotState { return getPivotState(getPivotGridHost(this)); }


  setPivotState(state: unknown): boolean { return setPivotState(getPivotGridHost(this), state); }


  get exportMenuEntries(): WarPivotGridExportMenuItem[] { return getExportMenuEntries(getPivotGridHost(this)); }


  openExportMenu(): void { openExportMenu(getPivotGridHost(this)); }


  closeExportMenu(focus = true): void { closeExportMenu(getPivotGridHost(this), focus); }


  protected pickExport(f: WarPivotGridExportMenuItem): void { handlePickExport(getPivotGridHost(this), f); }


  protected renderExportMenu(): TemplateResult | typeof nothing { return renderExportMenu(getPivotGridHost(this)); }


  protected printing = false;


  protected previewing = false;


  /** Renders every row of the scope, prints, and restores the interactive state. */
  async print(options: WarPivotGridPrintOptions = {}): Promise<void> { return handlePrint(getPivotGridHost(this), options); }


  /** Prints after `print({ showPreview: true })`. */
  async confirmPrint(): Promise<void> { return handleConfirmPrint(getPivotGridHost(this)); }


  protected endPrint(saved: { rv: boolean; cv: boolean }, scrollTop: number, focused: Element | null,): void { handleEndPrint(getPivotGridHost(this), saved, scrollTop, focused); }


  /** Categories and series of the current view. */
  getChartData(options: WarPivotGridChartDataOptions = {},): WarPivotGridChartData { return getChartData(getPivotGridHost(this), options); }


  getSuggestedChartType(): string { return getSuggestedChartType(getPivotGridHost(this)); }


  get chartType(): string | undefined { return getChartType(getPivotGridHost(this)); }


  /** Types with their compatibility; a disabled type explains why. */
  getChartTypeStatus(): { type: string; allowed: boolean; reason?: string }[] { return getChartTypeStatus(getPivotGridHost(this)); }


  setChartType(type: string, manual = true): boolean { return setChartType(getPivotGridHost(this), type, manual); }


  /** Back to the automatic suggestion. */
  resetChartType(): void { handleResetChartType(getPivotGridHost(this)); }


  /** Links a chart (an adapter or an element) to the pivot; returns a handle to unbind. */
  bindChart(spec: WarPivotGridChartBindSpec): { dispose(): void; readonly binding: ChartBinding; } { return syncBindChart(getPivotGridHost(this), spec); }


  unbindChart(binding?: ChartBinding): void { closeUnbindChart(getPivotGridHost(this), binding); }


  getChartBindingStats(): { bindings: number; listeners: number } { return getChartBindingStats(getPivotGridHost(this)); }


  /** Points of the bound chart whose pivot cells are selected. */
  highlightChartPoints(points?: readonly WarPivotGridChartPoint[],): WarPivotGridChartPoint[] { return handleHighlightChartPoints(getPivotGridHost(this), points); }


  protected onChartPoint(point: WarPivotGridChartPoint, spec: WarPivotGridChartBindSpec,): void { handleChartPoint(getPivotGridHost(this), point, spec); }


  /** Expands the group at `path`, so the chart shows the next level. */
  chartDrillDown(path: readonly string[]): boolean { return handleChartDrillDown(getPivotGridHost(this), path); }


  /** Copies the selection (or the whole grid) as TSV, and as HTML when asked. */
  async copySelection(): Promise<string> { return handleCopySelection(getPivotGridHost(this)); }


  protected renderDialog(): TemplateResult | typeof nothing { return renderDialog(getPivotGridHost(this)); }


  protected tpl(template: WarPivotGridHeaderRenderer | undefined, ctx: WarPivotGridHeaderContext, fallback: unknown,): unknown { return handleTpl(getPivotGridHost(this), template, ctx, fallback); }


  protected safeCorner(captions: readonly string[], fallback: string): unknown { return handleSafeCorner(getPivotGridHost(this), captions, fallback); }


  protected readonly warned = new Set<string>();


  protected warnOnce(message: string): void { handleWarnOnce(getPivotGridHost(this), message); }


  protected openLevelMenu(e: Event, axis: WarPivotGridMemberAxis, level: number,): void { openLevelMenu(getPivotGridHost(this), e, axis, level); }


  protected renderFlat(result: WarPivotGridResult): TemplateResult { return renderFlat(getPivotGridHost(this), result); }


  protected headerCaptions(): string[] { return handleHeaderCaptions(getPivotGridHost(this)); }


  protected columnIndexOf(level: number): number { return handleColumnIndexOf(getPivotGridHost(this), level); }


  protected sortAria(c: Col, result: WarPivotGridResult,): 'ascending' | 'descending' | undefined { return handleSortAria(getPivotGridHost(this), c, result); }


  protected headerSort(e: Event, c: Col, result: WarPivotGridResult): void { handleHeaderSort(getPivotGridHost(this), e, c, result); }


  /** A polite status region naming the fields whose totals lost precision. */
  protected renderPrecisionNotice(): TemplateResult | typeof nothing { return renderPrecisionNotice(getPivotGridHost(this)); }


  protected renderFilterChrome(): TemplateResult | typeof nothing { return renderFilterChrome(getPivotGridHost(this)); }

  protected renderTable(): TemplateResult {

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
    const view: TableView = { result, allCols, allRows, win, cols, rows, depth, opts, K, frozen, captions };
    const headRows = this.renderHeadRows(view);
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
    return this.renderScroller(view, headRows, run, live, sized);
  }


  protected renderHeadRows(view: TableView): TemplateResult[] {
    const headRows: TemplateResult[] = [];
    for (let d = 0; d < view.depth; d += 1) headRows.push(this.renderHeadRow(view, d));
    return headRows;
  }


  protected renderHeadRow(view: TableView, d: number): TemplateResult {
    return html`<tr role="row">
      ${d === 0 ? this.renderCornerCells(view) : nothing}${this.renderColumnHeaders(view, d)}
    </tr>`;
  }


  protected renderColumnHeaders(view: TableView, d: number): TemplateResult[] {
    const { cols } = view;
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
      cells.push(this.renderColumnHeader(view, d, i, j));
      i = j;
    }
    return cells;
  }
}
