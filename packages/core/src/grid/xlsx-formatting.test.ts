// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { unpackXlsx } from './xlsx-test-helpers.js';
import {
  computeColumnWidth,
  createStyleRegistry,
  isValidNumberFormat,
  toArgb,
} from './xlsx-styles.js';

interface Sale {
  readonly name: string;
  readonly amount: number;
  readonly margin: number;
}
const rows: Sale[] = [
  { name: 'Alpha', amount: 1234.5, margin: -0.1 },
  { name: 'Beta line one\nsecond longer line here', amount: 20, margin: 0.2 },
];

function sheetOf(
  columns: Parameters<typeof createGrid<Sale>>[0]['columns'],
  options: Parameters<ReturnType<typeof createGrid<Sale>>['exportData']>[0],
) {
  const grid = createGrid<Sale>({ rows, columns });
  const warnings: string[] = [];
  grid.on('export:xlsx-warning', ({ code }) => warnings.push(code));
  const file = grid.exportData({ ...options, download: false } as never) as unknown as {
    bytes: Uint8Array;
  };
  return { files: unpackXlsx(file.bytes), warnings };
}

it('writes exportNumberFormat as a custom number format', () => {
  const { files } = sheetOf(
    [
      { id: 'name', field: 'name' },
      { id: 'amount', field: 'amount', exportNumberFormat: '$#,##0.00' },
    ],
    { format: 'xlsx' },
  );
  expect(files['xl/styles.xml']).toContain('formatCode="$#,##0.00"');
  expect(files['xl/worksheets/sheet1.xml']).toMatch(/<c r="B2" s="2"><v>1234.5/u);
});

it('falls back to General with a warning for invalid number formats', () => {
  const { files, warnings } = sheetOf(
    [{ id: 'amount', field: 'amount', exportNumberFormat: 'abc"def' }],
    { format: 'xlsx' },
  );
  expect(warnings).toContain('invalid-number-format');
  expect(files['xl/worksheets/sheet1.xml']).toContain('<c r="A2"><v>1234.5');
  expect(isValidNumberFormat('0.00;[Red]-0.00')).toBe(true);
  expect(isValidNumberFormat('yyyy-mm-dd')).toBe(true);
  expect(isValidNumberFormat('')).toBe(false);
});

it('computes auto width from the longest line, capped at the maximum', () => {
  expect(computeColumnWidth(['a', 'abcd\nabcdefghij'])).toBe(12);
  expect(computeColumnWidth(['x'.repeat(100)], { max: 40 })).toBe(40);
  const { files } = sheetOf(
    [
      { id: 'name', field: 'name' },
      { id: 'amount', field: 'amount', exportWidth: 25 },
    ],
    { format: 'xlsx', xlsx: { autoWidth: { max: 20 } } },
  );
  const sheet = files['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain(
    '<col min="1" max="1" width="20" customWidth="1"/>',
  );
  expect(sheet).toContain('<col min="2" max="2" width="25" customWidth="1"/>');
});

it('creates a pane split below the last header row', () => {
  const { files } = sheetOf([{ id: 'name', field: 'name' }], {
    format: 'xlsx',
    xlsx: { freezeHeader: true },
  });
  expect(files['xl/worksheets/sheet1.xml']).toContain(
    '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>',
  );
  const none = sheetOf([{ id: 'name', field: 'name' }], {
    format: 'xlsx',
    includeHeader: false,
    xlsx: { freezeHeader: true },
  });
  expect(none.files['xl/worksheets/sheet1.xml']).not.toContain('<pane');
});

it('applies font, fill, border and alignment from exportCellStyle and de-duplicates', () => {
  const { files } = sheetOf(
    [{ id: 'margin', field: 'margin' }],
    {
      format: 'xlsx',
      xlsx: { headerStyle: 'accent', wrapText: true },
      exportCellStyle: ({ value }) =>
        typeof value === 'number' && value < 0
          ? {
              font: { color: '#C00000', bold: true },
              fill: { color: 'FFC7CE' },
              border: { bottom: { style: 'thin', color: '#000000' } },
              alignment: { horizontal: 'right' },
            }
          : undefined,
    },
  );
  const styles = files['xl/styles.xml']!;
  expect(styles).toContain('<color rgb="FFC00000"/>');
  expect(styles).toContain('<fgColor rgb="FFFFC7CE"/>');
  expect(styles).toContain('<bottom style="thin">');
  expect(styles).toContain('horizontal="right"');
  expect(styles).toContain('wrapText="1"');
  expect(styles).toContain('<fgColor rgb="FF1F4E79"/>');
});

it('de-duplicates identical styles in the style table', () => {
  const registry = createStyleRegistry();
  const red = { font: { color: '#FF0000' } };
  const first = registry.resolve(red);
  const size = registry.size;
  expect(registry.resolve({ font: { color: 'ff0000' } })).toBe(first);
  expect(registry.resolve(red)).toBe(first);
  expect(registry.size).toBe(size);
  expect(registry.resolve({ font: { color: '#00FF00' } })).not.toBe(first);
  expect(registry.resolve(undefined)).toBe(0);
});

it('rejects named colours with a warning and accepts hex only', () => {
  expect(toArgb('red')).toBeUndefined();
  expect(toArgb('#abc')).toBeUndefined();
  expect(toArgb('#0a0B0c')).toBe('FF0A0B0C');
  const { warnings } = sheetOf([{ id: 'margin', field: 'margin' }], {
    format: 'xlsx',
    exportCellStyle: () => ({ font: { color: 'red' } }),
  });
  expect(warnings).toContain('invalid-color');
});
