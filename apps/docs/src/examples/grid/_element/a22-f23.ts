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
  log.textContent = 'Long-press a cell on a touch screen, or right-click it.';
  grid.headerMenu = true;
  grid.contextMenu = (cell, defaults) => [
    ...defaults,
    {
      id: 'move',
      label: 'Move to',
      items: ['North', 'South', 'East', 'West'].map((region) => ({
        id: region,
        label: region,
        run: () => (log.textContent = `Row ${cell.rowId} moved to ${region}`),
      })),
    },
  ];
  grid.menuOptions = { touch: { longPressMs: 500, presentation: 'sheet' } };
  grid.addEventListener('war-menu-open', (event) => {
    const { source, kind } = (
      event as CustomEvent<{ source: string; kind: string }>
    ).detail;
    log.textContent = `Menu of a ${kind} opened by ${source}`;
  });
  grid.style.maxInlineSize = '420px';
  target.append(grid, log);
}
