import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  item: string;
  qty: number;
  price: number;
  total: string;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Budget';
  grid.gridOptions = { getRowId: (row) => row.id };
  // B1 is "qty" of the first row, C1 its "price".
  grid.columns = [
    { id: 'item', field: 'item', header: 'Item', width: 180 },
    { id: 'qty', field: 'qty', header: 'Qty', editable: true },
    { id: 'price', field: 'price', header: 'Price', editable: true },
    { id: 'total', field: 'total', header: 'Total', editable: true },
  ];
  grid.rowData = [
    { id: 1, item: 'Paper', qty: 2, price: 10, total: '=B1*C1' },
    { id: 2, item: 'Pens', qty: 3, price: 5, total: '=B2*C2' },
    { id: 3, item: 'Ink', qty: 4, price: 7, total: '=B3*C3' },
    { id: 4, item: 'All', qty: 0, price: 0, total: '=SUM(D1:D3)' },
  ];
  grid.height = 220;
  grid.formulas = { columns: ['total'] };

  const toggle = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = true;
  box.addEventListener('change', () => {
    grid.formulas = box.checked ? { columns: ['total'] } : false;
  });
  toggle.append(box, ' Calculate formulas');
  target.append(toggle, grid);
}
