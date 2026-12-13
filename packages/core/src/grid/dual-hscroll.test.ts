import { describe, expect, it } from 'vitest';
import { GridDualScrollbars } from './dual-hscroll.js';

describe('dual scrollbars', () => {
  it('dragging either thumb moves the other and the body', () => {
    const d = new GridDualScrollbars(500);
    d.scrolled('top', 120);
    expect(d.offsets).toEqual({ top: 120, bottom: 120, body: 120 });
    d.scrolled('bottom', 40);
    expect(d.getScrollLeft()).toBe(40);
  });
  it('one write per user scroll (no feedback)', () => {
    const d = new GridDualScrollbars(500);
    d.scrolled('top', 10);
    expect(d.writes).toBe(1);
  });
  it('both disappear when overflow is removed', () => {
    const d = new GridDualScrollbars(500);
    d.scrolled('top', 10);
    d.setOverflow(0);
    expect(d.visible).toBe(false);
    expect(d.getScrollLeft()).toBe(0);
  });
});
