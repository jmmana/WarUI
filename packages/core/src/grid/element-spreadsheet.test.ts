// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
  qty: number;
  price: number;
}

const mount = (spreadsheet: boolean | { paste?: boolean } = true) => {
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
