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
  grid.filterable = true;
  interface View {
    name: string;
    filters: Record<string, string>;
    sort: ReturnType<NonNullable<typeof grid.api>['getSortModel']>;
    hidden: Record<string, boolean>;
  }
  const views: View[] = [];
  grid.sideBar = {
    defaultPanel: 'views',
    panels: [
      'columns',
      'filters',
      {
        id: 'views',
        label: 'Saved views',
        render: (container) => {
          const save = container.appendChild(document.createElement('button'));
          save.type = 'button';
          save.textContent = 'Save current view';
          save.addEventListener('click', () => {
            const api = grid.api!;
            views.push({
              name: `View ${views.length + 1}`,
              filters: grid.filterModel,
              sort: api.getSortModel(),
              hidden: Object.fromEntries(
                api.getColumns().map((column) => [column.id, !!column.hidden]),
              ),
            });
            grid.refreshToolPanel('views');
          });
          for (const view of views) {
            const apply = container.appendChild(
              document.createElement('button'),
            );
            apply.type = 'button';
            apply.textContent = view.name;
            apply.addEventListener('click', () => {
              grid.filterModel = view.filters;
              grid.api!.setSort(view.sort);
              grid.api!.setColumnsHidden(view.hidden);
            });
          }
        },
      },
    ],
  };
  target.append(grid);
}
