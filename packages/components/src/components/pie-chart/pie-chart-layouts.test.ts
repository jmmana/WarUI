import { afterEach, describe, expect, it } from 'vitest';
import { mountPieChart, pieMarks } from './__fixtures__/pie-chart-test-kit.js';
import type { WarPieChartType } from './pie-chart-types.js';

afterEach(() => document.body.replaceChildren());

const types: WarPieChartType[] = [
  'pie',
  'donut',
  'semi',
  'rose',
  'sunburst',
  'rings',
];

describe('pie-chart layouts', () => {
  it.each(types)('draws a %s chart with one mark per slice', async (type) => {
    const element = await mountPieChart({ type });
    expect(pieMarks(element).length).toBeGreaterThanOrEqual(3);
  });

  it('draws one ring per series', async () => {
    const element = await mountPieChart({
      data: undefined,
      series: [
        { name: 'S1', data: [{ label: 'A', value: 1 }, { label: 'B', value: 2 }] },
        { name: 'S2', data: [{ label: 'A', value: 3 }, { label: 'B', value: 1 }] },
      ],
    });
    expect(pieMarks(element).length).toBeGreaterThanOrEqual(2);
  });

  it('runs counter-clockwise from a start angle with a sweep', async () => {
    const element = await mountPieChart({
      counterClockwise: true,
      startAngle: 45,
      sweep: 180,
      padAngle: 2,
      cornerRadius: 3,
    });
    expect(pieMarks(element)).toHaveLength(3);
  });

  it('uses a fixed total so the slices do not fill the circle', async () => {
    const element = await mountPieChart({ total: 200 });
    expect(element.getTotal()).toBe(100);
    expect(pieMarks(element)).toHaveLength(3);
  });
});
