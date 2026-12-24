import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarLineChart } from './war-line-chart.js';
import type { LineStroke } from './line-chart-stroke-types.js';
import { getValueStops } from './line-chart-value-stops.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

const data = [10, 80, 20].map((value, i) => ({ category: `${i}`, value }));

/** A chart with one series, after its first update. */
async function mount(stroke: LineStroke, extra: object = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data,
    series: [{ id: 'v', yField: 'value', stroke, ...extra }],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];

const domain = { min: 0, max: 100 };
const bands = [
  { from: 20, to: 60, color: 'var(--war-color-danger)' },
  { from: 40, to: 80, color: 'var(--war-color-primary)' },
];
const colorAt = (stroke: LineStroke, value: number) => {
  const stops = getValueStops(stroke, domain, 'base')!;
  const offset = 1 - value / 100;
  return stops.filter((s) => s.offset < offset).pop()!.color;
};

describe('line style composition (A03)', () => {
  it('LINE-A03-F19 the later band wins and gaps take the series colour', () => {
    const stroke = { bands, composeStyles: true };
    expect(colorAt(stroke, 50)).toBe('var(--war-color-primary)');
    expect(colorAt(stroke, 30)).toBe('var(--war-color-danger)');
    expect(colorAt(stroke, 10)).toBe('base');
    expect(colorAt(stroke, 90)).toBe('base');
    // Off, the first band keeps the overlap, as before.
    expect(colorAt({ bands }, 50)).toBe('var(--war-color-danger)');
  });

  it('LINE-A03-F19 warns about an overlap either way', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount({ bands });
    await mount({ bands, composeStyles: true });
    const said = warn.mock.calls.join(' ');
    expect(said).toContain('the first one listed wins');
    expect(said).toContain('the later one listed wins');
  });

  it('LINE-A03-F20 a range without colour keeps the threshold colour', async () => {
    const stroke = {
      threshold: {
        value: 40,
        above: 'var(--war-color-danger)',
        below: 'var(--war-color-primary)',
      },
      ranges: [{ from: 0, to: 1, stroke: { width: 6 } }],
    };
    const off = await mount(stroke);
    expect(all(off, 'path.range')[0]!.getAttribute('stroke')).toContain('var(');
    const on = await mount({ ...stroke, composeStyles: true });
    expect(all(on, 'path.range')[0]!.getAttribute('stroke')).toMatch(/^url\(#/);
  });

  it('LINE-A03-F21 segment() goes over threshold and range styles', async () => {
    const chart = await mount({
      composeStyles: true,
      threshold: {
        value: 40,
        above: 'var(--war-color-danger)',
        below: { dash: 'dotted' },
      },
      ranges: [{ from: 1, to: 2, stroke: { width: 6 } }],
      segment: (from) =>
        from.index === 1 ? { color: 'var(--war-color-success)' } : undefined,
    });
    const lines = all(chart, 'line.segment').map((l) => [
      l.getAttribute('stroke')!.replace(/url.*/, 'gradient'),
      l.getAttribute('stroke-width'),
      l.getAttribute('stroke-dasharray'),
    ]);
    expect(lines).toEqual([
      ['gradient', null, '1 4'],
      ['gradient', null, null],
      ['var(--war-color-success)', '6', null],
      ['var(--war-color-success)', '6', '1 4'],
    ]);
    expect(all(chart, 'linearGradient').length).toBeGreaterThan(0);
  });

  it('LINE-A03-F23 snaps a crisp line by half a device pixel at most', async () => {
    const plain = await mount({ width: 1 });
    const crisp = await mount({ width: 1, crisp: true });
    const numbers = (chart: WarLineChart) =>
      all(chart, 'path.line')[0]!
        .getAttribute('d')!
        .match(/-?[\d.]+/g)!
        .map(Number);
    const before = numbers(plain);
    numbers(crisp).forEach((value, i) => {
      expect(value % 1).toBe(0.5);
      expect(Math.abs(value - before[i]!)).toBeLessThanOrEqual(0.5);
    });
    const even = await mount({ width: 2, crisp: true });
    expect(numbers(even).every((v) => Number.isInteger(v))).toBe(true);
  });

  it('LINE-A03-F23 leaves a smoothed curve where it is', async () => {
    const plain = await mount({ width: 1 }, { curve: 'natural' });
    const crisp = await mount({ width: 1, crisp: true }, { curve: 'natural' });
    expect(all(crisp, 'path.line')[0]!.getAttribute('d')).toBe(
      all(plain, 'path.line')[0]!.getAttribute('d'),
    );
  });

  it('LINE-A03-F14 keeps crisp step corners square whatever the join', async () => {
    const step = { curve: 'stepAfter' };
    const chart = await mount({ crisp: true, join: 'round' }, step);
    const join = (c: WarLineChart) =>
      all(c, 'path.line')[0]!.getAttribute('stroke-linejoin');
    expect(join(chart)).toBe('miter');
    expect(join(await mount({ join: 'round' }, step))).toBe('round');
  });
});
