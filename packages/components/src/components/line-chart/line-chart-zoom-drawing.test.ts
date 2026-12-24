/** A zoomed window draws every point where its own data is. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import './locales/es.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => document.body.replaceChildren());

/** `up` is the index, `down` mirrors it: they cross at 50. */
const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  up: i,
  down: 100 - i,
}));

async function mount(props: object) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  const crossings = vi.fn();
  chart.addEventListener('war-crossover', (event) => {
    crossings((event as CustomEvent<{ positions: unknown }>).detail.positions);
  });
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data,
    animation: false,
    yAxis: { min: 0, max: 100 },
    ...props,
  });
  document.body.append(chart);
  for (let i = 0; i < 3; i++) {
    await chart.updateComplete;
    await Promise.resolve();
  }
  return { chart, crossings };
}

const box = (chart: WarLineChart) =>
  (
    chart as unknown as {
      plotBox: { left: number; top: number; width: number; height: number };
    }
  ).plotBox;

/** The category and value under each point of a path, in a window. */
function readPoints(
  chart: WarLineChart,
  selector: string,
  [from, to]: number[],
) {
  const { left, top, width, height } = box(chart);
  const d = chart.shadowRoot!.querySelector(selector)!.getAttribute('d')!;
  return [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(([, x, y]) => ({
    index: from! + ((Number(x) - left) / width) * (to! - from!),
    value: (1 - (Number(y) - top) / height) * 100,
  }));
}

const view = [40, 60];
const viewport = { x: view };
const upLine = '.frame > svg g.series[data-series="up"] path.line';

describe('LINE-A10 drawing of a window', () => {
  it('keeps a plain line on its data', async () => {
    const { chart } = await mount({ series: [{ yField: 'up' }], viewport });
    const points = readPoints(chart, upLine, view);
    expect(points).toHaveLength(23);
    for (const p of points) expect(p.value).toBeCloseTo(p.index, 0);
  });

  it('keeps threshold colours and fills on their data', async () => {
    const { chart } = await mount({
      series: [
        {
          yField: 'up',
          area: {
            threshold: {
              value: 50,
              above: 'var(--war-color-primary)',
              below: 'var(--war-color-error)',
            },
          },
          threshold: {
            value: 50,
            above: 'var(--war-color-primary)',
            below: 'var(--war-color-error)',
          },
        },
      ],
      viewport,
    });
    for (const path of ['path.line', 'path.area']) {
      const points = readPoints(
        chart,
        `.frame > svg [data-${path === 'path.line' ? 'series' : 'fill'}="up"] ${path}`,
        view,
      ).filter((p) => p.value > 1 && Math.abs(p.value - 50) > 1);
      expect(points.length).toBeGreaterThan(10);
      for (const p of points)
        expect(Math.abs(p.value - p.index)).toBeLessThan(1);
    }
  });

  it('keeps a crossover fill on its data and its event unchanged', async () => {
    const series = [
      { yField: 'up', area: { between: 'down' } },
      { yField: 'down' },
    ];
    const whole = await mount({ series, zoom: {} });
    const { chart, crossings } = await mount({ series, viewport });
    expect(crossings.mock.calls.at(-1)).toEqual(
      whole.crossings.mock.calls.at(-1),
    );
    const points = readPoints(
      chart,
      '.frame > svg [data-fill="up"] path.area',
      view,
    );
    expect(points.length).toBeGreaterThan(10);
    for (const p of points)
      expect(
        Math.min(
          Math.abs(p.value - p.index),
          Math.abs(p.value - (100 - p.index)),
        ),
      ).toBeLessThan(1);
  });

  it('speaks Spanish with the es locale', async () => {
    const { chart } = await mount({
      lang: 'es',
      series: [{ yField: 'up' }],
      zoom: {},
      viewport,
    });
    const reset = chart.shadowRoot!.querySelector('button.zoom-reset')!;
    expect(reset.textContent).toBe('Restablecer zoom');
  });
});
