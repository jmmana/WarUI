/** Test helpers that work with the chart under any framework wrapper. */
import type { WarCandlestickChart } from './war-candlestick-chart.js';

const marks = (chart: WarCandlestickChart) => [
  ...chart.shadowRoot!.querySelectorAll<SVGGElement>('.mark'),
];

export const warCandlestickTestKit = {
  /** Waits until the chart has rendered its candles. */
  async waitForRender(chart: WarCandlestickChart): Promise<void> {
    await chart.updateComplete;
  },
  /** The keys (ISO times) of the candles drawn now. */
  candleKeys(chart: WarCandlestickChart): string[] {
    return marks(chart).map((mark) => mark.dataset['key']!);
  },
  /** Clicks a candle as a pointer would and resolves with the event detail. */
  async clickCandle(
    chart: WarCandlestickChart,
    key: string,
  ): Promise<{ key?: string } | undefined> {
    const mark = marks(chart).find((node) => node.dataset['key'] === key);
    if (!mark) throw new Error(`No candle with key "${key}"`);
    const seen = new Promise<{ key?: string }>((resolve) =>
      chart.addEventListener(
        'war-item-click',
        (event) => resolve(event.detail),
        { once: true },
      ),
    );
    mark.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    return seen;
  },
};
