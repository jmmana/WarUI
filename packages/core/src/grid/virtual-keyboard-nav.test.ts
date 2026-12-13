import { describe, expect, it } from 'vitest';
import { GridVirtualFocus } from './virtual-keyboard-nav.js';

describe('virtual focus', () => {
  it('pages by visible rows minus one', () => {
    const f = new GridVirtualFocus(1000, 5, 20);
    f.key('PageDown');
    f.frame();
    expect(f.focusedCell.row).toBe(19);
  });
  it('coalesces held keys into one scroll per frame', () => {
    const f = new GridVirtualFocus(1000, 5, 20);
    for (let i = 0; i < 50; i++) f.key('ArrowDown');
    f.frame();
    expect(f.focusedCell.row).toBe(50);
    expect(f.scrollWork).toBe(1);
  });
  it('focus is logical, so recycled nodes reclaim it', () => {
    const f = new GridVirtualFocus(1000, 5, 20);
    f.setFocusedCell({ row: 400, col: 2 });
    expect(f.isFocusedNode(400, 2)).toBe(true);
    expect(f.isFocusedNode(0, 2)).toBe(false);
  });
  it('clamps at edges', () => {
    const f = new GridVirtualFocus(10, 3, 5);
    f.key('End');
    f.key('ArrowRight');
    f.key('ArrowRight');
    f.key('ArrowRight');
    f.frame();
    expect(f.focusedCell).toEqual({ row: 9, col: 2 });
  });
});
