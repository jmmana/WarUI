/** LINE-A04 criteria of gradients, spreads, targets, crossings and blending. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

const rows = (a: number[], b = a.map(() => 4)) =>
  a.map((value, i) => ({ category: `c${i}`, a: value, b: b[i], sd: -2 }));

async function mount(props: object) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data: rows([3, 6, 2]),
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  await chart.updateComplete;
  return chart;
}

const find = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const paths = (chart: WarLineChart, selector: string) =>
  find(chart, selector).map((path) => path.getAttribute('d'));

const stop = (offset: number) => ({
  offset,
  color: 'var(--war-color-primary)',
});
const withArea = (area: object) => ({ series: [{ yField: 'a', area }] });

describe('LINE-A04-F06 gradient stops', () => {
  const offsets = async (gradient: object) => {
    const chart = await mount(withArea({ gradient }));
    return find(chart, 'svg[part="svg"] linearGradient stop').map((node) =>
      Number(node.getAttribute('offset')),
    );
  };

  it('sorts them with `units` and keeps the given order without', async () => {
    const stops = [stop(1), stop(0), stop(0.5)];
    expect(await offsets({ units: 'series', stops })).toEqual([0, 0.5, 1]);
    expect(await offsets({ stops })).toEqual([1, 0, 0.5]);
  });

  it('takes 2 to 16 stops with `units` and says when it cannot', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const many = (n: number) =>
      offsets({
        units: 'series',
        stops: Array.from({ length: n }, (_, i) => stop(i / n)),
      });
    expect(await many(2)).toHaveLength(2);
    expect(await many(16)).toHaveLength(16);
    expect(warn).not.toHaveBeenCalled();
    expect(await many(1)).toHaveLength(0);
    expect(await many(17)).toHaveLength(0);
    expect(warn.mock.calls.flat().join(' ')).toContain('2 to 16 stops');
  });
});

describe('LINE-A04-F11 a negative spread', () => {
  const band = (given: object) => ({
    series: [{ yField: 'a', band: given }],
  });

  for (const [name, given, field] of [
    ['`spread`', { spread: 'sd' }, { spread: 'size' }],
    ['`compute`', { compute: { spreadKey: 'sd' } }, { spread: 'size' }],
  ] as const)
    it(`draws ${name} as its absolute value and says so`, async () => {
      setDevMode(true);
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const data = rows([3, 6, 2]).map((row) => ({ ...row, size: 2 }));
      const negative = await mount({ data, ...band(given) });
      expect(warn.mock.calls.flat().join(' ')).toContain(
        'a negative spread counts by its size',
      );
      const positive = await mount({ data, ...band(field) });
      expect(paths(negative, 'path.band')).toEqual(
        paths(positive, 'path.band'),
      );
    });

  it('keeps the order of the bounds when the sign changes', async () => {
    const mixed = rows([3, 6, 2]).map((row, i) => ({
      ...row,
      sd: i === 1 ? -2 : 2,
      size: 2,
    }));
    const drawn = await mount({ data: mixed, ...band({ spread: 'sd' }) });
    const even = await mount({ data: mixed, ...band({ spread: 'size' }) });
    expect(paths(drawn, 'path.band')).toEqual(paths(even, 'path.band'));
  });
});

describe('LINE-A04-F12 a target that cannot be used', () => {
  for (const [name, target] of [
    ['hidden', { id: 'b', yField: 'b', visible: false }],
    ['unknown', { id: 'other', yField: 'b' }],
  ] as const)
    it(`fills to the baseline while the target is ${name}`, async () => {
      const series = (area: object) => ({
        series: [{ id: 'a', yField: 'a', area }, target],
      });
      const linked = await mount(series({ between: 'b' }));
      const plain = await mount(series({}));
      expect(paths(linked, 'path.area')).toEqual(paths(plain, 'path.area'));
    });
});

describe('LINE-A04-F14 crossings on a curve', () => {
  for (const curve of ['monotone', 'cardinal', 'stepAfter'])
    it(`reports the points where the ${curve} regions split`, async () => {
      const seen: { index: number; x: number }[][] = [];
      const listen = (event: Event) =>
        seen.push(
          (event as CustomEvent<{ positions: (typeof seen)[number] }>).detail
            .positions,
        );
      document.addEventListener('war-crossover', listen);
      const chart = await mount({
        data: rows([1, 9, 8, 1], [4, 2, 6, 5]),
        series: [
          {
            id: 'a',
            yField: 'a',
            curve,
            area: {
              between: 'b',
              signed: {
                above: 'var(--war-color-success)',
                below: 'var(--war-color-danger)',
              },
            },
          },
          { id: 'b', yField: 'b', curve },
        ],
      });
      document.removeEventListener('war-crossover', listen);
      const drawn = paths(chart, 'path.area').join(' ');
      const positions = seen.at(-1)!;
      expect(positions.length).toBeGreaterThan(1);
      for (const { index, x } of positions) {
        expect(drawn).toContain(`${Math.round(x * 100) / 100} `);
        expect(index).toBeGreaterThan(0);
        expect(index).toBeLessThanOrEqual(3);
      }
    });
});

describe('LINE-A04-F19 blend modes', () => {
  const style = async (blendMode: string) => {
    const chart = await mount(withArea({ blendMode }));
    return find(chart, 'path.area')[0]!.getAttribute('style') ?? '';
  };

  it('takes the documented ones and draws any other normally', async () => {
    for (const mode of ['multiply', 'screen', 'overlay', 'darken', 'lighten'])
      expect(await style(mode)).toContain(`mix-blend-mode:${mode}`);
    expect(await style('difference')).not.toContain('mix-blend-mode');
  });
});
