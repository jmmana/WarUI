import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

type Row = Record<string, number>;

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.label = 'People';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = Array.from({ length: 40 }, (_, i) => ({
    id: `c${i}`,
    field: `c${i}`,
    header: `Column ${i + 1}`,
    width: 140,
  }));
  grid.rowData = Array.from({ length: 20 }, (_, r) =>
    Object.fromEntries([
      ['id', r + 1],
      ...Array.from({ length: 40 }, (_, c) => [`c${c}`, r * 40 + c]),
    ]),
  );
  grid.columnVirtualization = { overscan: 1 };
  target.append(grid);
}
