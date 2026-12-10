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
