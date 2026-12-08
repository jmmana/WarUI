import { createRowSorter, sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createRowSorter,
  createSortController,
  defineWarGrid,
  sortModelToQuery,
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
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
let busy = (_: boolean) => {};
let log = (_: string) => {};
const server = createRowSorter<(typeof sortSamples)[number]>(
  (row, id) => row[id as 'id'],
);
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
  sortMode: 'server',
  getRows: (model, signal) =>
    new Promise((resolve) => {
      log(\`request \${sortModelToQuery(model) || 'unsorted'}\`);
      const timer = setTimeout(() => resolve(server(sortSamples, model)), 400);
      signal.addEventListener('abort', () => clearTimeout(timer));
    }),
  onLoading: (loading) => busy(loading),
  onSortChanged: () => warGrid.refresh(),
});
warGrid.label = 'Rows';
warGrid.grid = sortGrid;
warGrid.viewOptions = {
  getRows: () => sort.rows(),
};
target.append(warGrid, panel);
const events = addLog('Server requests');
log = (message) => events.add(message);
busy = (loading) => {
  warGrid.view?.setBusy(loading ? 'dim' : 'off', 'Loading');
  if (!loading) warGrid.refresh();
};
void sort.whenLoaded().then(() => warGrid.refresh());
`;

export default {
  featureId: 'GRID-A09-F16',
  title: 'Server-Side Sorting',
  description:
    'In server mode, the grid does not reorder rows itself. It emits the sortModel to a data source and renders the rows the server returns. Loading states, request cancellation and serialisation of the sortModel into query parameters are defined, so large remote datasets sort correctly.',
  expectedBehavior:
    'A header click shows Loading, then the rows the simulated server returned. A quicker second click cancels the first request.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'sortMode',
      description: "'server' leaves ordering to getRows.",
    },
    {
      kind: 'Option',
      name: 'getRows',
      description: 'Receives the sort model and an AbortSignal.',
    },
    {
      kind: 'Event',
      name: 'onLoading',
      description: 'Loading state of the request.',
    },
    {
      kind: 'Method',
      name: 'whenLoaded',
      description: 'Resolves when the request settles.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let busy = (_: boolean) => {};
    let log = (_: string) => {};
    const server = createRowSorter<(typeof sortSamples)[number]>(
      (row, id) => row[id as 'id'],
    );
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      sortMode: 'server',
      getRows: (model, signal) =>
        new Promise((resolve) => {
          log(`request ${sortModelToQuery(model) || 'unsorted'}`);
          const timer = setTimeout(
            () => resolve(server(sortSamples, model)),
            400,
          );
          signal.addEventListener('abort', () => clearTimeout(timer));
        }),
      onLoading: (loading) => busy(loading),
    });
    const events = demo.log('Server requests');
    log = (message) => events.add(message);
    busy = (loading) => {
      demo.view.setBusy(loading ? 'dim' : 'off', 'Loading');
      if (!loading) demo.refresh();
    };
    void sort.whenLoaded().then(() => demo.refresh());
  },
} satisfies Example;
