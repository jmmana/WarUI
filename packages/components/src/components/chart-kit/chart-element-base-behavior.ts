import { ChartElementBaseLifecycle } from './chart-element-base-lifecycle.js';
import type { LegendEntry } from '../bar-chart/bar-chart-legend.js';
import type { ChartExportFeature, WarChartFeature } from './chart-features.js';
import type { WarChartExportKind, WarChartItemDetail, WarChartMark, WarChartMessages, WarChartState, WarChartTableData } from './chart-types.js';
import './chart-element-constants.js';
import { getChartElementHost } from './chart-element-host.js';
import { handleReload, records, grouped, readRecords, sortMarks, colorFor, resolvedLocale, text, formatValue, formatPercent, countText, describe, delta, compareValue, detail, legendKey, visible, legendEntries, getTableData, getItems, entryKey } from './chart-element-data.js';
import { say, toggleItem, select, setSelection, clearSelection, drillDown, drillUp, goTo, focusItem, getState, setState, play, pause, showFrame, whenIdle, settle, moves, tween, shownValue } from './chart-element-state.js';
import { importFeature, loadFeature, loadedFeatures } from './chart-element-export.js';
import './chart-element-interaction.js';
import type { WarChartElement } from './chart-element.js';
import type { WarTableExportOptions } from '../../base/war-table-export-element.js';

/** Delegadores de datos, formato, selección, reproducción y exportación de `WarChartElement`. */
export abstract class ChartElementBaseBehavior extends ChartElementBaseLifecycle {
  /** Fetches `source` again. */
  async reload(): Promise<void> { return handleReload(getChartElementHost(this)); }

  private records(): unknown[] { return records(getChartElementHost(this)); }

  private grouped(records: unknown[]): unknown[] { return grouped(getChartElementHost(this), records); }

  /** Reads label, value, colour and children from any supported record shape. */
  protected readRecords(records: unknown[]): WarChartMark[] { return readRecords(getChartElementHost(this), records); }

  protected sortMarks(marks: WarChartMark[]): WarChartMark[] { return sortMarks(getChartElementHost(this), marks); }

  protected colorFor(mark: Partial<WarChartMark>, index: number): string { return colorFor(getChartElementHost(this), mark, index); }

  get resolvedLocale(): string { return resolvedLocale(getChartElementHost(this)); }

  protected get text(): WarChartMessages { return text(getChartElementHost(this)); }

  /** A value in the chart's locale and format, with its unit. */
  formatValue(value: number): string { return formatValue(getChartElementHost(this), value); }

  protected formatPercent(percent: number, digits = 1): string { return formatPercent(getChartElementHost(this), percent, digits); }

  /** Plural-aware count of the visible items. */
  countText(count: number): string { return countText(getChartElementHost(this), count); }

  /** Spoken description of one mark. */
  protected describe(mark: WarChartMark): string { return describe(getChartElementHost(this), mark); }

  /** Change against `compareData`, as text, or an empty string. */
  protected delta(mark: WarChartMark): string { return delta(getChartElementHost(this), mark); }

  protected compareValue(mark: WarChartMark): number | undefined { return compareValue(getChartElementHost(this), mark); }

  protected detail(mark: WarChartMark): WarChartItemDetail { return detail(getChartElementHost(this), mark); }

  /** Legend key of a mark: its series when there are several. */
  protected legendKey(mark: WarChartMark): string { return legendKey(getChartElementHost(this), mark); }

  protected visible(): WarChartMark[] { return visible(getChartElementHost(this)); }

  protected legendEntries(): LegendEntry[] { return legendEntries(getChartElementHost(this)); }

  /** The data behind the drawing; the table, CSV and JSON all use it. */
  getTableData(): WarChartTableData { return getTableData(getChartElementHost(this)); }

  /** Copies of the marks currently drawn. */
  getItems(): WarChartItemDetail[] { return getItems(getChartElementHost(this)); }

  protected say(message: string): void { say(getChartElementHost(this), message); }

  /** Shows or hides a legend entry. */
  toggleItem(key: string, show = getChartElementHost(this).hiddenKeys.includes(key)): void { toggleItem(getChartElementHost(this), key, show); }

  /** Selects a mark by key, following `selectionMode`; `extend` selects a range. */
  select(key: string, extend = false): void { select(getChartElementHost(this), key, extend); }

  protected setSelection(keys: string[]): void { setSelection(getChartElementHost(this), keys); }

  clearSelection(): void { clearSelection(getChartElementHost(this)); }

  /** Opens the children of a mark. */
  drillDown(key: string): boolean { return drillDown(getChartElementHost(this), key); }

  drillUp(): void { drillUp(getChartElementHost(this)); }

  private goTo(path: string[]): void { goTo(getChartElementHost(this), path); }

  focusItem(key: string): void { focusItem(getChartElementHost(this), key); }

  getState(): WarChartState { return getState(getChartElementHost(this)); }

  setState(state: Partial<WarChartState>): void { setState(getChartElementHost(this), state); }

  play(): void { play(getChartElementHost(this)); }

  pause(): void { pause(getChartElementHost(this)); }

  private showFrame(frame: number): void { showFrame(getChartElementHost(this), frame); }

  /** The chart as SVG text (optional export code, loaded on first use). */
  async toSVG(): Promise<string> { return (await import('./features/export.js')).toSVG(this as unknown as WarChartElement); }

  /**
   * Loads a rarely used feature the first time it is needed; `featureState`
   * shows a placeholder meanwhile and a plain message when loading fails.
   */
  protected importFeature(name: WarChartFeature): Promise<ChartExportFeature> { return importFeature(getChartElementHost(this), name); }

  async loadFeature(name: WarChartFeature = 'export',): Promise<ChartExportFeature> { return loadFeature(getChartElementHost(this), name); }

  /** Names of the features that are loaded now. */
  get loadedFeatures(): WarChartFeature[] { return loadedFeatures(getChartElementHost(this)); }

  /** All design tokens the chart reads, as `--name: value;` lines. */
  async exportTokens(): Promise<string> { return (await import('./features/export.js')).exportTokens(getChartElementHost(this)); }

  async toPNG(scale = 2): Promise<Blob> { return (await import('./features/export.js')).createPng(getChartElementHost(this), scale); }

  /** The table data as CSV text (optional export code, loaded on first use). */
  async toCSV(): Promise<string> { return (await import('./features/export.js')).toCSV(this as unknown as WarChartElement); }

  async download(kind: WarChartExportKind = 'png'): Promise<void> { return (await import('./features/export.js')).handleDownload(getChartElementHost(this), kind); }

  /** Downloads the data table as CSV, safe against spreadsheet formulas. */
  async exportCsv(options?: WarTableExportOptions): Promise<boolean> { return (await import('./chart-table-export.js')).createChartDownload(this, 'csv', options); }

  /** Downloads the data table as an Excel workbook. */
  async exportXlsx(options?: WarTableExportOptions): Promise<boolean> { return (await import('./chart-table-export.js')).createChartDownload(this, 'xlsx', options); }

  print(): void { void import('./features/export.js').then((m) => m.handlePrint(getChartElementHost(this))).catch(() => undefined); }

  /** Resolves when rendering and value transitions have finished. */
  async whenIdle(): Promise<void> { return whenIdle(getChartElementHost(this)); }

  private settle(): void { settle(getChartElementHost(this)); }

  private get moves(): boolean { return moves(getChartElementHost(this)); }

  private tween(): void { tween(getChartElementHost(this)); }

  /** The value to draw now, between the previous and the new one. */
  protected shownValue(mark: WarChartMark): number { return shownValue(getChartElementHost(this), mark); }

  private entryKey(entry: LegendEntry): string { return entryKey(getChartElementHost(this), entry); }
}
