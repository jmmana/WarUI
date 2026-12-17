import { svg } from 'lit';
import { merge, type WarCandlestickChartCandle } from './candle-data.js';
import { moduleLoaders, type WarCandlestickChartModuleName } from './candle-modules.js';
import { paintCandles } from './candle-canvas.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Executes rendererUsed for WarCandlestickChart. */
export function rendererUsed(host: CandlestickChartHost, count = host.window.length): 'svg' | 'canvas' {
  if (host.renderer === 'svg') return 'svg';
  if (host.renderer === 'auto')
    return count > host.autoThreshold ? 'canvas' : 'svg';
  return 'canvas';
}

/** Executes paintCanvas for WarCandlestickChart. */
export function paintCanvas(host: CandlestickChartHost): void {
  const plot = host.renderRoot.querySelector<HTMLElement>('.plot');
  let canvas = plot?.querySelector<HTMLCanvasElement>('canvas.candles');
  if (!plot || !host.paintItems.length) {
    canvas?.remove();
    return;
  }
  const svgEl = plot.querySelector('svg');
  if (!canvas) {
    canvas = plot.ownerDocument.createElement('canvas');
    canvas.className = 'candles';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;top:0;pointer-events:none';
    plot.insertBefore(canvas, svgEl);
  }
  const { width, height } = host.paintSize;
  const ratio = globalThis.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.style.left = `${svgEl ? svgEl.getBoundingClientRect().left - plot.getBoundingClientRect().left : 0}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  host.colorProbe ??= plot.ownerDocument.createElement('span');
  plot.append(host.colorProbe);
  const probe = host.colorProbe;
  const cache = new Map<string, string>();
  const resolve = (color: string) => {
    let value = cache.get(color);
    if (!value) {
      probe.style.color = color;
      value = getComputedStyle(probe).color || color;
      cache.set(color, value);
    }
    return value;
  };
  paintCandles(
    ctx,
    host.paintItems,
    { width, height, ratio },
    {
      wick: host.wickWidth,
      resolve,
      surface: resolve('var(--war-color-surface, Canvas)'),
    },
  );
  probe.remove();
}

/** Executes loadModule for WarCandlestickChart. */
export function loadModule(host: CandlestickChartHost, name: WarCandlestickChartModuleName): Promise<void> {
  const known = host.pendingModules.get(name);
  if (known) return known;
  const loading = moduleLoaders[name]().then((module) => {
    (host.modules as Record<string, unknown>)[name] = module;
    host.emit('module-loaded', { name });
    host.requestUpdate();
  });
  host.pendingModules.set(name, loading);
  return loading;
}

/** Executes loadedModules for WarCandlestickChart. */
export function loadedModules(host: CandlestickChartHost): WarCandlestickChartModuleName[] {
  return Object.keys(host.modules) as WarCandlestickChartModuleName[];
}

/** Executes watch for WarCandlestickChart. */
/** Announces significant price changes via the chart live region when threshold is exceeded. */
function announceCandlePriceChange(host: CandlestickChartHost, last: WarCandlestickChartCandle): void {
  const change = host.announcedAt.price
    ? (Math.abs(last.c - host.announcedAt.price) / host.announcedAt.price) *
      100
    : 0;
  if (
    host.announceThreshold &&
    host.hasUpdated &&
    change >= host.announceThreshold &&
    Date.now() - host.announcedAt.time >= host.announceInterval
  ) {
    (host as unknown as { announcement: string }).announcement =
      `${host.symbol || 'Price'} ${host.formatValue(last.c)}, ${change.toFixed(1)}% since the last announcement`;
  }
  if (!host.announcedAt.price || change >= host.announceThreshold)
    host.announcedAt = { time: Date.now(), price: last.c };

}

/** Executes watch. */
export function watch(host: CandlestickChartHost, shown: WarCandlestickChartCandle[]): void {
  const last = shown.at(-1);
  if (!last) return;
  for (const alert of host.alerts ?? []) {
    const level = alert.level;
    const value = (c: WarCandlestickChartCandle[]) => {
      if (alert.source === 'price') return c.at(-1)?.c;
      const ind = host.indicators.find((i) => i.id === alert.source);
      const compute = host.feature<
        typeof import('./features/indicators.js')
      >('indicators')?.computeIndicator;
      return ind && compute
        ? (compute(ind, c).lines[0]?.values.at(-1) ?? undefined)
        : undefined;
    };
    const now = value(shown);
    const before = shown.length > 1 ? value(shown.slice(0, -1)) : undefined;
    if (now === undefined || now === null) continue;
    const hit =
      alert.condition === 'above'
        ? now > level
        : alert.condition === 'below'
          ? now < level
          : before !== undefined &&
            before !== null &&
            (alert.condition === 'crosses-above'
              ? before <= level && now > level
              : before >= level && now < level);
    const key = `${alert.id}@${last.t}`;
    if (hit && !host.fired.has(key)) {
      host.fired.add(key);
      if (host.hasUpdated)
        host.emit('alert', {
          id: alert.id,
          condition: alert.condition,
          level,
          value: now,
        });
    }
  }
  announceCandlePriceChange(host, last);
}

/** Executes getWarnings for WarCandlestickChart. */
export function getWarnings(host: CandlestickChartHost): string[] {
  return [...host.warnings];
}

/** Executes getCandles for WarCandlestickChart. */
export function getCandles(host: CandlestickChartHost): WarCandlestickChartCandle[] {
  return host.raw.map((c) => ({ ...c }));
}

/** Executes getCandleAt for WarCandlestickChart. */
export function getCandleAt(host: CandlestickChartHost, at: number | string): WarCandlestickChartCandle | undefined {
  const c =
    typeof at === 'number'
      ? host.series[at]
      : host.series.find((x) => x.t === Date.parse(at));
  return c && { ...c };
}

/** Executes getMetrics for WarCandlestickChart. */
export function getMetrics(host: CandlestickChartHost): { candles: number; rendered: number; renders: number; prepareMs: number; indicatorsComputed: number; merge: number; } {
  return {
    candles: host.series.length,
    rendered: host.window.length,
    renders: host.renders,
    prepareMs: host.cost,
    indicatorsComputed: host.computed,
    merge: host.lod,
  };
}

/** Executes cancel for WarCandlestickChart. */
export function cancel(host: CandlestickChartHost): void {
  const had = host.jobs.size;
  host.jobs.clear();
  host.channel?.terminate?.();
  host.channel = undefined;
  if (had)
    host.emit('progress', {
      done: host.jobDone,
      total: host.jobTotal,
      cancelled: true,
    });
}

/** Executes pendingIndicators for WarCandlestickChart. */
export function pendingIndicators(host: CandlestickChartHost): number {
  return host.jobs.size;
}

/** Executes indicatorStats for WarCandlestickChart. */
export function indicatorStats(host: CandlestickChartHost): { full: number; incremental: number; lastBars: number; worker: number; } {
  return { ...host.stats };
}

/** Executes getMemory for WarCandlestickChart. */
export function getMemory(host: CandlestickChartHost): { candles: number; indicatorValues: number } {
  let values = 0;
  for (const r of host.results.values())
    values += r.lines.reduce((s, l) => s + l.values.length, 0);
  return { candles: host.raw.length, indicatorValues: values };
}

/** Executes dispose for WarCandlestickChart. */
export function dispose(host: CandlestickChartHost): void {
  host.replayStop();
  clearTimeout(host.throttled);
  host.results.clear();
  host.settled.clear();
  host.raw = host.series = host.window = [];
  host.data = [];
}

/** Executes record for WarCandlestickChart. */
export function record(host: CandlestickChartHost, c: WarCandlestickChartCandle) {
  return {
    time: new Date(c.t).toISOString(),
    open: c.o,
    high: c.h,
    low: c.l,
    close: c.c,
    volume: c.v,
  };
}
