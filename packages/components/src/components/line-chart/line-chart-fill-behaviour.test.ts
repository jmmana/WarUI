/** LINE-A04 F14 to F24: regions, gaps, curves, ranges, order, focus, high contrast. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import {
  findAll,
  mountFill,
  pathsOf,
  readRows,
} from './__fixtures__/mount-fill.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const one = (area: object = {}, more: object = {}) => ({
  series: [{ id: 'a', yField: 'a', area, ...more }],
});
const gaps = readRows([3, 6, null, 2, 5]);
const moves = (d: string) => d.match(/M/g)!.length;

describe('LINE-A04-F14 to F16 regions, gaps and curves', () => {
  it('draws the regions again when either series changes', async () => {
    const chart = await mountFill({
      series: [
        { id: 'a', yField: 'a', area: { between: 'b' } },
        { id: 'b', yField: 'b' },
      ],
    });
    const seen = [pathsOf(chart, 'path.area')];
    for (const data of [readRows([9, 1, 9]), readRows([9, 1, 9], [8, 8, 8])]) {
      chart.data = data;
      await chart.updateComplete;
      expect(seen).not.toContainEqual(pathsOf(chart, 'path.area'));
      seen.push(pathsOf(chart, 'path.area'));
    }
  });

  it('breaks at a gap unless the fill or the series says otherwise', async () => {
    const draw = async (area: object, series: object = {}) =>
      pathsOf(
        await mountFill({ data: gaps, ...one(area, series) }),
        'path.area',
      )[0]!;
    expect(moves(await draw({}))).toBe(2);
    expect(moves(await draw({ gapMode: 'connect' }))).toBe(1);
    expect(moves(await draw({ gapMode: 'break' }, { gapMode: 'zero' }))).toBe(
      2,
    );
    expect(moves(await draw({}, { gapMode: 'zero' }))).toBe(1);
  });

  it('uses the curve of the line on the fill and on both band edges', async () => {
    for (const curve of ['monotone', 'stepAfter', 'natural']) {
      const chart = await mountFill({
        ...one({}, { curve, band: { low: 'lo', high: 'hi' } }),
      });
      const [line] = pathsOf(chart, 'path.line');
      const [area] = pathsOf(chart, 'path.area');
      expect(area!.startsWith(line!)).toBe(true);
      const [band] = pathsOf(chart, 'path.band');
      const command = curve === 'stepAfter' ? /[HV]/g : /C/g;
      // Two edges of two pieces each.
      expect(band!.match(command)!.length % 2).toBe(0);
      expect(band!.match(command)!.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('LINE-A04-F17, F19 and F20 hover, order and x ranges', () => {
  it('reports the band from anywhere in its column', async () => {
    const chart = await mountFill(one({}, { band: { low: 'lo', high: 'hi' } }));
    const seen: unknown[] = [];
    chart.addEventListener('war-band-hover', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    Object.assign(chart, { active: 1 });
    await chart.updateComplete;
    await chart.updateComplete;
    expect(seen).toEqual([
      expect.objectContaining({ seriesId: 'a', low: 5, high: 7 }),
    ]);
  });

  it('orders fills by zIndex, then as declared', async () => {
    const order = async (z: (number | undefined)[]) =>
      findAll(
        await mountFill({
          series: z.map((zIndex, i) => ({
            id: `s${i}`,
            yField: 'a',
            area: { zIndex },
          })),
        }),
        '.fill-group',
      ).map((g) => g.getAttribute('data-fill'));
    expect(await order([undefined, undefined])).toEqual(['s0', 's1']);
    expect(await order([2, 1])).toEqual(['s1', 's0']);
  });

  it('cuts an area and a band to their x range, between the points', async () => {
    for (const series of [
      { area: { xRange: ['c0', null] } },
      { area: { xRange: [null, 'c1'] } },
      { band: { low: 'lo', high: 'hi', xRange: ['c1', null] } },
    ]) {
      const chart = await mountFill({ series: [{ yField: 'a', ...series }] });
      expect(findAll(chart, 'clipPath rect').length).toBeGreaterThan(0);
    }
  });
});

describe('LINE-A04-F23 and F24 focus and high contrast', () => {
  const two = {
    emphasis: { dimOpacity: 0.2, activeOpacity: 0.9 },
    series: [
      { id: 'a', yField: 'a', area: {} },
      { id: 'b', yField: 'b', area: {} },
    ],
  };
  const settle = async (chart: WarLineChart) => {
    await chart.updateComplete;
    await chart.updateComplete;
  };
  const group = (chart: WarLineChart, id: string) =>
    findAll(chart, `.fill-group[data-fill="${id}"]`)[0] as SVGGElement;
  const opacities = (chart: WarLineChart) =>
    ['a', 'b'].map((id) => group(chart, id).style.opacity);
  const fills = (chart: WarLineChart) =>
    ['a', 'b'].map(
      (id) => group(chart, id).querySelector('path')!.style.fillOpacity,
    );

  it('dims from the legend and its focus, reports it and restores', async () => {
    const chart = await mountFill(two);
    const seen: unknown[] = [];
    chart.addEventListener('war-series-focus', (e) =>
      seen.push((e as CustomEvent<{ seriesId: unknown }>).detail.seriesId),
    );
    const before = fills(chart);
    const item = findAll(chart, '.legend-item')[0]!;
    for (const [on, off] of [
      ['mouseenter', 'mouseleave'],
      ['focus', 'blur'],
    ]) {
      item.dispatchEvent(new Event(on!));
      await settle(chart);
      expect(opacities(chart)).toEqual(['', '0.2']);
      expect(fills(chart)[0]).toBe('0.9');
      item.dispatchEvent(new Event(off!));
      await settle(chart);
      expect(opacities(chart)).toEqual(['', '']);
      expect(fills(chart)).toEqual(before);
    }
    expect(seen).toEqual(['a', null, 'a', null]);
  });

  it('outlines the band edges in system colours', async () => {
    const chart = await mountFill({
      a11y: { highContrast: true },
      series: [
        {
          yField: 'a',
          band: { low: 'lo', high: 'hi', strokeLow: true, strokeHigh: true },
        },
      ],
    });
    const edges = findAll(chart, 'path.band-edge');
    expect(edges).toHaveLength(2);
    for (const edge of edges)
      expect(edge.getAttribute('style')).toContain('stroke:CanvasText');
  });
});
