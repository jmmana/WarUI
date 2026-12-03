import { afterEach, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createOverlay, type OverlayChanged } from './overlay.js';

type Row = { id: number };
const make = (rows: Row[] = [{ id: 1 }, { id: 2 }]) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (row) => row.id,
  });

afterEach(() => vi.useRealTimers());

it('shows loading regardless of row count and reports it', () => {
  vi.useFakeTimers();
  const events: OverlayChanged[] = [];
  const overlay = createOverlay(make(), {
    overlayLoadingText: 'Refreshing',
    onOverlayChanged: (e) => events.push(e),
  });
  overlay.setLoading(true);
  vi.advanceTimersByTime(150);
  expect(overlay.getOverlay()).toBe('loading');
  expect(overlay.getOverlayText()).toBe('Refreshing');
  expect(overlay.isBusy()).toBe(true);
  overlay.setLoading(false);
  expect(overlay.getOverlay()).toBe('none');
  expect(events[0]).toEqual({ type: 'loading', previous: 'none' });
  const empty = createOverlay(make([]), { loading: true });
  expect(empty.getOverlay()).toBe('loading');
});

it('suppresses flicker for loads shorter than the delay', () => {
  vi.useFakeTimers();
  const listener = vi.fn();
  const overlay = createOverlay(make(), {
    onOverlayChanged: listener,
    loadingDelayMs: 150,
  });
  overlay.setLoading(true);
  vi.advanceTimersByTime(100);
  overlay.setLoading(false);
  vi.advanceTimersByTime(500);
  expect(listener).not.toHaveBeenCalled();
  expect(overlay.isLoading()).toBe(false);
});

it('treats dim mode as inert and announces the blocked edit once', () => {
  const overlay = createOverlay(make(), {
    loading: true,
    loadingOverlayMode: 'dim',
  });
  expect(overlay.isInert()).toBe(true);
  expect(overlay.notifyEditBlocked()).toContain('Editing is unavailable');
  expect(overlay.notifyEditBlocked()).toBeUndefined();
  overlay.setLoadingOverlayMode('replace');
  expect(overlay.isInert()).toBe(false);
  overlay.setLoading(false);
  expect(overlay.isInert()).toBe(false);
});

it('keeps scroll and focus across a loading period', () => {
  const api = make();
  api.setFocusedCell({ rowId: '2', columnId: 'id' });
  const overlay = createOverlay(api, { loadingDelayMs: 0 });
  overlay.setLoading(true);
  overlay.setLoading(false);
  expect(api.getFocusedCell()).toEqual({ rowId: '2', columnId: 'id' });
});

it('handles data arriving while loading and disposal with a pending timer', () => {
  vi.useFakeTimers();
  const api = make([]);
  const overlay = createOverlay(api, { loading: true });
  api.setRows([{ id: 1 }]);
  expect(overlay.getOverlay()).toBe('loading');
  overlay.setLoading(false);
  expect(overlay.getOverlay()).toBe('none');
  overlay.setLoading(true);
  overlay.dispose();
  vi.advanceTimersByTime(500);
  expect(overlay.getOverlay()).toBe('none');
});
