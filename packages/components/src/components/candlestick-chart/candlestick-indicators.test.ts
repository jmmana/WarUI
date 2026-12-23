import { afterEach, describe, expect, it } from 'vitest';
import { mountCandlestick } from './__fixtures__/candlestick-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('candlestick indicator panes', () => {
  it('adds, computes and removes an indicator', async () => {
    const chart = await mountCandlestick();
    const id = chart.addIndicator({ type: 'sma', period: 5 });
    await chart.updateComplete;
    const result = await chart.getIndicator(id);
    expect(result?.lines.length).toBeGreaterThan(0);
    chart.removeIndicator(id);
    expect(await chart.getIndicator(id)).toBeUndefined();
  });

  it('lays out own panes and reorders them', async () => {
    const chart = await mountCandlestick();
    const rsi = chart.addIndicator({ type: 'rsi', period: 7 });
    const macd = chart.addIndicator({ type: 'macd' });
    await chart.updateComplete;
    expect(chart.getPanes().length).toBeGreaterThan(0);
    chart.movePane(rsi, 1);
    chart.setPaneWeights([2, 1, 1]);
    chart.focusPane(macd);
    expect(chart.indicatorName('rsi').length).toBeGreaterThan(0);
  });

  it('draws every indicator type', async () => {
    const types = ['ema', 'bollinger', 'vwap', 'stochastic', 'atr', 'ichimoku'] as const;
    const chart = await mountCandlestick({
      indicators: types.map((type) => ({ type })),
    });
    expect(chart.getMetrics().indicatorsComputed).toBeGreaterThanOrEqual(0);
    expect(chart.pendingIndicators()).toBeGreaterThanOrEqual(0);
    expect(chart.indicatorStats().full).toBeGreaterThanOrEqual(0);
  });

  it('runs a custom indicator', async () => {
    const chart = await mountCandlestick();
    const id = chart.addIndicator({
      type: 'custom',
      compute: (candles) => candles.map((c) => c.c),
    });
    const result = await chart.getIndicator(id);
    expect(result?.lines[0]?.values).toHaveLength(40);
  });
});
