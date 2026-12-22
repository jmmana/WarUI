import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Sale {
  id: number;
  region: string;
  rep: string;
  status: string;
  units: number;
  revenue: number;
  closed: string;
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
    {
      id: 'revenue',
      field: 'revenue',
      header: 'Revenue',
      width: 130,
      // The workbook keeps a typed number with this format.
      format: { type: 'currency', currency: 'USD' },
    },
    {
      id: 'closed',
      field: 'closed',
      header: 'Closed',
      width: 130,
      // ISO text becomes a real Excel date.
      format: { type: 'date' },
    },
  ];
  const rows: Sale[] = Array.from({ length: 10_000 }, (_, i) => ({
    id: i + 1,
    region: ['North', 'South', 'East', 'West'][i % 4]!,
    rep: ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli'][i % 5]!,
    status: ['Open', 'Won', 'Lost'][i % 3]!,
    units: 1 + ((i * 7) % 12),
    revenue: 100 + ((i * 137) % 900),
    closed: new Date(Date.UTC(2026, i % 12, 1 + (i % 28)))
      .toISOString()
      .slice(0, 10),
  }));
  grid.rowData = rows;
  const log = document.createElement('output');
  log.style.display = 'block';
  log.textContent = 'Nothing exported yet.';
  grid.selectionMode = 'multiple';
  grid.filterable = true;
  grid.toolbar = {
    export: {
      fileName: 'sales',
      // Return false to cancel, or other rows to change what is written.
      onBeforeExport: (data) => data.rows.length > 0,
    },
  };
  grid.addEventListener('war-export', (event) => {
    const { format, fileName, rows } = (
      event as CustomEvent<{ format: string; fileName: string; rows: number }>
    ).detail;
    log.textContent = `Exported ${rows} rows as ${format} (${fileName})`;
  });
  // The same exports from code; `bom` lets Excel read accents in CSV.
  const buttons = [
    ['Export CSV', () => grid.exportCsv({ fileName: 'sales', bom: true })],
    ['Export XLSX', () => grid.exportXlsx({ fileName: 'sales' })],
  ] as const;
  for (const [label, run] of buttons) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => void run());
    target.append(button);
  }
  target.append(grid, log);
}
