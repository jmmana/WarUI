import { afterEach, describe, expect, it } from 'vitest';
import { all, fire, mount, texts } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());
const data = [
  { month: 'Jan', revenue: 120000, units: 40 },
  { month: 'Feb', revenue: 90000, units: 85 },
  { month: 'Mar', revenue: 150000, units: 60 },
];
const base = {
  data,
  series: [
    { key: 'revenue', label: 'Revenue' },
    { key: 'units', label: 'Units', valueAxisId: 'units' },
  ],
  valueAxes: [{ id: 'units', position: 'end' }],
};

describe('secondary value axis', () => {
  it('fits each axis to its own series and draws its ticks', async () => {
    const chart = await mount(base);
    const scales = (chart.getValueScale() as { domain: number[] }).domain;
    expect(scales[1]).toBeGreaterThanOrEqual(150000);
    expect(all(chart, '.second-axis-group')).toHaveLength(1);
    const second = texts(chart, '.second-axis-group .value-tick');
    expect(second.length).toBeGreaterThan(2);
    expect(
      Math.max(...second.map((t) => Number(t.replace(/\D/g, '')))),
    ).toBeLessThan(1000);
  });
  it('unbound series fall back to the primary axis', async () => {
    const chart = await mount({
      ...base,
      series: [{ key: 'revenue' }, { key: 'units', valueAxisId: 'nope' }],
    });
    expect(all(chart, '.second-axis-group')).toHaveLength(0);
  });
  it('hidden axes keep their scale but draw no labels', async () => {
    const chart = await mount({
      ...base,
      valueAxes: [{ id: 'units', visible: false }],
    });
    expect(all(chart, '.second-axis-group')).toHaveLength(0);
    expect(all(chart, '.bar')).toHaveLength(6);
  });
  it('several axes on one side do not overlap', async () => {
    const chart = await mount({
      data: [{ m: 'a', a: 1, b: 2, c: 3 }],
      categoryKey: 'm',
      series: [
        { key: 'a' },
        { key: 'b', valueAxisId: 'x' },
        { key: 'c', valueAxisId: 'y' },
      ],
      valueAxes: [
        { id: 'x', position: 'end' },
        { id: 'y', position: 'end', gap: 10 },
      ],
    });
    const xs = all(chart, '.second-axis-group').map((g) =>
      Number(g.querySelector('.value-tick')!.getAttribute('x')),
    );
    expect(xs[1]! - xs[0]!).toBeGreaterThanOrEqual(30);
  });
});

describe('sync zero and aligned ticks', () => {
  const mixed = {
    data: [
      { m: 'a', p: -20, q: 300 },
      { m: 'b', p: 80, q: -50 },
    ],
    categoryKey: 'm',
    series: [{ key: 'p' }, { key: 'q', valueAxisId: 'q' }],
  };
  it('puts the zero line at the same pixel on both axes', async () => {
    const off = await mount({ ...mixed, valueAxes: [{ id: 'q' }] });
    const on = await mount({
      ...mixed,
      valueAxes: [{ id: 'q' }],
      syncZero: true,
    });
    const zeros = (c: typeof on) =>
      [...c.shadowRoot!.querySelectorAll('.second-axis-group .value-tick')]
        .filter((t) => t.textContent === '0')
        .map((t) => Number(t.getAttribute('y')));
    const zeroPx = on.valueToPixel(0);
    expect(zeros(on)[0]).toBeCloseTo(zeroPx, 0);
    expect(Math.abs(zeros(off)[0]! - off.valueToPixel(0))).toBeGreaterThan(0.5);
  });
  it('alignTicks gives equal tick counts and identical pixel positions', async () => {
    const chart = await mount({
      ...base,
      valueAxes: [{ id: 'units' }],
      alignTicks: true,
    });
    const primary = texts(chart, '.value-tick:not(.second-axis)').length;
    const second = texts(chart, '.second-axis-group .value-tick').length;
    expect(second).toBe(primary);
    const ys = (sel: string) =>
      [...chart.shadowRoot!.querySelectorAll(sel)].map((t) =>
        Number(t.getAttribute('y')),
      );
    const a = ys('.value-tick:not(.second-axis)');
    const b = ys('.second-axis-group .value-tick');
    a.forEach((y, i) => expect(Math.abs(y - b[i]!)).toBeLessThan(0.5));
  });
  it('axis formats are used in the tooltip', async () => {
    const chart = await mount({
      ...base,
      valueAxes: [
        {
          id: 'units',
          suffix: ' u',
          numberFormat: 'compact',
          currency: undefined,
        },
      ],
    });
    const units = all(chart, '.bar').find(
      (b) => b.getAttribute('data-id') === '0-1',
    )!;
    await fire(chart, units, new Event('pointerenter'));
    expect(texts(chart, '.tooltip').join(' ')).toMatch(/40/);
  });
});

describe('axis warnings', () => {
  it('reports unknown axes, split stacks and sync conflicts once', async () => {
    const codes: string[] = [];
    await mount({
      data: [
        { m: 'a', p: -20, q: 300 },
        { m: 'b', p: 80, q: 100 },
      ],
      categoryKey: 'm',
      layout: 'stacked',
      series: [
        { key: 'p', stack: 's' },
        { key: 'q', stack: 's', valueAxisId: 'q' },
        { key: 'p', valueAxisId: 'zzz' },
      ],
      valueAxes: [{ id: 'q', min: 0, max: 400 }],
      syncZero: true,
      experimental: true,
      onWarning: (w: { code: string }) => codes.push(w.code),
    });
    expect(codes).toEqual(
      expect.arrayContaining(['BARC-W006', 'BARC-W008', 'BARC-W007']),
    );
    expect(new Set(codes).size).toBe(codes.length);
  });
});
