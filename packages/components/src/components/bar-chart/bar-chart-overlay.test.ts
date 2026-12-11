import { describe, expect, it } from 'vitest';
import './war-bar-chart.js';
import { barLayout } from './bar-chart-layout.js';

const data = [{ a: 2, b: 3, plan: 8 }];
const base = {
  data,
  keys: ['a', 'b', 'plan'],
  horizontal: false,
  width: 300,
  height: 200,
  ratio: 1,
  tickCount: 5,
  labelLength: () => 0,
};

describe('series layout roles', () => {
  it('overlay shares the stack slot and leaves totals alone', () => {
    const layout = barLayout({
      ...base,
      stacks: ['s', 's', 's'],
      overlays: [undefined, undefined, 's'],
    });
    const [a, b, plan] = layout.shapes;
    expect(plan!.x).toBeCloseTo(a!.x);
    expect(plan!.width).toBeCloseTo(a!.width);
    expect(b!.y + b!.height).toBeCloseTo(a!.y);
    expect(layout.stackTotals[0]!.value).toBe(5);
  });

  it('widthRatio narrows a bar around the slot centre', () => {
    const layout = barLayout({
      ...base,
      stacks: ['s', 's', 's'],
      overlays: [undefined, undefined, 's'],
      widthRatios: [undefined, undefined, 0.5],
    });
    const [a, , plan] = layout.shapes;
    expect(plan!.width).toBeCloseTo(a!.width / 2);
    expect(plan!.x + plan!.width / 2).toBeCloseTo(a!.x + a!.width / 2);
  });

  it('a grouped series still takes its own slot', () => {
    const layout = barLayout({ ...base, stacks: ['s', 's', undefined] });
    expect(layout.shapes[2]!.x).not.toBeCloseTo(layout.shapes[0]!.x);
  });
});

describe('layout role warnings', () => {
  it('warns when an overlay has no target stack', async () => {
    const chart = document.createElement('war-bar-chart');
    const warnings: unknown[] = [];
    chart.addEventListener('war-warning', (e) => {
      warnings.push((e as CustomEvent<unknown>).detail);
    });
    document.body.append(chart);
    Object.assign(chart, {
      data: [{ m: 'a', x: 1, p: 2 }],
      categoryKey: 'm',
      width: 400,
      series: [
        { key: 'x', stack: 's' },
        { key: 'p', layoutRole: 'overlay' },
      ],
    });
    await (chart as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(
      warnings.some((w) => (w as { code: string }).code === 'BARC-W010'),
    ).toBe(true);
    chart.remove();
  });
});
