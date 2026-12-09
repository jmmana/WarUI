import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Person {
  id: number;
  name: string;
  age: number;
}

const load = async () => {
  await new Promise((done) => setTimeout(done, 800));
  return {
    rows: ['Noor', 'Ana', 'Zed', 'Bo'].map((name, i) => ({
      id: i + 1,
      name,
      age: 25 + i * 8,
    })),
    totalCount: 4,
  };
};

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
  grid.rowData = [];
  grid.serverData = { load, mode: 'window', blockSize: 50 };
  grid.access = { announceBusy: true };
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.textContent = 'Reload';
  reload.addEventListener('click', () => grid.api?.refreshData());
  target.append(reload, grid);
}
