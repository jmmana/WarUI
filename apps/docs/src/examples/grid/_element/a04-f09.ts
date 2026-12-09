import {
  defineWarGrid,
  type WarGridElement,
  type WarGridServerRequest,
} from '@warlockcode/warui-core';

interface Order {
  id: number;
  customer: string;
  total: number;
}

const names = ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli', 'Fay'];
const orders: Order[] = Array.from({ length: 480 }, (_, i) => ({
  id: i + 1,
  customer: names[i % names.length]!,
  total: 20 + ((i * 137) % 900),
}));

// Stands for your endpoint: it sorts and pages on the server.
async function loadOrders({ sort, pageIndex, pageSize }: WarGridServerRequest) {
  await new Promise((done) => setTimeout(done, 350));
  const [by] = sort;
  const sorted = by
    ? [...orders].sort((a, b) => {
        const key = by.columnId as keyof Order;
        const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
        return by.direction === 'desc' ? -order : order;
      })
    : orders;
  const start = pageIndex * pageSize;
  return {
    rows: sorted.slice(start, start + pageSize),
    totalCount: orders.length,
  };
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Order>;
  grid.label = 'Orders';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'id', field: 'id', header: 'Order', width: 110 },
    { id: 'customer', field: 'customer', header: 'Customer', width: 180 },
    { id: 'total', field: 'total', header: 'Total', width: 140 },
  ];
  grid.serverData = { load: loadOrders, pageSize: 10 };
  target.append(grid);
}
