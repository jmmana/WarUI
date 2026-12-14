import { describe, expect, it } from 'vitest';
import { createRowReorder, moveRowTo } from './row-drag-keyboard.js';

describe('row drag keyboard', () => {
  it('moves a row to a position', () => {
    expect(moveRowTo(['a', 'b', 'c'], 'a', 3)).toEqual(['b', 'c', 'a']);
    expect(moveRowTo(['a', 'b', 'c'], 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(moveRowTo(['a', 'b'], 'x', 1)).toEqual(['a', 'b']);
  });
  it('grabs, moves, announces each step and drops', () => {
    const r = createRowReorder(['a', 'b', 'c']);
    expect(r.grab('b')).toContain('position 2 of 3');
    expect(r.moveDown()).toBe('b moved to position 3 of 3.');
    expect(r.moveDown()).toContain('cannot move further');
    expect(r.moveToStart()).toContain('position 1 of 3');
    expect(r.drop()).toEqual({
      ids: ['b', 'a', 'c'],
      announcement: 'Dropped b at position 1 of 3.',
    });
    expect(r.isGrabbed()).toBe(false);
  });
  it('restores the original order on cancel', () => {
    const r = createRowReorder(['a', 'b', 'c']);
    r.grab('a');
    r.moveToEnd();
    expect(r.ids()).toEqual(['b', 'c', 'a']);
    const done = r.cancel();
    expect(done.ids).toEqual(['a', 'b', 'c']);
    expect(done.announcement).toContain('cancelled');
    expect(r.moveUp()).toBe('Nothing is grabbed.');
  });
});
