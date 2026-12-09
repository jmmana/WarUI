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
