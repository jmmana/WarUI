import {
  defineWarGrid,
  type WarGridElement,
  type WarGridServerChange,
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

// Stands for your endpoint: it returns one page and the total.
async function loadOrders({
  pageIndex,
  pageSize,
  signal,
}: WarGridServerRequest) {
  await new Promise((done) => setTimeout(done, 400));
  signal.throwIfAborted();
  const start = pageIndex * pageSize;
  const count = Math.max(0, Math.min(pageSize, 500 - start));
  return {
    rows: Array.from({ length: count }, (_, i) => order(start + i)),
    totalCount: 500,
  };
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Order>;
  grid.label = 'Orders';
  grid.height = 300;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'id', field: 'id', header: 'Order', width: 110 },
    { id: 'customer', field: 'customer', header: 'Customer', width: 180 },
    { id: 'total', field: 'total', header: 'Total', width: 140 },
  ];
  grid.rowData = [];
  let tick = 0;
  grid.serverData = {
    load: loadOrders,
    mode: 'infinite',
    blockSize: 25,
    flushMs: 200,
    subscribe(push) {
      const timer = setInterval(() => {
        tick++;
        const change: WarGridServerChange<Order> = {
          update: [{ ...order(tick % 20), total: 1000 + tick }],
          ...(tick % 3 === 0 && { add: [order(1000 + tick)] }),
          ...(tick % 5 === 0 && { remove: [(tick % 20) + 2] }),
        };
        push(change);
      }, 1000);
      return () => clearInterval(timer);
    },
  };
  target.append(grid);
}
