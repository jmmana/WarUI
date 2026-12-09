// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
  qty: number;
  price: number;
}

const mount = (spreadsheet: WarGridElement<Row>['spreadsheet'] = true) => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name' },
    { id: 'qty', field: 'qty', header: 'Qty', editable: true },
    { id: 'price', field: 'price', header: 'Price', editable: true },
  ];
  grid.rowData = [1, 2, 3].map((id) => ({
    id,
    name: `n${id}`,
    qty: id,
    price: id * 10,
  }));
  grid.spreadsheet = spreadsheet;
  document.body.append(grid);
  return grid;
};
const cell = (grid: WarGridElement<Row>, row: number, col: number) =>
  grid.querySelector<HTMLElement>(`[data-row="${row}"] [data-col="${col}"]`)!;
const select = (
  grid: WarGridElement<Row>,
  from: [number, number],
  to: [number, number],
) => {
  const press = (at: [number, number], shiftKey: boolean) =>
    cell(grid, ...at).dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, shiftKey, button: 0 }),
    );
  press(from, false);
  press(to, true);
  document.dispatchEvent(new PointerEvent('pointerup'));
};
const key = (grid: WarGridElement<Row>, init: KeyboardEventInit) =>
  cell(grid, 0, 0).dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
const clipboard = (grid: WarGridElement<Row>, type: string, text = '') => {
  const data = new Map([['text/plain', text]]);
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      getData: (kind: string) => data.get(kind) ?? '',
      setData: (kind: string, value: string) => data.set(kind, value),
    },
  });
  cell(grid, 0, 0).dispatchEvent(event);
  return data.get('text/plain');
};
const column = (grid: WarGridElement<Row>, id: 'qty' | 'price' | 'name') =>
  grid.api!.getVisibleRows().map((row) => row[id]);

afterEach(() => document.body.replaceChildren());

describe('spreadsheet on <war-grid> (GRID-A12)', () => {
  it('selects a range, totals it and copies it', () => {
    const grid = mount();
    const range = vi.fn();
    grid.addEventListener('war-range-change', range);
    select(grid, [0, 1], [1, 2]);
    expect(grid.querySelectorAll('.wg-range')).toHaveLength(4);
    expect(grid.querySelector('.wg-range-summary')?.textContent).toBe(
      'Cells: 4 · Sum: 33 · Average: 8.25',
    );
    expect(clipboard(grid, 'copy')).toBe('1\t10\n2\t20');
    key(grid, { key: 'Escape' });
    expect(grid.querySelectorAll('.wg-range')).toHaveLength(0);
  });

  it('fills down, clears and pastes only into editable cells', () => {
    const grid = mount();
    const edit = vi.fn();
    grid.addEventListener('war-cell-edit', edit);
    select(grid, [0, 0], [2, 1]);
    key(grid, { key: 'd', ctrlKey: true });
    expect(column(grid, 'qty')).toEqual([1, 1, 1]);
    expect(column(grid, 'name')).toEqual(['n1', 'n2', 'n3']);
    select(grid, [0, 2], [1, 2]);
    key(grid, { key: 'Delete' });
    expect(column(grid, 'price')).toEqual([null, null, 30]);
    select(grid, [1, 1], [1, 1]);
    clipboard(grid, 'paste', '7\t70\n8\tabc');
    expect(column(grid, 'qty')).toEqual([1, 7, 8]);
    expect(column(grid, 'price')).toEqual([null, 70, 30]);
    expect(edit).toHaveBeenCalled();
  });

  it('can turn pasting off', () => {
    const grid = mount({ paste: false });
    select(grid, [0, 1], [1, 1]);
    clipboard(grid, 'paste', '9');
    expect(column(grid, 'qty')).toEqual([1, 2, 3]);
  });
});

describe('spreadsheet fill handle, cut and selection (GRID-A12)', () => {
  const handle = (grid: WarGridElement<Row>) =>
    grid.querySelector<HTMLElement>('.wg-fill-handle')!;
  const drag = (grid: WarGridElement<Row>, row: number, col: number) => {
    handle(grid).dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, button: 0 }),
    );
    cell(grid, row, col).dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true }),
    );
    document.dispatchEvent(new PointerEvent('pointerup'));
  };

  it('continues a series with the handle and repeats a single value', () => {
    const grid = mount();
    select(grid, [0, 1], [1, 1]);
    drag(grid, 2, 1);
    expect(column(grid, 'qty')).toEqual([1, 2, 3]);
    select(grid, [0, 2], [0, 2]);
    drag(grid, 2, 2);
    expect(column(grid, 'price')).toEqual([10, 10, 10]);
  });

  it('fills down on double click beside the data', () => {
    const grid = mount();
    select(grid, [0, 2], [0, 2]);
    handle(grid).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(column(grid, 'price')).toEqual([10, 10, 10]);
  });

  it('has no handle over read-only columns or when off', () => {
    const grid = mount();
    select(grid, [0, 0], [1, 0]);
    expect(handle(grid)).toBeNull();
    const off = mount({ fillHandle: false });
    select(off, [0, 1], [1, 1]);
    expect(handle(off)).toBeNull();
  });

  it('cuts, selects all and shows min and max', () => {
    const grid = mount({ aggregates: ['min', 'max'] });
    key(grid, { key: 'a', ctrlKey: true });
    expect(grid.querySelectorAll('.wg-range')).toHaveLength(9);
    expect(grid.querySelector('.wg-range-summary')?.textContent).toBe(
      'Min: 1 · Max: 30',
    );
    select(grid, [0, 1], [2, 1]);
    expect(clipboard(grid, 'cut')).toBe('1\n2\n3');
    expect(column(grid, 'qty')).not.toEqual([1, 2, 3]);
  });

  it('jumps to the edge of the data and guards formulas', () => {
    const grid = mount();
    grid.rowData = [{ id: 1, name: '=SUM(A1)', qty: 1, price: 2 }];
    select(grid, [0, 0], [0, 0]);
    key(grid, { key: 'ArrowRight', shiftKey: true, ctrlKey: true });
    expect(clipboard(grid, 'copy')).toBe("'=SUM(A1)\t1\t2");
  });
});
