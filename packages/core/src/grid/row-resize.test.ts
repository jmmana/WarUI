import { describe, expect, it } from 'vitest';
import { createRowResizer } from './row-resize.js';

describe('GRID-A19-F25 row resize', () => {
  it('clamps to the limits and reports old and new height', () => {
    const events: unknown[] = [];
    const r = createRowResizer({
      minRowHeight: 24,
      maxRowHeight: 100,
      onRowResizeEnd: (e) => events.push(e),
    });
    r.begin('a');
    expect(r.drag(500)).toBe(100);
    expect(r.drag(-500)).toBe(24);
    r.drag(20);
    r.end();
    expect(events).toEqual([{ rowId: 'a', oldHeight: 32, newHeight: 52 }]);
  });
  it('keeps heights per record in single mode and applies to all rows in all mode', () => {
    const single = createRowResizer();
    single.begin('a');
    single.drag(10);
    single.end();
    expect(single.heightOf('a')).toBe(42);
    expect(single.heightOf('b')).toBe(32);
    const all = createRowResizer({ rowResize: 'all' });
    all.begin('a');
    all.drag(8);
    all.end();
    expect(all.heightOf('z')).toBe(40);
    all.resetRowHeights();
    expect(all.heightOf('z')).toBe(32);
    expect(createRowResizer({ rowResize: 'off' }).begin('a')).toBe(false);
  });
  it('auto-fits to content within the limits', () => {
    const r = createRowResizer({
      measure: (id) => (id === 'tall' ? 900 : 60),
      maxRowHeight: 200,
    });
    expect(r.autoFit('a')).toBe(60);
    expect(r.autoFit('tall')).toBe(200);
  });
});
