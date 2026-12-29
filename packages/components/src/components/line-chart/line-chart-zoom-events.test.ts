import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import type { WarLineChartViewportChange } from './line-chart-zoom-types.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 10,
}));
const names = ['change-start', 'change', 'change-end'];

async function mount(zoom: object = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom });
  const log: [string, WarLineChartViewportChange][] = [];
  for (const name of names)
    chart.addEventListener(`war-viewport-${name}`, (event) =>
      log.push([
        name,
        (event as CustomEvent<WarLineChartViewportChange>).detail,
      ]),
    );
  document.body.append(chart);
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
  return { chart, log };
}

const press = (chart: WarLineChart, key: string) =>
  chart
    .shadowRoot!.querySelector('svg[part="svg"]')!
    .dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
const heard = (log: [string, unknown][]) => log.map(([name]) => name);

describe('LINE-A10-F12 viewport change events', () => {
  it('sends one start, a change a frame and one end per gesture', async () => {
    const { chart, log } = await mount();
    vi.useFakeTimers();
    press(chart, '+');
    press(chart, '+');
    press(chart, '+');
    expect(heard(log)).toEqual(['change-start', 'change']);
    vi.advanceTimersByTime(20);
    expect(heard(log)).toEqual(['change-start', 'change', 'change']);
    vi.advanceTimersByTime(600);
    expect(heard(log).slice(3)).toEqual(['change-end']);
    const [start, end] = [log[0]![1], log.at(-1)![1]];
    expect(end.source).toBe('keyboard');
    expect(end.previous).toBe(start.previous);
    expect(end.viewport).toBe(chart.viewport);
  });

  it('ends once after the debounce', async () => {
    const { chart, log } = await mount({ events: { debounceMs: 800 } });
    vi.useFakeTimers();
    press(chart, '+');
    vi.advanceTimersByTime(700);
    press(chart, '+');
    vi.advanceTimersByTime(799);
    expect(heard(log).filter((n) => n === 'change-end')).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(heard(log).filter((n) => n === 'change-end')).toHaveLength(1);
  });

  it('ends a gesture that another source takes over', async () => {
    const { chart, log } = await mount();
    press(chart, '+');
    press(chart, '0');
    expect(log.map(([name, d]) => `${name}:${d.source}`)).toEqual([
      'change-start:keyboard',
      'change:keyboard',
      'change-end:keyboard',
      expect.stringMatching('change-start:'),
      expect.stringMatching('change:'),
      ...log.slice(5).map(([name, d]) => `${name}:${d.source}`),
    ]);
  });

  it('ends a gesture when the app sets the window', async () => {
    const { chart, log } = await mount();
    press(chart, '+');
    chart.viewport = { x: ['c1', 'c20'] };
    await chart.updateComplete;
    await Promise.resolve();
    expect(heard(log).at(-1)).toBe('change-end');
  });
});
