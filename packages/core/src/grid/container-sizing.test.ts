import { describe, expect, it } from 'vitest';
import { GridContainerLayout } from './container-sizing.js';

describe('container layout', () => {
  it('coalesces many resizes into one layout per frame', () => {
    const l = new GridContainerLayout();
    for (let i = 0; i < 20; i++) l.resized(100 + i, 200);
    expect(l.frame()).toBe(true);
    expect(l.frame()).toBe(false);
    expect(l.layouts).toBe(1);
  });
  it('auto mode renders all rows under the max height', () => {
    const l = new GridContainerLayout('auto', 600);
    expect(l.bodyHeight(400)).toEqual({ height: 400, innerScroll: false });
    expect(l.bodyHeight(900)).toEqual({ height: 600, innerScroll: true });
  });
  it('hidden grids lay out on first visibility', () => {
    const l = new GridContainerLayout();
    l.setVisible(false);
    l.resized(300, 300);
    expect(l.frame()).toBe(false);
    l.setVisible(true);
    expect(l.frame()).toBe(true);
  });
  it('refreshLayout forces one pass', () => {
    const l = new GridContainerLayout();
    l.refreshLayout();
    expect(l.frame()).toBe(true);
  });
});
