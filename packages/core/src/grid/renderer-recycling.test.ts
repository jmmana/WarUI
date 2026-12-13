import { describe, expect, it } from 'vitest';
import { GridRendererPool } from './renderer-recycling.js';

const view = (from: number, n: number) =>
  Array.from({ length: n }, (_, i) => ({ row: from + i, column: 0 }));
describe('renderer pool', () => {
  it('mounted count bounded by visible plus pool, no stale context', () => {
    const p = new GridRendererPool('recycle', 5);
    p.update(view(0, 10));
    for (let from = 3; from < 200; from += 3) p.update(view(from, 10));
    expect(p.mountedCount).toBeLessThanOrEqual(15);
    expect(p.contextOf(198, 0)).toEqual({ row: 198, column: 0 });
    expect(p.contextOf(0, 0)).toBeUndefined();
  });
  it('remount disposes old instances', () => {
    const p = new GridRendererPool('remount', 5);
    p.update(view(0, 10));
    p.update(view(10, 10));
    expect(p.disposed).toBe(10);
    expect(p.mountedCount).toBe(10);
  });
});
