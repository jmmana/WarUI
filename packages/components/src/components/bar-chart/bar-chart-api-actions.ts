// Public methods: actions.
import { BarChartApiOptions } from './bar-chart-api-options.js';
import type { AccessBar } from './bar-chart-access.js';
import type { WarBarChartState } from './bar-chart-types.js';
import { getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: actions. */
export class BarChartApiActions extends BarChartApiOptions {
  /** The bars on screen, in drawing order. */
  barList(): AccessBar[] {
    const chart = this as unknown as BarChartHost;
    return chart.shapes.map((shape) => ({
      id: shape.id,
      category: getRawCategory(chart, shape.category),
      series: getSeriesLabel(chart, shape.series),
      value: shape.value,
      categoryIndex: shape.category,
      seriesIndex: shape.series,
    }));
  }

  /** Reads a message to screen readers. */
  say(text: string): void {
    this.notice = text;
  }

  /** Needs `accessibility`. */
  audit() {
    const chart = this as unknown as BarChartHost;
    return chart.access?.audit() ?? [];
  }

  focusMax(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.access?.focusExtreme(true) ?? false;
  }

  focusMin(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.access?.focusExtreme(false) ?? false;
  }

  /** Plays the series through `accessibility.sonification`. */
  playSeries(): void {
    const chart = this as unknown as BarChartHost;
    chart.access?.play();
  }

  pauseSeries(): void {
    const chart = this as unknown as BarChartHost;
    chart.access?.pause();
  }

  stopSeries(): void {
    const chart = this as unknown as BarChartHost;
    chart.access?.stop();
  }

  getLayoutState() {
    const chart = this as unknown as BarChartHost;
    return chart.adapt && structuredClone(chart.adapt.state);
  }

  getActiveBreakpoint(): string {
    const chart = this as unknown as BarChartHost;
    return chart.adapt?.state.breakpoint ?? '';
  }

  suspendLayout(): void {
    const chart = this as unknown as BarChartHost;
    chart.adapt?.suspend();
  }

  resumeLayout(): void {
    const chart = this as unknown as BarChartHost;
    chart.adapt?.resume();
  }

  /** Measures the container again, for charts shown after being hidden. */
  refreshLayout(): void {
    const chart = this as unknown as BarChartHost;
    chart.measured = Math.round(chart.getBoundingClientRect().width);
    this.requestUpdate();
  }

  /** An image in another theme, leaving the chart on screen as it is. */
  exportImage(
    format: 'png' | 'svg' = 'png',
    options: { theme?: 'light' | 'dark' | 'high-contrast' } = {},
  ): Promise<Blob> {
    const chart = this as unknown as BarChartHost;
    const own = this.dataset.warTheme;
    if (options.theme) this.dataset.warTheme = options.theme;
    // `toBlob` reads the markup and its computed paint before it first waits.
    const blob = chart.toBlob(format);
    if (own) this.dataset.warTheme = own;
    else delete this.dataset.warTheme;
    return blob;
  }

  /** Changes state with a source of `api` and an optional correlation id. */
  async updateState(
    state: WarBarChartState,
    options?: { correlationId?: string },
  ): Promise<void> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    await (chart.store?.set(state, options) ?? chart.setState(state));
  }

  /** Returns the given slices, or all of them, to their starting values. */
  async resetState(slices?: (keyof WarBarChartState)[]): Promise<void> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    await chart.store?.reset(slices);
  }

  async undoState(): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    return chart.store?.undo() ?? false;
  }

  async redoState(): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    return chart.store?.redo() ?? false;
  }

  /** Recorded state changes; needs `stateOptions`. */
  getEventLog() {
    const chart = this as unknown as BarChartHost;
    return chart.store?.eventLog() ?? { start: {}, changes: [] };
  }

  async replayEvents(
    log: ReturnType<BarChartHost['getEventLog']>,
    options?: {
      speed?: number;
      stopAt?: number;
      onProgress?: (step: number, total: number) => void;
    },
  ): Promise<void> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    await chart.store?.replay(log, options);
  }

  /** Removes the state saved under `persistKey`. */
  async clearPersistedState(): Promise<void> {
    const chart = this as unknown as BarChartHost;
    await chart.featuresReady;
    await chart.store?.clearPersisted();
  }
}
