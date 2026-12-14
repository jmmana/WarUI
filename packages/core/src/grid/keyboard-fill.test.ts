import { describe, expect, it } from 'vitest';
import { fillDirectionForKey, planKeyboardFill } from './keyboard-fill.js';

const key = (k: string, shiftKey = false, ctrlKey = true) => ({
  key: k,
  ctrlKey,
  metaKey: false,
  shiftKey,
});

describe('keyboard fill', () => {
  it('maps keys', () => {
    expect(fillDirectionForKey(key('d'))).toBe('down');
    expect(fillDirectionForKey(key('D', true))).toBe('up');
    expect(fillDirectionForKey(key('r'))).toBe('right');
    expect(fillDirectionForKey(key('r', true))).toBe('left');
    expect(fillDirectionForKey(key('d', false, false))).toBeUndefined();
    expect(fillDirectionForKey(key('x'))).toBeUndefined();
  });
  it('fills down from the first row', () => {
    const copies = planKeyboardFill(
      { top: 1, left: 0, bottom: 3, right: 1 },
      'down',
    );
    expect(copies).toHaveLength(4);
    expect(copies[0]).toEqual({
      fromRow: 1,
      fromColumn: 0,
      toRow: 2,
      toColumn: 0,
    });
  });
  it('fills a single row from the row above, and not from outside the grid', () => {
    expect(
      planKeyboardFill({ top: 2, left: 0, bottom: 2, right: 0 }, 'down'),
    ).toEqual([{ fromRow: 1, fromColumn: 0, toRow: 2, toColumn: 0 }]);
    expect(
      planKeyboardFill({ top: 0, left: 0, bottom: 0, right: 0 }, 'down'),
    ).toEqual([]);
  });
  it('fills right, left and up', () => {
    expect(
      planKeyboardFill({ top: 0, left: 1, bottom: 0, right: 3 }, 'right').map(
        (c) => c.toColumn,
      ),
    ).toEqual([2, 3]);
    expect(
      planKeyboardFill({ top: 0, left: 1, bottom: 0, right: 3 }, 'left').map(
        (c) => c.fromColumn,
      ),
    ).toEqual([3, 3]);
    expect(
      planKeyboardFill({ top: 0, left: 0, bottom: 2, right: 0 }, 'up').map(
        (c) => c.toRow,
      ),
    ).toEqual([0, 1]);
  });
});
