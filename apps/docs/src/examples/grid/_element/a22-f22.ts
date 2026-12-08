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
  let rows: Sale[] = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    region: ['North', 'South', 'East', 'West'][i % 4]!,
    rep: ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli'][i % 5]!,
    status: ['Open', 'Won', 'Lost'][i % 3]!,
    units: 1 + ((i * 7) % 12),
    revenue: 100 + ((i * 137) % 900),
  }));
  grid.rowData = rows;
  const active = () => {
    const id = grid.view?.getActiveCell()?.rowId;
    return rows.find((row) => String(row.id) === id);
  };
  grid.commands = [
    {
      id: 'row.duplicate',
      label: 'Duplicate row',
      category: 'Rows',
      shortcut: 'Mod+D',
      isEnabled: () => active() !== undefined,
      run: () => {
        const row = active();
        if (!row) return;
        rows = [...rows, { ...row, id: rows.length + 1 }];
        grid.rowData = rows;
      },
    },
    {
      id: 'row.won',
      label: 'Mark won',
      category: 'Rows',
      shortcut: 'Mod+E',
      isEnabled: () => active() !== undefined && active()!.status !== 'Won',
      run: () => {
        const row = active();
        if (!row) return;
        rows = rows.map((item) =>
          item === row ? { ...item, status: 'Won' } : item,
        );
        grid.rowData = rows;
      },
    },
  ];
  grid.contextMenu = () => [
    { id: 'duplicate', label: '', command: 'row.duplicate' },
    { id: 'won', label: '', command: 'row.won' },
  ];
  grid.toolbar = {
    items: [
      { id: 'duplicate', command: 'row.duplicate' },
      { id: 'won', command: 'row.won' },
    ],
  };
  grid.commandPalette = true;
  target.append(grid);
}
