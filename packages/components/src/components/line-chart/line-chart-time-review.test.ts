import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const utc = (text: string) => Date.parse(`${text}Z`);

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Load',
    width: 640,
    locale: 'en-US',
    categoryKey: 't',
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const points = (...times: number[]) => times.map((t, i) => ({ t, value: i }));
const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const rows = (chart: WarLineChart) =>
  all(chart, 'tbody th').map((n) => n.textContent.trim());
const xs = (chart: WarLineChart) =>
  [
    ...chart
      .shadowRoot!.querySelector('.line')!
      .getAttribute('d')!
      .matchAll(/[ML]\s?([\d.]+)/g),
  ].map((m) => Number(m[1]));
const svg = (chart: WarLineChart) => chart.shadowRoot!.querySelector('svg')!;
const move = (chart: WarLineChart, type: string, x: number) =>
  svg(chart).dispatchEvent(new MouseEvent(type, { clientX: x, bubbles: true }));

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('time axis instants stay apart', () => {
  it('keeps points 200 ms apart', async () => {
    const at = utc('2024-03-01T10:00:00');
    const chart = await mount({
      xAxis: { type: 'time' },
      data: points(at, at + 200, at + 400),
    });
    expect(new Set(rows(chart)).size).toBe(3);
    expect(new Set(xs(chart)).size).toBe(3);
    expect(rows(chart)[1]).toContain('.200');
  });

  it.each([
    ['Europe/Berlin', utc('2024-10-27T00:30'), utc('2024-10-27T01:30')],
    // Midnight itself repeats in Havana.
    ['America/Havana', utc('2024-11-03T04:00'), utc('2024-11-03T05:00')],
    // Offsets with seconds, before standard time.
    [
      'Europe/Amsterdam',
      utc('1930-01-01T00:00:00'),
      utc('1930-01-01T00:00:01'),
    ],
  ])('tells two instants apart in %s', async (timeZone, a, b) => {
    const chart = await mount({
      xAxis: { type: 'time', timeZone },
      data: points(a, b),
    });
    expect(new Set(rows(chart)).size).toBe(2);
  });
});

describe('time axis tick limits', () => {
  const year = points(utc('2024-01-01T00:00'), utc('2024-12-31T00:00'));
  const ticks = (chart: WarLineChart) => all(chart, '.axis-x text').length;

  it.each([
    [{ tickInterval: { unit: 'second', step: 60 } }],
    [{ tickInterval: { unit: 'hour', step: 48 } }],
    [{ tickInterval: { unit: 'day', step: 1 } }],
    [{ timeUnit: 'minute' }],
    [{ maxUnit: 'second' }],
    [{ minTickSpacing: 0.001 }],
  ])('draws no more ticks than fit: %o', async (options) => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const chart = await mount({
      xAxis: { type: 'time', ...options },
      data: year,
    });
    expect(ticks(chart)).toBeGreaterThan(1);
    expect(ticks(chart)).toBeLessThan(90);
    chart.width = 600;
    await chart.updateComplete;
    const said = warn.mock.calls.filter((c) => String(c[0]).includes('tick'));
    expect(said.length).toBeLessThanOrEqual(1);
  });

  it.each([0, -1, Number.NaN, 0.5])('ignores a step of %s', async (step) => {
    const chart = await mount({
      xAxis: { type: 'time', tickInterval: { unit: 'month', step } },
      data: year,
    });
    expect(ticks(chart)).toBeGreaterThan(1);
    expect(ticks(chart)).toBeLessThan(14);
  });
});

describe('time axis pointer', () => {
  it.each([false, true])(
    'finds the nearest point without formatting again, reversed %s',
    async (reverse) => {
      const chart = await mount({
        xAxis: { type: 'time', reverse },
        data: points(
          utc('2024-03-01T00:00'),
          utc('2024-03-02T00:00'),
          utc('2024-03-10T00:00'),
        ),
      });
      const places = xs(chart);
      const parts = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts');
      const format = vi.spyOn(
        Intl.DateTimeFormat.prototype as { readonly format: unknown },
        'format',
        'get',
      );
      for (const i of [2, 0, 1]) {
        move(chart, 'pointermove', places[i]! + 3);
        await chart.updateComplete;
        expect(
          chart
            .shadowRoot!.querySelector('.tooltip')!
            .getAttribute('data-index'),
        ).toBe(String(i));
      }
      expect(parts).not.toHaveBeenCalled();
      expect(format).not.toHaveBeenCalled();
    },
  );
});

describe('time axis records', () => {
  const data = points(utc('2024-03-01T00:00'), utc('2024-03-02T00:00'));
  it('gives the app its own record back', async () => {
    const seen: unknown[] = [];
    const chart = await mount({
      xAxis: { type: 'time' },
      markers: {
        render: (point: { index: number; datum: unknown }) => {
          seen[point.index] = point.datum;
        },
      },
      data,
    });
    expect(chart.getPoint('value', 1)!.datum).toBe(data[1]);
    expect(seen[1]).toBe(data[1]);
    expect(data[1]).not.toHaveProperty('warTime');
  });

  it('reports a time axis and its instants', async () => {
    const chart = await mount({ xAxis: { type: 'time' }, data });
    const axis = chart.getAxis('x');
    expect(axis.type).toBe('time');
    expect(axis.getDomain()).toEqual(data.map((r) => r.t));
  });
});
