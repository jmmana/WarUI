import { describe, expect, it } from 'vitest';
import {
  gridGroupByArray,
  gridMultiGroupTotal,
} from './group-multi-membership.js';

const rows = [
  { id: 1, tags: ['a', 'b'], v: 10 },
  { id: 2, tags: ['a'], v: 5 },
];
describe('multi membership', () => {
  it('record appears in every group', () => {
    const g = gridGroupByArray(rows, 'tags');
    expect(g.get('a')).toHaveLength(2);
    expect(g.get('b')).toHaveLength(1);
    expect(g.get('b')?.[0]).toBe(g.get('a')?.[0]);
  });
  it('count once', () => {
    expect(gridMultiGroupTotal(rows, 'v', { field: 'tags' })).toBe(25);
    expect(
      gridMultiGroupTotal(rows, 'v', {
        field: 'tags',
        countMultiMemberOnce: true,
      }),
    ).toBe(15);
  });
});
