import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Person {
  id: number;
  name: string;
  age: number;
  city: string;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Person>;
  grid.label = 'People';
  grid.height = 260;
  grid.gridOptions = { getRowId: (row) => String(row.id) };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 160 },
    { id: 'age', field: 'age', header: 'Age', width: 100 },
    { id: 'city', field: 'city', header: 'City', width: 140 },
  ];
  grid.rowData = ['Noor', 'Ana', 'Zed', 'Bo'].map((name, i) => ({
    id: i + 1,
    name,
    age: 25 + i * 8,
    city: ['Lima', 'Oslo', 'Cali', 'Pune'][i]!,
  }));
  grid.access = { moveColumns: true };
  target.append(grid);
}
