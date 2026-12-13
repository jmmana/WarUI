import { describe, expect, it } from 'vitest';
import { leakVerdict, memoryTrendSlope } from './bench-memory-leak.js';

describe('memory leak check', () => {
  it('computes slope', () => {
    expect(memoryTrendSlope([0, 10, 20, 30])).toBe(10);
    expect(memoryTrendSlope([5])).toBe(0);
  });
  it('issues verdicts', () => {
    expect(leakVerdict([0, 5000, 10000, 15000], 'precise')).toBe('leak');
    expect(leakVerdict([100, 90, 110, 100], 'approximate')).toBe('no-leak');
    expect(leakVerdict([0, 5000, 10000], 'unavailable')).toBe('no-verdict');
  });
});
