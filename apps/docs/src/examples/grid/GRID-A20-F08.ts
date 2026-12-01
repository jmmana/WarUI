import { createGrid, type XlsxCellType } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    { name: 'sheet', label: 'Sheet name', type: 'text', default: 'Shipments' },
    {
      name: 'weight',
      label: 'Weight cell type',
      type: 'select',
      default: 'number',
      options: [
        { label: 'Number', value: 'number' },
        { label: 'String', value: 'string' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const state = doc.createElement('p');
    state.setAttribute('role', 'status');
    const grid = createGrid({
      rows: shipments,
      getRowId: ({ name }) => name,
      columns: [
        { id: 'name', field: 'name' },
        { id: 'kg', field: 'kg', exportType: values.weight as XlsxCellType },
        { id: 'arrived', field: 'arrived' },
        { id: 'date', field: 'date' },
      ],
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Shipment preview';
    const title = table.createTHead().insertRow();
    for (const label of ['Destination', 'Weight (kg)', 'Arrived', 'Date']) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = label;
      title.append(header);
    }
    const body = table.createTBody();
    for (const shipment of shipments) {
      const row = body.insertRow();
      for (const value of [
        shipment.name,
        shipment.kg,
        shipment.arrived,
        shipment.date.toISOString(),
      ]) {
        row.insertCell().textContent = String(value);
      }
    }
    target.append(
      table,
      state,
      action(doc, 'Export XLSX', () => {
        state.textContent = 'Preparing workbook…';
        setTimeout(() => {
          if (!state.isConnected) return;
          const file = grid.exportData({
            format: 'xlsx',
            fileName: 'shipments',
            xlsx: { sheetName: String(values.sheet) },
          });
          state.textContent = `Downloaded ${file.fileName}`;
        }, 0);
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
