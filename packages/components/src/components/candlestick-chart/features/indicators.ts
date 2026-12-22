/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
// Indicator maths, caching, incremental updates and worker jobs. Moved verbatim from the core.
import {
  computeIndicator,
  type WarCandlestickChartIndicator,
  type WarCandlestickChartIndicatorResult,
} from '../candle-indicators.js';
import { sameCandles, updateTail } from '../candle-incremental.js';
import {
  isTransferable,
  type CandleWorkerReply,
  type CandleWorkerRequest,
} from '../candle-worker-core.js';
import { resample, type WarCandlestickChartCandle } from '../candle-data.js';
import type { CandleWorkerLike } from '../war-candlestick-chart.js';

export { computeIndicator };
export {
  renderOwnPaneIndicators,
  renderPriceIndicators,
} from '../candlestick-draw-indicators.js';
type H = any;
const ownPane = new Set(['rsi', 'macd', 'stochastic', 'atr']);

export function openChannel(this: H): CandleWorkerLike | undefined {
  if (this.channel) return this.channel;
  try {
    this.channel =
      (this.workerFactory?.() as CandleWorkerLike | undefined) ??
      (typeof Worker === 'undefined'
        ? undefined
        : new Worker(new URL('../candle-worker.js', import.meta.url), {
            type: 'module',
          }));
  } catch {
    this.channel = undefined;
  }
  this.channel?.addEventListener('message', (event: any) =>
    jobFinished.call(this, event.data),
  );
  return this.channel;
}

export function startJob(
  this: H,
  i: WarCandlestickChartIndicator,
  key: string,
  candles: WarCandlestickChartCandle[],
): boolean {
  for (const job of this.jobs.values())
    if (
      job.indicator === i &&
      job.key === key &&
      sameCandles(job.candles, candles)
    )
      return true;
  const channel = openChannel.call(this);
  if (!channel) return false;
  const id = ++this.jobIds;
  // An older request for the same indicator is no longer wanted.
  for (const [old, job] of this.jobs)
    if (job.indicator === i) this.jobs.delete(old);
  this.jobs.set(id, { indicator: i, key, candles });
  if (this.jobs.size === 1) {
    this.jobTotal = 0;
    this.jobDone = 0;
  }
  this.jobTotal++;
  channel.postMessage({
    id,
    indicator: i,
    candles,
  } satisfies CandleWorkerRequest);
  return true;
}

export function jobFinished(this: H, reply: CandleWorkerReply): void {
  const job = this.jobs.get(reply.id);
  if (!job) return; // cancelled or replaced
  this.jobs.delete(reply.id);
  this.jobDone++;
  if ('result' in reply) {
    this.settled.set(job.indicator, {
      key: job.key,
      candles: job.candles,
      result: reply.result,
    });
    this.stats.worker++;
    this.computed++;
    this.requestUpdate();
  } else this.emit('data-error', { message: reply.error });
  this.emit('progress', { done: this.jobDone, total: this.jobTotal });
}

/** Projects a resampled timeframe indicator result back onto the chart's base series. */
function remapIndicatorFrame(series: readonly any[], base: readonly any[], result: WarCandlestickChartIndicatorResult): WarCandlestickChartIndicatorResult {
  const at = (t: number) => {
    let k = -1;
    base.forEach((b: any, n: number) => b.t <= t && (k = n));
    return k;
  };
  const map = <T>(v: T[]) => series.map((c: any) => v[at(c.t)] ?? null);
  return {
    ...result,
    lines: result.lines.map((l: any) => ({ ...l, values: map<number | null>(l.values) })),
  };
}

export function indicator(
  this: H,
  i: WarCandlestickChartIndicator,
): WarCandlestickChartIndicatorResult {
  let result = this.results.get(i);
  if (result) return result;
  const base = i.frame
    ? resample(this.raw, {
        frame: i.frame,
        weekStart: this.weekStart,
        fiscalStart: this.fiscalStart,
      })
    : this.series;
  const key = `${i.type}|${i.period}|${i.deviations}|${i.frame}`;
  const before = this.settled.get(i);
  // The same candles as the last time (a redraw): nothing to compute.
  if (before?.key === key && sameCandles(before.candles, base)) {
    this.results.set(i, before.result);
    return before.result;
  }
  const tail =
    this.incremental && before?.key === key
      ? updateTail(i, before.candles, base, before.result)
      : null;
  if (tail) {
    result = tail;
    this.stats.incremental++;
    this.stats.lastBars += 1;
  } else if (
    this.worker &&
    !i.frame &&
    isTransferable(i) &&
    startJob.call(this, i, key, base)
  ) {
    // The answer arrives later; draw without this indicator for now.
    return { pane: ownPane.has(i.type) ? 'own' : 'price', lines: [] };
  } else {
    result = computeIndicator(i, base);
    this.computed++;
    this.stats.full++;
  }
  if (!i.frame && i.type !== 'custom')
    this.settled.set(i, { key, candles: base, result });
  if (i.frame) result = remapIndicatorFrame(this.series, base, result);
  this.results.set(i, result);
  return result;
}
