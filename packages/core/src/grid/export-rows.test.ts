// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

interface Sale {
  readonly id: string;
  readonly region: string;
  readonly product: string;
  readonly amount: number;
  readonly margin: number;
}
const rows: Sale[] = [
  { id: '1', region: 'North', product: 'A', amount: 10, margin: 0.1 },
  { id: '2', region: 'North', product: 'B', amount: 20, margin: 0.3 },
  { id: '3', region: 'South', product: 'A', amount: 5, margin: 0.2 },
  { id: '4', region: 'South', product: 'A', amount: 15, margin: 0.4 },
];

function makeGrid(groupBy: string[] = ['region']) {
  return createGrid<Sale>({
    rows,
    getRowId: ({ id }) => id,
    batching: 'sync',
    grouping: { groupBy, defaultExpanded: true },
    columns: [
      { id: 'region', field: 'region', header: 'Region', groupable: true },
      { id: 'product', field: 'product', header: 'Product', groupable: true },
      { id: 'amount', field: 'amount', header: 'Amount', aggregate: 'sum' },
      { id: 'margin', field: 'margin', header: 'Margin', aggregate: 'avg' },
    ],
  });
}
const csv = (
  grid: ReturnType<typeof makeGrid>,
  extra: Record<string, unknown> = {},
) =>
  grid
    .exportData({ format: 'csv', download: false, ...extra } as never)
    .text.split('\r\n');

it('writes group headers with key and child count, subtotals and a grand total', () => {
  const lines = csv(makeGrid(), { rowGroups: 'include', groupTotals: true, grandTotal: true });
  expect(lines).toEqual([
    'Region,Product,Amount,Margin',
    'North (2),,,',
    'North,A,10,0.1',
    'North,B,20,0.3',
    'Total North,,30,0.2',
    'South (2),,,',
    'South,A,5,0.2',
    'South,A,15,0.4',
    'Total South,,20,0.30000000000000004',
    'Total,,50,0.25',
  ]);
});

it('subtotals equal the on-screen aggregates', () => {
  const grid = makeGrid();
  const lines = csv(grid, { groupTotals: true });
  for (const group of grid.getGroupedRows()) {
    const amount = grid.getGroupAggregate([group.key], 'amount');
    expect(lines).toContain(`Total ${String(group.key)},,${String(amount)},${String(grid.getGroupAggregate([group.key], 'margin'))}`);
  }
});

it('flatten mode adds group key columns to every leaf row', () => {
  const grid = createGrid<Sale>({
    rows,
    getRowId: ({ id }) => id,
    batching: 'sync',
    grouping: { groupBy: ['region'], defaultExpanded: true },
    columns: [
      { id: 'region', field: 'region', header: 'Region', exportable: false, groupable: true },
      { id: 'amount', field: 'amount', header: 'Amount', aggregate: 'sum' },
    ],
  });
  const lines = grid
    .exportData({ format: 'csv', download: false, rowGroups: 'flatten', groupTotals: false })
    .text.split('\r\n');
  expect(lines).toEqual(['Region,Amount', 'North,10', 'North,20', 'South,5', 'South,15']);
});

it('respects collapsed groups by exporting only header and total rows', () => {
  const grid = makeGrid();
  grid.collapseGroup(['South']);
  const lines = csv(grid, { rowGroups: 'include', groupTotals: true, collapsedGroups: 'respect' });
  expect(lines).toContain('South (2),,,');
  expect(lines).toContain('Total South,,20,0.30000000000000004');
  expect(lines.filter((line) => line.startsWith('South,'))).toHaveLength(0);
  expect(lines.filter((line) => line.startsWith('North,'))).toHaveLength(2);
  const expanded = csv(grid, { rowGroups: 'include', collapsedGroups: 'expand' });
  expect(expanded.filter((line) => line.startsWith('South,'))).toHaveLength(2);
});

it('grand totals respect the export scope and empty groups are omitted', () => {
  const grid = makeGrid();
  grid.setSelection(['1', '3']);
  const selected = csv(grid, { scope: 'selected', rowGroups: 'include', grandTotal: true });
  expect(selected.at(-1)).toBe('Total,,15,0.15000000000000002');
  const other = makeGrid();
  other.setSelection(['3']);
  const lines = csv(other, { rowGroups: 'include', scope: 'selected' });
  expect(lines.some((line) => line.startsWith('North'))).toBe(false);
});

it('evaluates custom aggregates instead of exporting functions', () => {
  const grid = createGrid<Sale>({
    rows,
    batching: 'sync',
    grouping: { groupBy: ['region'], defaultExpanded: true },
    columns: [
      { id: 'region', field: 'region', groupable: true },
      { id: 'amount', field: 'amount', exportAggregate: (values) => Math.max(...(values as number[])) - 1 },
    ],
  });
  expect(grid.exportData({ format: 'csv', download: false, groupTotals: true }).text).toContain('Total North,19');
});

it('writes XLSX outline levels equal to the nesting depth', () => {
  const grid = makeGrid(['region', 'product']);
  const sheet = unpackXlsx(
    grid.exportData({ format: 'xlsx', download: false, rowGroups: 'include', groupTotals: true, xlsx: { outline: true } }).bytes,
  )['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain('outlineLevelRow="2"');
  // Header row 1; North header row 2 level 0 (no attribute); product header level 1; leaves level 2.
  expect(sheet).toContain('<row r="2">');
  expect(sheet).toContain('<row r="3" outlineLevel="1">');
  expect(sheet).toContain('<row r="4" outlineLevel="2">');
  expect(sheet).toMatch(/<row r="\d+" outlineLevel="1"><c r="A\d+" s="\d+" t="inlineStr"><is><t xml:space="preserve">Total A</);
});

it('labels total rows with a Total text cell', () => {
  const sheet = unpackXlsx(
    makeGrid().exportData({ format: 'xlsx', download: false, grandTotal: true }).bytes,
  )['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain('>Total</t>');
});
