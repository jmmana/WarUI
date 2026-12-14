import { describe, expect, it } from 'vitest';
import { createCellAlignment } from './cell-alignment.js';

const cells = [
  { rowId: 'r1', columnId: 'a' },
  { rowId: 'r2', columnId: 'a' },
];

describe('cell alignment', () => {
  it('merges alignments and reports only real changes', () => {
    const s = createCellAlignment();
    expect(s.apply(cells, { horizontal: 'center' })).toHaveLength(2);
    expect(s.apply(cells, { horizontal: 'center' })).toHaveLength(0);
    s.apply(cells.slice(0, 1), { vertical: 'top' });
    expect(s.get('r1', 'a')).toEqual({ horizontal: 'center', vertical: 'top' });
  });
  it('reverts and replays through history', () => {
    const s = createCellAlignment();
    const changes = s.apply(cells, { horizontal: 'end' });
    s.replay(changes, 'reverse');
    expect(s.get('r1', 'a')).toBeUndefined();
    s.replay(changes, 'forward');
    expect(s.get('r2', 'a')).toEqual({ horizontal: 'end' });
  });
  it('clears and snapshots', () => {
    const s = createCellAlignment();
    s.apply(cells, { vertical: 'middle' });
    expect(Object.keys(s.snapshot())).toHaveLength(2);
    expect(s.clear(cells)).toHaveLength(2);
    expect(s.snapshot()).toEqual({});
  });
});
