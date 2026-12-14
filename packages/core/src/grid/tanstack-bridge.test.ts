import { describe, expect, it } from 'vitest';
import { GridTanStackBridge, gridFlattenExpanded } from './tanstack-bridge.js';

const big = {
  id: 'root',
  children: Array.from({ length: 5000 }, (_, i) => ({ id: `c${i}` })),
};
describe('tanstack bridge', () => {
  it('expanding shows exactly the descendants', () => {
    const t = {
      id: 'a',
      children: [{ id: 'b', children: [{ id: 'c' }] }, { id: 'd' }],
    };
    expect(gridFlattenExpanded([t], new Set(['a'])).map((r) => r.id)).toEqual([
      'a',
      'b',
      'd',
    ]);
    expect(
      gridFlattenExpanded([t], new Set(['a', 'b'])).map((r) => r.id),
    ).toEqual(['a', 'b', 'c', 'd']);
  });
  it('header click is one sort intent', () => {
    const b = new GridTanStackBridge([]);
    b.headerClick('name');
    expect(b.intents).toEqual([{ type: 'sort', column: 'name', dir: 'asc' }]);
    b.headerClick('name');
    expect(b.sort?.dir).toBe('desc');
  });
  it('renders only viewport plus overscan', () => {
    const b = new GridTanStackBridge([big]);
    b.toggle('root');
    expect(b.rows()).toHaveLength(5001);
    expect(b.rendered(30000, 30, 600, 5).length).toBeLessThanOrEqual(30);
  });
});
