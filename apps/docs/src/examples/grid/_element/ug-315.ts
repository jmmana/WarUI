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
  const cities: Record<string, string[]> = {
    Peru: ['Lima', 'Cusco'],
    Colombia: ['Bogota', 'Cali', 'Medellin'],
    Chile: ['Santiago', 'Arica'],
  };
  grid.columns = [
    { id: 'country', field: 'country', header: 'Country', width: 160 },
    {
      id: 'city',
      field: 'city',
      header: 'City',
      width: 160,
      editable: true,
      editor: 'select',
      editorOptions: (row) => cities[row.country] ?? [],
    },
  ];
  grid.rowData = [
    { id: 1, country: 'Peru', city: 'Lima', staff: 12 },
    { id: 2, country: 'Colombia', city: 'Cali', staff: 31 },
    { id: 3, country: 'Chile', city: 'Santiago', staff: 8 },
  ];
  target.append(grid);
}
