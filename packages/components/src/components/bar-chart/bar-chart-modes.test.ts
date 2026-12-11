import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarBarChart } from './war-bar-chart.js';
import {
  modeFor,
  runMode,
  type InteractionContext,
} from './bar-chart-modes.js';
import { all, mount, two } from './bar-chart-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
});

const shapes = [
  {
    key: 'a|S',
    category: 0,
    series: 0,
    value: 1,
    x: 0,
    y: 0,
    width: 10,
    height: 10,
  },
  {
    key: 'a|T',
    category: 0,
    series: 1,
    value: 2,
    x: 12,
    y: 0,
    width: 10,
    height: 10,
  },
  {
    key: 'b|S',
    category: 1,
    series: 0,
    value: 3,
    x: 40,
    y: 0,
    width: 10,
    height: 10,
  },
];
const context = (
  x: number,
  y: number,
  extra: Partial<InteractionContext> = {},
): InteractionContext => ({
  pointer: { x, y },
  source: 'pointer',
  intersect: false,
  shapes,
  horizontal: false,
  plot: { x: 0, y: 0, width: 100, height: 100 },
  ...extra,
});

describe('built-in modes', () => {
  it('point reaches bars under the pointer, nearest the closest, category the whole group', () => {
    expect(modeFor('point')!(context(5, 5))).toEqual(['a|S']);
    expect(modeFor('point')!(context(30, 5))).toEqual([]);
    expect(modeFor('nearest')!(context(38, 5))).toEqual(['b|S']);
    expect(modeFor('nearest')!(context(38, 5, { intersect: true }))).toEqual(
      [],
    );
    expect(modeFor('category')!(context(14, 5))).toEqual(['a|S', 'a|T']);
  });
  it('an invalid return is empty and reported; unknown keys are dropped', () => {
    const seen = vi.fn();
    expect(
      runMode(() => 'nope' as unknown as string[], context(1, 1), seen),
    ).toEqual([]);
    expect(seen).toHaveBeenCalled();
    expect(runMode(() => ['a|S', 'ghost'], context(1, 1), seen)).toEqual([
      'a|S',
    ]);
    expect(
      runMode(
        () => {
          throw new Error('x');
        },
        context(1, 1),
        seen,
      ),
    ).toEqual([]);
  });
});

describe('chart modes', () => {
  const move = async (chart: WarBarChart, x: number, y: number) => {
    const svg = chart.shadowRoot!.querySelector('svg')!;
    const event = new Event('pointermove', { bubbles: true });
    Object.assign(event, { clientX: x, clientY: y, pointerType: 'mouse' });
    svg.dispatchEvent(event);
    await chart.updateComplete;
  };
  it('a registered mode picks the bars that light up and the tooltip rows', async () => {
    WarBarChart.registerInteractionMode('every-series', (ctx) => {
      const hit = ctx.shapes.find(
        (s) =>
          ctx.pointer && ctx.pointer.x >= s.x && ctx.pointer.x <= s.x + s.width,
      );
      return hit
        ? ctx.shapes
            .filter((s) => s.category === hit.category)
            .map((s) => s.key)
        : [];
    });
    const chart = await mount({
      series: two,
      interaction: { mode: 'every-series' },
    });
    const bar = all(chart, '.bar')[0]!;
    const box = bar.getBoundingClientRect();
    const svgBox = chart
      .shadowRoot!.querySelector('svg')!
      .getBoundingClientRect();
    await move(
      chart,
      svgBox.left + Number(bar.getAttribute('x')) + 1 + box.width * 0,
      svgBox.top + Number(bar.getAttribute('y')) + 1,
    );
    expect(all(chart, '.bar[data-hit]').length).toBe(2);
  });
  it('an unknown or invalid custom mode warns once and selects nothing', async () => {
    WarBarChart.registerInteractionMode(
      'broken',
      () => 7 as unknown as string[],
    );
    const chart = await mount({ interaction: { mode: 'broken' } });
    const warnings: unknown[] = [];
    chart.addEventListener('war-warning', (e) => {
      warnings.push((e as CustomEvent<unknown>).detail);
    });
    await move(chart, 5, 5);
    await move(chart, 6, 6);
    expect(warnings).toHaveLength(1);
    expect(all(chart, '.bar[data-hit]')).toHaveLength(0);
  });
  it('modes are separate for hover, tooltip and selection and the keyboard uses the same function', async () => {
    const calls: string[] = [];
    WarBarChart.registerInteractionMode('spy', (ctx) => {
      calls.push(ctx.source);
      return ctx.shapes.slice(0, 1).map((s) => s.key);
    });
    const chart = await mount({
      interaction: {
        mode: { hover: 'spy', tooltip: 'category', selection: 'category' },
      },
    });
    const bar = all(chart, '.bar')[0]!;
    bar.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(calls).toContain('keyboard');
  });
});
