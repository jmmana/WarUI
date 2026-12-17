import { HeatmapBaseLifecycle } from './heatmap-base-lifecycle.js';
import { svg, type SVGTemplateResult } from 'lit';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import type { HeatmapModuleName } from './heatmap-modules.js';
import type { CrunchTask } from './heatmap-crunch.js';
import type { WarHeatmapLine, WarHeatmapRule, WarHeatmapCellContext, WarHeatmapView } from './heatmap-types.js';
import { getHeatmapHost } from './heatmap-host.js';
import { getGrid, getMetrics } from './heatmap-grid.js';
import { colorStops, getDomain, position, ramp, colorValue, colorOf, ruleOf, isAnomaly, getWarnings, updateCells, appendColumn, moveRow, sortBy, cssColor, exportTheme, importTheme } from './heatmap-color.js';
import { setRange, toggleGroup, selectRange, selectLine, drillDown, drillUp, sonify, getSummary, describe, tooltipContent, getTableData, activate, walk, keyAt, trimmed, outline } from './heatmap-selection.js';
import { getRenderer, restartRefinement, startTiles, watchTiles, retryTiles, getTileStatus, runJob, cancelJob, loadModule, preload, getLoadedModules, staticFallback } from './heatmap-tiles-runner.js';

/** Delegadores de color, selección, navegación, mosaicos, workers y temas de `WarHeatmap`. */
export class HeatmapBaseBehavior extends HeatmapBaseLifecycle {
  private get colorStops(): { offset: number; color: string }[] { return colorStops(getHeatmapHost(this)); }

  /** Smallest and largest value of the colour domain. */
  getDomain(): [number, number] { return getDomain(getHeatmapHost(this)); }

  /** Position of a value on the colour ramp, from 0 to 1. */
  private position(value: number, low: number, high: number): number { return position(getHeatmapHost(this), value, low, high); }

  private ramp(t: number): string { return ramp(getHeatmapHost(this), t); }

  /** The number used for colour, after row or column normalisation. */
  private colorValue(key: string): [number, number, number] { return colorValue(getHeatmapHost(this), key); }

  private colorOf(mark: WarChartMark): string { return colorOf(getHeatmapHost(this), mark); }

  private ruleOf(value: number): WarHeatmapRule | undefined { return ruleOf(getHeatmapHost(this), value); }

  isAnomaly(key: string): boolean { return isAnomaly(getHeatmapHost(this), key); }

  /** Problems found in the data. */
  getWarnings(): string[] { return getWarnings(getHeatmapHost(this)); }

  /** A copy of the drawn grid. */
  getGrid(): { rows: string[]; columns: string[]; values: (number | null)[][]; } { return getGrid(getHeatmapHost(this)); }

  /** Time of the last data pass and how many cells are drawn. */
  getMetrics(): { cells: number; drawn: number; prepareMs: number } { return getMetrics(getHeatmapHost(this)); }

  /** Changes single cells without replacing `data`. */
  updateCells(cells: { row: string; column: string; value: number | null }[],): void { updateCells(getHeatmapHost(this), cells); }

  /** Adds a column on the right of a matrix. */
  appendColumn(column: string, values: (number | null)[]): void { appendColumn(getHeatmapHost(this), column, values); }

  /** Moves a row to a new position. */
  moveRow(row: string, to: number): void { moveRow(getHeatmapHost(this), row, to); }

  sortBy(axis: 'rows' | 'columns', how: WarHeatmapLine): void { sortBy(getHeatmapHost(this), axis, how); }

  setRange(range: [number, number] | null): void { setRange(getHeatmapHost(this), range); }

  toggleGroup(label: string): void { toggleGroup(getHeatmapHost(this), label); }

  /** Selects every cell of the rectangle between two cell keys. */
  selectRange(from: string, to: string): void { selectRange(getHeatmapHost(this), from, to); }

  /** Selects a whole row or column by its label. */
  selectLine(axis: 'row' | 'column', label: string): void { selectLine(getHeatmapHost(this), axis, label); }

  override drillDown(key: string): boolean { return drillDown(getHeatmapHost(this), key); }

  override drillUp(): void { drillUp(getHeatmapHost(this)); }

  override getState(): WarHeatmapView {
    return {
      ...super.getState(),
      zoom: getHeatmapHost(this).zoom,
      scrollX: getHeatmapHost(this).scrollX,
      scrollY: getHeatmapHost(this).scrollY,
      range: getHeatmapHost(this).valueRange,
      collapsed: [...getHeatmapHost(this).collapsedGroups],
      rowOrder: [...getHeatmapHost(this).grid.rows],
    };
  }

  override setState(state: Partial<WarHeatmapView>): void {
    super.setState(state);
    if (state.zoom !== undefined) getHeatmapHost(this).zoom = state.zoom;
    if (state.scrollX !== undefined) getHeatmapHost(this).scrollX = state.scrollX;
    if (state.scrollY !== undefined) getHeatmapHost(this).scrollY = state.scrollY;
    if (state.range !== undefined) getHeatmapHost(this).valueRange = state.range;
    if (state.collapsed) getHeatmapHost(this).collapsedGroups = [...state.collapsed];
    if (state.rowOrder) getHeatmapHost(this).rowOrder = [...state.rowOrder];
  }

  /** One short tone per value of a row; pitch follows the value. */
  sonify(row: string): number[] { return sonify(getHeatmapHost(this), row); }

  /** Plain sentences about the grid. */
  getSummary(): string { return getSummary(getHeatmapHost(this)); }

  protected override describe(mark: WarChartMark): string { return describe(getHeatmapHost(this), mark); }

  protected override tooltipContent(mark: WarChartMark): unknown { return tooltipContent(getHeatmapHost(this), mark); }

  override getTableData(): WarChartTableData { return getTableData(getHeatmapHost(this)); }

  /** Which backend drew the last picture. */
  getRenderer(): 'svg' | 'canvas' { return getRenderer(getHeatmapHost(this)); }

  private cssColor(value: string): string { return cssColor(getHeatmapHost(this), value); }

  private restartRefinement(): void { restartRefinement(getHeatmapHost(this)); }

  private async startTiles(): Promise<void> { return startTiles(getHeatmapHost(this)); }

  private watchTiles(rows: [number, number], columns: [number, number]): void { watchTiles(getHeatmapHost(this), rows, columns); }

  /** Tries the tiles that failed again. */
  retryTiles(): void { retryTiles(getHeatmapHost(this)); }

  /** Counts of tiles that are loading, loaded or failed. */
  getTileStatus(): { loading: number; loaded: number; failed: number } { return getTileStatus(getHeatmapHost(this)); }

  /** Runs a heavy bin or aggregate job in a worker (when `worker` is set) and shows the result. */
  async runJob(task: CrunchTask): Promise<{ inWorker: boolean }> { return runJob(getHeatmapHost(this), task); }

  /** Stops the running job; its promise rejects with an AbortError. */
  cancelJob(): void { cancelJob(getHeatmapHost(this)); }

  /** Loads an optional module now, once; failures reject and the next call tries again. */
  async loadModule(name: HeatmapModuleName): Promise<void> { return loadModule(getHeatmapHost(this), name); }

  /** Starts loading modules in the background. */
  preload(...names: HeatmapModuleName[]): void { preload(getHeatmapHost(this), ...names); }

  /** Names of the optional modules that were requested so far. */
  getLoadedModules(): HeatmapModuleName[] { return getLoadedModules(getHeatmapHost(this)); }

  /** The theme as JSON: palette options and the `--war-*` tokens set on the element. */
  exportTheme(): string { return exportTheme(getHeatmapHost(this)); }

  /** Applies a theme document; returns the reason when it is rejected and announces it. */
  importTheme(text: string): { ok: boolean; error?: string } { return importTheme(getHeatmapHost(this), text); }

  /** A readable table of the data for servers and no-script pages; the client replaces it on upgrade. */
  staticFallback(): string { return staticFallback(getHeatmapHost(this)); }

  protected override activate(mark: WarChartMark, extend = false): void { activate(getHeatmapHost(this), mark, extend); }

  /** Arrows move in two directions; `keymap` can add other keys. */
  private walk(event: KeyboardEvent): void { walk(getHeatmapHost(this), event); }

  private keyAt(event: Event): string { return keyAt(getHeatmapHost(this), event); }

  private trimmed(label: string, axis: 'x' | 'y'): string { return trimmed(getHeatmapHost(this), label, axis); }

  private outline(cell: WarHeatmapCellContext, scale: number,): SVGTemplateResult { return outline(getHeatmapHost(this), cell, scale); }
}
