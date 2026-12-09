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
  const fail = document.createElement('input');
  fail.type = 'checkbox';
  const label = document.createElement('label');
  label.append(fail, ' The server rejects changes');
  const wait = (ms: number, signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      setTimeout(resolve, ms);
      signal?.addEventListener('abort', () => reject(new Error('Cancelled')));
    });
  grid.changes = {
    controls: true,
    sync: { send: (_change, { signal }) => wait(1200, signal) },
  };
  const result = document.createElement('output');
  button('Change 10 rows', () => {
    for (let id = 1; id <= 10; id++)
      grid.changesApi!.setValues(String(id), { qty: 99 });
  });
  button('Save', async () => {
    const { saved, cancelled } = await grid.changesApi!.save();
    result.value = `Saved ${saved.length}, still pending ${cancelled.length}`;
  });
  target.append(result, grid);
}
