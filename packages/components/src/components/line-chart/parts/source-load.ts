import type { LineChartHost } from '../line-chart-host.js';
import { applyAppendedPoints } from '../line-chart-point-data.js';

/** Runs the `source` again (retry after an error, or a new view). */
export async function loadChartData(chart: LineChartHost): Promise<void> {
  const token = ++chart.sourceToken;
  chart.unsubscribe?.();
  chart.unsubscribe = undefined;
  const src = chart.source;
  if (src === undefined || src === null) {
    chart.sourceState = { status: 'idle' };
    return;
  }
  const mode = chart.dataOptions?.sourceMode ?? 'replace';
  const apply = (rows: unknown) => {
    if (token !== chart.sourceToken) return;
    const list = Array.isArray(rows) ? rows : rows === undefined ? [] : [rows];
    if (mode === 'append') applyAppendedPoints(chart, list);
    else chart.data = rows as unknown[];
  };
  chart.sourceState = { status: 'loading' };
  try {
    const value =
      typeof src === 'function'
        ? (src as (c: { resolution: number; signal: AbortSignal }) => unknown)({
            resolution: chart.chartWidth,
            signal: new AbortController().signal,
          })
        : src;
    const sub = value as {
      subscribe?: (cb: (v: unknown) => void) => unknown;
      [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
      then?: unknown;
    };
    if (typeof sub?.then === 'function') {
      const rows = await (value as Promise<unknown>);
      apply(rows);
    } else if (typeof sub?.subscribe === 'function') {
      const off = sub.subscribe((v) => apply(v));
      chart.unsubscribe = () => {
        if (typeof off === 'function') (off as () => void)();
        else (off as { unsubscribe?: () => void } | undefined)?.unsubscribe?.();
      };
    } else if (typeof sub?.[Symbol.asyncIterator] === 'function') {
      chart.sourceState = { status: 'ready' };
      for await (const v of value as AsyncIterable<unknown>) apply(v);
      return;
    } else apply(value);
    if (token === chart.sourceToken) chart.sourceState = { status: 'ready' };
  } catch (error) {
    if (token === chart.sourceToken)
      chart.sourceState = { status: 'error', error };
  }
}
