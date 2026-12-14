import { describe, expect, it } from 'vitest';
import { createRevisionedReplica } from './revisioned-replica.js';

interface R {
  id: string;
  v: number;
}
const make = () => {
  const r = createRevisionedReplica<R>((x) => x.id);
  r.hydrate(
    [
      { id: 'a', v: 1 },
      { id: 'b', v: 2 },
    ],
    10,
  );
  return r;
};

describe('revisioned replica', () => {
  it('applies ordered upserts and deletes', () => {
    const r = make();
    expect(
      r.apply({
        revision: 11,
        upserts: [
          { id: 'a', v: 5 },
          { id: 'c', v: 3 },
        ],
        deletes: ['b'],
      }),
    ).toBe('applied');
    expect(
      r
        .query()
        .map((x) => x.id)
        .sort(),
    ).toEqual(['a', 'c']);
    expect(r.revision()).toBe(11);
    expect(r.query((x) => x.v > 4)).toEqual([{ id: 'a', v: 5 }]);
  });
  it('ignores duplicates and flags a gap', () => {
    const r = make();
    expect(r.apply({ revision: 10 })).toBe('duplicate');
    expect(r.apply({ revision: 13, deletes: ['a'] })).toBe('gap');
    expect(r.needsSnapshot()).toBe(true);
    expect(r.query()).toHaveLength(2);
  });
  it('recovers with a new snapshot', () => {
    const r = make();
    r.apply({ revision: 14 });
    r.hydrate([{ id: 'z', v: 0 }], 14);
    expect(r.needsSnapshot()).toBe(false);
    expect(r.apply({ revision: 15, upserts: [{ id: 'y', v: 1 }] })).toBe(
      'applied',
    );
  });
});
