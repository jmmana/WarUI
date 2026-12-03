// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';

function unpack(bytes: Uint8Array): Record<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const files: Record<string, string> = {};
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const size = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength;
    files[decoder.decode(bytes.subarray(nameStart, dataStart))] =
      decoder.decode(bytes.subarray(dataStart, dataStart + size));
    offset = dataStart + size;
  }
  expect(view.getUint32(offset, true)).toBe(0x02014b50);
  return files;
}

it('packages typed spreadsheet cells, protects strings, and reports warnings', () => {
  const grid = createGrid({
    rows: [
      {
        weight: 12.5,
        arrived: true,
        when: new Date('1900-03-01T12:00Z'),
        note: '=1+1',
      },
      {
        weight: -5,
        arrived: false,
        when: new Date('1890-01-01T00:00Z'),
        note: 'x'.repeat(32768),
      },
    ],
    columns: [
      { id: 'weight', field: 'weight' },
      { id: 'arrived', field: 'arrived' },
      { id: 'when', field: 'when' },
      { id: 'note', field: 'note' },
    ],
  });
  const warnings: string[] = [];
  grid.on('export:xlsx-warning', ({ code }) => warnings.push(code));
  const file = grid.exportData({
    format: 'xlsx',
    xlsx: { sheetName: 'Shipments/West' },
  });
  expect(file.fileName).toBe('export.xlsx');
  const archive = unpack(file.bytes);
  expect(archive['[Content_Types].xml']).toContain(
    'spreadsheetml.sheet.main+xml',
  );
  expect(archive['xl/workbook.xml']).toContain('name="Shipments_West"');
  const sheet = archive['xl/worksheets/sheet1.xml'];
  expect(sheet).toContain('<c r="A2"><v>12.5</v></c>');
  expect(sheet).toContain('<c r="B2" t="b"><v>1</v></c>');
  expect(sheet).toContain('<c r="C2" s="1"><v>61.5</v></c>');
  expect(sheet).toContain('t="inlineStr"><is><t xml:space="preserve">=1+1');
  expect(sheet).toContain('1890-01-01T00:00:00.000Z');
  expect(warnings).toEqual(['sheet-name', 'early-date', 'truncated-string']);
});
