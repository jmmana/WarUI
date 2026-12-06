import { describe, expect, it, vi } from 'vitest';
import { createAutoHeightLayout } from './auto-height-layout.js';

describe('auto-height layout', () => {
  it('tracks the row count exactly and notifies synchronously', () => {
    const events: number[] = [];
    const l = createAutoHeightLayout({
      layout: 'auto-height',
      rowCount: 5,
      onHeightChange: (e) => events.push(e.height),
    });
    expect(l.getHeight()).toBe(32 + 5 * 32);
    l.setRowCount(6);
    expect(l.getHeight()).toBe(32 + 6 * 32);
    expect(events).toEqual([32 + 6 * 32]);
    l.setRowCount(6);
    expect(events).toHaveLength(1);
  });

  it('bypasses virtualization and reports all rows', () => {
    const l = createAutoHeightLayout({ layout: 'auto-height', rowCount: 7 });
    expect(l.isVirtualized()).toBe(false);
    expect(l.getAriaRowCount()).toBe(8);
  });

  it('uses a minimum height for zero rows', () => {
    const l = createAutoHeightLayout({ layout: 'auto-height', rowCount: 0 });
    expect(l.getHeight()).toBe(32 + 96);
  });

  it('keeps the fixed height and virtualization in fixed layout', () => {
    const l = createAutoHeightLayout({ rowCount: 1000 });
    expect(l.getHeight()).toBe(400);
    expect(l.isVirtualized()).toBe(true);
    expect(l.getBanner()).toBeUndefined();
  });

  it('switches layout at runtime and emits heightchange', () => {
    const l = createAutoHeightLayout({ rowCount: 3 });
    const el = document.createElement('div');
    const seen = vi.fn();
    el.addEventListener('heightchange', seen);
    l.applyTo(el);
    expect(el.style.overflowY).toBe('auto');
    l.setLayout('auto-height');
    expect(el.style.height).toBe(`${32 + 3 * 32}px`);
    expect(el.style.overflowY).toBe('visible');
    expect(el.style.overflowX).toBe('auto');
    expect(seen).toHaveBeenCalledTimes(1);
    l.setLayout('fixed');
    expect(el.style.height).toBe('400px');
  });

  it('warns once above the threshold and offers a banner', () => {
    const warn = vi.fn();
    const l = createAutoHeightLayout({
      layout: 'auto-height',
      rowCount: 10,
      rowThreshold: 20,
      development: true,
      onWarning: warn,
    });
    expect(warn).not.toHaveBeenCalled();
    l.setRowCount(50);
    l.setRowCount(60);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(l.getBanner()).toContain('60 rows');
    l.setRowCount(5);
    expect(l.getBanner()).toBeUndefined();
    l.setRowCount(50);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('does not warn outside development mode', () => {
    const warn = vi.fn();
    createAutoHeightLayout({
      layout: 'auto-height',
      rowCount: 500,
      development: false,
      onWarning: warn,
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it('supports a measured body height for wrapped rows', () => {
    const l = createAutoHeightLayout({ layout: 'auto-height', rowCount: 2 });
    l.setBodyHeight(150);
    expect(l.getHeight()).toBe(182);
    l.setBodyHeight(undefined);
    expect(l.getHeight()).toBe(96);
  });

  it('validates input and releases on dispose', () => {
    expect(() => createAutoHeightLayout({ rowCount: -1 })).toThrow();
    expect(() =>
      createAutoHeightLayout({ rowCount: 1, rowHeight: 0 }),
    ).toThrow();
    const fn = vi.fn();
    const l = createAutoHeightLayout({
      layout: 'auto-height',
      rowCount: 1,
      onHeightChange: fn,
    });
    l.dispose();
    l.setRowCount(4);
    expect(fn).not.toHaveBeenCalled();
  });
});
