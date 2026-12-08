import { inferSortType } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createSortController,
  defineWarGrid,
  inferSortType,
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid, panel);
addOutput(
  'Detected types',
  ['amount', 'due', 'done', 'name']
    .map(
      (id) =>
        \`\${id}: \${inferSortType(sortSamples.map((row) => row[id as 'amount']))}\`,
    )
    .join(', '),
);
for (const id of ['amount', 'due', 'done'])
  addButton(\`Sort \${id}\`, () => sort.sortColumn(id));
`;

export default {
  featureId: 'GRID-A09-F07',
  title: 'Type-Aware Default Comparators',
  description:
    "The grid selects a comparator from the column's data type. Numbers compare numerically, dates compare chronologically, booleans place false before true in ascending order, and strings use collation. This prevents common mistakes such as '100' sorting before '9'. The cellDataType setting declares the type explicitly; without it the grid infers the type from sample values.",
  expectedBehavior:
    'Amounts order numerically, dates chronologically and false before true.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.type',
      description: 'number, date, boolean or string',
    },
    { kind: 'Option', name: 'inferred when omitted.', description: '' },
    {
      kind: 'Option',
      name: 'builtInSortComparators',
      description: 'The comparator of each type.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns);
    demo.output(
      'Detected types',
      ['amount', 'due', 'done', 'name']
        .map(
          (id) =>
            `${id}: ${inferSortType(sortSamples.map((row) => row[id as 'amount']))}`,
        )
        .join(', '),
    );
    for (const id of ['amount', 'due', 'done'])
      demo.button(`Sort ${id}`, () => sort.sortColumn(id));
  },
} satisfies Example;
