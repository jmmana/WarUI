import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Office {
  id: number;
  country: string;
  city: string;
  staff: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Office>;
  grid.label = 'Offices';
  grid.gridOptions = { getRowId: (row) => row.id };
  const style = document.createElement('style');
  style.textContent = '.over-budget { text-decoration: underline wavy; }';
  grid.columns = [
    { id: 'city', field: 'city', header: 'City', width: 160 },
    {
      id: 'staff',
      field: 'staff',
      header: 'Staff',
      width: 140,
      headerClass: (rows) =>
        rows.reduce((sum, row) => sum + row.staff, 0) > 40
          ? 'over-budget'
          : undefined,
    },
  ];
  grid.rowData = [
    { id: 1, country: 'Peru', city: 'Lima', staff: 12 },
    { id: 2, country: 'Colombia', city: 'Cali', staff: 31 },
    { id: 3, country: 'Chile', city: 'Santiago', staff: 8 },
  ];
  target.append(style);
  target.append(grid);
}
