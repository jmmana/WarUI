import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Order {
  id: number;
  customer: string;
  total: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Order>;
  const message = document.createElement('p');
  message.setAttribute('role', 'status');
  grid.label = 'Orders';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
    {
      id: 'total',
      field: 'total',
      header: 'Total',
      width: 140,
      editable: true,
      editor: 'number',
    },
  ];
  grid.rowData = [
    { id: 1, customer: 'Acme', total: 120 },
    { id: 2, customer: 'Cobalt', total: 340 },
  ];
  grid.addEventListener('war-before-cell-edit', (event) => {
    const { newValue } = (event as CustomEvent<{ newValue: unknown }>).detail;
    if (Number(newValue) >= 0) {
      message.textContent = '';
      return;
    }
    event.preventDefault();
    message.textContent = 'A total cannot be negative.';
  });
  target.append(grid, message);
}
