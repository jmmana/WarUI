import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Sale {
  id: number;
  region: string;
  rep: string;
  status: string;
  units: number;
  revenue: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Sale>;
  grid.label = 'Sales';
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'region', field: 'region', header: 'Region', width: 130 },
    { id: 'rep', field: 'rep', header: 'Rep', width: 130 },
    { id: 'status', field: 'status', header: 'Status', width: 130 },
    { id: 'units', field: 'units', header: 'Units', width: 110 },
    { id: 'revenue', field: 'revenue', header: 'Revenue', width: 130 },
  ];
  const rows: Sale[] = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    region: ['North', 'South', 'East', 'West'][i % 4]!,
    rep: ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli'][i % 5]!,
    status: ['Open', 'Won', 'Lost'][i % 3]!,
    units: 1 + ((i * 7) % 12),
    revenue: 100 + ((i * 137) % 900),
  }));
  grid.rowData = rows;
  const log = document.createElement('output');
  log.style.display = 'block';
  log.textContent = 'Focus a cell and press Shift+F10.';
  grid.headerMenu = true;
  grid.contextMenu = (cell, defaults) => [
    ...defaults,
    { id: 'line', label: '', separator: true },
    {
      id: 'flag',
      label: 'Flag row',
      run: () => (log.textContent = `Flagged row ${cell.rowId}`),
    },
    { id: 'archive', label: 'Archive', disabled: true },
  ];
  grid.menuOptions = { typeahead: true, loop: false };
  grid.addEventListener('war-menu-focus', (event) => {
    const { label } = (event as CustomEvent<{ label: string }>).detail;
    log.textContent = `Focused item: ${label}`;
  });
  target.append(grid, log);
}
