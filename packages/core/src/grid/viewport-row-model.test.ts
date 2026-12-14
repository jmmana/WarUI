import { describe, expect, it } from 'vitest';
import { createViewportRowModel } from './viewport-row-model.js';

describe('viewport row model', () => {
  it('bumps the revision and accepts only deltas of the current one', () => {
    const m = createViewportRowModel<string>();
    const s1 = m.subscribe(0, 2);
    expect(
      m.apply({
        revision: s1.revision,
        upserts: [
          { index: 0, row: 'a' },
          { index: 1, row: 'b' },
        ],
      }),
    ).toBe(true);
    const s2 = m.subscribe(1, 3);
    expect(s2.revision).toBe(s1.revision + 1);
    expect(
      m.apply({ revision: s1.revision, upserts: [{ index: 2, row: 'late' }] }),
    ).toBe(false);
    expect(m.getRow(2)).toBeUndefined();
  });
  it('releases rows outside the range and lists missing ones', () => {
    const m = createViewportRowModel<string>();
    const s = m.subscribe(0, 3);
    m.apply({
      revision: s.revision,
      upserts: [
        { index: 0, row: 'a' },
        { index: 2, row: 'c' },
      ],
    });
    expect(m.missing()).toEqual([1, 3]);
    m.subscribe(2, 4);
    expect(m.getRow(0)).toBeUndefined();
    expect(m.getRow(2)).toBe('c');
  });
  it('ignores upserts outside the range and removes rows', () => {
    const m = createViewportRowModel<string>();
    const s = m.subscribe(0, 1);
    m.apply({
      revision: s.revision,
      upserts: [
        { index: 9, row: 'x' },
        { index: 0, row: 'a' },
      ],
    });
    expect(m.getRow(9)).toBeUndefined();
    m.apply({ revision: s.revision, removes: [0] });
    expect(m.getRow(0)).toBeUndefined();
  });
});
