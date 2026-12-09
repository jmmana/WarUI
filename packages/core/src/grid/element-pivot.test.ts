// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

const sales = [
  { region: 'North', country: 'Canada', year: 2026, revenue: 10 },
  { region: 'North', country: 'Mexico', year: 2027, revenue: 20 },
  { region: 'South', country: 'Chile', year: 2026, revenue: 5 },
];

const mount = () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [
    { id: 'region', field: 'region', header: 'Region' },
    { id: 'country', field: 'country', header: 'Country' },
    { id: 'year', field: 'year', header: 'Year' },
    { id: 'revenue', field: 'revenue', header: 'Revenue' },
  ];
  grid.rowData = sales;
  grid.pivot = {
    rows: ['region', 'country'],
    columns: ['year'],
    values: [{ columnId: 'revenue' }],
    expandedDepth: 0,
    grandTotal: true,
  };
  document.body.append(grid);
  return grid;
};
const table = (grid: WarGridElement<Row>) =>
  grid
    .api!.getVisibleRows()
    .map((row) =>
      grid
        .api!.getColumns()
        .map((column) => grid.api!.getCellValue(row, column.id) ?? '-'),
    );

afterEach(() => document.body.replaceChildren());

it('summarizes by row and column fields with a grand total', async () => {
  const grid = mount();
  await vi.waitFor(() =>
    expect(table(grid)).toEqual([
      ['North', 10, 20],
      ['South', 5, '-'],
      ['Grand total', 15, 20],
    ]),
  );
  expect(grid.api!.getColumns().map((column) => column.header)).toEqual([
    'Region / Country',
    '2026',
    '2027',
  ]);
});

it('opens a group by button and keeps it a pivot with new rows', async () => {
  const grid = mount();
  await vi.waitFor(() => expect(table(grid)).toHaveLength(3));
  grid.querySelector<HTMLButtonElement>('[aria-label="Expand North"]')!.click();
  expect(table(grid).map((row) => row[0])).toEqual([
    'North',
    'Canada',
    'Mexico',
    'South',
    'Grand total',
  ]);
  grid.rowData = [...sales, { ...sales[2]!, year: 2028 }];
  expect(grid.api!.getColumns()).toHaveLength(4);
});

it('returns to the flat rows and reports a bad combination', async () => {
  const grid = mount();
  await vi.waitFor(() => expect(table(grid)).toHaveLength(3));
  grid.pivot = undefined;
  expect(grid.api!.getVisibleRows()).toEqual(sales);
  const failed = vi.fn();
  grid.addEventListener('war-error', failed);
  grid.formulas = true;
  grid.pivot = { rows: ['region'], values: [{ columnId: 'revenue' }] };
  expect(failed).toHaveBeenCalled();
});
