import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Row {
  id: number;
  sku: string;
  name: string;
  qty: number;
  price: number;
  version: number;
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
  grid.rowData = [
    { id: 1, sku: 'T-1', name: 'Printer', qty: 2, price: 120, version: 1 },
    { id: 2, sku: 'T-2', name: 'Router', qty: 5, price: 60, version: 1 },
  ];
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  // One mock server shared by every client.
  const server = new Map(
    grid.rowData!.map((row) => [String(row.id), { ...row }]),
  );
  const store = (rowId: string, row: Row, version: unknown) => {
    const current = server.get(rowId)!;
    if (version !== current.version)
      return Promise.reject({
        status: 409,
        message: 'Someone else saved first',
        server: { ...current },
      });
    const next = { ...row, version: current.version + 1 };
    server.set(rowId, next);
    return Promise.resolve(next);
  };
  grid.changes = {
    controls: true,
    sync: {
      versionField: 'version',
      send: (change, { version }) =>
        store(change.rowId, change.row as Row, version),
    },
  };
  target.append(grid);
  // A colleague saved both rows while this page was open.
  for (const [id, row] of server)
    server.set(id, { ...row, price: row.price + 15, version: 2 });
  button('Edit both rows and save', () => {
    grid.changesApi!.setValues('1', { price: 99, name: 'Laser printer' });
    grid.changesApi!.setValues('2', { qty: 8 });
    void grid.changesApi!.save();
  });
}
