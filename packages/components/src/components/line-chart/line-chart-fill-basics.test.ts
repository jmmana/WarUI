/** LINE-A04 F01 to F07: what an area draws for its options. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import {
  findAll,
  mountFill,
  pathsOf,
  readRows,
} from './__fixtures__/mount-fill.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

const PRIMARY = 'var(--war-color-primary)';
const area = async (given: unknown, more: object = {}) =>
  mountFill({
    series: [{ yField: 'a', color: PRIMARY, area: given }],
    ...more,
  });
const fill = async (given: unknown, name: string, more: object = {}) =>
  findAll(await area(given, more), 'path.area')[0]!.getAttribute(name);

describe('LINE-A04-F01 to F03 the area, its opacity and its colour', () => {
  it('follows the line, under it, and is absent when off', async () => {
    const chart = await area(true);
    const [line] = pathsOf(chart, 'path.line');
    const [shape] = pathsOf(chart, 'path.area');
    expect(shape!.startsWith(line!)).toBe(true);
    const under = findAll(chart, 'path.area')[0]!.compareDocumentPosition(
      findAll(chart, 'path.line')[0]!,
    );
    expect(under & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const off of [undefined, { enabled: false }])
      expect(findAll(await area(off), 'path.area')).toHaveLength(0);
  });

  it('takes the colour of the series unless it has its own', async () => {
    expect(await fill(true, 'fill')).toContain(PRIMARY);
    const own = 'var(--war-color-danger)';
    expect(await fill({ color: own }, 'fill')).toContain(own);
  });

  it('clamps the opacity, keeps the path at 0 and leaves the stroke', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await fill({ opacity: 0.6 }, 'fill-opacity')).toBe('0.6');
    expect(warn).not.toHaveBeenCalled();
    expect(await fill({ opacity: 4 }, 'fill-opacity')).toBe('1');
    expect(warn.mock.calls.flat().join(' ')).toContain('clamped');
    const none = await area({ opacity: 0 });
    expect(findAll(none, 'path.area')).toHaveLength(1);
    expect(
      findAll(none, 'path.line')[0]!.getAttribute('stroke-opacity'),
    ).toBeNull();
  });
});

describe('LINE-A04-F04 the baseline', () => {
  const axis = { yAxis: { min: -10, max: 10 } };

  it('is zero by default and takes keywords and numbers', async () => {
    const zero = await fill({ baseline: 'zero' }, 'd', axis);
    expect(await fill(true, 'd', axis)).toBe(zero);
    for (const baseline of ['min', 'max', 4])
      expect(await fill({ baseline }, 'd', axis)).not.toBe(zero);
  });

  it('cuts a baseline off the plot to its edge', async () => {
    const low = await fill({ baseline: -10 }, 'd', { yAxis: { min: 0 } });
    const edge = await fill({ baseline: 'min' }, 'd', { yAxis: { min: 0 } });
    expect(low).toBe(edge);
  });

  it('follows the domain of the axis', async () => {
    const chart = await area({ baseline: 'min' }, axis);
    const before = pathsOf(chart, 'path.area');
    chart.yAxis = { min: -20, max: 40 };
    await chart.updateComplete;
    expect(pathsOf(chart, 'path.area')).not.toEqual(before);
  });
});

describe('LINE-A04-F05 to F07 gradients and patterns', () => {
  const gradient = { from: PRIMARY, to: PRIMARY };

  it('lets a gradient win over the colour, and a pattern over both', async () => {
    const color = 'var(--war-color-danger)';
    expect(await fill({ color, gradient }, 'fill')).toMatch(/^url\(#.*-fill\)/);
    expect(await fill({ color, gradient, pattern: 'dots' }, 'fill')).toMatch(
      /-pat\)/,
    );
  });

  it('draws the same gradient with the canvas renderer', async () => {
    const stops = async (renderer: string) =>
      findAll(await area({ gradient }, { renderer }), 'linearGradient stop')
        .length;
    expect(await stops('canvas')).toBe(await stops('svg'));
  });

  it('places the stops again after the domain changes', async () => {
    const chart = await area({
      gradient: {
        units: 'value',
        stops: [
          { value: 8, color: PRIMARY },
          { value: 2, color: PRIMARY },
        ],
      },
    });
    const read = () =>
      findAll(chart, 'linearGradient stop').map((s) =>
        s.getAttribute('offset'),
      );
    const before = read();
    chart.yAxis = { min: -10, max: 40 };
    await chart.updateComplete;
    expect(read()).not.toEqual(before);
  });

  it('keeps each pattern to its own chart, as a vector tile', async () => {
    const one = await fill({ pattern: 'hatch' }, 'fill', {
      data: readRows([1, 2, 3]),
    });
    const chart = await area({ pattern: 'hatch' });
    const other = findAll(chart, 'path.area')[0]!.getAttribute('fill');
    expect(other).not.toBe(one);
    expect(findAll(chart, 'svg[part="svg"] pattern')).toHaveLength(1);
  });
});
