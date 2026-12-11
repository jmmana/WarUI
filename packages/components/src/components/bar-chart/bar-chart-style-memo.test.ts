import { afterEach, describe, expect, it } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const rows = Array.from({ length: 200 }, (_, i) => ({
  month: `m${i}`,
  sales: i,
  flag: i % 2,
}));
const encoding = (calls: { n: number }) => ({
  style: (_d: unknown, ctx: { value: number }) => {
    calls.n++;
    return ctx.value > 100 ? { opacity: 0.5 } : undefined;
  },
});

describe('encoding performance', () => {
  it('without a memo key the callback runs once per bar and stats report it', async () => {
    const calls = { n: 0 };
    const chart = await mount({ data: rows, encoding: encoding(calls) });
    expect(calls.n).toBe(200);
    expect(chart.encodingStats.callbackCalls).toBe(200);
    expect(chart.encodingStats.styleTimeMs).toBeGreaterThanOrEqual(0);
  });
  it('styleMemoKey reruns the callback only for datums whose key changed', async () => {
    const calls = { n: 0 };
    const chart = await mount({
      data: rows,
      encoding: encoding(calls),
      styleMemoKey: (d: { month: string }) => d.month,
    });
    expect(calls.n).toBe(200);
    chart.data = rows.map((r, i) =>
      i < 5 ? { ...r, sales: r.sales + 1000 } : r,
    );
    await chart.updateComplete;
    expect(chart.encodingStats.callbackCalls).toBe(5);
    expect(chart.encodingStats.memoHits).toBe(195);
    expect(all(chart, '.bar')).toHaveLength(200);
  });
  it('incrementalUpdate memoises by datum identity and value', async () => {
    const calls = { n: 0 };
    const chart = await mount({
      data: rows,
      encoding: encoding(calls),
      incrementalUpdate: true,
    });
    const first = calls.n;
    chart.requestUpdate();
    chart.encoding = { ...chart.encoding! };
    await chart.updateComplete;
    expect(first).toBe(200);
    expect(chart.encodingStats.memoHits).toBeGreaterThan(0);
  });
  it('declares one pattern per class however many bars share it', async () => {
    const chart = await mount({
      data: rows,
      encoding: {
        patterns: true,
        bands: [
          { to: 100, color: 'var(--war-color-danger)', label: 'Low' },
          { from: 100, color: 'var(--war-color-success)', label: 'High' },
        ],
      },
    });
    expect(
      chart.shadowRoot!.querySelectorAll('defs pattern').length,
    ).toBeLessThanOrEqual(2);
  });
});
