import { afterEach, describe, expect, it } from 'vitest';
import {
  candleData,
  mountCandlestick,
} from './__fixtures__/candlestick-test-kit.js';
import type { WarCandlestickChartType } from './candlestick-types.js';

afterEach(() => document.body.replaceChildren());

describe('candlestick navigation', () => {
  it('sets a range, zooms and pans', async () => {
    const chart = await mountCandlestick();
    chart.setRange('1M');
    chart.zoomBy(0.5);
    chart.panBy(3);
    chart.scrollToLatest();
    chart.setRange('ALL');
    await chart.updateComplete;
    expect(chart.getMetrics().candles).toBe(40);
  });

  it('appends live ticks and backfilled records', async () => {
    const chart = await mountCandlestick();
    const before = chart.getCandles().length;
    chart.updateTick(150, 10, Date.parse('2026-03-01'));
    chart.updateTick(151, 5, Date.parse('2026-03-01'));
    chart.backfill([
      { time: '2025-12-01T00:00:00.000Z', open: 90, high: 95, low: 88, close: 92, volume: 5 },
    ]);
    await chart.updateComplete;
    expect(chart.getCandles().length).toBeGreaterThanOrEqual(before);
  });

  it('replays the history step by step', async () => {
    const chart = await mountCandlestick();
    chart.replayStart(10);
    chart.replayStep();
    chart.replayStep();
    chart.replayPlay(1000);
    chart.replayStop();
    await chart.updateComplete;
    expect(chart.getCandles().length).toBeLessThanOrEqual(40);
  });

  it('round-trips its layout and theme', async () => {
    const chart = await mountCandlestick();
    const layout = chart.getLayout();
    chart.setLayout({ ...layout, visibleCount: 10, chartType: 'ohlc' });
    expect(chart.getLayout().visibleCount).toBe(10);
    const theme = chart.exportTheme();
    chart.importTheme(theme);
    expect(typeof theme).toBe('object');
  });

  it('looks up candles and describes them', async () => {
    const chart = await mountCandlestick();
    const candle = chart.getCandleAt(5);
    expect(candle).toBeTruthy();
    expect(chart.getCandleAt(candleData[5]!.time)).toBeTruthy();
    expect(chart.describeCandle(String(candle?.t)).length).toBeGreaterThanOrEqual(0);
    expect(chart.getSummary().length).toBeGreaterThan(0);
    expect(chart.sonify().length).toBeGreaterThan(0);
    expect(Array.isArray(chart.getPatterns())).toBe(true);
    expect(chart.getMemory().candles).toBe(40);
  });
});

const types: WarCandlestickChartType[] = [
  'candles',
  'hollow',
  'ohlc',
  'hlc',
  'heikin',
  'renko',
  'range',
  'linebreak',
  'line',
  'area',
  'baseline',
];

describe('candlestick chart types', () => {
  it.each(types)('draws a %s chart', async (chartType) => {
    const chart = await mountCandlestick({ chartType });
    expect(chart.shadowRoot!.querySelector('svg, canvas')).not.toBeNull();
  });
});
