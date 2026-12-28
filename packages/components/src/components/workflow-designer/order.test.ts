import { describe, expect, it } from 'vitest';
import { computeOrder, getDrawOrder } from './order.js';

const step = (id: string, parent?: string, zIndex?: number) => ({
  id,
  type: 'action',
  ...(parent ? { parent } : {}),
  ...(zIndex === undefined ? {} : { zIndex }),
});
const steps = ['a', 'b', 'c', 'd'].map((id) => step(id));
// `b` is away from the others.
const overlaps = (x: string, y: string) => x !== 'b' && y !== 'b';
const order = (result: Map<string, number>) =>
  [...result].sort((a, b) => a[1] - b[1]).map(([id]) => id);

describe('computeOrder', () => {
  it('goes over the next step that overlaps, not just the next one', () => {
    const run = computeOrder(steps, new Set(['a']), 'forward', overlaps);
    expect(order(run)).toEqual(['b', 'c', 'a', 'd']);
    const back = computeOrder(steps, new Set(['d']), 'backward', overlaps);
    expect(order(back)).toEqual(['a', 'b', 'd', 'c']);
  });

  it('keeps the order of several steps', () => {
    const front = computeOrder(steps, new Set(['a', 'c']), 'front', overlaps);
    expect(order(front)).toEqual(['b', 'd', 'a', 'c']);
    const back = computeOrder(steps, new Set(['b', 'd']), 'back', overlaps);
    expect(order(back)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('changes nothing when no step is beyond', () => {
    expect(computeOrder(steps, new Set(['d']), 'front', overlaps).size).toBe(0);
    expect(computeOrder(steps, new Set(['b']), 'forward', overlaps).size).toBe(
      0,
    );
  });
});

describe('getDrawOrder', () => {
  it('draws contents above their container', () => {
    const nested = [
      step('in', 'box', -5),
      step('box', undefined, 3),
      step('o'),
    ];
    expect(getDrawOrder(nested)).toEqual(['o', 'box', 'in']);
  });
});
