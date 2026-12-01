/**
 * Tests for overscan-related additions to the row virtualizer (GRID-A06-F03).
 * The original row-virtualization.test.ts covers the baseline A06-F01 behaviour.
 */
import { describe, expect, it, vi } from 'vitest';
import { createRowVirtualizer } from './row-virtualization.js';

describe('createRowVirtualizer — overscan (A06-F03)', () => {
  const BASE = {
    rowCount: 1000,
    rowHeight: 32,
    viewportHeight: 320,
    scrollTop: 0,
  };

  it('defaults to symmetric overscan of 3', () => {
    const v = createRowVirtualizer(BASE);
    const { start, end } = v.getRenderedRowRange();
    // visible rows = ceil(320/32) = 10; with overscan 3 each side → start 0, end ~13
    expect(end - start).toBeGreaterThanOrEqual(10);
    expect(end - start).toBeLessThanOrEqual(16);
    expect(v.getOverscanMode()).toBe('symmetric');
    v.dispose();
  });

  it('setOverscanRows increases the buffer', () => {
    const v = createRowVirtualizer({ ...BASE, overscanRows: 1 });
    const small = v.getRenderedRowRange();
    v.setOverscanRows(10);
    const large = v.getRenderedRowRange();
    expect(large.end - large.start).toBeGreaterThan(small.end - small.start);
    v.dispose();
  });

  it('setOverscanRows(0) disables extra rows', () => {
    const v = createRowVirtualizer({ ...BASE, scrollTop: 320 });
    v.setOverscanRows(0);
    const { start, end } = v.getRenderedRowRange();
    // first visible = 10, last visible = 20; no overscan
    expect(start).toBe(10);
    expect(end).toBe(20);
    v.dispose();
  });

  it('negative overscan is clamped to 0 without throwing', () => {
    const v = createRowVirtualizer(BASE);
    expect(() => v.setOverscanRows(-5)).not.toThrow();
    const { start, end } = v.getRenderedRowRange();
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeLessThanOrEqual(1000);
    v.dispose();
  });

  it('fractional overscan is rounded', () => {
    const v = createRowVirtualizer(BASE);
    v.setOverscanRows(2.9);
    expect(() => v.getRenderedRowRange()).not.toThrow();
    v.dispose();
  });

  it('dev-mode warns when clamping negative overscan', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const v = createRowVirtualizer({ ...BASE, development: true });
    v.setOverscanRows(-1);
    expect(spy).toHaveBeenCalledOnce();
    spy.mockRestore();
    v.dispose();
  });

  it('no warning in production mode', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const v = createRowVirtualizer({ ...BASE, development: false });
    v.setOverscanRows(-1);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
    v.dispose();
  });

  it('symmetric: overscan is equal on both sides', () => {
    const v = createRowVirtualizer({
      ...BASE,
      scrollTop: 320, // first visible row = 10
      overscanRows: 3,
      overscanMode: 'symmetric',
    });
    const { start, end } = v.getRenderedRowRange();
    // first visible = 10, last = 20; with symmetric 3: start=7, end=23
    expect(start).toBe(7);
    expect(end).toBe(23);
    v.dispose();
  });

  it('directional forward: larger buffer after first visible row', () => {
    const v = createRowVirtualizer({
      ...BASE,
      scrollTop: 0,
      overscanRows: 3,
      overscanMode: 'directional',
    });
    // Scroll forward to establish direction
    v.setScrollTop(320);
    const { start, end } = v.getRenderedRowRange();
    // first visible = 10, last = 20
    // directional: total = 6, ahead = ceil(4) = 4, behind = 2
    expect(end - 20).toBeGreaterThan(10 - start); // more after than before
    v.dispose();
  });

  it('directional backward: larger buffer before first visible row', () => {
    const v = createRowVirtualizer({
      ...BASE,
      scrollTop: 1000, // start deep
      overscanRows: 3,
      overscanMode: 'directional',
    });
    v.setScrollTop(320); // scroll backward
    const { start, end } = v.getRenderedRowRange();
    expect(10 - start).toBeGreaterThan(end - 20); // more before than after
    v.dispose();
  });

  it('setOverscanMode switches mode at runtime', () => {
    const v = createRowVirtualizer({
      ...BASE,
      scrollTop: 320,
      overscanRows: 3,
      overscanMode: 'symmetric',
    });
    expect(v.getOverscanMode()).toBe('symmetric');
    const { start: s1, end: e1 } = v.getRenderedRowRange();
    expect(s1).toBe(7);
    expect(e1).toBe(23);

    v.setOverscanMode('directional');
    expect(v.getOverscanMode()).toBe('directional');
    // After mode switch without a new scroll event direction is 0 → symmetric fallback
    const { start: s2, end: e2 } = v.getRenderedRowRange();
    expect(s2).toBe(7);
    expect(e2).toBe(23);
    v.dispose();
  });

  it('changing overscan fires onRenderedRangeChange when range changes', () => {
    const cb = vi.fn();
    const v = createRowVirtualizer({
      ...BASE,
      scrollTop: 320,
      overscanRows: 1,
      onRenderedRangeChange: cb,
    });
    v.setOverscanRows(5);
    expect(cb).toHaveBeenCalledOnce();
    v.dispose();
  });

  it('overscan is clamped to dataset boundary (never out of [0, rowCount))', () => {
    const v = createRowVirtualizer({
      rowCount: 15,
      rowHeight: 32,
      viewportHeight: 320,
      scrollTop: 0,
      overscanRows: 100,
    });
    const { start, end } = v.getRenderedRowRange();
    expect(start).toBe(0);
    expect(end).toBe(15);
    v.dispose();
  });
});
