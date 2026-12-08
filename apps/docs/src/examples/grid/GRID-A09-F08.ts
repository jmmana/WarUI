import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const sortSamples = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  name:
    ['Åsa', 'Zoe', 'Émile', 'adam', 'Örjan', 'Noah', '', null][(i * 3) % 8] ??
    null,
  file: \`file\${(i * 37) % 120}\`,
  amount: i % 11 === 5 ? NaN : (i * 7919) % 500,
  due: new Date(2024, (i * 5) % 12, ((i * 11) % 27) + 1),
  done: i % 3 === 0,
  priority: ['High', 'Low', 'Medium'][i % 3]!,
}));
const sortColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'name', header: 'Name', field: 'name' },
  { id: 'file', header: 'File', field: 'file' },
  { id: 'amount', header: 'Amount', field: 'amount' },
  {
    id: 'due',
    header: 'Due',
    field: 'due',
    valueFormatter: (value: unknown) =>
      (value as Date).toLocaleDateString('en', {
        month: 'short',
        year: 'numeric',
      }),
  },
  { id: 'done', header: 'Done', field: 'done', width: 90 },
  { id: 'priority', header: 'Priority', field: 'priority' },
];
const rank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const sortGrid = createGrid<any>({
  manualSorting: true,
  maxSortKeys: 6,
  defaultColDef: { sortable: true },
  rows: sortSamples,
  columns: sortColumns,
  getRowId: (row: any) => row.id,
});
const sort = createSortController(sortGrid, {
  rules: {
    priority: {
      comparator: ({ valueA, valueB }) =>
        (rank[String(valueA)] ?? 9) - (rank[String(valueB)] ?? 9),
    },
  },
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
sort.sortColumn('priority');
`;

export default {
  featureId: 'GRID-A09-F08',
  title: 'Custom Comparator per Column',
  description:
    'Developers can supply a comparator function for a column. The function receives both values, both row nodes and the sort direction, which allows domain-specific ordering. A typical example is ordering a severity column as Critical > High > Medium > Low instead of alphabetically. The comparator is always written for ascending order; the grid inverts the result for descending order.',
  expectedBehavior:
    'Priority sorts High, Medium, Low instead of alphabetically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.comparator',
      description: 'Receives both values, both rows and the direction.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
    const { sort } = mountSortDemo(target, sortSamples, sortColumns, {
      rules: {
        priority: {
          comparator: ({ valueA, valueB }) =>
            (rank[String(valueA)] ?? 9) - (rank[String(valueB)] ?? 9),
        },
      },
    });
    sort.sortColumn('priority');
  },
} satisfies Example;
