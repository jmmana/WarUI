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
  maxSortColumns: 3,
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
addButton('Add Priority', () => sort.sortColumn('priority', true));
addButton('Add Amount', () => sort.sortColumn('amount', true));
addButton('Clear sort', () => sort.clearSort());
`;

export default {
  featureId: 'GRID-A09-F03',
  title: 'Multi-Column Sorting with Modifier Key',
  description:
    'Holding a modifier key while clicking a header adds that column to the existing sort instead of replacing it. Rows are ordered by the first sorted column, and ties are broken by the next sorted column in priority order. The modifier key is configurable. Developers can also enable multi-sort without any modifier key.',
  expectedBehavior:
    'Shift+click adds a column to the sort and shows its priority. With Always multi-sort on, a plain click adds too. A fourth key is dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'alwaysMultiSort',
      description: 'Every click adds to the sort.',
    },
    {
      kind: 'Option',
      name: 'maxSortColumns',
      description: 'Upper limit of sort keys.',
    },
    {
      kind: 'Method',
      name: 'sortColumn',
      description: 'Programmatic header activation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      maxSortColumns: 3,
    });
    demo.button('Add Priority', () => sort.sortColumn('priority', true));
    demo.button('Add Amount', () => sort.sortColumn('amount', true));
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
