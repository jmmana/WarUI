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

describe('server rendering and hydration (CAND-A10-F09)', () => {
  it('renders an SVG without any DOM', async () => {
    const { renderCandlestickSvg } = await import('./candle-static.js');
    const svg = renderCandlestickSvg(data.slice(0, 5), { label: 'A <b>' });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.match(/<rect/g)).toHaveLength(5);
    expect(svg).toContain('A &#60;b&#62;');
  });

  it('upgrades server markup and drops the static drawing', async () => {
    const { renderCandlestickMarkup } = await import('./candle-static.js');
    const host = document.body.appendChild(document.createElement('div'));
    host.innerHTML = renderCandlestickMarkup(data.slice(0, 12));
    const chart = host.firstElementChild as WarCandlestickChart;
    expect(chart.querySelector('[slot="static"]')).not.toBeNull();
    await chart.updateComplete;
    expect(chart.querySelector('[slot="static"]')).toBeNull();
    expect(chart.hydrated).toBe(true);
    expect(chart.shadowRoot!.querySelectorAll('.mark').length).toBe(12);
  });

  it('keeps data given as a property over the script', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    host.innerHTML =
      '<war-candlestick-chart><script type="application/json" data-war-candles>[]</script></war-candlestick-chart>';
    const chart = host.firstElementChild as WarCandlestickChart;
    chart.data = data.slice(0, 5);
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelectorAll('.mark').length).toBe(5);
  });
});

describe('test kit (CAND-A10-F12)', () => {
  it('lists and clicks candles', async () => {
    const { warCandlestickTestKit: kit } =
      await import('./framework-test-kit.js');
    const chart = await mount({ visibleCount: 10 });
    await kit.waitForRender(chart);
    const keys = kit.candleKeys(chart);
    expect(keys).toHaveLength(10);
    expect((await kit.clickCandle(chart, keys[3]!))?.key).toBe(keys[3]);
    await expect(kit.clickCandle(chart, 'nope')).rejects.toThrow('No candle');
  });
});
