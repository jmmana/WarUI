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
