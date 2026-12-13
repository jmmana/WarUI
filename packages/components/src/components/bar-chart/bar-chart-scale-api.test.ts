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
      seen.push(
        (
          e as CustomEvent<{
            reason: string;
            previous: number[];
            next: number[];
          }>
        ).detail,
      ),
    );
    chart.setValueDomain('value', [1, 5000]);
    await chart.updateComplete;
    await Promise.resolve();
    expect(seen).toHaveLength(1);
  });
});

describe('domainMode', () => {
  const rows = (v: number) => [
    { month: 'a', sales: v },
    { month: 'b', sales: v / 2 },
  ];
  it('grow-only never shrinks and locked keeps the domain', async () => {
    const grow = await mount({
      data: rows(100),
      valueAxis: { domainMode: 'grow-only' },
    });
    const first = grow.getValueScale()!.domain[1];
    grow.data = rows(10);
    await grow.updateComplete;
    expect(grow.getValueScale()!.domain[1]).toBe(first);
    grow.data = rows(1000);
    await grow.updateComplete;
    expect(grow.getValueScale()!.domain[1]).toBeGreaterThanOrEqual(1000);
    const locked = await mount({
      data: rows(100),
      valueAxis: { domainMode: 'locked' },
    });
    const kept = locked.getValueScale()!.domain[1];
    locked.data = rows(1000);
    await locked.updateComplete;
    expect(locked.getValueScale()!.domain[1]).toBe(kept);
  });
  it('reports previous, next and reason once per change', async () => {
    const chart = await mount({ data: rows(100) });
    const seen: { reason: string; previous: number[]; next: number[] }[] = [];
    chart.addEventListener('war-value-domain-change', (e) =>
      seen.push(
        (
          e as CustomEvent<{
            reason: string;
            previous: number[];
            next: number[];
          }>
        ).detail,
      ),
    );
    chart.data = rows(1000);
    await chart.updateComplete;
    await Promise.resolve();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ reason: 'data', previous: [0, 100] });
  });
});

describe('value axis description', () => {
  it('describes scale, domain, unit and reversal, and honours an override', async () => {
    const chart = await mount({
      valueAxis: { title: 'US dollars', reverse: true },
    });
    expect(chart.describeValueAxis()).toMatch(
      /^Value axis, linear, 0 to \S+ US dollars\. Reversed\.$/,
    );
    expect(
      chart.shadowRoot!.querySelector('.value-axis-summary')!.textContent,
    ).toBe(chart.describeValueAxis());
    chart.valueAxis = { ariaDescription: 'Custom words' };
    await chart.updateComplete;
    expect(chart.describeValueAxis()).toBe('Custom words');
  });
});

describe('axis breaks in the chart', () => {
  it('collapses the range, hides its ticks and draws glyphs', async () => {
    const data = [
      { month: 'a', sales: 10 },
      { month: 'b', sales: 20 },
      { month: 'c', sales: 1000 },
    ];
    const plain = await mount({ data });
    const broken = await mount({
      data,
      valueAxis: { breaks: [{ from: 100, to: 900 }] },
    });
    expect(broken.shadowRoot!.querySelectorAll('.axis-break')).toHaveLength(2);
    expect(plain.shadowRoot!.querySelectorAll('.axis-break')).toHaveLength(0);
    // the 10 and 20 bars are much taller once the gap is gone
    expect(broken.valueToPixel(0) - broken.valueToPixel(20)).toBeGreaterThan(
      2 * (plain.valueToPixel(0) - plain.valueToPixel(20)),
    );
    expect(broken.describeValueAxis()).toContain('Scale break');
    const ticks = [...broken.shadowRoot!.querySelectorAll('.value-tick')].map(
      (n) => Number(n.textContent.replace(/\D/g, '')),
    );
    expect(ticks.some((t) => t > 100 && t < 900)).toBe(false);
  });
});

describe('domain transition', () => {
  it('animates bars and ticks when the domain changes', async () => {
    const calls: number[] = [];
    const proto = Element.prototype as unknown as { animate?: unknown };
    const old = proto.animate;
    proto.animate = (_k: unknown, o: { duration: number }) => (
      calls.push(o.duration),
      {}
    );
    try {
      const chart = await mount({ valueAxis: { transitionDuration: 250 } });
      calls.length = 0;
      chart.data = [{ month: 'Jan', sales: 900 }];
      await chart.updateComplete;
      expect(calls).toContain(250);
    } finally {
      proto.animate = old;
    }
  });
});
