import { afterEach, describe, expect, it } from 'vitest';
import {
  runRequest,
  type CandleWorkerReply,
  type CandleWorkerRequest,
} from './candle-worker-core.js';
import { WarCandlestickChart } from './war-candlestick-chart.js';
import type { WarCandlestickChartIndicator } from './candle-indicators.js';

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

describe('incremental indicators (CAND-A11-F05)', () => {
  const kinds = [
    { type: 'sma', period: 5 },
    { type: 'ema', period: 5 },
    { type: 'bollinger', period: 5, deviations: 2 },
    { type: 'rsi', period: 5 },
  ] as const;
  const values = async (chart: WarCandlestickChart, id: string) =>
    (await chart.getIndicator(id))!.lines.map((l) => l.values);
  const close = (a: unknown[][], b: unknown[][]) => {
    expect(a.length).toBe(b.length);
    a.forEach((line, n) =>
      line.forEach((v, k) => {
        const w = b[n]![k];
        if (v === null || w === null) expect(v).toBe(w);
        else expect(Math.abs((v as number) - (w as number))).toBeLessThan(1e-9);
      }),
    );
  };

  it('updates from the last bar and matches a full recompute', async () => {
    const indicators = kinds.map((k, n) => ({ ...k, id: `i${n}` }));
    const chart = await mount({ indicators });
    await Promise.all(indicators.map((i) => chart.getIndicator(i.id)));
    expect(chart.indicatorStats()).toEqual({
      full: 4,
      incremental: 0,
      lastBars: 0,
      worker: 0,
    });
    // A tick changes the newest candle; then a new candle opens.
    const last = data.at(-1)!;
    chart.data = [
      ...data.slice(0, -1),
      { ...last, close: last.close + 2, high: last.high + 2 },
    ];
    await chart.updateComplete;
    await Promise.all(indicators.map((i) => chart.getIndicator(i.id)));
    chart.data = [
      ...data.slice(0, -1),
      { ...last, close: last.close + 2, high: last.high + 2 },
      {
        time: new Date(Date.parse(last.time) + 864e5).toISOString(),
        open: 140,
        high: 150,
        low: 130,
        close: 145,
        volume: 5,
      },
    ];
    await chart.updateComplete;
    await Promise.all(indicators.map((i) => chart.getIndicator(i.id)));
    const stats = chart.indicatorStats();
    // sma, ema and bollinger update twice each; rsi is always full.
    expect(stats.incremental).toBe(6);
    expect(stats.lastBars).toBe(6);
    expect(stats.full).toBe(4 + 2);

    const fresh = await mount({
      data: chart.data,
      indicators: indicators.map((i) => ({ ...i })),
    });
    for (const i of indicators)
      close(await values(chart, i.id), await values(fresh, i.id));
  });

  it('computes in full when a parameter changes, once', async () => {
    const indicator = { type: 'sma', period: 5, id: 'a' } as const;
    const chart = await mount({ indicators: [{ ...indicator }] });
    await chart.getIndicator('a');
    const next = { ...indicator, period: 8 };
    chart.indicators = [next];
    await chart.updateComplete;
    await chart.getIndicator('a');
    await chart.getIndicator('a');
    expect(chart.indicatorStats()).toMatchObject({ full: 2, incremental: 0 });
  });

  it('can be turned off', async () => {
    const chart = await mount({
      incremental: false,
      indicators: [{ type: 'sma', period: 5, id: 'a' }],
    });
    await chart.getIndicator('a');
    chart.data = [
      ...data,
      { ...data.at(-1)!, time: '2027-01-01T00:00:00.000Z' },
    ];
    await chart.updateComplete;
    await chart.getIndicator('a');
    expect(chart.indicatorStats()).toMatchObject({ full: 2, incremental: 0 });
  });
});

describe('lazy modules (CAND-A11-F09)', () => {
  it('loads nothing until a feature needs it', async () => {
    const chart = await mount();
    expect(chart.loadedModules()).toEqual([]);
  });

  it('fetches the shapes module for renko and draws again', async () => {
    const loaded: string[] = [];
    const chart = new WarCandlestickChart();
    chart.addEventListener('war-module-loaded', (e) =>
      loaded.push(e.detail.name),
    );
    Object.assign(chart, {
      data,
      noAnimation: true,
      chartType: 'renko',
      brick: 2,
    });
    document.body.append(chart);
    await chart.updateComplete;
    const plain = chart.shadowRoot!.querySelectorAll('.mark').length;
    await chart.loadModule('shapes');
    await chart.updateComplete;
    expect(loaded).toEqual(['shapes']);
    expect(chart.loadedModules()).toEqual(['shapes']);
    expect(chart.shadowRoot!.querySelectorAll('.mark').length).not.toBe(plain);
  });

  it('shares one request and loads patterns on demand', async () => {
    const chart = await mount({ findPatterns: true });
    const a = chart.loadModule('patterns');
    expect(chart.loadModule('patterns')).toBe(a);
    await a;
    expect(chart.loadedModules()).toContain('patterns');
  });

  it('preloads the modules it is told to', async () => {
    const chart = await mount({ preload: ['patterns'] });
    await new Promise((done) => setTimeout(done, 20));
    expect(chart.loadedModules()).toEqual(['patterns']);
  });
});

describe('worker computation (CAND-A11-F06)', () => {
  /** A worker that answers when the test says so, using the real worker code. */
  function fake() {
    const sent: CandleWorkerRequest[] = [];
    let listener: ((event: { data: CandleWorkerReply }) => void) | undefined;
    return {
      sent,
      terminated: 0,
      reply(count = sent.length) {
        for (const request of sent.splice(0, count))
          listener?.({ data: runRequest(request) });
      },
      factory(owner: { terminated: number }) {
        return () => ({
          postMessage: (m: CandleWorkerRequest) => sent.push(m),
          addEventListener: (_: 'message', l: typeof listener) =>
            (listener = l),
          terminate: () => owner.terminated++,
        });
      },
    };
  }
  const indicators = (): WarCandlestickChartIndicator[] => [
    { type: 'sma', period: 5, id: 'a' },
    { type: 'rsi', period: 5, id: 'b' },
  ];

  it('draws first without the indicators, then with them', async () => {
    const w = fake();
    const progress: unknown[] = [];
    const chart = new WarCandlestickChart();
    chart.addEventListener('war-progress', (e) => progress.push(e.detail));
    Object.assign(chart, {
      data,
      noAnimation: true,
      worker: true,
      workerFactory: w.factory(w),
      indicators: indicators(),
    });
    document.body.append(chart);
    await chart.updateComplete;
    expect(w.sent.map((r) => r.indicator.type).sort()).toEqual(['rsi', 'sma']);
    expect(chart.pendingIndicators()).toBe(2);
    expect((await chart.getIndicator('a'))!.lines).toEqual([]);
    w.reply();
    await chart.updateComplete;
    expect(chart.pendingIndicators()).toBe(0);
    expect((await chart.getIndicator('a'))!.lines[0]!.values.at(-1)).not.toBeNull();
    expect(progress).toEqual([
      { done: 1, total: 2 },
      { done: 2, total: 2 },
    ]);
    expect(chart.indicatorStats().worker).toBe(2);
  });

  it('matches the result computed on the page', async () => {
    const w = fake();
    const chart = await mount({
      worker: true,
      workerFactory: w.factory(w),
      indicators: indicators(),
    });
    w.reply();
    await chart.updateComplete;
    const plain = await mount({ indicators: indicators() });
    expect(await chart.getIndicator('b')).toEqual(await plain.getIndicator('b'));
  });

  it('cancels the work and says so', async () => {
    const w = fake();
    const progress: { cancelled?: boolean }[] = [];
    const chart = new WarCandlestickChart();
    chart.addEventListener('war-progress', (e) => progress.push(e.detail));
    Object.assign(chart, {
      data,
      noAnimation: true,
      worker: true,
      workerFactory: w.factory(w),
      indicators: indicators(),
    });
    document.body.append(chart);
    await chart.updateComplete;
    chart.cancel();
    expect(w.terminated).toBe(1);
    expect(chart.pendingIndicators()).toBe(0);
    expect(progress.at(-1)?.cancelled).toBe(true);
  });

  it('computes custom indicators on the page', async () => {
    const w = fake();
    const chart = await mount({
      worker: true,
      workerFactory: w.factory(w),
      indicators: [
        { type: 'custom', id: 'c', compute: (c) => c.map((x) => x.c) },
      ],
    });
    expect(w.sent).toHaveLength(0);
    expect((await chart.getIndicator('c'))!.lines[0]!.values).toHaveLength(40);
  });

  it('falls back to the page without Worker support', async () => {
    const chart = await mount({ worker: true, indicators: indicators() });
    expect((await chart.getIndicator('a'))!.lines[0]!.values.at(-1)).not.toBeNull();
    expect(chart.indicatorStats().worker).toBe(0);
  });
});

describe('renderer choice (CAND-A11-F03)', () => {
  const canvasOf = (chart: WarCandlestickChart) =>
    chart.shadowRoot!.querySelector('canvas.candles');

  it('uses svg by default for a small window', async () => {
    const chart = await mount();
    expect(chart.rendererUsed()).toBe('svg');
    expect(canvasOf(chart)).toBeNull();
    expect(
      chart.shadowRoot!.querySelector('.mark rect[style*="fill:var"]'),
    ).not.toBeNull();
  });

  it('auto switches to the canvas above the threshold', async () => {
    const chart = await mount({ autoThreshold: 20, visibleCount: 40 });
    expect(chart.rendererUsed()).toBe('canvas');
    expect(canvasOf(chart)).not.toBeNull();
    // Every candle is still a focusable, labelled mark.
    expect(chart.shadowRoot!.querySelectorAll('.mark')).toHaveLength(40);
    chart.autoThreshold = 100;
    await chart.updateComplete;
    expect(chart.rendererUsed()).toBe('svg');
    expect(canvasOf(chart)).toBeNull();
  });

  it('forces a renderer and treats gpu as the canvas', async () => {
    expect((await mount({ renderer: 'canvas' })).rendererUsed()).toBe('canvas');
    expect((await mount({ renderer: 'gpu' })).rendererUsed()).toBe('canvas');
    expect(
      (await mount({ renderer: 'svg', autoThreshold: 1 })).rendererUsed(),
    ).toBe('svg');
  });

  it('paints bodies, wicks and ticks', async () => {
    const { paintCandles } = await import('./candle-canvas.js');
    const calls: string[] = [];
    const target: Record<string, unknown> = {};
    const ctx = new Proxy(target, {
      get: (t, k: string) =>
        k in t ? t[k] : (...a: unknown[]) => calls.push(`${k}(${a.join(',')})`),
      set: (t, k: string, v) => ((t[k] = v), true),
    });
    const item = {
      cx: 10,
      high: 5,
      low: 40,
      top: 10,
      bottom: 30,
      body: 6,
      slot: 10,
      color: 'var(--war-candle-up)',
      hollow: false,
      alpha: 1,
      kind: 'candle' as const,
      open: 30,
      close: 10,
    };
    paintCandles(
      ctx as never,
      [item, { ...item, kind: 'ohlc' }, { ...item, hollow: true }],
      { width: 100, height: 50, ratio: 2 },
      { wick: 1 },
    );
    expect(calls).toContain('setTransform(2,0,0,2,0,0)');
    expect(calls.filter((c) => c.startsWith('fillRect(')).length).toBe(2);
    expect(calls.filter((c) => c.startsWith('strokeRect(')).length).toBe(1);
    expect(calls.filter((c) => c.startsWith('stroke()')).length).toBe(3);
  });
});
