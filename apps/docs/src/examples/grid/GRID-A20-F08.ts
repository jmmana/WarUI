import { createGrid, type XlsxCellType } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `grid.exportData({ format: 'xlsx', xlsx: { sheetName: 'Shipments' } });`;
const shipments = [
  {
    name: 'Medellín',
    kg: 12.5,
    arrived: true,
    date: new Date('2026-11-26T11:30:00Z'),
  },
  {
    name: 'Bogotá',
    kg: 9.75,
    arrived: false,
    date: new Date('2026-11-27T13:00:00Z'),
  },
];
export default {
  featureId: 'GRID-A20-F08',
  title: 'Export a typed Excel workbook',
  description:
    'Download shipments with real numeric, date, boolean and string cells.',
  expectedBehavior:
    'The workbook contains the selected sheet name and typed cells.',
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
        getRowId: ({ name }) => name,
        columns: [
          { id: 'name', field: 'name', header: 'Destination' },
          { id: 'kg', field: 'kg', header: 'Weight (kg)', exportType: weight },
          { id: 'arrived', field: 'arrived', header: 'Arrived' },
          {
            id: 'date',
            field: 'date',
            header: 'Date',
            valueFormatter: (value) => (value as Date).toISOString(),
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
  },
} satisfies Example;
