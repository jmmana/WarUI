import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCellFlasher, type FlashPaint } from './cell-flash.js';
import { cellFlashCss, paintFlashElement } from './cell-flash-dom.js';
import { createCellRefresher } from './cell-refresh.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(extra: Partial<Parameters<typeof createCellFlasher>[0]> = {}) {
  const painted: (FlashPaint | undefined)[] = [];
  const cleared: string[] = [];
  const flasher = createCellFlasher({
    enableCellChangeFlash: true,
    flashDuration: 100,
    fadeDuration: 200,
    prefersReducedMotion: () => false,
    paint: (p, c) => {
      painted.push(p);
      if (!p) cleared.push(`${c.rowId}.${c.columnId}`);
    },
    ...extra,
  });
  return { flasher, painted, cleared };
}
const change = (over = {}) => ({
  rowId: 'a',
  columnId: 'price',
  previousValue: 1,
  value: 2,
  ...over,
});

describe('cell flashing', () => {
  it('flashes only when the value actually changes', () => {
    const s = setup();
    expect(s.flasher.cellChanged(change({ value: 1 }))).toBe(false);
    expect(
      s.flasher.cellChanged(change({ previousValue: NaN, value: NaN })),
    ).toBe(false);
    expect(s.flasher.cellChanged(change())).toBe(true);
    expect(s.painted).toHaveLength(1);
  });

  it('does not flash edits unless flashOnEdit is set', () => {
    const a = setup();
    expect(a.flasher.cellChanged(change({ source: 'edit' }))).toBe(false);
    const b = setup({ flashOnEdit: true });
    expect(b.flasher.cellChanged(change({ source: 'edit' }))).toBe(true);
  });

  it('adapts value setter events: edit is skipped, transaction and api flash', () => {
    const s = setup();
    const ev = { rowId: 'a', colId: 'price', oldValue: 1, newValue: 2 };
    expect(s.flasher.cellValueChanged({ ...ev, source: 'edit' })).toBe(false);
    expect(s.flasher.cellValueChanged({ ...ev, source: 'api' })).toBe(true);
    expect(s.flasher.cellValueChanged({ ...ev, source: 'transaction' })).toBe(
      true,
    );
  });

  it('is enabled per column and columns override the grid default', () => {
    const s = setup({
      enableCellChangeFlash: false,
      getColumn: (c) =>
        c === 'price' ? { enableCellChangeFlash: true } : undefined,
    });
    expect(s.flasher.cellChanged(change({ columnId: 'qty' }))).toBe(false);
    expect(s.flasher.cellChanged(change())).toBe(true);
    const off = setup({
      getColumn: () => ({ enableCellChangeFlash: false }),
    });
    expect(off.flasher.cellChanged(change())).toBe(false);
  });

  it('honours configurable durations, per column too, and clears after flash plus fade', () => {
    const s = setup({
      getColumn: (c) =>
        c === 'slow' ? { flashDuration: 1000, fadeDuration: 1000 } : undefined,
    });
    s.flasher.cellChanged(change());
    s.flasher.cellChanged(change({ columnId: 'slow' }));
    expect(s.painted[0]).toMatchObject({
      flashDuration: 100,
      fadeDuration: 200,
    });
    expect(s.painted[1]).toMatchObject({
      flashDuration: 1000,
      fadeDuration: 1000,
    });
    vi.advanceTimersByTime(299);
    expect(s.cleared).toEqual([]);
    vi.advanceTimersByTime(2);
    expect(s.cleared).toEqual(['a.price']);
    vi.advanceTimersByTime(2000);
    expect(s.cleared).toEqual(['a.price', 'a.slow']);
    expect(s.flasher.getActiveCount()).toBe(0);
  });

  it('rejects invalid durations', () => {
    expect(() => setup({ flashDuration: -1 })).toThrow();
    expect(() => setup({ fadeDuration: NaN })).toThrow();
  });

  it('shows a static marker without fade under prefers-reduced-motion', () => {
    const s = setup({ prefersReducedMotion: () => true });
    s.flasher.cellChanged(change());
    expect(s.painted[0]).toMatchObject({
      reducedMotion: true,
      fadeDuration: 0,
    });
    vi.advanceTimersByTime(101);
    expect(s.cleared).toEqual(['a.price']);
    const el = document.createElement('td');
    paintFlashElement(el, s.painted[0]);
    expect(el.hasAttribute('data-war-flash-static')).toBe(true);
    expect(cellFlashCss).toContain('prefers-reduced-motion: reduce');
  });

  it('restarts the flash on rapid repeated changes', () => {
    const s = setup();
    s.flasher.cellChanged(change());
    vi.advanceTimersByTime(250);
    s.flasher.cellChanged(change({ previousValue: 2, value: 3 }));
    expect(s.painted[1]).toMatchObject({ restart: 2 });
    vi.advanceTimersByTime(250);
    expect(s.cleared).toEqual([]);
    vi.advanceTimersByTime(60);
    expect(s.cleared).toEqual(['a.price']);
    expect(s.flasher.getActiveCount()).toBe(0);
  });

  it('never flashes off-screen cells', () => {
    const s = setup({ isVisible: (r) => r !== 'far' });
    expect(s.flasher.cellChanged(change({ rowId: 'far' }))).toBe(false);
    expect(s.flasher.flashCells({ rowIds: ['far'], columns: ['price'] })).toBe(
      0,
    );
    expect(s.painted).toHaveLength(0);
  });

  it('flashCells highlights chosen cells even without a change or an enable flag', () => {
    const s = setup({ enableCellChangeFlash: false });
    const n = s.flasher.flashCells({
      rowIds: ['a'],
      rowNodes: [{ id: 'b' }],
      columns: ['price', 'qty'],
    });
    expect(n).toBe(4);
    expect(s.flasher.getActiveCount()).toBe(4);
  });

  it('handles a large number of simultaneous flashes with one timer', () => {
    const s = setup();
    const spy = vi.spyOn(globalThis, 'setTimeout');
    for (let i = 0; i < 5000; i++)
      s.flasher.cellChanged(change({ rowId: `r${i}` }));
    expect(s.flasher.getActiveCount()).toBe(5000);
    expect(spy.mock.calls.length).toBeLessThan(5100);
    vi.advanceTimersByTime(400);
    expect(s.flasher.getActiveCount()).toBe(0);
    expect(s.cleared).toHaveLength(5000);
  });

  it('caps active flashes by dropping the oldest', () => {
    const s = setup({ maxActive: 2 });
    for (const r of ['a', 'b', 'c'])
      s.flasher.cellChanged(change({ rowId: r }));
    expect(s.flasher.getActiveCount()).toBe(2);
    expect(s.cleared).toEqual(['a.price']);
  });

  it('announces politely only for the focused cell, never for manual flashes', () => {
    const announce = vi.fn();
    const s = setup({
      announce,
      getFocusedCell: () => ({ rowId: 'a', columnId: 'price' }),
    });
    s.flasher.cellChanged(change({ rowId: 'b' }));
    expect(announce).not.toHaveBeenCalled();
    s.flasher.cellChanged(change());
    expect(announce).toHaveBeenCalledWith('price changed to 2');
    s.flasher.flashCells({ rowIds: ['a'], columns: ['price'] });
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('fires onCellFlashed and works from a cell refresher', () => {
    const onCellFlashed = vi.fn();
    const s = setup({ onCellFlashed });
    const rows: Record<string, { price: number }> = { a: { price: 1 } };
    const refresher = createCellRefresher({
      getValue: (r, c) => (rows[r] as never)[c],
      renderCell: () => undefined,
      onCellRefreshed: (e) => s.flasher.cellChanged(e),
    });
    refresher.cellRendered('a', 'price', 1);
    rows.a!.price = 5;
    refresher.refreshCells();
    expect(onCellFlashed).toHaveBeenCalledWith(
      expect.objectContaining({ rowId: 'a', value: 5, direction: 'neutral' }),
    );
  });

  it('dispose clears flashes and ignores later changes', () => {
    const s = setup();
    s.flasher.cellChanged(change());
    s.flasher.dispose();
    expect(s.cleared).toEqual(['a.price']);
    expect(s.flasher.cellChanged(change())).toBe(false);
  });

  it('paints and clears a cell element without animation timers', () => {
    const s = setup();
    s.flasher.cellChanged(change());
    const el = document.createElement('td');
    paintFlashElement(el, s.painted[0]);
    expect(el.getAttribute('data-war-flash')).toBe('neutral');
    expect(el.style.getPropertyValue('--war-fade-duration')).toBe('200ms');
    paintFlashElement(el, undefined);
    expect(el.hasAttribute('data-war-flash')).toBe(false);
  });

  it('flash colours keep text contrast above 4.5:1', () => {
    const lum = (hex: string) => {
      const c = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
    };
    const ratio = (a: string, b: string) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (x! + 0.05) / (y! + 0.05);
    };
    for (const bg of ['#ffe58a', '#b7ebc6', '#f7c1c1']) {
      expect(cellFlashCss).toContain(bg);
      expect(ratio('#1a1a1a', bg)).toBeGreaterThan(4.5);
    }
  });
});
