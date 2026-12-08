// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

interface Sale {
  readonly id: string;
  readonly region: string;
  readonly product: string;
  readonly amount: number;
  readonly note: string;
}
const rows: Sale[] = [
  { id: '1', region: 'North', product: 'A', amount: 10, note: 'x' },
  { id: '2', region: 'North', product: 'B', amount: 20, note: 'y' },
  { id: '3', region: 'South', product: 'A', amount: 5, note: 'z' },
];

function make(
  groupBy: string[],
  columnExtras: Record<string, object> = {},
) {
  const grid = createGrid<Sale>({
    rows,
    batching: 'sync',
    grouping: { groupBy, defaultExpanded: true },
    columns: [
      { id: 'region', field: 'region', groupable: true },
      { id: 'product', field: 'product', groupable: true },
      { id: 'amount', field: 'amount', aggregate: 'sum', ...columnExtras.amount },
      { id: 'note', field: 'note', ...columnExtras.note },
    ],
  });
  const warnings: { code: string; columnId?: string }[] = [];
  grid.on('export:xlsx-warning', (event) => warnings.push(event));
  return { grid, warnings };
}
const sheet = (grid: ReturnType<typeof make>['grid'], extra: object = {}) =>
  unpackXlsx(
    (grid.exportData as (options: object) => { bytes: Uint8Array })({
      format: 'xlsx',
      download: false,
      rowGroups: 'include',
      groupTotals: true,
      grandTotal: true,
      xlsx: { totalsAsFormulas: true },
      ...extra,
    }).bytes,
  )['xl/worksheets/sheet1.xml']!;

it('maps aggregates to range formulas with cached values', () => {
  const { grid } = make(['region']);
  const xml = sheet(grid);
  // Row 1 header, 2 North header, 3-4 leaves, 5 North subtotal.
  expect(xml).toContain('<c r="C5" s="1"><f>SUM(C3:C4)</f><v>30</v></c>'.replace('s="1"', 's="' + /<c r="C5" s="(\d+)"/u.exec(xml)![1] + '"'));
  expect(xml).toMatch(/<c r="C\d+" s="\d+"><f>SUBTOTAL\(9,C2:C\d+\)<\/f><v>35<\/v><\/c>/u);
});

it('maps avg, min, max and count and uses SUBTOTAL for nested groups', () => {
  for (const [aggregate, plain, code] of [
    ['avg', 'AVERAGE', 1],
    ['min', 'MIN', 5],
    ['max', 'MAX', 4],
    ['count', 'COUNT', 2],
  ] as const) {
    const flat = make(['region'], { amount: { aggregate } });
    expect(sheet(flat.grid)).toContain(`<f>${plain}(C3:C4)</f>`);
    const nested = make(['region', 'product'], { amount: { aggregate } });
    expect(sheet(nested.grid)).toContain(`<f>SUBTOTAL(${code},C`);
  }
});

it('falls back to static values and reports unsupported aggregates and string columns', () => {
  const { grid, warnings } = make(['region'], {
    amount: { exportAggregate: (values: readonly unknown[]) => values.length * 100 },
    note: { exportType: 'string', aggregate: 'count' },
  });
  const xml = sheet(grid);
  expect(xml).not.toContain('<f>SUM');
  expect(xml).toMatch(/<c r="C5" s="\d+"><v>200<\/v><\/c>/u);
  expect(warnings).toContainEqual({ code: 'formula-fallback', columnId: 'amount' });
  expect(warnings).toContainEqual({ code: 'formula-type', columnId: 'note' });
});

it('does not touch formula cells with sanitization and never writes formulas for other formats', () => {
  const { grid } = make(['region']);
  expect(sheet(grid, { formulaGuard: 'prefix' })).toContain('<f>SUM(C3:C4)</f>');
  const csv = grid.exportData({
    format: 'csv',
    download: false,
    groupTotals: true,
    xlsx: { totalsAsFormulas: true },
  } as never).text;
  expect(csv).not.toContain('SUM(');
  const json = grid.exportData({ format: 'json', download: false } as never).text;
  expect(json).not.toContain('SUM(');
});

it('keeps references stable when columns are excluded and supports column formulas', () => {
  const { grid } = make(['region'], {
    amount: { exportFormula: ({ range }: { range: string }) => `SUM(${range})*2` },
  });
  const xml = sheet(grid, { columns: ['note', 'amount'] });
  expect(xml).toContain('<f>SUM(B3:B4)*2</f>');
});
