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
  const status = document.createElement('select');
  status.setAttribute('aria-label', 'Server response');
  for (const code of ['200', '503', '422']) status.add(new Option(code, code));
  status.value = '503';
  const log = document.createElement('output');
  grid.validation = { summary: true };
  grid.changes = {
    controls: true,
    sync: {
      mode: 'auto',
      retry: { maxAttempts: 3, backoff: (attempt) => 300 * 2 ** attempt },
      send: async (change, { attempt }) => {
        log.value = `${new Date().toLocaleTimeString()} row ${change.rowId}, attempt ${attempt}`;
        const code = Number(status.value);
        if (code === 503) throw { status: 503, message: 'Server unavailable' };
        if (code === 422)
          throw {
            status: 422,
            message: 'Rejected',
            errors: [
              { rowId: change.rowId, columnId: 'qty', message: 'No stock' },
            ],
          };
      },
    },
  };
  target.append(status, log, grid);
}
