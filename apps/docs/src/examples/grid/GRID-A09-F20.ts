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
let stale = (_: unknown) => false;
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
  resortOnChange: 'defer',
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
  cellClass: (row) => (stale(row) ? 'changed' : undefined),
};
target.append(warGrid);
stale = (row) => sort.getStaleRows().has(row as (typeof sortSamples)[number]);
sort.sortColumn('amount');
addButton('Change first row amount', () => {
  const [first] = sort.rows();
  if (first)
    sortGrid.setRows(
      sortGrid
        .getVisibleRows()
        .map((r) => (r === first ? { ...r, amount: 999 } : r)),
    );
  warGrid.refresh();
});
addButton('Re-sort', () => {
  sort.refreshSort();
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A09-F20',
  title: 'Re-Sorting on Data Changes and Edits',
  description:
    'When data changes, the grid can re-sort immediately, defer the re-sort, or never re-sort, so that rows do not jump away while the user is editing them. A changed row whose position is stale is highlighted.',
  expectedBehavior:
    'With defer, a changed amount is highlighted but the row does not move until Re-sort.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'resortOnChange',
      description: 'immediate, defer or never.',
    },
    { kind: 'Method', name: 'refreshSort', description: 'Re-sorts now.' },
    {
      kind: 'Method',
      name: 'getStaleRows',
      description: 'Rows that may be out of place.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let stale = (_: unknown) => false;
    const { grid, sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      { resortOnChange: 'defer' },
      {
        cellClass: (row) => (stale(row) ? 'changed' : undefined),
      },
    );
    stale = (row) =>
      sort.getStaleRows().has(row as (typeof sortSamples)[number]);
    sort.sortColumn('amount');
    demo.button('Change first row amount', () => {
      const [first] = sort.rows();
      if (first)
        grid.setRows(
          grid
            .getVisibleRows()
            .map((r) => (r === first ? { ...r, amount: 999 } : r)),
        );
      demo.refresh();
    });
    demo.button('Re-sort', () => {
      sort.refreshSort();
      demo.refresh();
    });
  },
} satisfies Example;
