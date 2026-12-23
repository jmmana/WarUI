import { WarCandlestickChart } from '../war-candlestick-chart.js';

export const candleData = Array.from({ length: 40 }, (_, i) => {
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

/** Mounts a candlestick chart with 40 daily candles and waits for its first render. */
export async function mountCandlestick(props: Partial<WarCandlestickChart> = {}) {
  const element = new WarCandlestickChart();
  Object.assign(element, { data: candleData, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
