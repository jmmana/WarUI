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
  let seq = 0;
  let send: ((change: WarGridServerChange<Order>) => void) | undefined;
  grid.serverData = {
    load: loadOrders,
    mode: 'infinite',
    blockSize: 25,
    flushMs: 100,
    subscribe(push, resume) {
      send = push;
      // After a reconnect, ask your server for the pushes after resume.lastSeq().
      seq = resume.lastSeq() ?? 0;
    },
  };
  const next = (jump: number) => {
    seq += jump;
    send?.({ seq, update: [{ ...order(0), total: seq }] });
  };
  const button = (label: string, run: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', run);
    return b;
  };
  target.append(
    button('Push', () => next(1)),
    button('Drop 3 pushes', () => next(4)),
    button('Repeat', () => {
      seq--;
      next(0);
    }),
    grid,
  );
}
