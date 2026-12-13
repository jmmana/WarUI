import { describe, expect, it } from 'vitest';
import { autoPageSize, createAutoPager } from './auto-page-size.js';

describe('GRID-A19-F26 auto page size', () => {
  it('counts the whole rows that fit and subtracts pinned rows', () => {
    expect(autoPageSize({ bodyHeight: 330, rowHeight: 32 })).toBe(10);
    expect(
      autoPageSize({ bodyHeight: 330, rowHeight: 32, pinnedHeight: 64 }),
    ).toBe(8);
    expect(autoPageSize({ bodyHeight: 0, rowHeight: 32 }, 7)).toBe(7);
  });
  it('keeps the first visible record on the page when resized', () => {
    const events: unknown[] = [];
    const p = createAutoPager({
      pageSize: 10,
      onPageSizeChange: (e) => events.push(e),
    });
    p.setPage(3);
    const r = p.resize({ bodyHeight: 640, rowHeight: 32 });
    expect(r).toEqual({ pageSize: 20, page: 1, changed: true });
    expect(p.resize({ bodyHeight: 640, rowHeight: 32 }).changed).toBe(false);
    expect(events).toEqual([{ pageSize: 20, reason: 'auto' }]);
  });
  it('hides the size selector in auto mode only', () => {
    expect(createAutoPager().sizeSelectorVisible()).toBe(false);
    const off = createAutoPager({ enabled: false });
    expect(off.sizeSelectorVisible()).toBe(true);
    expect(off.resize({ bodyHeight: 999, rowHeight: 10 }).changed).toBe(false);
  });
});
