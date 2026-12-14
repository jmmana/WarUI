import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Person {
  id: number;
  region: string;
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
    { id: 'region', field: 'region', header: 'Region', width: 140 },
    { id: 'name', field: 'name', header: 'Name', width: 160 },
    { id: 'age', field: 'age', header: 'Age', width: 100 },
  ];
  grid.rowData = ['Noor', 'Ana', 'Zed', 'Bo', 'Cy', 'Di'].map((name, i) => ({
    id: i + 1,
    region: i % 2 ? 'South' : 'North',
    name,
    age: 25 + i * 8,
  }));
  grid.grouping = { groupBy: ['region'], defaultExpanded: false };
  target.append(grid);
}
