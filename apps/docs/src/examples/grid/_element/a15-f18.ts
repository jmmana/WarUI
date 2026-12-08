import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Line {
  id: number;
  sku: string;
  owner: string;
  qty: number;
  price: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Line>;
  grid.label = 'Order lines';
  grid.gridOptions = {
    getRowId: (row) => row.id,
    defaultColDef: { sortable: true },
  };
  grid.columns = [
    { id: 'sku', field: 'sku', header: 'SKU', width: 140, editable: true },
    {
      id: 'owner',
      field: 'owner',
      header: 'Owner',
      width: 160,
      editable: true,
    },
    { id: 'qty', field: 'qty', header: 'Quantity', width: 130, editable: true },
    {
      id: 'price',
      field: 'price',
      header: 'Price',
      width: 130,
      editable: true,
    },
  ];
  grid.rowData = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    sku: `SKU-${100 + i}`,
    owner: ['Ana', 'Ben', 'Cleo', 'Dev'][i % 4]!,
    qty: (i * 7) % 12,
    price: 10 + ((i * 13) % 90),
  }));
  grid.validation = { summary: true };
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  button('Save', () => {
    // Your request goes here; answer with the cells the server refused.
    void grid.validationApi!.save(async () => ({
      errors: [
        { rowId: '2', columnId: 'owner', message: 'Owner left the company' },
      ],
    }));
  });
  target.append(grid);
}
