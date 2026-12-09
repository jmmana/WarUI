import { describe, expect, expectTypeOf, test } from 'vitest';
import {
  candlestickEvents,
  type CandleRecord,
  type TypedIndicator,
  type WarCandlestickChartEventMap,
} from './exports.js';
import { WarCandlestickChart } from './exports.js';

describe('candlestick typed API', () => {
  test('records keep the fields of your own shape', () => {
    const row: CandleRecord<{ ticker: string }> = {
      ticker: 'ACME',
      close: 3,
    };
    expectTypeOf(row.ticker).toEqualTypeOf<string>();
    expectTypeOf(row.close).toEqualTypeOf<number | undefined>();
  });

  test('indicator inputs depend on the type', () => {
    const bands: TypedIndicator<'bollinger'> = {
      type: 'bollinger',
      period: 20,
      deviations: 2,
    };
    expect(bands.deviations).toBe(2);
    // @ts-expect-error macd has no period
    const bad: TypedIndicator<'macd'> = { type: 'macd', period: 3 };
    expect(bad.type).toBe('macd');
  });

  test('listeners know the detail of each event', () => {
    const chart = new WarCandlestickChart();
    chart.addEventListener('war-range-change', (event) => {
      expectTypeOf(event.detail).toEqualTypeOf<
        WarCandlestickChartEventMap['war-range-change']
      >();
    });
    expect(candlestickEvents).toContain('war-range-change');
  });
});
