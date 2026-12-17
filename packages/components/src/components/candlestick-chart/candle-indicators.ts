import type { WarCandlestickChartCandle } from './candle-data.js';

export type WarCandlestickChartIndicatorType =
  | 'sma'
  | 'ema'
  | 'bollinger'
  | 'vwap'
  | 'rsi'
  | 'macd'
  | 'stochastic'
  | 'atr'
  | 'ichimoku'
  | 'profile'
  | 'custom';

export interface WarCandlestickChartIndicator {
  id?: string;
  type: WarCandlestickChartIndicatorType;
  period?: number;
  /** Standard deviations of bollinger bands. */
  deviations?: number;
  /** Frame of the candles it is computed on, such as `1d`. */
  frame?: string;
  /** For `custom`: one value per candle. */
  compute?: (candles: WarCandlestickChartCandle[]) => (number | null)[];
  label?: string;
  color?: string;
}

export interface WarCandlestickChartIndicatorLine {
  name: string;
  values: (number | null)[];
  style?: 'line' | 'bars' | 'band';
  color?: number;
}

export interface WarCandlestickChartIndicatorResult {
  /** `price` shares the main pane; otherwise the indicator has its own. */
  pane: 'price' | 'own';
  range?: [number, number];
  guides?: number[];
  lines: WarCandlestickChartIndicatorLine[];
  /** Volume at price: price level and volume. */
  profile?: { price: number; volume: number }[];
  cloud?: { a: (number | null)[]; b: (number | null)[] };
}

const nulls = (n: number) => Array<number | null>(n).fill(null);

export function sma(values: number[], period: number): (number | null)[] {
  const out = nulls(values.length);
  let sum = 0;
  values.forEach((v, i) => {
    sum += v;
    if (i >= period) sum -= values[i - period]!;
    if (i >= period - 1) out[i] = sum / period;
  });
  return out;
}

export function ema(values: number[], period: number): (number | null)[] {
  const out = nulls(values.length);
  const k = 2 / (period + 1);
  let prev: number | null = null;
  values.forEach((v, i) => {
    if (i < period - 1) return;
    prev =
      prev === null
        ? values.slice(0, period).reduce((a, b) => a + b, 0) / period
        : v * k + prev * (1 - k);
    out[i] = prev;
  });
  return out;
}

const highest = (v: number[], i: number, p: number) =>
  Math.max(...v.slice(Math.max(0, i - p + 1), i + 1));
const lowest = (v: number[], i: number, p: number) =>
  Math.min(...v.slice(Math.max(0, i - p + 1), i + 1));

function trueRange(c: WarCandlestickChartCandle[]): number[] {
  return c.map((x, i) =>
    i
      ? Math.max(
          x.h - x.l,
          Math.abs(x.h - c[i - 1]!.c),
          Math.abs(x.l - c[i - 1]!.c),
        )
      : x.h - x.l,
  );
}

/** Computes Bollinger Bands (mid, upper, lower). */
function computeBollinger(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const n = p ?? 20;
    const mid = sma(close, n);
    const sd = close.map((_, k) => {
      if (k < n - 1) return null;
      const m = mid[k]!;
      return Math.sqrt(
        close.slice(k - n + 1, k + 1).reduce((s, v) => s + (v - m) ** 2, 0) / n,
      );
    });
    const d = i.deviations ?? 2;
    const band = (sign: number) =>
      mid.map((m, k) => (m === null ? null : m + sign * d * sd[k]!));
    return {
      pane: 'price',
      lines: [
        { name: 'Upper', values: band(1) },
        { name: 'Middle', values: mid },
        { name: 'Lower', values: band(-1) },
      ],
      cloud: { a: band(1), b: band(-1) },
    };
}
/** Computes cumulative Volume Weighted Average Price (VWAP). */
function computeVwap(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    let pv = 0;
    let vol = 0;
    return {
      pane: 'price',
      lines: [
        {
          name: 'VWAP',
          values: c.map((x) => {
            pv += ((x.h + x.l + x.c) / 3) * x.v;
            vol += x.v;
            return vol ? pv / vol : null;
          }),
        },
      ],
    };
}
/** Computes Relative Strength Index (RSI). */
function computeRsi(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const n = p ?? 14;
    const values = nulls(c.length);
    let gain = 0;
    let loss = 0;
    close.forEach((v, k) => {
      if (!k) return;
      const d = v - close[k - 1]!;
      if (k <= n) {
        gain += Math.max(d, 0) / n;
        loss += Math.max(-d, 0) / n;
      } else {
        gain = (gain * (n - 1) + Math.max(d, 0)) / n;
        loss = (loss * (n - 1) + Math.max(-d, 0)) / n;
      }
      if (k >= n) values[k] = loss ? 100 - 100 / (1 + gain / loss) : 100;
    });
    return {
      pane: 'own',
      range: [0, 100],
      guides: [30, 70],
      lines: [{ name: `RSI ${n}`, values }],
    };
}
/** Computes Moving Average Convergence Divergence (MACD). */
function computeMacd(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const fast = ema(close, 12);
    const slow = ema(close, 26);
    const line = fast.map((f, k) =>
      f === null || slow[k] === null ? null : f - slow[k]!,
    );
    const first = line.findIndex((v) => v !== null);
    const sig = nulls(c.length);
    const tail = ema(
      line.slice(Math.max(first, 0)).map((v) => v ?? 0),
      9,
    );
    tail.forEach((v, k) => (sig[k + Math.max(first, 0)] = v));
    return {
      pane: 'own',
      guides: [0],
      lines: [
        {
          name: 'Histogram',
          style: 'bars',
          values: line.map((v, k) =>
            v === null || sig[k] === null ? null : v - sig[k]!,
          ),
        },
        { name: 'MACD', values: line },
        { name: 'Signal', values: sig, color: 3 },
      ],
    };
}
/** Computes Stochastic %K and %D oscillator. */
function computeStochastic(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const n = p ?? 14;
    const hi = c.map((x) => x.h);
    const lo = c.map((x) => x.l);
    const k = close.map((v, at) =>
      at < n - 1
        ? null
        : ((v - lowest(lo, at, n)) /
            (highest(hi, at, n) - lowest(lo, at, n) || 1)) *
          100,
    );
    return {
      pane: 'own',
      range: [0, 100],
      guides: [20, 80],
      lines: [
        { name: '%K', values: k },
        {
          name: '%D',
          values: sma(
            k.map((v) => v ?? 0),
            3,
          ).map((v, at) => (k[at] === null ? null : v)),
          color: 3,
        },
      ],
    };
}
/** Computes Ichimoku Cloud lines. */
function computeIchimoku(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const hi = c.map((x) => x.h);
    const lo = c.map((x) => x.l);
    const mid = (n: number) =>
      c.map((_, k) =>
        k < n - 1 ? null : (highest(hi, k, n) + lowest(lo, k, n)) / 2,
      );
    const tenkan = mid(9);
    const kijun = mid(26);
    const a = tenkan.map((t, k) =>
      t === null || kijun[k] === null ? null : (t + kijun[k]!) / 2,
    );
    const b = mid(52);
    return {
      pane: 'price',
      lines: [
        { name: 'Tenkan', values: tenkan },
        { name: 'Kijun', values: kijun, color: 3 },
      ],
      cloud: { a, b },
    };
}
/** Computes volume-by-price profile. */
function computeVolumeProfile(i: WarCandlestickChartIndicator, c: WarCandlestickChartCandle[], close: number[], p: number | undefined): WarCandlestickChartIndicatorResult {
    const low = Math.min(...c.map((x) => x.l));
    const high = Math.max(...c.map((x) => x.h));
    const n = p ?? 16;
    const step = (high - low) / n || 1;
    const volume = Array<number>(n).fill(0);
    for (const x of c)
      volume[Math.min(n - 1, Math.floor(((x.h + x.l) / 2 - low) / step))]! +=
        x.v;
    return {
      pane: 'price',
      lines: [],
      profile: volume.map((v, k) => ({
        price: low + (k + 0.5) * step,
        volume: v,
      })),
    };
}
export function computeIndicator(
  i: WarCandlestickChartIndicator,
  c: WarCandlestickChartCandle[],
): WarCandlestickChartIndicatorResult {
  const close = c.map((x) => x.c);
  const p = i.period;
  if (i.type === 'sma')
    return {
      pane: 'price',
      lines: [{ name: `SMA ${p ?? 20}`, values: sma(close, p ?? 20) }],
    };
  if (i.type === 'ema')
    return {
      pane: 'price',
      lines: [{ name: `EMA ${p ?? 20}`, values: ema(close, p ?? 20) }],
    };
  if (i.type === 'bollinger') return computeBollinger(i, c, close, p);
  if (i.type === 'vwap') return computeVwap(i, c, close, p);
  if (i.type === 'rsi') return computeRsi(i, c, close, p);
  if (i.type === 'macd') return computeMacd(i, c, close, p);
  if (i.type === 'stochastic') return computeStochastic(i, c, close, p);
  if (i.type === 'atr') {
    const n = p ?? 14;
    return {
      pane: 'own',
      lines: [{ name: `ATR ${n}`, values: sma(trueRange(c), n) }],
    };
  }
  if (i.type === 'ichimoku') return computeIchimoku(i, c, close, p);
  if (i.type === 'profile') return computeVolumeProfile(i, c, close, p);
  return {
    pane: 'own',
    lines: [
      { name: i.label ?? 'Custom', values: i.compute?.(c) ?? nulls(c.length) },
    ],
  };
}
