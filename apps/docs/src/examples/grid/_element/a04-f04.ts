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
const order = (i: number): Order => ({
  id: i + 1,
  customer: names[i % names.length]!,
  total: 20 + ((i * 137) % 900),
});

// Stands for your endpoint: the total is not known in advance.
async function loadOrders({ pageIndex, pageSize }: WarGridServerRequest) {
  await new Promise((done) => setTimeout(done, 350));
  const start = pageIndex * pageSize;
  const count = Math.max(0, Math.min(pageSize, 230 - start));
  return {
    rows: Array.from({ length: count }, (_, i) => order(start + i)),
    totalCount: Number.NaN,
  };
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Order>;
  grid.label = 'Orders';
  grid.height = 320;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'id', field: 'id', header: 'Order', width: 110 },
    { id: 'customer', field: 'customer', header: 'Customer', width: 180 },
    { id: 'total', field: 'total', header: 'Total', width: 140 },
  ];
  grid.serverData = { load: loadOrders, mode: 'infinite', blockSize: 40 };
  target.append(grid);
}
