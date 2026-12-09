import { describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import { createBusyTracker, setGridBusy } from './busy-state.js';

afterEach(() => vi.useRealTimers());

describe('busy state', () => {
  it('sets and removes aria-busy', () => {
    const grid = document.createElement('div');
    setGridBusy(grid, true);
    expect(grid.getAttribute('aria-busy')).toBe('true');
    setGridBusy(grid, false);
    expect(grid.hasAttribute('aria-busy')).toBe(false);
  });
  it('does not flash for quick loads', () => {
    vi.useFakeTimers();
    const grid = document.createElement('div');
    const t = createBusyTracker(grid, { showAfter: 100 });
    const end = t.begin();
    vi.advanceTimersByTime(50);
    end();
    vi.advanceTimersByTime(1000);
    expect(grid.hasAttribute('aria-busy')).toBe(false);
  });
  it('stays busy for the minimum time and while tasks overlap', () => {
    vi.useFakeTimers();
    const grid = document.createElement('div');
    const t = createBusyTracker(grid, { showAfter: 100, minVisible: 300 });
    const a = t.begin();
    const b = t.begin();
    vi.advanceTimersByTime(100);
    expect(grid.getAttribute('aria-busy')).toBe('true');
    a();
    expect(t.pending).toBe(1);
    b();
    b();
    vi.advanceTimersByTime(100);
    expect(grid.getAttribute('aria-busy')).toBe('true');
    vi.advanceTimersByTime(200);
    expect(grid.hasAttribute('aria-busy')).toBe(false);
  });
});
