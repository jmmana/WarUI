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
let locked = (_: string) => false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const sortGrid = createGrid<any>({
  manualSorting: true,
  maxSortKeys: 6,
  defaultColDef: { sortable: true },
  rows: sortSamples,
  columns: sortColumns.map((c) =>
    c.id === 'id' ? { ...c, sortable: false } : c,
  ),
  getRowId: (row: any) => row.id,
});
const sort = createSortController(sortGrid, {
  lockedSortModel: [{ columnId: 'priority', direction: 'asc' }],
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
  decorateHeader: (cell, columnId) => {
    if (locked(columnId)) cell.querySelector('.wg-label')?.append(' (locked)');
  },
};
target.append(warGrid);
locked = sort.isLocked;
warGrid.refresh();
addButton('Clear sort', () => sort.clearSort());
`;

export default {
  featureId: 'GRID-A09-F19',
  title: 'Disabling and Locking Sorts',
  description:
    'Columns can be made unsortable. Sorts can also be locked so users cannot remove or reorder them, while still being able to add secondary sorts. Locked sorts show a lock indicator.',
  expectedBehavior:
    'Priority stays first with a lock; Id cannot be sorted; other columns add secondary sorts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'lockedSortModel',
      description: 'Keys that stay first and cannot be removed.',
    },
    {
      kind: 'Option',
      name: 'sortable',
      description: 'false makes a column unsortable.',
    },
    {
      kind: 'Method',
      name: 'isLocked',
      description: 'Whether a key is locked.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let locked = (_: string) => false;
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns.map((c) => (c.id === 'id' ? { ...c, sortable: false } : c)),
      { lockedSortModel: [{ columnId: 'priority', direction: 'asc' }] },
      {
        decorateHeader: (cell, columnId) => {
          if (locked(columnId))
            cell.querySelector('.wg-label')?.append(' (locked)');
        },
      },
    );
    locked = sort.isLocked;
    demo.refresh();
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
