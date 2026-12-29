// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';

// The layout is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const rows = (...values: number[]) =>
  values.map((value, i) => ({ category: `c${i}`, value }));

async function settle(chart: WarLineChart): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await chart.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function mount(props: Record<string, unknown> = {}) {
  const chart = document.createElement('war-line-chart');
  const events: { min: number; max: number; source: string }[] = [];
  chart.addEventListener('war-axis-domain-change', (event) =>
    events.push((event as CustomEvent<(typeof events)[number]>).detail),
  );
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data: rows(10, 90),
    animation: false,
    ...props,
  });
  document.body.append(chart);
  await settle(chart);
  const set = async (next: Record<string, unknown>) => {
    Object.assign(chart, next);
    await settle(chart);
  };
  const domain = () => chart.getAxis('y').getDomain();
  const status = () =>
    chart.shadowRoot!.querySelector('.axis-status')?.textContent?.trim();
  return { chart, events, set, domain, status };
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('a held domain', () => {
  it('holds setDomain() over new data until resetDomain()', async () => {
    const { chart, events, set, domain } = await mount();
    const before = domain();
    chart.getAxis('y').setDomain!([0, 500]);
    await settle(chart);
    expect(domain()).toEqual([0, 500]);
    expect(events.at(-1)).toMatchObject({ max: 500, source: 'api' });
    await set({ data: rows(10, 900) });
    expect(domain()).toEqual([0, 500]);
    chart.getAxis('y').resetDomain!();
    await settle(chart);
    expect(domain()).not.toEqual(before);
    expect(domain()[1]).toBeGreaterThanOrEqual(900);
    expect(events.at(-1)!.source).toBe('api');
  });

  it('keeps the bounds of the options when resetDomain() handles a click', async () => {
    const { chart, domain } = await mount({ yAxis: { min: -500 } });
    const button = document.createElement('button');
    const axis = chart.getAxis('y');
    axis.setDomain!([0, 1000]);
    await settle(chart);
    button.addEventListener('click', axis.resetDomain!);
    button.click();
    await settle(chart);
    expect(domain()[0]).toBe(-500);
  });

  it('offers no domain control on the category axis', async () => {
    const { chart } = await mount();
    expect(chart.getAxis('x').setDomain).toBeUndefined();
  });
});

describe('domain hysteresis', () => {
  const yAxis = { domainHysteresis: 0.3 };

  it('grows only when data leaves it and shrinks only past the band', async () => {
    const { set, domain, events } = await mount({ yAxis });
    expect(domain()).toEqual([0, 100]);
    await set({ data: rows(10, 75) });
    expect(domain()).toEqual([0, 100]);
    await set({ data: rows(10, 130) });
    expect(domain()[1]).toBeGreaterThanOrEqual(130);
    expect(events.at(-1)!.source).toBe('data');
    const grown = domain();
    await set({ data: rows(10, 20) });
    expect(domain()[1]).toBeLessThan(grown[1] as number);
  });

  it('follows the data at once without it', async () => {
    const { set, domain } = await mount();
    await set({ data: rows(10, 75) });
    expect(domain()).toEqual([0, 80]);
  });

  it('starts over when the bounds of the axis change', async () => {
    const { set, domain, events } = await mount({ yAxis });
    await set({ yAxis: { ...yAxis, max: 400 } });
    expect(domain()).toEqual([0, 400]);
    expect(events.at(-1)!.source).toBe('api');
  });
});

describe('the source of a domain change', () => {
  it('says user when a series is hidden', async () => {
    const data = [{ category: 'a', low: 5, high: 900 }];
    const { chart, events } = await mount({
      data,
      yAxis: { animate: true },
      series: [
        { id: 'low', yField: 'low' },
        { id: 'high', yField: 'high' },
      ],
    });
    chart.hideSeries('high');
    await settle(chart);
    expect(events.at(-1)!.source).toBe('user');
  });
});

describe('spoken and moving changes', () => {
  it('says a new domain at most once in five seconds', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(10_000);
    const { set, status } = await mount({ yAxis: { animate: true } });
    await set({ data: rows(10, 900) });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const first = status();
    expect(first).toMatch(/now 0 to/);
    now.mockReturnValue(11_000);
    await set({ data: rows(10, 40) });
    expect(status()).toBe(first);
  });

  it('has its empty region before the first change and fills it later', async () => {
    const { chart, set, status } = await mount({ yAxis: { animate: true } });
    const region = chart.shadowRoot!.querySelector('.axis-status');
    expect(region).not.toBeNull();
    expect(status()).toBe('');
    await set({ data: rows(10, 900) });
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(chart.shadowRoot!.querySelector('.axis-status')).toBe(region);
    expect(status()).toMatch(/now 0 to/);
  });

  it('says nothing for a chart that did not ask', async () => {
    const { set, status } = await mount({ yAxis: { title: 'Units' } });
    await set({ data: rows(10, 900) });
    expect(status()).toBeUndefined();
  });

  it('moves the tick labels, but not under reduced motion', async () => {
    const animate = vi.fn();
    Object.assign(SVGElement.prototype, { animate });
    const query = vi
      .spyOn(window, 'matchMedia')
      .mockReturnValue({ matches: true } as MediaQueryList);
    const { set } = await mount({ yAxis: { animate: true } });
    await set({ data: rows(10, 900) });
    expect(animate).not.toHaveBeenCalled();
    query.mockReturnValue({ matches: false } as MediaQueryList);
    await set({ data: rows(10, 40) });
    expect(animate).toHaveBeenCalled();
    delete (SVGElement.prototype as { animate?: unknown }).animate;
  });
});
