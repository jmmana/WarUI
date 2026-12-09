import { describe, expect, it } from 'vitest';
import { applyRowDeltas } from './delta-streaming.js';

interface R {
  id: string;
  qty: number;
  name?: string;
}
const base: R[] = [
  { id: 'a', qty: 1 },
  { id: 'b', qty: 2 },
];
const id = (r: R) => r.id;

describe('delta streaming', () => {
  it('adds, updates and removes without mutating', () => {
    const r = applyRowDeltas(
      base,
      [
        { type: 'add', row: { id: 'c', qty: 3 } },
        { type: 'update', id: 'a', changes: { qty: 10 } },
        { type: 'remove', id: 'b' },
      ],
      id,
    );
    expect(r.rows).toEqual([
      { id: 'a', qty: 10 },
      { id: 'c', qty: 3 },
    ]);
    expect(r.added).toEqual(['c']);
    expect(r.updated).toEqual(['a']);
    expect(r.removed).toEqual(['b']);
    expect(base).toEqual([
      { id: 'a', qty: 1 },
      { id: 'b', qty: 2 },
    ]);
  });
  it('inserts at an index, clamped', () => {
    expect(
      applyRowDeltas(
        base,
        [
          { type: 'add', row: { id: 'z', qty: 0 }, index: 0 },
          { type: 'add', row: { id: 'y', qty: 0 }, index: 99 },
        ],
        id,
      ).rows.map(id),
    ).toEqual(['z', 'a', 'b', 'y']);
  });
  it('rejects duplicates and unknown ids', () => {
    const r = applyRowDeltas(
      base,
      [
        { type: 'add', row: { id: 'a', qty: 5 } },
        { type: 'update', id: 'nope', changes: {} },
        { type: 'remove', id: 'nope' },
      ],
      id,
    );
    expect(r.rejected.map((x) => x.reason)).toEqual([
      'Row a already exists',
      'Row nope not found',
      'Row nope not found',
    ]);
    expect(r.rows).toEqual(base);
  });
  it('later deltas see earlier ones', () => {
    const r = applyRowDeltas(
      base,
      [
        { type: 'add', row: { id: 'c', qty: 1 } },
        { type: 'update', id: 'c', changes: { name: 'x' } },
        { type: 'remove', id: 'a' },
        { type: 'update', id: 'c', changes: { qty: 9 } },
      ],
      id,
    );
    expect(r.rows).toEqual([
      { id: 'b', qty: 2 },
      { id: 'c', qty: 9, name: 'x' },
    ]);
  });
});
