// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

const mount = async () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [
    { id: 'qty', field: 'qty', editable: true },
    { id: 'price', field: 'price', editable: true },
    { id: 'total', field: 'total', editable: true },
    { id: 'note', field: 'note', editable: true },
  ];
  grid.rowData = [
    { id: 1, qty: 2, price: 10, total: '=A1*B1' },
    { id: 2, qty: 3, price: 5, total: '' },
    { id: 3, qty: 4, price: 7, total: '' },
  ];
  grid.formulas = { columns: ['total'] };
  grid.spreadsheet = true;
  document.body.append(grid);
  await vi.waitFor(() =>
    expect(
      grid.api!.getCellValue(grid.api!.getVisibleRows()[0]!, 'total'),
    ).toBe(20),
  );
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
const totals = (grid: WarGridElement<Row>) =>
  grid.api!.getVisibleRows().map((row) => grid.api!.getCellValue(row, 'total'));

afterEach(() => document.body.replaceChildren());

it('Ctrl+D moves the references of a formula down', async () => {
  const grid = await mount();
  select(grid, [0, 2], [2, 2]);
  cell(grid, 0, 0).dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'd',
      ctrlKey: true,
    }),
  );
  expect(totals(grid)).toEqual([20, 15, 28]);
});

it('pasting what was copied moves its formulas, text in other columns stays text', async () => {
  const grid = await mount();
  select(grid, [0, 2], [0, 2]);
  const text = clipboard(grid, 'copy')!;
  select(grid, [2, 2], [2, 2]);
  clipboard(grid, 'paste', text);
  expect(totals(grid)[2]).toBe(28);
  select(grid, [1, 3], [1, 3]);
  clipboard(grid, 'paste', '=B1');
  expect(grid.api!.getCellValue(grid.api!.getVisibleRows()[1]!, 'note')).toBe(
    '=B1',
  );
});
