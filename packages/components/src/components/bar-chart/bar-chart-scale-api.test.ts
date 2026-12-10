import { afterEach, describe, expect, it } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('programmatic scale API', () => {
  it('reads, fixes, resets and inverts the value scale', async () => {
    const chart = await mount();
    const scale = chart.getValueScale()!;
    expect(scale.domain[0]).toBe(0);
    expect(scale.domain[1]).toBeGreaterThanOrEqual(80);
    expect(chart.setValueDomain('value', [0, 500])).toBe(true);
    await chart.updateComplete;
    expect(chart.getValueScale()!.domain).toEqual([0, 500]);
    const px = chart.valueToPixel(125);
    expect(chart.invertValue('value', px)).toBeCloseTo(125, 3);
    expect(chart.setValueDomain('value', [5, 1])).toBe(false);
    chart.resetValueDomain('value');
    await chart.updateComplete;
    expect(chart.getValueScale()!.domain[1]).toBeLessThan(500);
  });
  it('inverts log scales and reports domain changes', async () => {
    const chart = await mount({
      data: [
        { month: 'a', sales: 5 },
        { month: 'b', sales: 800 },
      ],
      valueAxis: { type: 'log' },
    });
    expect(chart.invertValue('value', chart.valueToPixel(40))).toBeCloseTo(
      40,
      3,
    );
    const seen: unknown[] = [];
    chart.addEventListener('war-value-domain-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    chart.setValueDomain('value', [1, 5000]);
    await chart.updateComplete;
    await Promise.resolve();
    expect(seen).toHaveLength(1);
  });
});
