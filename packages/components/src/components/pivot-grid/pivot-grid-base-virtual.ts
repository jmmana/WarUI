import { HeightIndex, type WarPivotGridSizeEstimate, type WarPivotGridColumnarData, type WarPivotGridBenchmarkResult, LoadQueue } from './pivot-perf.js';
import { handleViewportPx, handleLiOf, handleWindows, handleScrollV, handleVisibleRowCount, handleVirtualKey, getRenderedRowRange, getRenderedColumnRange, handleScrollToRow, handleScrollToColumn, getRowOffset, getColumnOffset, getTotalScrollHeight, handleResetRowHeights, measureRows, handlePaintVirtual } from './pivot-grid-virtual-scroll.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import type { RowItem, Col } from './pivot-grid-row-columns.js';
import { focusCell } from './pivot-grid-cell-lookup.js';
import { getCacheStats, handleClearAggregationCache, handleBeginUpdate, handleEndUpdate, handleEstimateResultSize, handleGuardOk, handleCancelCompute, handlePerfMark, getPerfTimeline, formatExportPerfTimeline, handleCheckBudget, handleRunBenchmark, getMemoryStats, handleEnforceMemoryBudget } from './pivot-grid-performance.js';
import type { WarPivotGridValue, WarPivotGridResult } from './pivot-engine.js';
import { handleSlicedCompute } from './pivot-grid-computation.js';
import { loadColumnar, formatToColumnar } from './pivot-grid-columnar-data.js';
import type { WarPivotGridBranch } from './pivot-grid-state-types.js';
import { getBranch, handleExpandBranch, handleCollapseBranch, handleCancelBranchLoad, handleInvalidateBranches, renderBranch, handlePinBranch } from './pivot-grid-lazy-branches.js';
import { type TemplateResult, nothing } from 'lit';
import type { WarPivotGridRange } from './pivot-interact.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridThemeBase } from './pivot-grid-base-theme.js';

/** Holds the virtual scroll, performance and lazy branch behavior of the pivot grid. */
export abstract class PivotGridVirtualBase extends PivotGridThemeBase {
  protected measuredPending = new Set<number>();


  protected measuredTimer: ReturnType<typeof setTimeout> | undefined;


  protected rowKeys: string[] = [];


  protected hIndex = new HeightIndex(0);


  /** Rows, in px, that the viewport shows. */
  protected viewportPx(): number { return handleViewportPx(getPivotGridHost(this)); }


  protected liOf(tr: Element): number { return handleLiOf(getPivotGridHost(this), tr); }


  /** The rows and columns to draw, with the space around them. */
  protected windows(rows: readonly RowItem[], cols: readonly Col[]) { return handleWindows(getPivotGridHost(this), rows, cols); }


  protected colIndex = new HeightIndex(0);


  protected onScrollV(e: Event): void { handleScrollV(getPivotGridHost(this), e); }


  protected fast = false;


  /** Moves the active cell to a logical position and brings it into view. */
  focusCell(row: number, col: number): void { focusCell(getPivotGridHost(this), row, col); }


  protected visibleRowCount(): number { return handleVisibleRowCount(getPivotGridHost(this)); }


  protected handleVirtualKey(e: KeyboardEvent): boolean { return handleVirtualKey(getPivotGridHost(this), e); }


  getRenderedRowRange(): { first: number; last: number } { return getRenderedRowRange(getPivotGridHost(this)); }


  getRenderedColumnRange(): { first: number; last: number } { return getRenderedColumnRange(getPivotGridHost(this)); }


  /** Scrolls so that logical row n is visible; one `viewport-change` follows. */
  scrollToRow(n: number): void { handleScrollToRow(getPivotGridHost(this), n); }


  scrollToColumn(index: number): void { handleScrollToColumn(getPivotGridHost(this), index); }


  /** Offset of a logical row or column, for checks and custom UI. */
  getRowOffset(i: number): number { return getRowOffset(getPivotGridHost(this), i); }


  getColumnOffset(i: number): number { return getColumnOffset(getPivotGridHost(this), i); }


  getTotalScrollHeight(): number { return getTotalScrollHeight(getPivotGridHost(this)); }


  resetRowHeights(): void { handleResetRowHeights(getPivotGridHost(this)); }


  /** Reads the real heights of the drawn rows, in measured mode only. */
  protected measureRows(): void { measureRows(getPivotGridHost(this)); }


  /** Paints the spacer sizes and column offset, then reports viewport changes. */
  protected paintVirtual(): void { handlePaintVirtual(getPivotGridHost(this)); }


  getCacheStats(): { hits: number; misses: number; entries: number; approxBytes: number; } { return getCacheStats(getPivotGridHost(this)); }


  clearAggregationCache(): void { handleClearAggregationCache(getPivotGridHost(this)); }


  protected batchDepth = 0;


  protected batchChanges = 0;


  protected batchSnapshot: Record<string, unknown> | undefined;


  beginUpdate(): void { handleBeginUpdate(getPivotGridHost(this)); }


  endUpdate(): void { handleEndUpdate(getPivotGridHost(this)); }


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


  estimateResultSize(): WarPivotGridSizeEstimate { return handleEstimateResultSize(getPivotGridHost(this)); }


  protected guardOk(): boolean { return handleGuardOk(getPivotGridHost(this)); }


  protected sliceCancelled = false;


  protected sliceRunning = false;


  cancelCompute(): void { handleCancelCompute(getPivotGridHost(this)); }


  protected async slicedCompute(): Promise<void> { return handleSlicedCompute(getPivotGridHost(this)); }


  /** Loads a columnar set; dictionary columns are decoded. */
  loadColumnar(data: WarPivotGridColumnarData): void { loadColumnar(getPivotGridHost(this), data); }


  toColumnar(): { data: WarPivotGridColumnarData; inconsistent: string[] } { return formatToColumnar(getPivotGridHost(this)); }


  protected timeline: {
    operation: string;
    phase: string;
    durationMs: number;
    rowCount: number;
    cacheHits: number;
  }[] = [];


  /** @internal */
  perfMark(operation: string, durationMs: number, phase = 'end'): void { handlePerfMark(getPivotGridHost(this), operation, durationMs, phase); }


  getPerfTimeline(): readonly { operation: string; phase: string; durationMs: number; rowCount: number; cacheHits: number; }[] { return getPerfTimeline(getPivotGridHost(this)); }


  /** The timeline as JSON text; nothing leaves the page. */
  exportPerfTimeline(): string { return formatExportPerfTimeline(getPivotGridHost(this)); }


  /** Checks a measured value against the active budget profile. */
  checkBudget(id: string, valueMs: number): boolean { return handleCheckBudget(getPivotGridHost(this), id, valueMs); }


  /** Runs a scenario locally and returns the result file. */
  async runBenchmark(scenario: string, run: () => void | Promise<void>, options: { seed?: number; iterations?: number; warmup?: number } = {},): Promise<WarPivotGridBenchmarkResult> { return handleRunBenchmark(getPivotGridHost(this), scenario, run, options); }


  protected readonly lazyCache = new Map<string, readonly WarPivotGridBranch[]>();


  protected readonly lazyState = new Map<string, 'loading' | 'error'>();


  protected loadQueue = new LoadQueue<readonly WarPivotGridBranch[]>(4);


  protected lazyOpen = new Set<string>();


  getBranch(path: readonly string[],): readonly WarPivotGridBranch[] | undefined { return getBranch(getPivotGridHost(this), path); }


  async expandBranch(path: readonly string[]): Promise<void> { return handleExpandBranch(getPivotGridHost(this), path); }


  collapseBranch(path: readonly string[]): void { handleCollapseBranch(getPivotGridHost(this), path); }


  cancelBranchLoad(path: readonly string[]): boolean { return handleCancelBranchLoad(getPivotGridHost(this), path); }


  invalidateBranches(): void { handleInvalidateBranches(getPivotGridHost(this)); }


  /** The loaded children under a row, drawn as lines of their own. */
  protected renderBranch(r: RowItem, cols: readonly Col[], result: WarPivotGridResult,): TemplateResult | typeof nothing { return renderBranch(getPivotGridHost(this), r, cols, result); }


  getMemoryStats(): { estimatedMB: number; entries: number; pinned: number } { return getMemoryStats(getPivotGridHost(this)); }


  protected readonly pinnedBranches = new Set<string>();


  pinBranch(path: readonly string[]): void { handlePinBranch(getPivotGridHost(this), path); }


  /** Drops lazy branches that are not pinned or open until the budget fits. */
  enforceMemoryBudget(): number { return handleEnforceMemoryBudget(getPivotGridHost(this)); }


  protected active: { r: number; c: number } | undefined;


  protected anchor: { r: number; c: number } | undefined;


  protected ranges: WarPivotGridRange[] = [];
}
