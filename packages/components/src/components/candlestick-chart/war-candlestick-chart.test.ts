import { afterEach, describe, expect, it } from 'vitest';
import { adjust, fromTrades, resample, validate } from './candle-data.js';
import { heikinAshi, renko } from './candle-shapes.js';
import { computeIndicator, sma } from './candle-indicators.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';

const day = 864e5;
const data = Array.from({ length: 30 }, (_, i) => {
  const base = 100 + i + (i % 3);
  return {
    time: new Date(Date.UTC(2026, 0, 5 + i)).toISOString(),
    open: base,
    high: base + 3,
    low: base - 2,
    close: base + 1,
    volume: 100 + i,
  };
});

async function mount(props: Partial<WarCandlestickChart> = {}) {
  const element = new WarCandlestickChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('candle data', () => {
  const candles = data.map((d) => ({
    t: Date.parse(d.time),
    o: d.open,
    h: d.high,
    l: d.low,
    c: d.close,
    v: d.volume,
  }));
  it('resamples, adjusts, aggregates and transforms', () => {
    expect(
      resample(candles, { frame: '1d', weekStart: 1, fiscalStart: 1 }),
    ).toHaveLength(30);
    const weekly = resample(candles, {
      frame: 'week',
      weekStart: 1,
      fiscalStart: 1,
    });
    expect(weekly[1]!.v).toBe(
      candles.slice(7, 14).reduce((s, c) => s + c.v, 0),
    );
    expect(adjust(candles, [{ time: candles[10]!.t, split: 2 }])[0]!.c).toBe(
      candles[0]!.c / 2,
    );
    expect(
      fromTrades(
        [
          { time: 0, price: 5 },
          { time: 1000, price: 7 },
          { time: 2000, price: 4 },
        ],
        '1m',
      )[0],
    ).toMatchObject({ o: 5, h: 7, l: 4, c: 4, v: 3 });
    expect(heikinAshi(candles)).toHaveLength(30);
    expect(renko(candles, 5).length).toBeGreaterThan(0);
    const warnings: string[] = [];
    validate([{ ...candles[0]!, h: 1 }, candles[0]!], false, warnings);
    expect(warnings).toHaveLength(1);
  });
  it('computes indicators', () => {
    expect(sma([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5]);
    expect(
      computeIndicator({ type: 'rsi' }, candles).lines[0]!.values.at(-1),
    ).toBeGreaterThan(50);
    expect(
      computeIndicator({ type: 'bollinger' }, candles).cloud,
    ).toBeDefined();
    expect(day).toBe(864e5);
  });
});

describe('war-candlestick-chart', () => {
  it('draws one mark per shown candle and pans', async () => {
    const element = await mount({ visibleCount: 10 });
    expect(element.getItems()).toHaveLength(10);
    element.panBy(5);
    await element.updateComplete;
    expect(element.getItems().at(-1)!.key).toBe(data[24]!.time);
  });
  it('applies ticks and builds drawings', async () => {
    const element = await mount({ tool: 'trend' });
    element.updateTick(500, 1, Date.parse(data[29]!.time) + 1000);
    await element.updateComplete;
    expect(element.getCandleAt(29)!.c).toBe(500);
    await element.placePoint(Date.parse(data[3]!.time), 100);
    await element.placePoint(Date.parse(data[9]!.time), 120);
    expect(await element.getDrawings()).toHaveLength(1);
  });
  it('fires alerts once', async () => {
    const seen: unknown[] = [];
    const element = new WarCandlestickChart();
    element.addEventListener('war-alert', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    Object.assign(element, {
      data: data.slice(0, 20),
      noAnimation: true,
      alerts: [{ id: 'a', source: 'price', condition: 'above', level: 10_000 }],
    });
    document.body.append(element);
    await element.updateComplete;
    element.alerts = [
      { id: 'b', source: 'price', condition: 'above', level: 100 },
    ];
    await element.updateComplete;
    expect(seen).toHaveLength(1);
  });
});
