// @vitest-environment node
import { expect, it } from 'vitest';
import { resolveColumnDefs } from './column-defs.js';
import { createGrid, GridDisposedError } from './create-grid.js';

it('exports columns in grid order and follows the current row sort', () => {
  const { columns } = resolveColumnDefs<{
    id: number;
    name: string;
    notes: string;
  }>([
    { field: 'name', header: 'Customer', exportHeader: 'Buyer' },
    { field: 'notes', exportable: false },
    { field: 'id', header: 'Order' },
  ]);
  const grid = createGrid({
    columns,
    rows: [
      { id: 1, name: 'Ada', notes: 'private' },
      { id: 2, name: 'Lin', notes: 'private' },
    ],
    batching: 'sync',
  });
  expect(grid.hasCapability('export')).toBe(true);
  grid.setSort([{ columnId: 'id', direction: 'desc' }]);
  expect(grid.exportData({ format: 'csv', fileName: 'orders' })).toEqual({
    fileName: 'orders.csv',
    text: 'Buyer,Order\r\nLin,2\r\nAda,1',
  });
  expect(
    grid.exportData({
      format: 'csv',
      fileName: 'orders.csv',
      includeHeader: false,
    }),
  ).toEqual({
    fileName: 'orders.csv',
    text: 'Lin,2\r\nAda,1',
  });
  grid.dispose();
  expect(() => grid.exportData({ format: 'csv' })).toThrow(GridDisposedError);
});

it('quotes headers for an empty grid and defaults the file name', () => {
  const grid = createGrid({
    rows: [],
    columns: [{ id: 'order', header: 'Order, "ref"\n番号' }],
  });
  expect(grid.exportData({ format: 'csv' })).toEqual({
    fileName: 'export.csv',
    text: '"Order, ""ref""\n番号"',
  });
  expect(grid.exportData({ format: 'csv', includeHeader: false }).text).toBe(
    '',
  );
});

it('preserves Unicode and escapes cells', () => {
  const grid = createGrid({
    rows: [{ name: '🌍 東京,"JP"\nJapan', notes: null }],
    columns: [
      { id: 'name', field: 'name' },
      { id: 'notes', field: 'notes' },
    ],
  });
  expect(grid.exportData({ format: 'csv' }).text).toBe(
    'name,notes\r\n"🌍 東京,""JP""\nJapan",',
  );
});

it('exports each scope in grid order and previews the exact row count', () => {
  const grid = createGrid({
    rows: [1, 2, 3, 4, 5].map((id) => ({ id })),
    getRowId: (row) => row.id,
    columns: [{ id: 'id', field: 'id' }],
    batching: 'sync',
  });
  grid.setSort([{ columnId: 'id', direction: 'desc' }]);
  grid.setPipeline({
    filter: ({ id }) => id % 2 === 1,
    pageSize: 1,
    pageIndex: 1,
  });
  grid.setSelection(['2', '5']);
  const expected = {
    all: [5, 4, 3, 2, 1],
    filtered: [5, 3, 1],
    visible: [3],
    selected: [5, 2],
  } as const;
  for (const scope of ['all', 'filtered', 'visible', 'selected'] as const) {
    expect(grid.getExportRowCount(scope)).toBe(expected[scope].length);
    expect(grid.exportData({ format: 'csv', scope }).text).toBe(
      ['id', ...expected[scope]].join('\r\n'),
    );
  }

  grid.setSelection([]);
  const warnings: string[] = [];
  grid.on('export:warning', ({ code }) => warnings.push(code));
  expect(grid.getExportRowCount('selected')).toBe(0);
  expect(grid.exportData({ format: 'csv', scope: 'selected' }).text).toBe('id');
  expect(warnings).toEqual(['empty-selection']);
});

it('applies regional delimiters, quotes, line endings and UTF-8 BOM', () => {
  const grid = createGrid({
    rows: [{ name: "Éva;'A'\nB", amount: 12.5, other: null }],
    columns: [
      { id: 'name', field: 'name' },
      { id: 'amount', field: 'amount' },
      { id: 'other', field: 'other' },
    ],
  });
  const exportCsv = (csv: import('./csv-export.js').CsvDialect) =>
    grid.exportData({ format: 'csv', csv, download: false }).text;
  const regional = exportCsv({
    delimiter: ';',
    quoteChar: "'",
    lineEnding: '\n',
    includeBom: true,
    decimalSeparator: ',',
  });
  expect(regional).toBe("\uFEFFname;amount;other\n'Éva;''A''\nB';12,5;\n");
  expect([...new TextEncoder().encode(regional).slice(0, 3)]).toEqual([
    239, 187, 191,
  ]);
  expect(exportCsv({ delimiter: '\t', quoteMode: 'all' })).toContain(
    '"12.5"\t""',
  );
  expect(
    exportCsv({ quoteMode: 'nonNumeric', decimalSeparator: ',' }),
  ).toContain(',"12,5",""');
  expect(() => exportCsv({ delimiter: '|', quoteChar: '|' })).toThrow(
    'must differ',
  );
});

it('exports raw and formatted values, honoring overrides and reporting failures', () => {
  const grid = createGrid({
    rows: [
      {
        amount: 1234.5,
        date: new Date('2026-01-01T00:00:00Z'),
        status: 'P',
        bad: 1,
      },
    ],
    columns: [
      {
        id: 'amount',
        field: 'amount',
        exportFormatter: (value) => `<strong>$${String(value)}</strong>`,
      },
      { id: 'date', field: 'date' },
      {
        id: 'status',
        field: 'status',
        exportValueGetter: ({ value, format }) => ({ value, format }),
      },
      {
        id: 'bad',
        field: 'bad',
        exportValueGetter: () => {
          throw new Error('bad value');
        },
      },
    ],
  });
  const failures: string[] = [];
  grid.on('exportError', ({ columnId }) => failures.push(columnId ?? ''));
  const raw = grid.exportData({ format: 'csv', valueMode: 'raw' }).text;
  expect(raw).toBe(
    'amount,date,status,bad\r\n1234.5,2026-01-01T00:00:00.000Z,"{""value"":""P"",""format"":""csv""}",',
  );
  expect(grid.exportData({ format: 'csv', valueMode: 'formatted' }).text).toBe(
    raw.replace('1234.5', '$1234.5'),
  );
  expect(failures).toEqual(['bad', 'bad']);
});

it('resolves explicit export order, hidden columns and utility exclusions', () => {
  const grid = createGrid({
    rows: [{ id: 1, name: 'Ada', city: 'Bogotá' }],
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name', exportOrder: -1 },
      { id: 'city', field: 'city', hidden: true },
      { id: 'action', utility: 'actions' },
    ],
  });
  const exportCsv = (
    options: Partial<import('./csv-export.js').GridExportOptions>,
  ) => grid.exportData({ format: 'csv', ...options }).text;
  const warnings: (readonly string[])[] = [];
  grid.on('export:duplicate-columns', ({ columnIds }) =>
    warnings.push(columnIds),
  );
  expect(exportCsv({})).toBe('name,id\r\nAda,1');
  expect(exportCsv({ includeHiddenColumns: true })).toBe(
    'name,id,city\r\nAda,1,Bogotá',
  );
  expect(exportCsv({ columns: ['city', 'city', 'id', 'action'] })).toBe(
    'city,id\r\nBogotá,1',
  );
  expect(warnings).toEqual([['city']]);
  expect(() => exportCsv({ columns: [] })).toThrow('at least one column');
  expect(() => exportCsv({ columns: ['x', 'y'] })).toThrow('x, y');
});
