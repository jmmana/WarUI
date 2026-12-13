import { describe, expect, it } from 'vitest';
import { createGridPresence } from './user-presence.js';

describe('presence', () => {
  it('tracks cells and expires users', () => {
    let t = 0;
    const p = createGridPresence(1000, () => t);
    p.update({
      id: '1',
      name: 'Bea',
      color: 'c1',
      cell: { rowId: 'r', field: 'f' },
    });
    t = 500;
    p.update({ id: '2', name: 'Al', color: 'c2' });
    expect(p.getPresence().map((u) => u.name)).toEqual(['Al', 'Bea']);
    expect(p.whoIsAt('r', 'f')).toEqual(['Bea']);
    t = 1200;
    expect(p.getPresence().map((u) => u.name)).toEqual(['Al']);
  });
  it('leave notifies', () => {
    const seen: number[] = [];
    const p = createGridPresence(
      1000,
      () => 0,
      (u) => seen.push(u.length),
    );
    p.update({ id: '1', name: 'A', color: 'c' });
    p.leave('1');
    expect(seen).toEqual([1, 0]);
  });
});
