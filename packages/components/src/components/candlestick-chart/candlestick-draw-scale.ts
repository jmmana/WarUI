import type { WarCandlestickChartCandle } from './candle-data.js';
import type { WarCandlestickChartIndicator, WarCandlestickChartIndicatorResult } from './candle-indicators.js';
import { html, nothing, svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defaultFields, readCandles } from './candle-data.js';
import type { CandlestickChartHost } from './candlestick-host.js';
import type { WarCandlestickChart } from './war-candlestick-chart.js';


export interface CandlePaneLayout {
  w: WarCandlestickChartCandle[]; left: boolean; axisW: number; navH: number; timeH: number;
  x0: number; width: number; slots: number; slot: number;
  xs: { x: number; w: number }[]; xAt: (i: number) => number;
  own: WarCandlestickChartIndicator[]; main: { id: string; top: number; height: number };
  paneLabel: (id: string) => string;
}

export interface CandlePriceScale {
  visibleIndicators: WarCandlestickChartIndicatorResult[];
  slice: (v: (number | null)[]) => (number | null)[];
  ref: number; f: (p: number) => number; inv: (v: number) => number;
  compared: { name: string; values: (number | null)[] }[];
  lo: number; hi: number; py: (p: number) => number;
  axisX: number; anchor: 'start' | 'end'; fmt: (v: number) => string; num: string;
}

/** Computes pane heights, indicator panes, and pane label resolver. */
function computeCandlePanes(host: CandlestickChartHost, box: ChartBox, navH: number, timeH: number) {
  // Panes.
  const own = host.indicators.filter((i) => host.indicator(i).pane === 'own');
  const ids = [
    'price',
    ...(host.volumeMode === 'pane' ? ['volume'] : []),
    ...own.map((i) => i.id ?? ''),
  ];
  const weights = ids.map((_, i) => host.paneWeights?.[i] ?? (i ? 1 : 3));
  const avail = box.height - timeH - navH - 4;
  const total = weights.reduce((a, b) => a + b, 0);
  let y = 2;
  host.panes = ids.map((id, i) => {
    const height = (weights[i]! / total) * avail;
    const pane = { id, top: y, height: height - 4 };
    y += height;
    return pane;
  });
  const main = host.panes[0]!;
  const paneLabel = (id: string) => {
    if (id === 'price') return `${host.symbol || 'Price'} pane`;
    if (id === 'volume') return 'Volume pane';
    const ind = own.find((i) => i.id === id)!;
    return `${ind.label ?? host.indicatorName(ind.type)} pane`;
  };

  return { own, main, paneLabel };
}

/** Computes horizontal candle slots, pane geometry, and pane labels. */
export function computeCandleLayout(host: CandlestickChartHost, box: ChartBox): CandlePaneLayout {
  const w = host.window;
  const left = host.priceAxis === 'left';
  const axisW = 58;
  const navH = host.navigator ? 40 : 0;
  const timeH = 20;
  const x0 = left ? axisW : 4;
  const width = box.width - axisW - 4;
  const slots = w.length + host.futureBars;
  const slot = width / Math.max(1, slots);
  host.geometry = { x0, slot, width, top: 0, height: box.height };
  // Candle x positions; equivolume widths follow volume.
  const totalVolume = w.reduce((s, c) => s + c.v, 0) || 1;
  let run = 0;
  const xs = w.map((c, i) => {
    if (host.equivolume) {
      const wd = Math.max(
        2,
        (c.v / totalVolume) * width * (w.length / slots),
      );
      const x = x0 + run;
      run += wd;
      return { x, w: wd };
    }
    return { x: x0 + i * slot, w: slot };
  });
  const xAt = (i: number) =>
    host.equivolume && xs[Math.round(i - host.start)]
      ? xs[Math.round(i - host.start)]!.x
      : x0 + (i - host.start) * slot;

  const { own, main, paneLabel } = computeCandlePanes(host, box, navH, timeH);
  return { w, left, axisW, navH, timeH, x0, width, slots, slot, xs, xAt, own, main, paneLabel };
}

/** Builds visible indicator slices and price transform functions for the main pane. */
function computePriceTransforms(host: CandlestickChartHost, w: WarCandlestickChartCandle[]) {
  // Price scale of the main pane.
  const visibleIndicators = host.indicators
    .map((i) => host.indicator(i))
    .filter((r) => r.pane === 'price');
  const slice = (v: (number | null)[]) =>
    v.slice(host.start, host.start + w.length);
  const extras = visibleIndicators.flatMap((r) =>
    [
      ...r.lines.map((l) => slice(l.values)),
      ...(r.cloud ? [slice(r.cloud.a), slice(r.cloud.b)] : []),
    ]
      .flat()
      .filter((v): v is number => v !== null),
  );
  const ref = w[0]?.c ?? 1;
  const f = (p: number) =>
    host.scaleType === 'log'
      ? Math.log(Math.max(p, 1e-9))
      : host.scaleType === 'percent'
        ? (p / ref - 1) * 100
        : host.scaleType === 'indexed'
          ? (p / ref) * 100
          : p;
  const inv = (v: number) =>
    host.scaleType === 'log'
      ? Math.exp(v)
      : host.scaleType === 'percent'
        ? ref * (1 + v / 100)
        : host.scaleType === 'indexed'
          ? (v / 100) * ref
          : v;
  return { visibleIndicators, slice, extras, ref, f, inv };
}

/** Computes the main pane vertical price scale, comparison series, and axis formatters. */
export function computeCandleScale(host: CandlestickChartHost, box: ChartBox, layout: CandlePaneLayout): CandlePriceScale {
  const { w, left, axisW, main } = layout;
  const { visibleIndicators, slice, extras, ref, f, inv } = computePriceTransforms(host, w);
  const compared = (host.compare ?? []).map((s) => {
    const cs = readCandles(s.data, { ...defaultFields, ...host.fields }, []);
    const first = cs.find((c) => c.t >= (w[0]?.t ?? 0)) ?? cs[0];
    return {
      name: s.name,
      values: w.map((c) => {
        const hit = [...cs].reverse().find((x) => x.t <= c.t);
        return hit && first ? (hit.c / first.c) * ref : null;
      }),
    };
  });
  const prices = [
    ...w.flatMap((c) => [c.h, c.l]),
    ...extras,
    ...compared.flatMap((c) =>
      c.values.filter((v): v is number => v !== null),
    ),
  ];
  let lo = host.priceRange ? f(host.priceRange[0]) : f(Math.min(...prices));
  let hi = host.priceRange ? f(host.priceRange[1]) : f(Math.max(...prices));
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) [lo, hi] = [0, 1];
  const room = (hi - lo || 1) * (host.priceRange ? 0 : host.margin);
  lo -= room;
  hi += room;
  const py = (p: number) =>
    main.top + (1 - (f(p) - lo) / (hi - lo || 1)) * main.height;
  host.priceOf = (yy) =>
    inv(lo + (1 - (yy - main.top) / main.height) * (hi - lo));
  const axisX = left ? axisW - 4 : box.width - axisW + 2;
  const anchor = left ? 'end' : 'start';
  const fmt = (v: number) =>
    host.scaleType === 'percent'
      ? `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`
      : host.scaleType === 'indexed'
        ? v.toFixed(0)
        : host.formatValue(Math.round(inv(v) * 100) / 100);
  const num = host.tabularNumbers ? 'font-variant-numeric:tabular-nums' : '';

  return { visibleIndicators, slice, ref, f, inv, compared, lo, hi, py, axisX, anchor, fmt, num };
}
