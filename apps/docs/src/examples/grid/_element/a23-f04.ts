import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Person {
  id: number;
  name: string;
  age: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Person>;
  grid.label = 'People';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 180 },
    { id: 'age', field: 'age', header: 'Age', width: 120 },
  ];
  grid.rowData = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    name: `Person ${i + 1}`,
    age: 20 + (i % 40),
  }));
  grid.access = { scrollPaddingForFocus: 12 };
  target.append(grid);
}
