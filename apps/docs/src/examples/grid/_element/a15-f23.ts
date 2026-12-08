import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Row {
  id: number;
  sku: string;
  name: string;
  qty: number;
  price: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'sku', field: 'sku', header: 'SKU', width: 150 },
    { id: 'name', field: 'name', header: 'Name', width: 150, editable: true },
    { id: 'qty', field: 'qty', header: 'Quantity', width: 150, editable: true },
    {
      id: 'price',
      field: 'price',
      header: 'Price',
      width: 150,
      editable: true,
    },
  ];
  grid.rowData = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    sku: `SKU-${100 + i}`,
    name: ['Bolt', 'Washer', 'Hinge', 'Bracket'][i % 4]!,
    qty: 1 + ((i * 7) % 12),
    price: 10 + ((i * 13) % 90),
  }));
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  let calls = 0;
  grid.changes = {
    controls: true,
    logPanel: true,
    sync: {
      mode: 'auto',
      retry: { backoff: () => 400 },
      log: { maxEntries: 100, redact: ['price'] },
      send: async () => {
        if (++calls % 3 === 0) throw { status: 503, message: 'Busy' };
      },
    },
  };
  button('Show log as JSON', () => {
    output.textContent = grid.changesApi!.exportTransactionLog();
  });
  const output = document.createElement('pre');
  target.append(grid, output);
}
