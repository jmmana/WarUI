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
    { id: 'name', field: 'name', header: 'Name', width: 160 },
    { id: 'q1', field: 'age', header: 'Q1', width: 100, group: ['Sales'] },
    { id: 'q2', field: 'age', header: 'Q2', width: 100, group: ['Sales'] },
  ];
  grid.rowData = ['Noor', 'Ana', 'Zed', 'Bo', 'Cy', 'Di'].map((name, i) => ({
    id: i + 1,
    name,
    age: 25 + i * 8,
  }));
  grid.columnGroups = { Sales: { collapsible: true } };
  target.append(grid);
}
