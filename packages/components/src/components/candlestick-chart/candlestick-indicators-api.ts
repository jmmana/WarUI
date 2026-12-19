import { loadFeature } from '../../base/features.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import type { WarCandlestickChartIndicator, WarCandlestickChartIndicatorResult } from './candle-indicators.js';
import type { WarCandlestickChartPattern } from './candle-patterns.js';
import type { WarCandlestickChartDrawing } from './candlestick-types.js';
import { ownPane } from './candlestick-constants.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Executes addIndicator for WarCandlestickChart. */
export function addIndicator(host: CandlestickChartHost, indicator: WarCandlestickChartIndicator): string {
  const id = indicator.id ?? `${indicator.type}-${++host.ids}`;
  host.indicators = [...host.indicators, { ...indicator, id }];
  return id;
}

/** Executes removeIndicator for WarCandlestickChart. */
export function removeIndicator(host: CandlestickChartHost, id: string): void {
  host.indicators = host.indicators.filter((i) => i.id !== id);
}

/** Executes movePane for WarCandlestickChart. */
export function movePane(host: CandlestickChartHost, id: string, by: number): void {
  const list = [...host.indicators];
  const at = list.findIndex((i) => i.id === id);
  const to = Math.max(0, Math.min(list.length - 1, at + by));
  if (at < 0) return;
  list.splice(to, 0, list.splice(at, 1)[0]!);
  host.indicators = list;
}

/** Executes setPaneWeights for WarCandlestickChart. */
export function setPaneWeights(host: CandlestickChartHost, weights: number[]): void {
  host.paneWeights = weights;
}

/** Executes getPanes for WarCandlestickChart. */
export function getPanes(host: CandlestickChartHost) {
  return host.panes.map((p) => ({ ...p }));
}

/** Executes focusPane for WarCandlestickChart. */
export function focusPane(host: CandlestickChartHost, id: string): void {
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<SVGElement>(`[data-pane="${id}"]`)?.focus(),
  );
}

/** Executes indicator for WarCandlestickChart. */
export function indicator(host: CandlestickChartHost, i: WarCandlestickChartIndicator,): WarCandlestickChartIndicatorResult {
  const m = host.feature<typeof import('./features/indicators.js')>(
    'indicators',
  );
  return m
    ? m.indicator.call(host, i)
    : { pane: ownPane.has(i.type) ? 'own' : 'price', lines: [] };
}

/** Executes getIndicator for WarCandlestickChart. */
export function getIndicator(host: CandlestickChartHost, id: string,): Promise<WarCandlestickChartIndicatorResult | undefined> {
  return host.viaFeature('indicators', () => {
    const i = host.indicators.find((x) => x.id === id);
    return i && host.indicator(i);
  });
}

/** Executes viaFeature for WarCandlestickChart. */
export async function viaFeature<M, R>(host: CandlestickChartHost, name: string, fn: (module: M) => R): Promise<R> {
  return fn((host.feature<M>(name) ?? (await loadFeature<M>(host, name)))!);
}

/** Executes indexOf for WarCandlestickChart. */
export function indexOf(host: CandlestickChartHost, t: number): number {
  const s = host.series;
  if (!s.length) return 0;
  if (t >= s.at(-1)!.t) return s.length - 1 + (t - s.at(-1)!.t) / host.step;
  if (t <= s[0]!.t) return (t - s[0]!.t) / host.step;
  let lo = 0;
  let hi = s.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (s[mid]!.t <= t) lo = mid;
    else hi = mid;
  }
  return lo + (t - s[lo]!.t) / (s[hi]!.t - s[lo]!.t || 1);
}

/** Executes timeAt for WarCandlestickChart. */
export function timeAt(host: CandlestickChartHost, index: number): number {
  const s = host.series;
  const i = Math.round(index);
  if (i >= 0 && i < s.length) return s[i]!.t;
  return i < 0
    ? s[0]!.t + i * host.step
    : s.at(-1)!.t + (i - s.length + 1) * host.step;
}

/** Executes placePoint for WarCandlestickChart. */
export function placePoint(host: CandlestickChartHost, time: number, price: number): Promise<void> {
  return host.viaFeature('drawings', (m: typeof import('./features/drawings.js')) =>
    m.placePoint.call(host, time, price),
  );
}

/** Executes updateDrawing for WarCandlestickChart. */
export function updateDrawing(host: CandlestickChartHost, id: string, patch: Partial<WarCandlestickChartDrawing>): Promise<void> {
  return host.viaFeature('drawings', (m: typeof import('./features/drawings.js')) =>
    m.updateDrawing.call(host, id, patch),
  );
}

/** Executes removeDrawing for WarCandlestickChart. */
export function removeDrawing(host: CandlestickChartHost, id: string): Promise<void> {
  return host.viaFeature('drawings', (m: typeof import('./features/drawings.js')) =>
    m.removeDrawing.call(host, id),
  );
}

/** Executes getDrawings for WarCandlestickChart. */
export function getDrawings(host: CandlestickChartHost): Promise<WarCandlestickChartDrawing[]> {
  return host.viaFeature('drawings', (m: typeof import('./features/drawings.js')) =>
    m.getDrawings.call(host),
  );
}

/** Executes getPatterns for WarCandlestickChart. */
export function getPatterns(host: CandlestickChartHost): { time: string; pattern: WarCandlestickChartPattern }[] {
  return host.detected(host.window).map((p) => ({
    time: new Date(host.window[p.index]!.t).toISOString(),
    pattern: p.pattern,
  }));
}

/** Executes sonify for WarCandlestickChart. */
export function sonify(host: CandlestickChartHost): number[] {
  const closes = host.window.map((c) => c.c);
  const low = Math.min(...closes);
  const high = Math.max(...closes);
  const tones = closes.map((c) =>
    Math.round(220 + ((c - low) / (high - low || 1)) * 660),
  );
  const Audio = globalThis.AudioContext;
  if (Audio) {
    const audio = new Audio();
    tones.forEach((tone, i) => {
      const osc = audio.createOscillator();
      osc.frequency.value = tone;
      osc.connect(audio.destination);
      osc.start(audio.currentTime + i * 0.08);
      osc.stop(audio.currentTime + i * 0.08 + 0.06);
    });
    setTimeout(() => void audio.close(), tones.length * 80 + 300);
  }
  return tones;
}

/** Executes describe for WarCandlestickChart. */
export function describe(host: CandlestickChartHost, mark: WarChartMark): string {
  const r = mark.raw as Record<string, number | string>;
  const open = Number(r['open']);
  const close = Number(r['close']);
  const change = open ? ((close - open) / open) * 100 : 0;
  const values: Record<string, string> = {
    time: mark.label,
    open: host.formatValue(open),
    high: host.formatValue(Number(r['high'])),
    low: host.formatValue(Number(r['low'])),
    close: host.formatValue(close),
    volume: host.formatValue(Number(r['volume'])),
    change: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
  };
  if (host.candleTemplate)
    return host.candleTemplate.replace(
      /\{(\w+)\}/g,
      (a, k: string) => values[k] ?? a,
    );
  return `${values['time']}: open ${values['open']}, high ${values['high']}, low ${values['low']}, close ${values['close']}, ${close >= open ? 'rising' : 'falling'} ${values['change']}, volume ${values['volume']}`;
}

/** Executes describeCandle for WarCandlestickChart. */
export function describeCandle(host: CandlestickChartHost, key: string): string {
  const mark = host.marks.find((m) => m.key === key);
  return mark ? host.describe(mark) : '';
}

/** Executes tooltipContent for WarCandlestickChart. */
export function tooltipContent(host: CandlestickChartHost, mark: WarChartMark): unknown {
  if (host.tooltipTemplate) return host.tooltipTemplate(mark.raw, mark.key);
  return host.tooltipFormat ? host.tooltipFormat(mark) : host.describe(mark);
}

/** Executes getTableData for WarCandlestickChart. */
export function getTableData(host: CandlestickChartHost): WarChartTableData {
  return {
    header: ['Time', 'Open', 'High', 'Low', 'Close', 'Volume'],
    rows: host.marks.map((m) => {
      const r = m.raw as Record<string, number>;
      return {
        key: m.key,
        datum: m.raw,
        category: m.label,
        values: [
          r['open']!,
          r['high']!,
          r['low']!,
          r['close']!,
          r['volume']!,
        ],
      };
    }),
  };
}

/** Executes getSummary for WarCandlestickChart. */
export function getSummary(host: CandlestickChartHost): string {
  const w = host.window;
  if (!w.length) return '';
  const first = w[0]!;
  const last = w.at(-1)!;
  const change = ((last.c - first.o) / first.o) * 100;
  return `${host.symbol || 'Price'} from ${host.time(first.t, true)} to ${host.time(last.t, true)}: ${host.formatValue(first.o)} to ${host.formatValue(last.c)}, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change).toFixed(1)}%. High ${host.formatValue(Math.max(...w.map((c) => c.h)))}, low ${host.formatValue(Math.min(...w.map((c) => c.l)))}.`;
}

/** Executes indicatorName for WarCandlestickChart. */
export function indicatorName(host: CandlestickChartHost, type: string): string {
  return host.names?.[type] ?? type.toUpperCase();
}
