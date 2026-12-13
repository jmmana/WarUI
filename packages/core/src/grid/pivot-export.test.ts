import { describe, expect, it } from 'vitest';
import { gridCsvField, gridExportPivotCsv } from './pivot-export.js';

const headers = [
  ['2024', 'Q1'],
  ['2024', 'Q2'],
];
const rows = [
  { label: 'North, Peru', cells: [1.5, 2] },
  { label: 'Total', total: true, cells: [1.5, 2] },
];
describe('pivot export', () => {
  it('RFC 4180 quoting', () => {
    expect(gridCsvField('a"b')).toBe('"a""b"');
    expect(gridCsvField('a,b')).toBe('"a,b"');
    expect(gridCsvField('plain')).toBe('plain');
  });
  it('raw vs formatted and totals', () => {
    const raw = gridExportPivotCsv(headers, rows, {
      format: 'csv',
      valueMode: 'raw',
      headerFlattenSeparator: '-',
    });
    expect(raw.split('\r\n')[0]).toBe(',2024-Q1,2024-Q2');
    expect(raw).toContain('"North, Peru",1.5,2');
    expect(raw).toContain('Total,1.5,2');
    expect(gridExportPivotCsv(headers, rows, { format: 'csv' })).toContain(
      '1.50',
    );
    expect(
      gridExportPivotCsv(headers, rows, {
        format: 'csv',
        includeTotals: false,
      }),
    ).not.toContain('Total,');
  });
});
