import { describe, expect, it } from 'vitest';
import {
  GridConcurrentConfig,
  gridCellSuspense,
  gridP95,
  gridTearFreeRead,
  gridWithinLatencyBudget,
} from './react-concurrent-safety.js';

describe('concurrent safety', () => {
  it('tear-free read converges on a stable version', () => {
    let v = 0;
    const read = () => {
      v += 1;
      return { version: v < 3 ? v : 3, state: `s${v}` };
    };
    expect(gridTearFreeRead(read)).toMatch(/^s/);
  });
  it('interrupted renders never commit', () => {
    const c = new GridConcurrentConfig('a');
    c.render('b');
    c.interrupt();
    c.commit();
    expect(c.core).toBe('a');
    c.render('c');
    c.commit();
    expect(c.core).toBe('c');
  });
  it('per-cell fallback', () =>
    expect(
      gridCellSuspense([
        { id: '1', ready: true, value: 'x' },
        { id: '2', ready: false, value: 'y' },
      ]),
    ).toEqual(['x', '...']));
  it('p95 and budget', () => {
    expect(gridP95([1, 2, 3, 4, 100])).toBe(100);
    expect(
      gridWithinLatencyBudget(Array.from({ length: 100 }, (_, i) => i / 10)),
    ).toBe(true);
  });
});
