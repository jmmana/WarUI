import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import { createBlend } from './parts/area-shapes.js';

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('fill shapes', () => {
  it('LINE-A04-F22 blends shapes of the same structure number by number', () => {
    const blend = createBlend('M0 0L10 10Z', 'M0 10L10 30Z');
    expect(blend(0.5)).toBe('M0 5L10 20Z');
    expect(blend(1)).toBe('M0 10L10 30Z');
  });

  it('LINE-A04-F22 resamples shapes with different point counts', () => {
    const from = 'M0 0L10 0L10 10L0 10Z';
    const to = 'M0 0L5 0L10 0L10 20L5 20L0 20Z';
    const blend = createBlend(from, to);
    const half = numbers(blend(0.5));
    expect(half.length).toBeGreaterThan(20);
    expect(Math.max(...half.filter((_, i) => i % 2))).toBeCloseTo(15, 0);
    expect(blend(1)).toBe(to);
  });

  it('LINE-A04-F22 copes with a gap that appears', () => {
    const blend = createBlend(
      'M0 0L10 0L10 9Z',
      'M0 0L4 0L4 9ZM6 0L10 0L10 9Z',
    );
    expect(blend(0.5).match(/M/g)).toHaveLength(2);
    expect(blend(0.5)).not.toContain('NaN');
  });
});

const rows = (...values: number[]) =>
  values.map((value, i) => ({ category: `c${i}`, value }));

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 320,
    data: rows(1, 5, 3),
    series: [{ yField: 'value', area: true }],
    yAxis: { min: 0, max: 10 },
    animation: { duration: 100, easing: 'linear' },
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const area = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('path.area')!.getAttribute('d')!;

describe('fill transitions', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('LINE-A04-F22 grows from the baseline on the first render', async () => {
    const chart = await mount({});
    const first = area(chart);
    vi.advanceTimersByTime(200);
    expect(first).not.toBe(area(chart));
  });

  it('LINE-A04-F22 morphs to new data and starts again from where it is', async () => {
    const chart = await mount({});
    vi.advanceTimersByTime(200);
    const old = area(chart);
    chart.updateData(rows(8, 8, 8));
    await chart.updateComplete;
    expect(area(chart)).toBe(old);
    vi.advanceTimersByTime(48);
    const middle = area(chart);
    expect(middle).not.toBe(old);
    chart.updateData(rows(2, 2, 2));
    await chart.updateComplete;
    expect(area(chart)).toBe(middle);
    vi.advanceTimersByTime(200);
    const end = area(chart);
    expect(end).not.toBe(middle);
    vi.advanceTimersByTime(200);
    expect(area(chart)).toBe(end);
  });

  it.each([
    ['reduced motion', {}, true],
    ['animation off', { animation: false }, false],
  ])('LINE-A04-F22 jumps with %s', async (_, props, isReduced) => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: isReduced && query.includes('reduce'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const chart = await mount(props);
    const first = area(chart);
    chart.data = rows(8, 8, 8);
    await chart.updateComplete;
    const next = area(chart);
    expect(next).not.toBe(first);
    vi.advanceTimersByTime(200);
    expect(area(chart)).toBe(next);
  });
});
