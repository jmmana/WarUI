// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { buildHeaderMatrix, type ExportHeaderGroup } from './export-headers.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

const groups: ExportHeaderGroup[] = [
  {
    label: 'Q1',
    children: [
      { label: 'Early', children: ['jan', 'feb'] },
      'mar',
    ],
  },
  { label: 'Q2', children: ['apr', 'may'] },
];
const columns = ['name', 'jan', 'feb', 'mar', 'apr', 'may'].map((id) => ({
  id,
  label: id.toUpperCase(),
}));

it('writes one header row per level and merges exactly the exported children', () => {
  const matrix = buildHeaderMatrix(columns, { headerGroups: groups }, true);
  expect(matrix.rows).toHaveLength(3);
  expect(matrix.rows[0]).toEqual(['NAME', 'Q1', '', '', 'Q2', '']);
  expect(matrix.rows[1]).toEqual(['', 'Early', '', 'MAR', 'APR', 'MAY']);
  expect(matrix.rows[2]).toEqual(['', 'JAN', 'FEB', '', '', '']);
  // Ungrouped column spans all rows; groups span only their columns.
  expect(matrix.merges).toContainEqual({ firstRow: 0, lastRow: 2, firstColumn: 0, lastColumn: 0 });
  expect(matrix.merges).toContainEqual({ firstRow: 0, lastRow: 0, firstColumn: 1, lastColumn: 3 });
  expect(matrix.merges).toContainEqual({ firstRow: 1, lastRow: 1, firstColumn: 1, lastColumn: 2 });
});

it('repeat labels every child column and flatten joins with the separator', () => {
  const repeat = buildHeaderMatrix(columns, { headerGroups: groups, headerGroupMode: 'repeat' }, true);
  expect(repeat.rows[0]).toEqual(['', 'Q1', 'Q1', 'Q1', 'Q2', 'Q2']);
  expect(repeat.rows.at(-1)).toEqual(columns.map((c) => c.label));
  expect(repeat.merges).toEqual([]);
  const flat = buildHeaderMatrix(columns, { headerGroups: groups, headerGroupMode: 'flatten', flattenSeparator: ' | ' }, true);
  expect(flat.rows).toEqual([['NAME', 'Q1 | Early | JAN', 'Q1 | Early | FEB', 'Q1 | MAR', 'Q2 | APR', 'Q2 | MAY']]);
  expect(buildHeaderMatrix(columns, { headerGroups: groups, headerGroupMode: 'omit' }, true).rows).toHaveLength(1);
  expect(
    buildHeaderMatrix(columns, { headerGroups: groups }, false).mode,
  ).toBe('repeat');
});

it('omits groups with no exported children and spans only included children', () => {
  const partial = columns.filter((c) => !['apr', 'may', 'feb'].includes(c.id));
  const matrix = buildHeaderMatrix(partial, { headerGroups: groups }, true);
  expect(matrix.rows.flat()).not.toContain('Q2');
  expect(matrix.merges).toContainEqual({ firstRow: 0, lastRow: 0, firstColumn: 1, lastColumn: 3 - 1 });
  expect(matrix.merges.some((m) => m.firstRow === 1 && m.lastRow === 1)).toBe(false);
});

interface Row { name: string; jan: number; feb: number; mar: number }

it('exports merge ranges in XLSX and flattened or repeated headers in CSV', () => {
  const grid = createGrid<Row>({
    rows: [{ name: 'a', jan: 1, feb: 2, mar: 3 }],
    columns: ['name', 'jan', 'feb', 'mar'].map((id) => ({ id, field: id as keyof Row, header: id })),
  });
  const headerGroups = [{ label: 'Q1', children: ['jan', 'feb', 'mar'] }];
  const xlsx = grid.exportData({ format: 'xlsx', download: false, headerGroups });
  const sheet = unpackXlsx(xlsx.bytes)['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain('<mergeCells count="2">');
  expect(sheet).toContain('<mergeCell ref="A1:A2"/>');
  expect(sheet).toContain('<mergeCell ref="B1:D1"/>');
  expect(sheet).toContain('<row r="3">');
  const flat = grid.exportData({ format: 'csv', download: false, headerGroups, headerGroupMode: 'flatten', flattenSeparator: ' / ' });
  expect(flat.text.split('\r\n')[0]).toBe('name,Q1 / jan,Q1 / feb,Q1 / mar');
  const merged = grid.exportData({ format: 'csv', download: false, headerGroups });
  expect(merged.text.split('\r\n').slice(0, 2)).toEqual([',Q1,Q1,Q1', 'name,jan,feb,mar']);
});
