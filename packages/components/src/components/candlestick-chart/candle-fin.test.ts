import { afterEach, describe, expect, it } from 'vitest';
import { WarCandlestickChart } from './war-candlestick-chart.js';

export const data = Array.from({ length: 40 }, (_, i) => {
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

export async function mount(props: Partial<WarCandlestickChart> = {}) {
  const element = new WarCandlestickChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('event mapping (CAND-A10-F07)', () => {
  it('lists the events the chart raises', () => {
    expect(WarCandlestickChart.events).toContain('war-range-change');
  });

  it('raises the mapped name next to the original', async () => {
    const chart = await mount({
      eventMap: { 'range-change': 'rangechange' },
    });
    const seen: string[] = [];
    chart.addEventListener('war-range-change', () => seen.push('war'));
    chart.addEventListener('rangechange', () => seen.push('alias'));
    chart.setRange('1M');
    expect(seen).toEqual(['war', 'alias']);
  });

  it('raises only the original without a map', async () => {
    const chart = await mount();
    let alias = 0;
    chart.addEventListener('rangechange', () => alias++);
    chart.setRange('1M');
    expect(alias).toBe(0);
  });
});

describe('templates and slots (CAND-A10-F10)', () => {
  it('builds the tooltip with tooltipTemplate', async () => {
    const chart = await mount({
      tooltipTemplate: (candle) =>
        `Close ${(candle as { close: number }).close}`,
    });
    const key =
      chart.shadowRoot!.querySelector<SVGElement>('.mark')!.dataset['key']!;
    chart.showTooltip(key, true);
    await chart.updateComplete;
    expect(
      chart.shadowRoot!.querySelector('[part="tooltip"]')!.textContent,
    ).toMatch(/Close \d+/);
  });

  it('builds the OHLC line with legendTemplate', async () => {
    const chart = await mount({
      legendTemplate: (c, change) => `C=${c.close} ${change.toFixed(1)}`,
    });
    expect(
      chart.shadowRoot!.querySelector('[part="ohlc"]')!.textContent,
    ).toMatch(/^C=\d+ /);
  });

  it('offers a toolbar slot', async () => {
    const chart = await mount();
    expect(
      chart.shadowRoot!.querySelector('slot[name="toolbar"]'),
    ).not.toBeNull();
  });
});
