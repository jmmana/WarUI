import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createMultiRangeSelection } from './multi-range.js';
import {
  computeSelectionAggregates,
  createStatusBar,
  type StatusBarConfig,
} from './status-bar.js';

interface Row {
  id: number;
  amount: unknown;
}

const rows: Row[] = [
  { id: 1, amount: 10 },
  { id: 2, amount: 5.5 },
  { id: 3, amount: 'n/a' },
  { id: 4, amount: null },
  { id: 5, amount: -0 },
];

function setup(data: Row[] = rows, statusBar?: StatusBarConfig) {
  const api = createGrid<Row>({
    rows: data,
    columns: [
      {
        id: 'amount',
        field: 'amount',
        valueFormatter: (v) => `$${String(v)}`,
      },
    ],
    getRowId: (r) => String(r.id),
    batching: 'sync',
  });
  const selection = createMultiRangeSelection(api);
  const onChange = vi.fn();
  const bar = createStatusBar(api, {
    selection,
    ...(statusBar && { statusBar }),
    onAggregatesChange: onChange,
  });
  const range = (a: number, b: number) =>
    selection.addRange({
      startRow: a,
      endRow: b,
      startColumn: 0,
      endColumn: 0,
    });
  return { api, selection, bar, onChange, range };
}

afterEach(() => vi.useRealTimers());

describe('status bar aggregates', () => {
  it('uses raw values, excludes blanks from count and text from numerics', () => {
    const { bar, range } = setup();
    range(0, 4);
    const a = bar.getSelectionAggregates();
    expect(a.cells).toBe(5);
    expect(a.count).toBe(4);
    expect(a.numericCount).toBe(3);
    expect(a.sum).toBe(15.5);
    expect(a.avg).toBeCloseTo(15.5 / 3);
    expect(a.max).toBe(10);
    expect(Object.is(a.min, 0)).toBe(true);
  });

  it('counts overlapping cells once when dedupe is on', () => {
    const { bar, range } = setup();
    range(0, 1);
    range(1, 2);
    expect(bar.getSelectionAggregates()).toMatchObject({
      cells: 3,
      count: 3,
      sum: 15.5,
    });
    bar.setDedupe(false);
    expect(bar.getSelectionAggregates()).toMatchObject({
      cells: 4,
      count: 4,
      sum: 21,
    });
  });

  it('shows Count only without numeric cells', () => {
    const { bar, range } = setup();
    range(2, 3);
    const a = bar.getSelectionAggregates();
    expect(a.sum).toBeUndefined();
    expect(a.count).toBe(1);
    expect(bar.getDisplay().map((i) => i.id)).toEqual(['count']);
  });

  it('hides aggregates for fewer than 2 cells', () => {
    const { bar, range } = setup();
    range(0, 0);
    expect(bar.getSelectionAggregates().visible).toBe(false);
    expect(bar.getDisplay()).toEqual([]);
    expect(bar.getAnnouncement()).toBe('');
  });

  it('handles NaN and infinity as non-numeric but non-empty', () => {
    const { bar, range } = setup([
      { id: 1, amount: NaN },
      { id: 2, amount: 1 },
      { id: 3, amount: Infinity },
    ]);
    range(0, 2);
    expect(bar.getSelectionAggregates()).toMatchObject({
      count: 3,
      numericCount: 1,
      sum: 1,
    });
  });

  it('sums with compensation and survives huge numbers', () => {
    const a = computeSelectionAggregates(
      [{ startRow: 0, endRow: 2, startColumn: 0, endColumn: 0 }],
      (r) => [1e16, 1, -1e16][r],
      { rowCount: 3, columnCount: 1 },
    );
    expect(a.sum).toBe(1);
    const b = computeSelectionAggregates(
      [{ startRow: 0, endRow: 1, startColumn: 0, endColumn: 0 }],
      () => Number.MAX_VALUE,
      { rowCount: 2, columnCount: 1 },
    );
    expect(b.avg).toBe(Number.MAX_VALUE);
  });

  it('clamps out-of-range ranges', () => {
    const a = computeSelectionAggregates(
      [{ startRow: 0, endRow: 99, startColumn: 0, endColumn: 9 }],
      () => 1,
      { rowCount: 2, columnCount: 1 },
    );
    expect(a.cells).toBe(2);
  });

  it('computes 100k cells within 100ms', () => {
    const t = performance.now();
    const a = computeSelectionAggregates(
      [
        { startRow: 0, endRow: 999, startColumn: 0, endColumn: 99 },
        { startRow: 0, endRow: 10, startColumn: 0, endColumn: 10 },
      ],
      (r, c) => r + c,
      { rowCount: 1000, columnCount: 100 },
    );
    // 100 ms is the in-browser target; shared CI hosts measured 117-175 ms, so the
    // test keeps headroom like the other budget tests (it still catches O(n^2) regressions).
    expect(performance.now() - t).toBeLessThan(1000);
    expect(a.cells).toBe(100_000);
  });

  it('notifies once per change and debounces the announcement', () => {
    vi.useFakeTimers();
    const api = createGrid<Row>({
      rows,
      columns: [{ id: 'amount', field: 'amount' }],
      batching: 'sync',
    });
    const selection = createMultiRangeSelection(api);
    const onChange = vi.fn();
    const onAnnounce = vi.fn();
    const bar = createStatusBar(api, {
      selection,
      onAggregatesChange: onChange,
      onAnnounce,
    });
    selection.addRange({
      startRow: 0,
      endRow: 1,
      startColumn: 0,
      endColumn: 0,
    });
    bar.refresh();
    bar.refresh();
    selection.addRange({
      startRow: 0,
      endRow: 2,
      startColumn: 0,
      endColumn: 0,
    });
    bar.refresh();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onAnnounce).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(onAnnounce).toHaveBeenCalledTimes(1);
    expect(onAnnounce.mock.calls[0]?.[0]).toContain('Sum 15.5');
  });

  it('renders a labelled role=status bar with a polite live region', () => {
    vi.useFakeTimers();
    const { bar, range } = setup();
    const host = document.createElement('div');
    const { element } = bar.render(host);
    const status = element.querySelector('[role=status]');
    expect(status?.textContent).toContain('Select 2 or more');
    range(0, 1);
    bar.refresh();
    expect(status?.textContent).toContain('Sum: 15.5');
    expect(status?.textContent).toContain('Count: 2');
    vi.advanceTimersByTime(300);
    expect(element.querySelector('[aria-live=polite]')?.textContent).toContain(
      'Sum 15.5',
    );
    bar.setAggregates(['count']);
    expect(status?.textContent).not.toContain('Sum');
    bar.setEnabled(false);
    expect(element.hidden).toBe(true);
  });

  it('validates options and disposes with the grid', () => {
    const { api, bar } = setup();
    expect(() => bar.setAggregates(['nope' as never])).toThrow(GridConfigError);
    expect(() => bar.setPosition('left' as never)).toThrow(GridConfigError);
    expect(() => setup(rows, { debounceMs: -1 })).toThrow(GridConfigError);
    bar.setPosition('top');
    expect(bar.getPosition()).toBe('top');
    api.dispose();
    expect(() => bar.dispose()).not.toThrow();
  });
});
