import { describe, expect, it } from 'vitest';
import { aggregateRows, renderedBound } from './bar-chart-aggregate.js';
import { mount } from './bar-chart-test-kit.js';

const rows = Array.from({ length: 1000 }, (_, i) => ({
  category: `c${i}`,
  datum: {},
  values: [i],
}));

describe('aggregation', () => {
  it('merges rows into range buckets with the chosen method', () => {
    const out = aggregateRows(rows, 100, {
      enabled: true,
      method: 'max',
      minPixelsPerBar: 10,
    });
    expect(out.aggregated).toBe(true);
    expect(out.rows).toHaveLength(10);
    expect(out.rows[0]!.category).toBe('c0 – c99');
    expect(out.rows[0]!.values[0]).toBe(99);
    expect(
      aggregateRows(rows, 100, {
        enabled: true,
        method: 'sum',
        minPixelsPerBar: 10,
      }).rows[0]!.values[0],
    ).toBe(4950);
    expect(
      aggregateRows(rows, 100, {
        enabled: true,
        method: 'count',
        minPixelsPerBar: 10,
      }).rows[0]!.values[0],
    ).toBe(100);
  });
  it('shows raw rows once minPixelsPerBar is met or when disabled', () => {
    expect(
      aggregateRows(rows, 5000, { enabled: true, minPixelsPerBar: 4 })
        .aggregated,
    ).toBe(false);
    expect(aggregateRows(rows, 100, { enabled: false }).rows).toBe(rows);
  });
  it('bounds the drawn rows by window plus buffer', () => {
    expect(renderedBound(20, 5)).toBe(30);
  });
  it('the chart draws buckets and announces the change', async () => {
    const data = Array.from({ length: 400 }, (_, i) => ({
      label: `d${i}`,
      value: i,
    }));
    const chart = await mount({
      data,
      categoryKey: 'label',
      valueKey: 'value',
      width: 400,
      aggregation: { enabled: true, minPixelsPerBar: 20 },
    });
    const seen: unknown[] = [];
    chart.addEventListener('war-aggregation-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    expect(chart.shadowRoot!.querySelectorAll('.bar').length).toBeLessThan(40);
    (chart as unknown as { aggregation: object }).aggregation = {
      enabled: false,
    };
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelectorAll('.bar').length).toBe(400);
    expect(seen).toHaveLength(1);
  });
});
