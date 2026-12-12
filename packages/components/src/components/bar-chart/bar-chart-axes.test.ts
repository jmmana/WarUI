import { describe, expect, it } from 'vitest';
import { alignDomain, niceStep, syncZero } from './bar-chart-axes.js';

describe('axes', () => {
  it('niceStep picks 1, 2, 2.5 or 5 times a power of ten', () => {
    expect([
      niceStep(0.9),
      niceStep(1.1),
      niceStep(2.2),
      niceStep(4.1),
      niceStep(7),
    ]).toEqual([1, 2, 2.5, 5, 10]);
  });
  it('syncZero gives equal zero ratios and only grows domains', () => {
    const { domains, conflict } = syncZero([
      { low: -50, high: 100 },
      { low: 0, high: 1000 },
      { low: -10, high: 10 },
    ]);
    expect(conflict).toBe(false);
    const r = domains.map((d) => (d.low < 0 ? -d.low / (d.high - d.low) : 0));
    expect(Math.abs(r[0]! - r[1]!)).toBeLessThan(1e-9);
    expect(Math.abs(r[0]! - r[2]!)).toBeLessThan(1e-9);
    expect(domains[1]!.low).toBeLessThan(0);
    expect(domains[1]!.high).toBe(1000);
  });
  it('syncZero reports a fixed end that would have to move', () => {
    expect(
      syncZero([
        { low: -50, high: 100 },
        { low: 0, high: 10, fixedLow: true },
      ]).conflict,
    ).toBe(true);
    expect(
      syncZero([
        { low: 0, high: 5 },
        { low: 0, high: 9 },
      ]).conflict,
    ).toBe(false);
  });
  it('alignDomain lines ticks up with the primary count and nice steps', () => {
    const a = alignDomain({ low: 0, high: 870 }, 6);
    expect(a.ticks).toHaveLength(6);
    expect(a.low).toBe(0);
    expect(a.high).toBeGreaterThanOrEqual(870);
    expect(
      [1, 2, 2.5, 5].includes(a.step / 10 ** Math.floor(Math.log10(a.step))),
    ).toBe(true);
    const z = alignDomain({ low: -30, high: 120 }, 6, 1);
    expect(z.ticks[1]).toBe(0);
    expect(z.low).toBeLessThanOrEqual(-30);
  });
});
