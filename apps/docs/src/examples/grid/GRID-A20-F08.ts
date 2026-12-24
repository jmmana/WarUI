import { createGrid, type XlsxCellType } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `grid.exportData({ format: 'xlsx', xlsx: { sheetName: 'Shipments' } });`;
const CITIES = ['Medellín', 'Bogotá', 'Cali', 'Cartagena'];
const START = Date.UTC(2026, 10, 1, 8);
/** 10,000 rows: only the visible ones are drawn, the file holds them all. */
const shipments = Array.from({ length: 10_000 }, (_, index) => ({
  id: index + 1,
  name: CITIES[index % CITIES.length]!,
  kg: ((index % 400) + 1) / 4,
  arrived: index % 3 !== 0,
  date: new Date(START + index * 3_600_000),
}));
export default {
  featureId: 'GRID-A20-F08',
  title: 'Export a typed Excel workbook',
  description:
    'Download 10,000 shipments as CSV, or as a workbook with typed cells.',
  expectedBehavior:
    'Both files hold all 10,000 rows; the workbook has the sheet name and typed cells.',
  controls: [],
  api: [
    { kind: 'Property', name: 'xlsx.sheetName', type: 'string' },
    { kind: 'Property', name: 'column.exportType', type: 'XlsxCellType' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let sheet = 'Shipments';
    let weight: XlsxCellType = 'number';
    const build = () =>
      createGrid({
        rows: shipments,
        batching: 'sync',
        defaultColDef: { sortable: true },
        getRowId: ({ id }) => String(id),
        columns: [
          { id: 'name', field: 'name', header: 'Destination' },
          { id: 'kg', field: 'kg', header: 'Weight (kg)', exportType: weight },
          { id: 'arrived', field: 'arrived', header: 'Arrived' },
          {
            id: 'date',
            field: 'date',
            header: 'Date',
            // A spreadsheet reads this text in the CSV file as a date (UTC).
            valueFormatter: (value) =>
              (value as Date).toISOString().slice(0, 19).replace('T', ' '),
          },
        ],
      });
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Shipment preview',
      editable: [],
      selection: 'single',
      height: 180,
    });
    demo.input('Sheet name', {}, (value) => {
      sheet = value;
    }).value = sheet;
    demo.select(
      'Weight cell type',
      [
        ['number', 'Number'],
        ['string', 'String'],
      ],
      (value) => {
        weight = value as XlsxCellType;
        demo.setGrid(build());
      },
      'number',
    );
    const state = demo.output('Export status', '', 'Export');
    demo.button(
      'Export XLSX',
      () => {
        state.value = 'Preparing workbook…';
        setTimeout(() => {
          if (!state.isConnected) return;
          const file = demo.grid.exportData({
            format: 'xlsx',
            fileName: 'shipments',
            xlsx: { sheetName: sheet },
          });
          state.value = `Downloaded ${file.fileName}`;
        }, 0);
      },
      { primary: true },
    );
    demo.button('Export CSV', () => {
      const file = demo.grid.exportData({
        format: 'csv',
        fileName: 'shipments',
        // Dates as the column shows them, so spreadsheets read them.
        valueMode: 'formatted',
      });
      state.value = `Downloaded ${file.fileName}`;
    });
  },
} satisfies Example;
