// Public methods: options.
import { BarChartApiValues } from './bar-chart-api-values.js';
import { cleanOptions } from './bar-chart-safety.js';
import type { WarBarChartState } from './bar-chart-types.js';
import { getKeyedData } from './bar-chart-data-window.js';
import type { BarChartHost } from './bar-chart-host.js';
import { WarBarChart } from './war-bar-chart.js';

/** Public methods: options. */
export class BarChartApiOptions extends BarChartApiValues {
  /** Replaces the rows. */
  setData(data: unknown[]): void {
    this.data = data;
    this.emit('data-change', {});
  }

  appendBars(items: unknown[]): void {
    const chart = this as unknown as BarChartHost;
    chart.setData([...(this.data as unknown[]), ...items]);
  }

  /** Merges a patch into the row of a category. */
  updateBar(category: string, patch: object): boolean {
    const chart = this as unknown as BarChartHost;
    return getKeyedData(chart, category, (rows, at) => {
      rows[at] = { ...(rows[at] as object), ...patch };
    });
  }

  removeBar(category: string): boolean {
    const chart = this as unknown as BarChartHost;
    return getKeyedData(chart, category, (rows, at) => rows.splice(at, 1));
  }

  /** Assigns several properties; `replace` first restores the others. */
  setOptions(
    options: Record<string, unknown>,
    { mode = 'merge' }: { mode?: 'merge' | 'replace' } = {},
  ): void {
    const chart = this as unknown as BarChartHost;
    const known = WarBarChart.properties as Record<string, unknown>;
    const self = chart as unknown as Record<string, unknown>;
    const ignored: string[] = [];
    options = cleanOptions(options, ignored);
    if (mode === 'replace')
      for (const [key, value] of chart.initialOptions)
        if (!(key in options)) self[key] = value;
    for (const [key, value] of Object.entries(options)) {
      if (!Object.hasOwn(known, key)) {
        console.warn(`war-bar-chart: unknown option "${key}"`);
        ignored.push(key);
        continue;
      }
      if (!chart.initialOptions.has(key))
        chart.initialOptions.set(key, self[key]);
      self[key] = value;
    }
    if (ignored.length) this.emit('options-ignored', { keys: ignored });
    this.emit('options-change', { keys: Object.keys(options), mode });
  }

  /** Current value of every option that is set. */
  getOptions(): Record<string, unknown> {
    const chart = this as unknown as BarChartHost;
    const self = chart as unknown as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(WarBarChart.properties)
        .map((key) => [key, self[key]] as const)
        .filter(([, value]) => value !== undefined),
    );
  }

  /** Options as JSON. Functions cannot be saved and are listed. */
  toConfig(): { json: string; skipped: string[] } {
    const chart = this as unknown as BarChartHost;
    const skipped: string[] = [];
    const json = JSON.stringify(
      { configVersion: 1, options: chart.getOptions(), state: chart.getState() },
      (key, value: unknown) => {
        if (typeof value !== 'function') return value;
        skipped.push(key);
        return undefined;
      },
    );
    return { json, skipped };
  }

  async fromConfig(json: string): Promise<void> {
    const chart = this as unknown as BarChartHost;
    const config = JSON.parse(json) as {
      options: Record<string, unknown>;
      state?: WarBarChartState;
    };
    chart.setOptions(config.options);
    await chart.updateComplete;
    if (config.state) await chart.setState(config.state);
  }

  /** Subscribes to `war-<name>`; returns the unsubscribe function. */
  on(name: string, handler: (event: CustomEvent) => void): () => void {
    const chart = this as unknown as BarChartHost;
    chart.addEventListener(`war-${name}`, handler as EventListener);
    return () => chart.off(name, handler);
  }

  off(name: string, handler: (event: CustomEvent) => void): void {
    const chart = this as unknown as BarChartHost;
    chart.removeEventListener(`war-${name}`, handler as EventListener);
  }

  once(name: string, handler: (event: CustomEvent) => void): void {
    const chart = this as unknown as BarChartHost;
    chart.addEventListener(`war-${name}`, handler as EventListener, {
      once: true,
    });
  }

  /** Holds rendering; changes apply together on `resume`. */
  suspendUpdates(): void {
    const chart = this as unknown as BarChartHost;
    chart.held = true;
  }

  resumeUpdates(): void {
    const chart = this as unknown as BarChartHost;
    chart.held = false;
    this.requestUpdate();
  }

  /** Removes the chart from the page and releases its observers. */
  destroy(): void {
    const chart = this as unknown as BarChartHost;
    this.emit('destroy', {});
    chart.remove();
  }
}
