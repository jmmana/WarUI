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
  const result = document.createElement('output');
  grid.validation = { rules: { qty: [{ rule: 'min', value: 1 }] } };
  grid.changes = {
    controls: true,
    paste: {
      policy: 'ask',
      onResult: ({ applied, skipped, flagged }) =>
        (result.value = `Applied ${applied}, skipped ${skipped}, flagged ${flagged}`),
    },
  };
  const text = document.createElement('textarea');
  text.setAttribute('aria-label', 'Clipboard text');
  text.rows = 4;
  text.value = 'Nut\t4\t12\nScrew\t0\t9\nRivet\tmany\t7';
  target.append(text);
  button(
    'Paste at row 1',
    () =>
      void grid.changesApi!.paste(text.value, {
        rowId: '1',
        columnId: 'name',
      }),
  );
  target.append(result, grid);
}
