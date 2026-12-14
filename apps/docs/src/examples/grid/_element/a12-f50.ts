import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  item: string;
  qty: number;
  price: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Order lines';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'item', field: 'item', header: 'Item', width: 140 },
    { id: 'qty', field: 'qty', header: 'Qty', width: 100, editable: true },
    {
      id: 'price',
      field: 'price',
      header: 'Price',
      width: 100,
      editable: true,
    },
  ];
  grid.rowData = ['Paper', 'Ink', 'Stapler', 'Folder', 'Marker', 'Clip'].map(
    (item, i) => ({ id: i + 1, item, qty: i + 1, price: 5 + ((i * 7) % 20) }),
  );
  grid.spreadsheet = { highlightHeaders: true };
  target.append(grid);
}
