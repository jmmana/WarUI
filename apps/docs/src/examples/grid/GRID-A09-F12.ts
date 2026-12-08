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
    file: { sortValueGetter: (row) => Number(row.file.slice(4)) },
    due: { sortValueGetter: (row) => row.due.getTime() },
  },
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
sort.sortColumn('file');
`;

export default {
  featureId: 'GRID-A09-F12',
  title: 'Sort by Accessor Different from Displayed Value',
  description:
    "A column can show formatted text while sorting by a different underlying value. For example, the column displays 'Mar 2024' but sorts by a timestamp, or displays a user's full name but sorts by surname. sortValueGetter defines the value used for sorting, independently of the display value and of valueFormatter.",
  expectedBehavior:
    'Due shows month and year but sorts by the full timestamp; File sorts by its number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.sortValueGetter',
      description: 'Value to sort by when it differs from the displayed one.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { sort } = mountSortDemo(target, sortSamples, sortColumns, {
      rules: {
        file: { sortValueGetter: (row) => Number(row.file.slice(4)) },
        due: { sortValueGetter: (row) => row.due.getTime() },
      },
    });
    sort.sortColumn('file');
  },
} satisfies Example;
