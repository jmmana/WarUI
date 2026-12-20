import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';

/** Executes updateTick for WarCandlestickChart. */
export function updateTick(host: CandlestickChartHost, price: number, volume = 0, time = Date.now()): void {
  const list = [...host.data];
  const raw = host.raw.at(-1);
  const ms = host.step;
  const bucket = Math.floor(time / ms) * ms;
  if (raw && raw.t === bucket) {
    list[list.length - 1] = host.record({
      ...raw,
      h: Math.max(raw.h, price),
      l: Math.min(raw.l, price),
      c: price,
      v: raw.v + volume,
    });
  } else
    list.push(
      host.record({
        t: bucket,
        o: price,
        h: price,
        l: price,
        c: price,
        v: volume,
      }),
    );
  host.push(list);
}

/** Executes backfill for WarCandlestickChart. */
export function backfill(host: CandlestickChartHost, records: unknown[]): void {
  host.push([...records, ...host.data]);
}

/** Executes push for WarCandlestickChart. */
export function push(host: CandlestickChartHost, list: unknown[]): void {
  const wait = host.maxUpdateRate - (Date.now() - host.lastPush);
  if (wait > 0) {
    host.pendingData = list;
    host.throttled ??= setTimeout(() => {
      host.throttled = undefined;
      host.lastPush = Date.now();
      host.data = host.pendingData ?? host.data;
    }, wait);
    return;
  }
  host.lastPush = Date.now();
  host.data = list;
}

/** Executes setRange for WarCandlestickChart. */
export function setRange(host: CandlestickChartHost, spec: string): void {
  const days: Record<string, number> = {
    '1D': 1,
    '1W': 7,
    '1M': 30,
    '3M': 91,
    '6M': 182,
    '1Y': 365,
  };
  const last = host.series.at(-1);
  if (!last) return;
  const from =
    spec === 'ALL' ? -Infinity : last.t - (days[spec] ?? 30) * 864e5;
  host.visibleCount = Math.max(
    2,
    host.series.filter((c) => c.t >= from).length,
  );
  host.offset = 0;
  host.emit('range-change', {
    count: host.visibleCount,
    offset: 0,
    range: spec,
  });
}

/** Executes scrollToLatest for WarCandlestickChart. */
export function scrollToLatest(host: CandlestickChartHost): void {
  host.offset = 0;
  host.emit('range-change', { count: host.visibleCount, offset: 0 });
}

/** Executes zoomBy for WarCandlestickChart. */
export function zoomBy(host: CandlestickChartHost, factor: number): void {
  host.visibleCount = Math.max(
    5,
    Math.min(host.series.length, Math.round(host.visibleCount * factor)),
  );
  host.emit('range-change', {
    count: host.visibleCount,
    offset: host.offset,
  });
}

/** Executes panBy for WarCandlestickChart. */
export function panBy(host: CandlestickChartHost, bars: number): void {
  host.offset = Math.max(
    0,
    Math.min(host.series.length - host.visibleCount, host.offset + bars),
  );
  host.emit('range-change', {
    count: host.visibleCount,
    offset: host.offset,
  });
}

/** Executes replayStart for WarCandlestickChart. */
export function replayStart(host: CandlestickChartHost, at = Math.floor(host.series.length / 2)): void {
  host.replayAt = at;
  host.offset = 0;
}

/** Executes replayStep for WarCandlestickChart. */
export function replayStep(host: CandlestickChartHost): void {
  if (host.replayAt === null) return;
  if (host.replayAt >= host.series.length) return host.replayStop();
  host.replayAt++;
}

/** Executes replayPlay for WarCandlestickChart. */
export function replayPlay(host: CandlestickChartHost, interval = 500): void {
  if (host.replayAt === null) host.replayStart();
  clearInterval(host.replayTimer);
  host.replayTimer = setInterval(() => {
    host.replayStep();
    if (host.replayAt === null) clearInterval(host.replayTimer);
  }, interval);
}

/** Executes replayStop for WarCandlestickChart. */
export function replayStop(host: CandlestickChartHost): void {
  clearInterval(host.replayTimer);
  host.replayTimer = undefined;
  host.replayAt = null;
}

/** Executes getLayout for WarCandlestickChart. */
export function getLayout(host: CandlestickChartHost) {
  return {
    chartType: host.chartType,
    scaleType: host.scaleType,
    timeframe: host.timeframe,
    volumeMode: host.volumeMode,
    indicators: host.indicators.map((i) => ({ ...i, compute: undefined })),
    drawings: host.drawings,
    paneWeights: host.paneWeights,
    visibleCount: host.visibleCount,
    offset: host.offset,
  };
}

/** Executes setLayout for WarCandlestickChart. */
export function setLayout(host: CandlestickChartHost, layout: Partial<ReturnType<WarCandlestickChart['getLayout']>>,): void {
  Object.assign(host, layout);
}

/** Executes exportTheme for WarCandlestickChart. */
export function exportTheme(host: CandlestickChartHost): Record<string, unknown> {
  const {
    marketColors,
    upColor,
    downColor,
    brandColor,
    density,
    seriesColors,
  } = host;
  return {
    version: 1,
    marketColors,
    upColor,
    downColor,
    brandColor,
    density,
    seriesColors,
  };
}

/** Executes importTheme for WarCandlestickChart. */
export function importTheme(host: CandlestickChartHost, theme: Record<string, unknown>): void {
  const rest = { ...theme };
  delete rest['version'];
  Object.assign(host, rest);
}
