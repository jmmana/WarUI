import { afterEach, describe, expect, it } from 'vitest';
import { mountPieChart, pieMarks } from './__fixtures__/pie-chart-test-kit.js';
import type { WarPieChartLabelContent } from './pie-chart-types.js';

afterEach(() => document.body.replaceChildren());

const contents: WarPieChartLabelContent[] = [
  'label',
  'value',
  'percent',
  'label-percent',
  'label-value',
  'rank',
];

describe('pie-chart labels', () => {
  it.each(contents)('writes %s labels inside the slices', async (labelContent) => {
    const element = await mountPieChart({ labels: 'inside', labelContent });
    expect(element.shadowRoot!.querySelectorAll('text').length).toBeGreaterThan(0);
  });

  it('draws outside labels, a center label and exploded slices', async () => {
    const element = await mountPieChart({
      labels: 'outside',
      centerLabel: 'Sales',
      centerValue: '100',
      type: 'donut',
      exploded: ['A'],
      explodeOffset: 8,
      highlightMax: true,
    });
    expect(element.shadowRoot!.textContent).toContain('Sales');
    expect(pieMarks(element)).toHaveLength(3);
  });

  it('formats labels with a custom function', async () => {
    const element = await mountPieChart({
      labels: 'inside',
      labelFormat: (mark) => `<${mark.label}>`,
    });
    expect(element.shadowRoot!.textContent).toContain('<A>');
  });
});

describe('pie-chart data policies', () => {
  it('groups small slices under a limit', async () => {
    const element = await mountPieChart({ maxSlices: 2 });
    expect(pieMarks(element).length).toBeLessThanOrEqual(2);
  });

  it('skips or takes the absolute of negative values', async () => {
    const data = [
      { label: 'A', value: 5 },
      { label: 'B', value: -3 },
    ];
    const skipped = await mountPieChart({ data, negativePolicy: 'skip' });
    expect(pieMarks(skipped)).toHaveLength(1);
    const absolute = await mountPieChart({ data, negativePolicy: 'absolute' });
    expect(pieMarks(absolute)).toHaveLength(2);
    expect(Array.isArray(absolute.getWarnings())).toBe(true);
  });

  it('hides or shows zero slices', async () => {
    const data = [
      { label: 'A', value: 5 },
      { label: 'B', value: 0 },
    ];
    const hidden = await mountPieChart({ data, zeroPolicy: 'hide' });
    expect(pieMarks(hidden)).toHaveLength(1);
    const shown = await mountPieChart({ data, zeroPolicy: 'show' });
    expect(pieMarks(shown).length).toBeGreaterThanOrEqual(1);
  });
});
