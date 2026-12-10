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
  grid.rowData = ['Noor', 'Ana', 'Zed', 'Bo', 'Cy', 'Di'].map((name, i) => ({
    id: i + 1,
    name,
    age: 25 + i * 8,
  }));
  grid.theme = 'high-contrast';
  grid.selectionMode = 'multiple';
  grid.access = {};
  grid.api?.setSort([{ columnId: 'name', direction: 'asc' }]);
  target.append(grid);
}
