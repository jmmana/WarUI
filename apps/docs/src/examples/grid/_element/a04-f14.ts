import {
  defineWarGrid,
  type WarGridElement,
  type WarGridServerRequest,
  type WarGridServerChange,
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

// Stands for your endpoint: it returns one block and the total.
async function loadOrders({ pageIndex, pageSize }: WarGridServerRequest) {
  await new Promise((done) => setTimeout(done, 250));
  const start = pageIndex * pageSize;
  const count = Math.max(0, Math.min(pageSize, 500 - start));
  return {
    rows: Array.from({ length: count }, (_, i) => order(start + i)),
    totalCount: 500,
  };
}

// Stands for a WebSocket or EventSource. It returns its own cleanup.
function listen(push: (change: WarGridServerChange<Order>) => void) {
  let tick = 0;
  const timer = setInterval(() => {
    tick++;
    push({ update: [{ ...order(tick % 5), total: 20 + tick * 7 }] });
    if (tick % 4 === 0) push({ add: [order(1000 + tick)] });
  }, 1000);
  return () => clearInterval(timer);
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
  grid.serverData = {
    load: loadOrders,
    mode: 'infinite',
    blockSize: 50,
    subscribe: listen,
  };
  target.append(grid);
}
