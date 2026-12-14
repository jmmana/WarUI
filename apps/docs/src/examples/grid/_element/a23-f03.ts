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
  grid.access = { wrapNavigation: true };
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  grid.addEventListener('focusin', () => {
    const at = grid.getFocusedCell();
    status.textContent = at ? `Focus: row ${at.row}, column ${at.col}` : '';
  });
  const jump = document.createElement('button');
  jump.type = 'button';
  jump.textContent = 'Focus row 3, column 2';
  jump.addEventListener('click', () => grid.focusCell(2, 1));
  target.append(jump, status, grid);
}
