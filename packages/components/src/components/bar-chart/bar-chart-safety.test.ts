import { describe, expect, it } from 'vitest';
import { applyLimits, cleanOptions } from './bar-chart-safety.js';

describe('safety', () => {
  it('drops unsafe keys at any depth', () => {
    const ignored: string[] = [];
    const out = cleanOptions(
      JSON.parse('{"a":{"__proto__":{"x":1},"b":2},"constructor":1}'),
      ignored,
    ) as Record<string, unknown>;
    expect(ignored.sort()).toEqual(['__proto__', 'constructor']);
    expect(out).toEqual({ a: { b: 2 } });
    expect(({} as { x?: number }).x).toBeUndefined();
  });
  it('cuts points and labels', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({
      category: 'long-label-' + i,
    }));
    const { rows: out, hits } = applyLimits(rows, 1, {
      maxDataPoints: 4,
      maxLabelLength: 6,
    });
    expect(out).toHaveLength(4);
    expect(out[0]!.category).toBe('long-…');
    expect(hits.map((h) => h.limit)).toEqual([
      'maxDataPoints',
      'maxLabelLength',
    ]);
  });
});

describe('custom scales', () => {
  it('registers and maps a symlog scale', async () => {
    const { customScale, symlogScale } = await import('./bar-chart-scales.js');
    expect(customScale('nope')).toBeUndefined();
    const s = symlogScale({ min: -9, max: 99 });
    expect(s.map(0)).toBe(0);
    expect(s.map(9)).toBeCloseTo(1);
    expect(s.invert(s.map(-99))).toBeCloseTo(-99);
    expect(s.ticks(-9, 99, 5)).toEqual([-1, 0, 1, 10]);
  });
});

describe('symlog constant', () => {
  it('widens the linear zone and inverts exactly', async () => {
    const { symlogScale } = await import('./bar-chart-scales.js');
    const a = symlogScale({ min: -100, max: 100, constant: 1 });
    const b = symlogScale({ min: -100, max: 100, constant: 10 });
    expect(b.map(5)).toBeLessThan(a.map(5));
    expect(b.map(0)).toBe(0);
    for (const v of [-73, -2, 0, 4, 98])
      expect(Math.abs(b.invert(b.map(v)) - v)).toBeLessThanOrEqual(
        1e-9 * Math.max(1, Math.abs(v)),
      );
    expect(b.ticks(-100, 100, 5)).toEqual([-100, -10, 0, 10, 100]);
  });
});
