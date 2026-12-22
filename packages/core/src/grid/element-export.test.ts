import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defineWarGrid, type WarGridElement } from './element.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

type Row = Record<string, unknown>;

const blobs: Blob[] = [];
let create: typeof URL.createObjectURL;

beforeEach(() => {
  create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => (blobs.push(blob as Blob), 'blob:x');
});

afterEach(() => {
  URL.createObjectURL = create;
  blobs.length = 0;
  document.body.replaceChildren();
});

function mount(rowData: Row[]): WarGridElement<Row> {
  defineWarGrid();
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [
    { id: 'name', field: 'name', header: '=Name' },
    {
      id: 'price',
      field: 'price',
      format: { type: 'currency', currency: 'USD' },
    },
    { id: 'when', field: 'when', format: { type: 'date' } },
    { id: 'secret', field: 'secret', hidden: true },
  ];
  element.rowData = rowData;
  document.body.append(element);
  return element;
}

const rows = [
  { id: 1, name: '=1+1', price: -5, when: '2024-03-01', secret: 'x' },
  { id: 2, name: 'Ana', price: 1234.5, when: '2024-04-02', secret: 'y' },
];

describe('exportCsv and exportXlsx (#3795)', () => {
  it('writes sorted, visible, formatted and guarded CSV with a BOM', async () => {
    const element = mount(rows);
    element.api!.setSort([{ columnId: 'price', direction: 'desc' }]);
    const onBeforeExport = vi.fn();
    expect(await element.exportCsv({ bom: true, onBeforeExport })).toBe(true);
    const bytes = new Uint8Array(await blobs[0]!.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const lines = (await blobs[0]!.text()).replace('\uFEFF', '').split('\r\n');
    expect(lines).toEqual([
      "'=Name,price,when",
      'Ana,"$1,234.50",4/2/2024',
      "'=1+1,-$5.00,3/1/2024",
    ]);
  });

  it('writes typed numbers and dates with number formats to XLSX', async () => {
    const element = mount(rows);
    expect(await element.exportXlsx()).toBe(true);
    const bytes = new Uint8Array(await blobs[0]!.arrayBuffer());
    const files = unpackXlsx(bytes);
    const sheet = files['xl/worksheets/sheet1.xml']!;
    expect(sheet).not.toContain('secret');
    expect(sheet).toContain('<v>-5</v>');
    // 2024-03-01 as an Excel serial date.
    expect(sheet).toContain('<v>45352</v>');
    expect(files['xl/styles.xml']).toContain('&quot;$&quot;#,##0.00');
  });

  it('writes a Date value as ISO text, without JSON quotes', async () => {
    const element = mount([{ id: 1, when: new Date(Date.UTC(2024, 0, 2)) }]);
    element.columns = [{ id: 'when', field: 'when' }];
    await element.exportCsv({ includeHeaders: false });
    expect(await blobs[0]!.text()).toBe('2024-01-02T00:00:00.000Z');
  });

  it('preloads for the clipboard without writing', async () => {
    const element = mount(rows);
    expect(
      await element.exportData('clipboard', {
        loadRows: () => Promise.resolve([]),
        onBeforeExport: () => false,
      }),
    ).toBe(false);
  });

  it('exports 10,000 rows', async () => {
    const many = Array.from({ length: 10_000 }, (_, id) => ({
      id,
      name: `row ${id}`,
      price: id,
      when: '2024-01-01',
    }));
    const element = mount(many);
    await element.exportCsv();
    await element.exportXlsx();
    expect((await blobs[0]!.text()).split('\r\n')).toHaveLength(10_001);
    expect(blobs[1]!.size).toBeGreaterThan(100_000);
  });
});
