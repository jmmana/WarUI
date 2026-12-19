import { CandlestickBaseLifecycle } from './candlestick-base-lifecycle.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { merge, type WarCandlestickChartCandle } from './candle-data.js';
import type { WarCandlestickChartIndicator, WarCandlestickChartIndicatorResult } from './candle-indicators.js';
import type { WarCandlestickChartModuleName } from './candle-modules.js';
import type { WarCandlestickChartPattern } from './candle-patterns.js';
import type { WarCandlestickChartDrawing, WarCandlestickChartView } from './candlestick-types.js';
import { getCandlestickChartHost } from './candlestick-host.js';
import { up, down, line, time, step, local, inSession, detected, colorOf } from './candlestick-data.js';
import { loadModule, loadedModules, getWarnings, getCandles, getCandleAt, getMetrics, cancel, pendingIndicators, indicatorStats, getMemory, dispose, record } from './candlestick-canvas.js';
import { updateTick, backfill, push, setRange, scrollToLatest, zoomBy, panBy, replayStart, replayStep, replayPlay, replayStop, getLayout, setLayout, exportTheme, importTheme } from './candlestick-navigation.js';
import { addIndicator, removeIndicator, movePane, setPaneWeights, getPanes, focusPane, indicator, getIndicator, viaFeature, indexOf, timeAt, placePoint, updateDrawing, removeDrawing, getDrawings, getPatterns, sonify, describe, describeCandle, tooltipContent, getTableData, getSummary, indicatorName } from './candlestick-indicators-api.js';
import { cursorPrice, local2, moved, wheel, keys } from './candlestick-interaction.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Delegadores de navegación, indicadores, dibujos, interacción, temas y estado de `WarCandlestickChart`. */
export class CandlestickBaseBehavior extends CandlestickBaseLifecycle {
  private get up(): string { return up(getCandlestickChartHost(this)); }

  private get down(): string { return down(getCandlestickChartHost(this)); }

  private line(index: number): string { return line(getCandlestickChartHost(this), index); }

  private time(t: number, long = false): string { return time(getCandlestickChartHost(this), t, long); }

  private get step(): number { return step(getCandlestickChartHost(this)); }

  private local(t: number): { day: string; minutes: number; weekday: number } { return local(getCandlestickChartHost(this), t); }

  private inSession(t: number): boolean { return inSession(getCandlestickChartHost(this), t); }

  /** Pattern detection; the module is fetched on first use. */
  private detected(candles: WarCandlestickChartCandle[],): { index: number; pattern: WarCandlestickChartPattern }[] { return detected(getCandlestickChartHost(this), candles); }

  /**
   * Fetches an optional part of the chart. Resolves when it is ready; later
   * calls share the same request. Raises `war-module-loaded` once per module.
   */
  loadModule(name: WarCandlestickChartModuleName): Promise<void> { return loadModule(getCandlestickChartHost(this), name); }

  /** Names of the optional modules that have arrived. */
  loadedModules(): WarCandlestickChartModuleName[] { return loadedModules(getCandlestickChartHost(this)); }

  private colorOf(c: WarCandlestickChartCandle, i: number): string { return colorOf(getCandlestickChartHost(this), c, i); }

  /** Problems found in the data. */
  getWarnings(): string[] { return getWarnings(getCandlestickChartHost(this)); }

  getCandles(): WarCandlestickChartCandle[] { return getCandles(getCandlestickChartHost(this)); }

  /** One candle by index, or the one that covers a time. */
  getCandleAt(at: number | string): WarCandlestickChartCandle | undefined { return getCandleAt(getCandlestickChartHost(this), at); }

  getMetrics(): { candles: number; rendered: number; renders: number; prepareMs: number; indicatorsComputed: number; merge: number; } { return getMetrics(getCandlestickChartHost(this)); }

  /** Stops the work in the worker. Indicators not yet computed stay empty. */
  cancel(): void { cancel(getCandlestickChartHost(this)); }

  /** Indicators still being computed in the worker. */
  pendingIndicators(): number { return pendingIndicators(getCandlestickChartHost(this)); }

  /**
   * How indicator values were produced: `full` computations over every
   * candle, `incremental` updates from the last bar, and `lastBars`, the
   * candles those updates read.
   */
  indicatorStats(): { full: number; incremental: number; lastBars: number; worker: number; } { return indicatorStats(getCandlestickChartHost(this)); }

  getMemory(): { candles: number; indicatorValues: number } { return getMemory(getCandlestickChartHost(this)); }

  /** Releases data, caches and timers. */
  dispose(): void { dispose(getCandlestickChartHost(this)); }

  private record(c: WarCandlestickChartCandle) { return record(getCandlestickChartHost(this), c); }

  /** Applies a trade to the newest candle, or opens a new one. */
  updateTick(price: number, volume = 0, time = Date.now()): void { updateTick(getCandlestickChartHost(this), price, volume, time); }

  /** Adds older candles before the first one. */
  backfill(records: unknown[]): void { backfill(getCandlestickChartHost(this), records); }

  private push(list: unknown[]): void { push(getCandlestickChartHost(this), list); }

  /** Shows a part of the history such as `1W`, `1M`, `3M`, `1Y` or `ALL`. */
  setRange(spec: string): void { setRange(getCandlestickChartHost(this), spec); }

  scrollToLatest(): void { scrollToLatest(getCandlestickChartHost(this)); }

  zoomBy(factor: number): void { zoomBy(getCandlestickChartHost(this), factor); }

  panBy(bars: number): void { panBy(getCandlestickChartHost(this), bars); }

  replayStart(at = Math.floor(getCandlestickChartHost(this).series.length / 2)): void { replayStart(getCandlestickChartHost(this), at); }

  replayStep(): void { replayStep(getCandlestickChartHost(this)); }

  replayPlay(interval = 500): void { replayPlay(getCandlestickChartHost(this), interval); }

  replayStop(): void { replayStop(getCandlestickChartHost(this)); }

  override getState(): WarCandlestickChartView {
    return {
      ...super.getState(),
      offset: getCandlestickChartHost(this).offset,
      count: getCandlestickChartHost(this).visibleCount,
    };
  }

  override setState(state: Partial<WarCandlestickChartView>): void {
    super.setState(state);
    if (state.offset !== undefined) getCandlestickChartHost(this).offset = state.offset;
    if (state.count !== undefined) getCandlestickChartHost(this).visibleCount = state.count;
  }

  /** Chart type, scale, indicators, drawings and view as one object. */
  getLayout() { return getLayout(getCandlestickChartHost(this)); }

  setLayout(layout: Partial<ReturnType<WarCandlestickChart['getLayout']>>,): void { setLayout(getCandlestickChartHost(this), layout); }

  exportTheme(): Record<string, unknown> { return exportTheme(getCandlestickChartHost(this)); }

  importTheme(theme: Record<string, unknown>): void { importTheme(getCandlestickChartHost(this), theme); }

  addIndicator(indicator: WarCandlestickChartIndicator): string { return addIndicator(getCandlestickChartHost(this), indicator); }

  removeIndicator(id: string): void { removeIndicator(getCandlestickChartHost(this), id); }

  /** Moves an indicator pane up or down. */
  movePane(id: string, by: number): void { movePane(getCandlestickChartHost(this), id, by); }

  setPaneWeights(weights: number[]): void { setPaneWeights(getCandlestickChartHost(this), weights); }

  /** Visible price panes and their sizes in pixels. */
  getPanes() { return getPanes(getCandlestickChartHost(this)); }

  /** Moves keyboard focus to a pane by its id. */
  focusPane(id: string): void { focusPane(getCandlestickChartHost(this), id); }

  /** Indicator values; empty until the indicators feature has loaded. */
  private indicator(i: WarCandlestickChartIndicator,): WarCandlestickChartIndicatorResult { return indicator(getCandlestickChartHost(this), i); }

  getIndicator(id: string,): Promise<WarCandlestickChartIndicatorResult | undefined> { return getIndicator(getCandlestickChartHost(this), id); }

  /** Runs `fn` with a loaded feature, at once when it is already loaded. */
  private async viaFeature<M, R>(name: string, fn: (module: M) => R): Promise<R> { return viaFeature<M, R>(getCandlestickChartHost(this), name, fn); }

  /** Index of a time among the candles; fractions lie between two. */
  private indexOf(t: number): number { return indexOf(getCandlestickChartHost(this), t); }

  private timeAt(index: number): number { return timeAt(getCandlestickChartHost(this), index); }

  /** Adds a point of the drawing that the current tool needs. */
  placePoint(time: number, price: number): Promise<void> { return placePoint(getCandlestickChartHost(this), time, price); }

  updateDrawing(id: string, patch: Partial<WarCandlestickChartDrawing>): Promise<void> { return updateDrawing(getCandlestickChartHost(this), id, patch); }

  removeDrawing(id: string): Promise<void> { return removeDrawing(getCandlestickChartHost(this), id); }

  getDrawings(): Promise<WarCandlestickChartDrawing[]> { return getDrawings(getCandlestickChartHost(this)); }

  /** Candle patterns found in the shown candles. */
  getPatterns(): { time: string; pattern: WarCandlestickChartPattern }[] { return getPatterns(getCandlestickChartHost(this)); }

  /** Rising pitch for higher closes of the shown candles. */
  sonify(): number[] { return sonify(getCandlestickChartHost(this)); }

  protected override describe(mark: WarChartMark): string { return describe(getCandlestickChartHost(this), mark); }

  describeCandle(key: string): string { return describeCandle(getCandlestickChartHost(this), key); }

  protected override tooltipContent(mark: WarChartMark): unknown { return tooltipContent(getCandlestickChartHost(this), mark); }

  override getTableData(): WarChartTableData { return getTableData(getCandlestickChartHost(this)); }

  getSummary(): string { return getSummary(getCandlestickChartHost(this)); }

  indicatorName(type: string): string { return indicatorName(getCandlestickChartHost(this), type); }

  protected override activate(mark: WarChartMark, extend = false): void {
    if (getCandlestickChartHost(this).tool !== 'none') {
      const r = mark.raw as Record<string, number>;
      void this.placePoint(Date.parse(mark.key), this.cursorPrice() ?? r['close']!);
      return;
    }
    super.activate(mark, extend);
  }

  private cursorPrice(): number | undefined { return cursorPrice(getCandlestickChartHost(this)); }

  private local2(event: MouseEvent): { x: number; y: number } { return local2(getCandlestickChartHost(this), event); }

  private moved(event: PointerEvent): void { moved(getCandlestickChartHost(this), event); }

  private wheel(event: WheelEvent): void { wheel(getCandlestickChartHost(this), event); }

  private keys(event: KeyboardEvent): void { keys(getCandlestickChartHost(this), event); }
}
