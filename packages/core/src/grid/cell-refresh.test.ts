import { expect, it, vi } from 'vitest';
import { createCellRefresher } from './cell-refresh.js';

interface Row {
  id: string;
  price: unknown;
  qty: number;
}
function setup(extra: Partial<Parameters<typeof createCellRefresher>[0]> = {}) {
  const rows: Record<string, Row> = {
    a: { id: 'a', price: 1, qty: 1 },
    b: { id: 'b', price: 2, qty: 2 },
  };
  const rendered: string[] = [];
  const onCellRefreshed = vi.fn();
  const refresher = createCellRefresher({
    getValue: (r, c) => rows[r]![c as 'price' | 'qty'],
    renderCell: (e) => rendered.push(`${e.rowId}.${e.columnId}`),
    onCellRefreshed,
    ...extra,
  });
  for (const row of Object.values(rows)) {
    refresher.cellRendered(row.id, 'price', row.price);
    refresher.cellRendered(row.id, 'qty', row.qty);
  }
  return { rows, rendered, refresher, onCellRefreshed };
}

it('with no params checks every rendered cell and repaints only changed ones', () => {
  const s = setup();
  s.rows.a!.price = 10;
  s.rows.b!.qty = 5;
  const done = s.refresher.refreshCells();
  expect(s.rendered.sort()).toEqual(['a.price', 'b.qty']);
  expect(done).toHaveLength(2);
  expect(s.onCellRefreshed).toHaveBeenCalledTimes(2);
  expect(done[0]).toMatchObject({ previousValue: 1, value: 10 });
});

it('a scoped refresh touches only the given rows and columns', () => {
  const s = setup();
  s.rows.a!.price = 10;
  s.rows.a!.qty = 10;
  s.rows.b!.price = 20;
  s.refresher.refreshCells({ rowIds: ['a'], columns: ['price'] });
  expect(s.rendered).toEqual(['a.price']);
  s.refresher.refreshCells({ rowNodes: [{ id: 'b' }] });
  expect(s.rendered).toEqual(['a.price', 'b.price']);
});

it('force=false skips unchanged cells and force=true repaints them', () => {
  const s = setup();
  s.refresher.refreshCells();
  expect(s.rendered).toEqual([]);
  s.refresher.refreshCells({ force: true });
  expect(s.rendered).toHaveLength(4);
});

it('treats NaN as equal to NaN', () => {
  const s = setup();
  s.rows.a!.price = NaN;
  s.refresher.refreshCells();
  expect(s.rendered).toEqual(['a.price']);
  s.refresher.refreshCells();
  expect(s.rendered).toEqual(['a.price']);
});

it('detects an in-place Date mutation only with force', () => {
  const date = new Date(0);
  const s = setup();
  s.rows.a!.price = date;
  s.refresher.refreshCells();
  s.rendered.length = 0;
  date.setTime(5000);
  s.refresher.refreshCells();
  expect(s.rendered).toEqual([]);
  s.refresher.refreshCells({ force: true, rowIds: ['a'], columns: ['price'] });
  expect(s.rendered).toEqual(['a.price']);
});

it('refreshing off-screen rows is a no-op until they render', () => {
  const s = setup();
  s.refresher.rowDetached('a');
  s.rows.a!.price = 99;
  s.refresher.refreshCells({ rowIds: ['a'] });
  expect(s.rendered).toEqual([]);
  s.refresher.cellRendered('a', 'price', 99);
  s.refresher.refreshCells({ rowIds: ['a'] });
  expect(s.rendered).toEqual([]);
});

it('leaves the editing cell untouched', () => {
  const s = setup({ isEditing: (r, c) => r === 'a' && c === 'price' });
  s.rows.a!.price = 10;
  s.rows.a!.qty = 10;
  s.refresher.refreshCells({ force: true });
  expect(s.rendered).not.toContain('a.price');
  expect(s.rendered).toContain('a.qty');
});

it('redrawRows rebuilds rows and restores focus on the same cell', () => {
  let focus = { rowId: 'a', columnId: 'qty' };
  const redrawn: string[] = [];
  const setFocusedCell = vi.fn((c: typeof focus) => {
    focus = c;
  });
  const s = setup({
    redrawRow: (id) => {
      redrawn.push(id);
      focus = { rowId: '', columnId: '' };
    },
    getFocusedCell: () => focus,
    setFocusedCell,
  });
  s.refresher.redrawRows({ rowIds: ['a'] });
  expect(redrawn).toEqual(['a']);
  expect(setFocusedCell).toHaveBeenCalledWith({ rowId: 'a', columnId: 'qty' });
  s.refresher.redrawRows();
  expect(redrawn).toEqual(['a', 'a', 'b']);
});

it('redrawRows skips a row with an open editor and never moves focus on refresh', () => {
  const setFocusedCell = vi.fn();
  const redrawRow = vi.fn();
  const s = setup({
    isEditing: (r) => r === 'a',
    redrawRow,
    setFocusedCell,
    getFocusedCell: () => undefined,
  });
  s.refresher.redrawRows();
  expect(redrawRow).toHaveBeenCalledTimes(1);
  s.rows.b!.price = 7;
  s.refresher.refreshCells();
  expect(setFocusedCell).not.toHaveBeenCalled();
});

it('a refresh after dispose does nothing', () => {
  const s = setup();
  s.refresher.dispose();
  s.rows.a!.price = 10;
  expect(s.refresher.refreshCells()).toEqual([]);
});
