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
  const trimmed = document.createElement('output');
  grid.changes = {
    controls: true,
    historyPanel: true,
    paste: { policy: 'valid' },
    maxSteps: 5,
    maxMemoryKb: 64,
    onHistoryTrimmed: (dropped) =>
      (trimmed.value = `Dropped: ${dropped.map((e) => e.label).join(', ')}`),
  };
  button('Increase prices 10%', () => {
    const changes = grid.changesApi!;
    changes.beginHistoryGroup('Increase prices 10%');
    for (const row of grid.api!.getState().rows)
      changes.setValues(String(row.id), {
        price: Math.round(row.price * 110) / 100,
      });
    changes.endHistoryGroup();
  });
  target.append(trimmed, grid);
}
