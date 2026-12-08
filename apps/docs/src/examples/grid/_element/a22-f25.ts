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
  grid.toolbar = { density: true };
  grid.sideBar = true;
  grid.commandPalette = true;
  grid.persistence = { key: 'warui-docs-grid-chrome', storage: 'session' };
  const viewer = document.createElement('pre');
  const show = () =>
    (viewer.textContent = JSON.stringify(grid.getChromeState(), null, 2));
  grid.addEventListener('war-chrome-state-change', show);
  const reset = target.appendChild(document.createElement('button'));
  reset.type = 'button';
  reset.textContent = 'Reset';
  reset.addEventListener('click', () =>
    grid.applyChromeState({
      density: 'standard',
      sideBar: { open: null, width: 260 },
      recentCommands: [],
    }),
  );
  target.append(grid, viewer);
  show();
}
