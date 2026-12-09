import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  product: string;
  qty: number;
  price: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Order lines';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'product', field: 'product', header: 'Product', width: 180 },
    { id: 'qty', field: 'qty', header: 'Qty', width: 110, editable: true },
    {
      id: 'price',
      field: 'price',
      header: 'Price',
      width: 120,
      editable: true,
    },
  ];
  grid.rowData = ['Paper', 'Ink', 'Stapler', 'Folder', 'Marker', 'Clip'].map(
    (product, i) => ({
      id: i + 1,
      product,
      qty: i + 1,
      price: 5 + ((i * 7) % 20),
    }),
  );
  grid.spreadsheet = true;
  target.append(grid);
}
