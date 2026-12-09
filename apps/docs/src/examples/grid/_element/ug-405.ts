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
  grid.columns = [
    { id: 'country', field: 'country', header: 'Country', width: 160 },
    { id: 'city', field: 'city', header: 'City', width: 160 },
    { id: 'staff', field: 'staff', header: 'Staff', width: 110 },
  ];
  const all: Office[] = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    country: ['Peru', 'Colombia', 'Chile'][i % 3]!,
    city: `City ${i + 1}`,
    staff: 5 + (i % 9),
  }));
  grid.rowData = all.slice(0, 3);
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Export all rows';
  button.addEventListener('click', () => {
    // Replace with a request to your server.
    void grid.exportData('csv', { loadRows: async () => all });
  });
  target.append(button);
  target.append(grid);
}
