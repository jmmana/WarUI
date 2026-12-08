import { createRowSorter, sortGroupedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createRowSorter,
  createSortController,
  defineWarGrid,
  sortGroupedRows,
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
const sortColumns = [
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
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const sorter = createRowSorter<(typeof sortSamples)[number]>(
  (row, id) => row[id as 'id'],
);
let mode = 'total';
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const sortGrid = createGrid({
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
Object.assign(warGrid, {
  label: 'Rows',
  grid: sortGrid,
  viewOptions: {
    getRows: () => sort.rows(),
    getRows: (g) =>
      sortGroupedRows(sortSamples, (row) => row.priority, {
        sortLeaves: (rows) => sorter(rows, g.getSortModel()),
        ...(mode === 'total'
          ? {
              aggregate: (rows) =>
                rows.reduce((sum, r) => sum + (r.amount || 0), 0),
              direction: 'desc' as const,
            }
          : {}),
      }).flatMap((group) => group.rows),
  },
});
target.append(warGrid);
sortGrid.setSort([{ columnId: 'amount', direction: 'asc' }]);
addSelect(
  'Group order',
  [
    ['total', 'By total amount'],
    ['key', 'By name'],
  ],
  (value) => {
    mode = value;
    warGrid.refresh();
  },
);
`;

export default {
  featureId: 'GRID-A09-F17',
  title: 'Sorting Grouped Rows',
  description:
    'When rows are grouped, sorting a column orders the leaf rows inside each group. Groups themselves can be ordered by their key or by an aggregate value, such as total revenue. Group order and leaf order are configured independently.',
  expectedBehavior:
    'Rows stay inside their priority group; groups order by total amount or by name.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortGroupedRows',
      description: 'Orders groups by key or aggregate and sorts the leaves.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const sorter = createRowSorter<(typeof sortSamples)[number]>(
      (row, id) => row[id as 'id'],
    );
    let mode = 'total';
    const { grid, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        getRows: (g) =>
          sortGroupedRows(sortSamples, (row) => row.priority, {
            sortLeaves: (rows) => sorter(rows, g.getSortModel()),
            ...(mode === 'total'
              ? {
                  aggregate: (rows) =>
                    rows.reduce((sum, r) => sum + (r.amount || 0), 0),
                  direction: 'desc' as const,
                }
              : {}),
          }).flatMap((group) => group.rows),
      },
    );
    grid.setSort([{ columnId: 'amount', direction: 'asc' }]);
    demo.select(
      'Group order',
      [
        ['total', 'By total amount'],
        ['key', 'By name'],
      ],
      (value) => {
        mode = value;
        demo.refresh();
      },
    );
  },
} satisfies Example;
