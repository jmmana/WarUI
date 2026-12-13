import { describe, expect, it } from 'vitest';
import { alignGrids, type WarGridAlignedLayout } from './aligned-layout.js';

const mk = (id: string) => {
  let l: WarGridAlignedLayout = {
    widths: {},
    order: ['a', 'b'],
    hidden: [],
    pinned: {},
    scrollLeft: 0,
  };
  return {
    id,
    getLayout: () => l,
    setLayout: (n: WarGridAlignedLayout) => {
      l = n;
    },
  };
};

describe('alignGrids', () => {
  it('syncs both ways', () => {
    const [a, b] = [mk('a'), mk('b')] as const;
    const g = alignGrids([a, b]);
    g.changed('b', { widths: { a: 120 } });
    expect(a.getLayout().widths).toEqual({ a: 120 });
  });
  it('one way follows only the leader', () => {
    const [a, b] = [mk('a'), mk('b')] as const;
    const g = alignGrids([a, b], { direction: 'from' });
    g.changed('b', { hidden: ['a'] });
    expect(a.getLayout().hidden).toEqual([]);
    g.changed('a', { hidden: ['a'] });
    expect(b.getLayout().hidden).toEqual(['a']);
  });
  it('syncs scroll only when enabled and stops after dispose', () => {
    const [a, b] = [mk('a'), mk('b')] as const;
    const g = alignGrids([a, b]);
    g.changed('a', { scrollLeft: 40 });
    expect(b.getLayout().scrollLeft).toBe(0);
    const g2 = alignGrids([a, b], { syncScroll: true });
    g2.changed('a', { scrollLeft: 40 });
    expect(b.getLayout().scrollLeft).toBe(40);
    g2.dispose();
    g2.changed('a', { scrollLeft: 90 });
    expect(b.getLayout().scrollLeft).toBe(40);
  });
});
