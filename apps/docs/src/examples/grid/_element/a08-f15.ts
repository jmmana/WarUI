import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Sales {
  id: number;
  region: string;
  jan: number;
  feb: number;
  mar: number;
  q1: number;
  apr: number;
  may: number;
  jun: number;
  q2: number;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Sales>;
  grid.label = 'Sales by month';
  grid.gridOptions = { getRowId: (row) => row.id };

  const month = (id: keyof Sales & string, header: string, q: string) => ({
    id,
    field: id,
    header,
    width: 90,
    group: ['2027', q],
    groupShow: 'open' as const,
  });
  // Shown only while its quarter is collapsed.
  const total = (id: 'q1' | 'q2', q: string) => ({
    id,
    field: id,
    header: 'Total',
    width: 100,
    group: ['2027', q],
    groupShow: 'closed' as const,
  });
  grid.columns = [
    { id: 'region', field: 'region', header: 'Region', width: 130 },
    month('jan', 'Jan', 'Q1'),
    month('feb', 'Feb', 'Q1'),
    month('mar', 'Mar', 'Q1'),
    total('q1', 'Q1'),
    month('apr', 'Apr', 'Q2'),
    month('may', 'May', 'Q2'),
    month('jun', 'Jun', 'Q2'),
    total('q2', 'Q2'),
  ];
  grid.columnGroups = {
    '2027/Q1': { collapsible: true },
    '2027/Q2': { collapsible: true, collapsed: true },
  };
  grid.rowData = ['North', 'South', 'East', 'West'].map((region, i) => {
    const [jan, feb, mar, apr, may, jun] = [0, 1, 2, 3, 4, 5].map(
      (m) => 100 + ((i * 7 + m * 13) % 90),
    ) as [number, number, number, number, number, number];
    return {
      id: i + 1,
      region,
      jan,
      feb,
      mar,
      q1: jan + feb + mar,
      apr,
      may,
      jun,
      q2: apr + may + jun,
    };
  });
  target.append(grid);
}
