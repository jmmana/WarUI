import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Invoice {
  id: number;
  customer: string;
  total: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Invoice>;
  // The caption is the visible title and the accessible name.
  grid.caption = 'Open invoices';
  grid.description = 'Invoices waiting for payment, newest first.';
  grid.height = 260;
  grid.columns = [
    { id: 'id', field: 'id', header: 'Invoice', width: 120 },
    { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
    { id: 'total', field: 'total', header: 'Total', width: 140 },
  ];
  grid.rowData = ['Acme', 'Globex', 'Initech', 'Umbrella'].map(
    (customer, i) => ({ id: 1040 - i, customer, total: 120 + i * 85 }),
  );
  target.append(grid);
}
