import { initialSortModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  initialSortModel,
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
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const initial = initialSortModel([
  { id: 'amount', initialSort: 'desc', initialSortIndex: 1 },
  { id: 'priority', initialSort: 'asc', initialSortIndex: 0 },
]);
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
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
sort.setSortModel(initial);
addButton('Restore initial sort', () => sort.setSortModel(initial));
addButton('Clear sort', () => sort.clearSort());
`;

export default {
  featureId: 'GRID-A09-F06',
  title: 'Initial Sort State from Configuration',
  description:
    'A grid can render already sorted by declaring the sort in the configuration. The sort can be set per column with a direction and priority, or through a top-level sortModel. The initial sort is applied before the first paint, so the user never sees the unsorted order flash on screen.',
  expectedBehavior:
    'The grid opens sorted by Priority and then Amount descending.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'initialSortModel',
      description:
        'Builds the first model from initialSort and initialSortIndex.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const initial = initialSortModel([
      { id: 'amount', initialSort: 'desc', initialSortIndex: 1 },
      { id: 'priority', initialSort: 'asc', initialSortIndex: 0 },
    ]);
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    sort.setSortModel(initial);
    demo.button('Restore initial sort', () => sort.setSortModel(initial));
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
