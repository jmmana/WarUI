import { seriesColor } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { adjust, defaultFields, fromTrades, merge, readCandles, resample, validate, type WarCandlestickChartCandle } from './candle-data.js';
import type { WarCandlestickChartPattern } from './candle-patterns.js';
import { colorsOf, shapeTypes } from './candlestick-constants.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Executes readServerData for WarCandlestickChart. */
export function readServerData(host: CandlestickChartHost): void {
  const script = host.querySelector<HTMLScriptElement>(
    ':scope > script[type="application/json"][data-war-candles]',
  );
  if (!script || (Array.isArray(host.data) && host.data.length)) return;
  try {
    const parsed: unknown = JSON.parse(script.textContent ?? '[]');
    if (Array.isArray(parsed)) host.data = parsed;
  } catch (error) {
    host.emit('data-error', { message: String(error) });
  }
}

/** Computes up for WarCandlestickChart. */
export function up(host: CandlestickChartHost): string {
  return (
    host.upColor || `var(--war-candle-up, ${colorsOf[host.marketColors][0]})`
  );
}

/** Computes down for WarCandlestickChart. */
export function down(host: CandlestickChartHost): string {
  return (
    host.downColor ||
    `var(--war-candle-down, ${colorsOf[host.marketColors][1]})`
  );
}

/** Executes line for WarCandlestickChart. */
export function line(host: CandlestickChartHost, index: number): string {
  return (
    host.seriesColors?.[index] ??
    (index === 0 && host.brandColor ? host.brandColor : seriesColor(index))
  );
}

/** Executes time for WarCandlestickChart. */
export function time(host: CandlestickChartHost, t: number, long = false): string {
  const locale = host.resolvedLocale;
  const hour = host.hourCycle ? { hourCycle: host.hourCycle } : {};
  const intraday = host.series.length > 1 && host.step < 864e5;
  return new Intl.DateTimeFormat(locale, {
    timeZone: host.timeZone,
    ...(long || !intraday
      ? { year: 'numeric', month: 'short', day: 'numeric' }
      : {}),
    ...(intraday ? { hour: '2-digit', minute: '2-digit', ...hour } : {}),
  }).format(t);
}

/** Computes step for WarCandlestickChart. */
export function step(host: CandlestickChartHost): number {
  const s = host.series;
  return s.length > 1
    ? Math.min(...s.slice(1, 40).map((c, i) => c.t - s[i]!.t))
    : 864e5;
}

/** Executes local for WarCandlestickChart. */
export function local(host: CandlestickChartHost, t: number): { day: string; minutes: number; weekday: number } {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: host.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(t);
  const g = (k: string) => p.find((x) => x.type === k)!.value;
  return {
    day: `${g('year')}-${g('month')}-${g('day')}`,
    minutes: Number(g('hour')) * 60 + Number(g('minute')),
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
      g('weekday'),
    ),
  };
}

/** Executes inSession for WarCandlestickChart. */
export function inSession(host: CandlestickChartHost, t: number): boolean {
  const s = host.session;
  if (!s) return true;
  const l = host.local(t);
  const at = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  if (s.holidays?.includes(l.day)) return false;
  if (s.weekends !== false && (l.weekday === 0 || l.weekday === 6))
    return false;
  return l.minutes >= at(s.start) && l.minutes < at(s.end);
}

/** Executes buildMarks for WarCandlestickChart. */
/** Applies visible range slicing and level-of-detail candle merging. */
function sliceAndMergeCandles(host: CandlestickChartHost, shown: WarCandlestickChartCandle[], end: number): WarCandlestickChartCandle[] {
  let view = shown.slice(host.start, end);
  const lod =
    host.maxCandles && view.length > host.maxCandles
      ? Math.ceil(view.length / host.maxCandles)
      : 1;
  if (lod !== host.lod) {
    host.lod = lod;
    host.emit('lod-change', { merge: lod });
  }
  if (lod > 1) view = merge(view, lod);
  host.window = view;
  return view;
}

/** Maps visible window candles into WarChartMark objects. */
function createCandleMarks(host: CandlestickChartHost, view: WarCandlestickChartCandle[]): WarChartMark[] {
  const marks = view.map((c, i): WarChartMark => {
    const key = new Date(c.t).toISOString();
    return {
      key,
      label: host.time(c.t, true),
      value: c.c,
      color: host.colorOf(c, i),
      raw: {
        time: key,
        open: c.o,
        high: c.h,
        low: c.l,
        close: c.c,
        volume: c.v,
      },
    };
  });
  return marks;
}

/** Executes buildMarks. */
export function buildMarks(host: CandlestickChartHost, records: unknown[]): WarChartMark[] {
  const start = performance.now();
  host.warnings = [];
  host.indicators.forEach((i, n) => (i.id ??= `${i.type}-${n}`));
  const fields = { ...defaultFields, ...host.fields };
  let candles = host.trades
    ? fromTrades(host.trades, host.tradeFrame)
    : readCandles(
        host.adapter ? records.map(host.adapter) : records,
        fields,
        host.warnings,
      );
  candles = validate(candles, host.repair, host.warnings);
  if (host.adjustments) candles = adjust(candles, host.adjustments);
  if (host.session) candles = candles.filter((c) => host.inSession(c.t));
  candles = resample(candles, {
    frame: host.timeframe,
    weekStart: host.weekStart,
    fiscalStart: host.fiscalStart,
  });
  if (host.maxHistory && candles.length > host.maxHistory)
    candles = candles.slice(-host.maxHistory);
  host.raw = candles;
  host.series = host.shape(candles);
  host.results = new Map();
  for (const key of host.settled.keys())
    if (!host.indicators.includes(key)) host.settled.delete(key);
  const shown =
    host.replayAt === null
      ? host.series
      : host.series.slice(0, host.replayAt);
  const total = shown.length;
  const count = Math.max(2, Math.min(host.visibleCount, total || 2));
  const offset = Math.max(
    0,
    Math.min(host.offset, Math.max(0, total - count)),
  );
  const end = total - offset;
  host.start = Math.max(0, end - count);
  const view = sliceAndMergeCandles(host, shown, end);
  const marks = createCandleMarks(host, view);
  const report = host.warnings.join('\n');
  if (report && report !== host.reported)
    host.emit('data-warning', { warnings: host.getWarnings() });
  host.reported = report;
  host.watch(shown);
  host.cost = performance.now() - start;
  return marks;
}

/** Executes shape for WarCandlestickChart. */
export function shape(host: CandlestickChartHost, c: WarCandlestickChartCandle[]): WarCandlestickChartCandle[] {
  if (host.chartType === 'candles' || !shapeTypes.has(host.chartType))
    return c;
  const shapes = host.modules.shapes;
  if (!shapes) {
    // Drawn as plain candles until the module arrives, then drawn again.
    void host.loadModule('shapes');
    return c;
  }
  const size = host.brick || Math.max(1e-6, (c.at(-1)?.c ?? 100) * 0.01);
  switch (host.chartType) {
    case 'heikin':
      return shapes.heikinAshi(c);
    case 'renko':
      return shapes.renko(c, size);
    case 'range':
      return shapes.rangeBars(c, size * 2);
    default:
      return shapes.lineBreak(c);
  }
}

/** Executes detected for WarCandlestickChart. */
export function detected(host: CandlestickChartHost, candles: WarCandlestickChartCandle[],): { index: number; pattern: WarCandlestickChartPattern }[] {
  const module = host.modules.patterns;
  if (!module) {
    void host.loadModule('patterns');
    return [];
  }
  return module.detectPatterns(candles);
}

/** Executes colorOf for WarCandlestickChart. */
export function colorOf(host: CandlestickChartHost, c: WarCandlestickChartCandle, i: number): string {
  const custom = host.candleColor?.(c, host.start + i);
  if (custom) return custom;
  const before = host.window[i - 1] ?? host.series[host.start + i - 1];
  const rising =
    host.colorBy === 'previous' && before ? c.c >= before.c : c.c >= c.o;
  return rising ? host.up : host.down;
}
