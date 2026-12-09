import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  product: string;
  week: number | null;
  price: number | null;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Order lines';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'product', field: 'product', header: 'Product', width: 180 },
    { id: 'week', field: 'week', header: 'Week', width: 110, editable: true },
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
      week: i < 2 ? i + 1 : null,
      price: 5 + ((i * 7) % 20),
    }),
  );
  grid.spreadsheet = {
    aggregates: ['count', 'sum', 'average', 'min', 'max'],
  };
  target.append(grid);
}
