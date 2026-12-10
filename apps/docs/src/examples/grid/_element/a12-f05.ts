import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  item: string;
  qty: number;
  price: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Order lines';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'item', field: 'item', header: 'Item', width: 140 },
    { id: 'qty', field: 'qty', header: 'Qty', width: 100, editable: true },
    {
      id: 'price',
      field: 'price',
      header: 'Price',
      width: 100,
      editable: true,
    },
  ];
  grid.rowData = ['Paper', 'Ink', 'Stapler', 'Folder', 'Marker', 'Clip'].map(
    (item, i) => ({ id: i + 1, item, qty: i + 1, price: 5 + ((i * 7) % 20) }),
  );
  grid.spreadsheet = true;
  const out = document.createElement('p');
  out.setAttribute('role', 'status');
  const show = () => {
    out.textContent = JSON.stringify(grid.rangeApi?.get() ?? null);
  };
  const pick = document.createElement('button');
  pick.type = 'button';
  pick.textContent = 'Select B2:C4';
  pick.addEventListener('click', () => {
    grid.rangeApi?.select({ top: 1, left: 1, bottom: 3, right: 2 });
    show();
  });
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.textContent = 'Clear';
  clear.addEventListener('click', () => {
    grid.rangeApi?.clear();
    show();
  });
  target.append(pick, clear, out, grid);
}
