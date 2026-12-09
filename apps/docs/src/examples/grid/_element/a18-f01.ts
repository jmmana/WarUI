import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Order {
  region: string;
  country: string;
  year: number;
  revenue: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const places = [
    ['Africa', 'Kenya'],
    ['Africa', 'Ghana'],
    ['Europe', 'Spain'],
    ['Europe', 'France'],
    ['South America', 'Chile'],
    ['South America', 'Peru'],
  ] as const;
  const orders: Order[] = Array.from({ length: 600 }, (_, i) => ({
    region: places[i % 6]![0],
    country: places[i % 6]![1],
    year: 2025 + (Math.floor(i / 6) % 3),
    revenue: 100 + ((i * 37) % 900),
  }));
  const pivot = {
    rows: ['region', 'country'],
    columns: ['year'],
    values: [{ columnId: 'revenue' }],
    expandedDepth: 0,
    grandTotal: true,
  };

  const grid = document.createElement('war-grid') as WarGridElement<Order>;
  grid.label = 'Orders';
  grid.columns = [
    { id: 'region', field: 'region', header: 'Region' },
    { id: 'country', field: 'country', header: 'Country' },
    { id: 'year', field: 'year', header: 'Year' },
    {
      id: 'revenue',
      field: 'revenue',
      header: 'Revenue',
      format: { type: 'currency', currency: 'USD' },
    },
  ];
  grid.rowData = orders;
  grid.height = 320;
  grid.pivot = pivot;

  const toggle = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = true;
  box.addEventListener('change', () => {
    grid.pivot = box.checked ? pivot : undefined;
  });
  toggle.append(box, ' Pivot by region and year');
  target.append(toggle, grid);
}
