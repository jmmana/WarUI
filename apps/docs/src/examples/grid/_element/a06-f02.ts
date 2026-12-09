import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

type Reading = Record<string, number | string>;

const sensors = 500;
const rows = Array.from({ length: 1000 }, (_, row) => {
  const reading: Reading = { id: row + 1, station: `Station ${row + 1}` };
  for (let i = 0; i < sensors; i++) reading[`s${i}`] = (row * 31 + i * 7) % 100;
  return reading;
});

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Reading>;
  grid.label = 'Sensor readings';
  grid.height = 360;
  grid.columns = [
    { id: 'station', field: 'station', header: 'Station', pinned: 'left' },
    ...Array.from({ length: sensors }, (_, i) => ({
      id: `s${i}`,
      field: `s${i}`,
      header: `Sensor ${i + 1}`,
      width: 110,
    })),
  ];
  // Only the columns in view are drawn.
  grid.columnVirtualization = true;
  grid.rowData = rows;
  target.append(grid);
}
