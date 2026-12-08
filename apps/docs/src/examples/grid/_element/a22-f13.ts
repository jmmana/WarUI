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
  log.textContent = 'No panel is open.';
  grid.filterable = true;
  grid.sideBar = {
    position: 'end',
    panels: ['columns', 'filters'],
    width: 260,
    minWidth: 200,
    maxWidth: 420,
  };
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  button('Open Columns', () => grid.openToolPanel('columns'));
  button('Close panel', () => grid.closeToolPanel());
  grid.addEventListener('war-tool-panel-change', () => {
    log.textContent = `Open panel: ${grid.getOpenedToolPanel() ?? 'none'}`;
  });
  grid.addEventListener('war-tool-panel-resize', (event) => {
    const { width } = (event as CustomEvent<{ width: number }>).detail;
    log.textContent = `Panel width: ${width}px`;
  });
  target.append(grid, log);
}
