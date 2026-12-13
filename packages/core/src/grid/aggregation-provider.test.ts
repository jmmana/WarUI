import { describe, expect, it } from 'vitest';
import { GridAggregationController } from './aggregation-provider.js';

describe('aggregation provider', () => {
  it('provider replaces local; fallback otherwise; manual disables fallback', async () => {
    const mk = (manual: boolean) =>
      new GridAggregationController({
        provider: () => Promise.resolve({ a: 100 }),
        local: () => 7,
        manualAggregation: manual,
      });
    const c = mk(false);
    await c.refresh(['a', 'b'], { filter: '' });
    expect(c.get('a')).toBe(100);
    expect(c.get('b')).toBe(7);
    const m = mk(true);
    await m.refresh(['a', 'b'], { filter: '' });
    expect(m.get('b')).toBeUndefined();
  });
  it('ignores stale responses', async () => {
    const resolvers: ((v: Record<string, number>) => void)[] = [];
    const c = new GridAggregationController({
      provider: () => new Promise((r) => resolvers.push(r)),
      local: () => 0,
    });
    const first = c.refresh(['a'], { filter: 'x' });
    const second = c.refresh(['a'], { filter: 'y' });
    resolvers[1]?.({ a: 2 });
    resolvers[0]?.({ a: 1 });
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(c.get('a')).toBe(2);
  });
});
