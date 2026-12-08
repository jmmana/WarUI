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
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
let byId = false;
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
  sortTieBreaker: (a, b) => (byId ? b.id - a.id : 0),
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid);
sort.sortColumn('priority');
addToggle('Tie-break by id descending', false, (on) => {
  byId = on;
  sort.refreshSort();
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A09-F13',
  title: 'Stable Sort Guarantee and Deterministic Tie-Breaking',
  description:
    'Client-side sorting is guaranteed to be stable. Rows that compare as equal keep their previous relative order. An optional final tie-breaker, such as row ID, makes the order fully deterministic across reloads. This matters for multi-step sorts done one column at a time, and for reproducible exports.',
  expectedBehavior:
    'Rows with equal priority keep their original order, or are ordered by descending id when the tie breaker is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortTieBreaker',
      description: 'Orders rows that are equal on every key.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let byId = false;
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      sortTieBreaker: (a, b) => (byId ? b.id - a.id : 0),
    });
    sort.sortColumn('priority');
    demo.toggle('Tie-break by id descending', false, (on) => {
      byId = on;
      sort.refreshSort();
      demo.refresh();
    });
  },
} satisfies Example;
