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
  grid.filterable = true;
  // Screen readers hear the sort order and the filtered row count.
  grid.announce = true;
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 200 },
    { id: 'age', field: 'age', header: 'Age', width: 120 },
  ];
  grid.rowData = ['Noor', 'Ana', 'Zed', 'Bo'].map((name, i) => ({
    id: i + 1,
    name,
    age: 25 + i * 8,
  }));

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Sort by name';
  button.addEventListener('click', () =>
    grid.api?.setSort([{ columnId: 'name', direction: 'asc' }]),
  );
  target.append(button, grid);
}
