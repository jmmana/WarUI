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
  const result = document.createElement('output');
  const use = (savePolicy: 'block' | 'warn' | 'allow') => {
    grid.validation = {
      rules: { qty: [{ rule: 'min', value: 1 }] },
      savePolicy,
      confirmSave: (issues) =>
        window.confirm(`Save with ${issues.length} issues?`),
      summary: true,
    };
  };
  use('block');
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  for (const policy of ['block', 'warn', 'allow'] as const)
    button(`Policy: ${policy}`, () => use(policy));
  button('Save', async () => {
    const { saved, issues } = await grid.validationApi!.save(() => undefined);
    result.value = saved ? 'Saved' : `Not saved: ${issues.length} issues`;
  });
  target.append(grid, result);
}
