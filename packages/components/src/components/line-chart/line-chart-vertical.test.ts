import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import { setDevMode } from '../../base/dev-warn.js';
import { formatSwappedPath } from './parts/vertical-scene.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

const data = [10, 80, 20, 70].map((value, i) => ({
  category: `c${i}`,
  value,
}));

/** A chart with its categories down the side, after its first update. */
async function mount(props: Partial<WarLineChart> = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Depth',
    width: 400,
    height: 300,
    orientation: 'horizontal',
    curve: 'monotoneY',
    data,
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const points = (chart: WarLineChart) =>
  all(chart, 'circle.marker').map((c) => [
    Number(c.getAttribute('cx')),
    Number(c.getAttribute('cy')),
  ]);
const press = async (chart: WarLineChart, key: string) => {
  all(chart, 'svg')[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true }),
  );
  await chart.updateComplete;
};

describe('vertical line chart (A03)', () => {
  it('swaps the two coordinates of a path', () => {
    expect(formatSwappedPath('M1 2C3 4 5 6 7 8H9V10')).toBe(
      'M2 1C4 3 6 5 8 7V9H10',
    );
  });

  it('LINE-A03-F04 runs monotoneY down the side without overshoot', async () => {
    const chart = await mount();
    const dots = points(chart);
    expect(dots.map(([, y]) => y)).toEqual(
      [...dots].map(([, y]) => y).sort((a, b) => a! - b!),
    );
    // Wider values sit further right.
    expect(dots[1]![0]).toBeGreaterThan(dots[0]![0]!);
    const d = all(chart, 'path.line')[0]!.getAttribute('d')!;
    const pairs = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    // Each control point stays between the values of its two ends.
    for (let i = 1; i < pairs.length; i += 3) {
      const [from, to] = [pairs[i - 1]![0]!, pairs[i + 2]![0]!];
      for (const [x] of [pairs[i]!, pairs[i + 1]!]) {
        expect(x).toBeGreaterThanOrEqual(Math.min(from, to) - 0.01);
        expect(x).toBeLessThanOrEqual(Math.max(from, to) + 0.01);
      }
    }
  });

  it('LINE-A03-F04 draws two points as a straight segment', async () => {
    const chart = await mount({ data: data.slice(0, 2) });
    expect(all(chart, 'path.line')[0]!.getAttribute('d')).toMatch(
      /^M[\d.]+ [\d.]+L[\d.]+ [\d.]+$/,
    );
  });

  it('titles the value axis and honours its min and max', async () => {
    const chart = await mount({
      yAxis: { min: 0, max: 100, title: 'Metres' },
    });
    expect(all(chart, '.axis-title')[0]!.textContent).toBe('Metres');
    const texts = all(chart, '.axis text').map((t) => t.textContent);
    expect(texts).toContain('100');
    expect(texts).toContain('c3');
    expect(chart.getAxis('y').getDomain()).toEqual([0, 100]);
  });

  it('moves along the categories with the up and down arrows', async () => {
    const chart = await mount({
      series: [
        { id: 'a', yField: 'value' },
        { id: 'b', yField: 'value' },
      ],
    });
    await press(chart, 'ArrowDown');
    await press(chart, 'ArrowDown');
    const line = all(chart, '.crosshair')[0]!;
    expect(Number(line.getAttribute('y1'))).toBeCloseTo(points(chart)[1]![1]!);
    expect(line.getAttribute('y1')).toBe(line.getAttribute('y2'));
    expect(all(chart, '[role="status"]')[0]!.textContent).toContain('c1');
    await press(chart, 'ArrowRight');
    expect(all(chart, '[role="status"]')[0]!.textContent).toContain('Series 2');
    await press(chart, 'ArrowUp');
    expect(all(chart, '[role="status"]')[0]!.textContent).toContain('c0');
  });

  it('keeps the legend, the table and the canvas renderer', async () => {
    const chart = await mount({ renderer: 'canvas' });
    expect(all(chart, '.legend li')).toHaveLength(1);
    expect(all(chart, 'table tbody tr')).toHaveLength(4);
    expect(all(chart, 'canvas.marker-canvas')).toHaveLength(1);
    expect(all(chart, 'g.series')[0]!.getAttribute('visibility')).toBe(
      'hidden',
    );
    expect(all(chart, 'circle.marker')).toHaveLength(0);
  });

  it('warns about what it does not draw and stays usable', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const chart = await mount({ series: [{ yField: 'value', area: true }] });
    expect(warn.mock.calls.join(' ')).toContain('area and band fills');
    expect(all(chart, 'path.line')).toHaveLength(1);
  });

  it('turns back upright when the option is removed', async () => {
    const chart = await mount();
    chart.orientation = 'vertical';
    await chart.updateComplete;
    expect(all(chart, 'svg[data-orientation]')).toHaveLength(0);
    expect(all(chart, 'path.line')).toHaveLength(1);
  });
});
