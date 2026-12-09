import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Order {
  id: number;
  customer: string;
  total: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const orders: Order[] = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    customer: ['Acme', 'Brightwave', 'Cobalt', 'Dunmore'][i % 4]!,
    total: 100 + ((i * 37) % 500),
  }));
  for (const label of ['This year', 'Last year']) {
    const grid = document.createElement('war-grid') as WarGridElement<Order>;
    grid.label = label;
    grid.gridOptions = { getRowId: (row) => row.id };
    grid.columns = [
      { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
      { id: 'total', field: 'total', header: 'Total', width: 140 },
    ];
    grid.rowData = orders;
    grid.height = 220;
    grid.selectionMode = 'multiple';
    grid.filterable = true;
    grid.syncGroup = 'orders';
    grid.syncOptions = { selection: false, sort: false, filter: false };
    target.append(grid);
  }
}
